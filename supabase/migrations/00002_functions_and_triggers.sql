-- Migration: 00002_functions_and_triggers.sql
-- Atomic, Concurrency-Safe Stored Procedures for Wallet & Orders
-- Strictly adheres to: Promotional Balance deduction first, then Paid Balance deduction.
-- Uses integer paise to avoid any rounding/floating-point errors.

-- Function 1: Ensure customer wallet exists upon customer creation
CREATE OR REPLACE FUNCTION public.handle_new_customer_wallet()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.wallets (customer_id, paid_balance_paise, promotional_balance_paise)
    VALUES (NEW.id, 0, 0)
    ON CONFLICT (customer_id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER trg_customer_create_wallet
AFTER INSERT ON public.customers
FOR EACH ROW EXECUTE FUNCTION public.handle_new_customer_wallet();

-- Function 2: Activate Subscription Atomically
CREATE OR REPLACE FUNCTION public.activate_subscription_fn(
    p_customer_id UUID,
    p_plan_id UUID,
    p_payment_method TEXT,
    p_payment_ref TEXT,
    p_staff_id UUID,
    p_idempotency_key TEXT DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
    v_plan RECORD;
    v_wallet RECORD;
    v_sub_id UUID;
    v_before_paid BIGINT;
    v_before_promo BIGINT;
    v_after_paid BIGINT;
    v_after_promo BIGINT;
    v_paid_tx_id UUID;
    v_bonus_tx_id UUID;
BEGIN
    -- Check idempotency if provided
    IF p_idempotency_key IS NOT NULL THEN
        IF EXISTS (SELECT 1 FROM public.wallet_transactions WHERE idempotency_key = p_idempotency_key) THEN
            RAISE EXCEPTION 'DUPLICATE_IDEMPOTENCY_KEY: This subscription transaction has already been processed.';
        END IF;
    END IF;

    -- Fetch plan
    SELECT * INTO v_plan FROM public.subscription_plans WHERE id = p_plan_id AND is_active = true;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'PLAN_NOT_FOUND: Subscription plan is invalid or deactivated.';
    END IF;

    -- Lock wallet row FOR UPDATE to prevent race conditions
    SELECT * INTO v_wallet FROM public.wallets WHERE customer_id = p_customer_id FOR UPDATE;
    IF NOT FOUND THEN
        -- If wallet missing, create it
        INSERT INTO public.wallets (customer_id, paid_balance_paise, promotional_balance_paise)
        VALUES (p_customer_id, 0, 0)
        RETURNING * INTO v_wallet;
    END IF;

    v_before_paid := v_wallet.paid_balance_paise;
    v_before_promo := v_wallet.promotional_balance_paise;
    v_after_paid := v_before_paid + v_plan.price_paise;
    v_after_promo := v_before_promo + v_plan.bonus_paise;

    -- Insert Subscription record
    INSERT INTO public.subscriptions (
        customer_id,
        plan_id,
        plan_name,
        paid_amount_paise,
        bonus_amount_paise,
        total_credit_paise,
        payment_method,
        payment_ref,
        activated_by,
        status
    ) VALUES (
        p_customer_id,
        p_plan_id,
        v_plan.name,
        v_plan.price_paise,
        v_plan.bonus_paise,
        v_plan.price_paise + v_plan.bonus_paise,
        p_payment_method,
        p_payment_ref,
        p_staff_id,
        'active'
    ) RETURNING id INTO v_sub_id;

    -- Insert Paid Credit Transaction
    INSERT INTO public.wallet_transactions (
        wallet_id,
        customer_id,
        subscription_id,
        type,
        promo_amount_paise,
        paid_amount_paise,
        total_amount_paise,
        balance_before_promo_paise,
        balance_before_paid_paise,
        balance_after_promo_paise,
        balance_after_paid_paise,
        idempotency_key,
        reference_note,
        created_by
    ) VALUES (
        v_wallet.id,
        p_customer_id,
        v_sub_id,
        'paid_credit',
        0,
        v_plan.price_paise,
        v_plan.price_paise,
        v_before_promo,
        v_before_paid,
        v_before_promo,
        v_after_paid,
        p_idempotency_key,
        CONCAT('Subscription Activation: ', v_plan.name, ' (Paid Component)'),
        p_staff_id
    ) RETURNING id INTO v_paid_tx_id;

    -- Insert Bonus Credit Transaction if bonus > 0
    IF v_plan.bonus_paise > 0 THEN
        INSERT INTO public.wallet_transactions (
            wallet_id,
            customer_id,
            subscription_id,
            type,
            promo_amount_paise,
            paid_amount_paise,
            total_amount_paise,
            balance_before_promo_paise,
            balance_before_paid_paise,
            balance_after_promo_paise,
            balance_after_paid_paise,
            idempotency_key,
            reference_note,
            created_by
        ) VALUES (
            v_wallet.id,
            p_customer_id,
            v_sub_id,
            'bonus_credit',
            v_plan.bonus_paise,
            0,
            v_plan.bonus_paise,
            v_before_promo,
            v_after_paid,
            v_after_promo,
            v_after_paid,
            CASE WHEN p_idempotency_key IS NOT NULL THEN CONCAT(p_idempotency_key, '-bonus') ELSE NULL END,
            CONCAT('Subscription Activation: ', v_plan.name, ' (Promotional Bonus)'),
            p_staff_id
        ) RETURNING id INTO v_bonus_tx_id;
    END IF;

    -- Update Wallet
    UPDATE public.wallets
    SET paid_balance_paise = v_after_paid,
        promotional_balance_paise = v_after_promo,
        version = version + 1,
        updated_at = NOW()
    WHERE id = v_wallet.id;

    -- Record Payment entry
    INSERT INTO public.payments (
        subscription_id,
        customer_id,
        amount_paise,
        payment_method,
        payment_ref,
        status
    ) VALUES (
        v_sub_id,
        p_customer_id,
        v_plan.price_paise,
        p_payment_method,
        p_payment_ref,
        'completed'
    );

    RETURN jsonb_build_object(
        'success', true,
        'subscription_id', v_sub_id,
        'plan_name', v_plan.name,
        'paid_added_paise', v_plan.price_paise,
        'bonus_added_paise', v_plan.bonus_paise,
        'new_paid_balance_paise', v_after_paid,
        'new_promotional_balance_paise', v_after_promo,
        'new_total_balance_paise', v_after_paid + v_after_promo
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- Function 3: Create POS Order Atomically with Wallet Deduction
-- Priority: Promotional credit consumed first; remaining from paid credit.
CREATE OR REPLACE FUNCTION public.create_pos_order_fn(
    p_customer_id UUID,
    p_items JSONB, -- Array of { menu_item_id, quantity }
    p_payment_method TEXT, -- 'wallet', 'cash', 'upi', 'card'
    p_staff_id UUID,
    p_idempotency_key TEXT DEFAULT NULL,
    p_notes TEXT DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
    v_wallet RECORD;
    v_order_id UUID;
    v_item JSONB;
    v_menu_item RECORD;
    v_total_amount_paise BIGINT := 0;
    v_promo_deduct BIGINT := 0;
    v_paid_deduct BIGINT := 0;
    v_before_paid BIGINT := 0;
    v_before_promo BIGINT := 0;
    v_after_paid BIGINT := 0;
    v_after_promo BIGINT := 0;
    v_order_num TEXT;
    v_invoice_num TEXT;
    v_seq_num BIGINT;
    v_item_qty INT;
    v_item_subtotal BIGINT;
BEGIN
    -- Check idempotency
    IF p_idempotency_key IS NOT NULL THEN
        IF EXISTS (SELECT 1 FROM public.orders WHERE idempotency_key = p_idempotency_key) THEN
            RAISE EXCEPTION 'DUPLICATE_ORDER: This order idempotency key has already been submitted.';
        END IF;
    END IF;

    -- Validate items array
    IF jsonb_array_length(p_items) = 0 THEN
        RAISE EXCEPTION 'EMPTY_CART: Order must contain at least one item.';
    END IF;

    -- Calculate total order amount by verifying each menu item from database
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        v_item_qty := (v_item->>'quantity')::INT;
        IF v_item_qty <= 0 THEN
            RAISE EXCEPTION 'INVALID_QUANTITY: Item quantity must be greater than zero.';
        END IF;

        SELECT * INTO v_menu_item FROM public.menu_items WHERE id = (v_item->>'menu_item_id')::UUID;
        IF NOT FOUND THEN
            RAISE EXCEPTION 'MENU_ITEM_NOT_FOUND: Product does not exist or has been removed.';
        END IF;

        IF NOT v_menu_item.is_available THEN
            RAISE EXCEPTION 'ITEM_UNAVAILABLE: "%" is currently marked unavailable.', v_menu_item.name;
        END IF;

        v_total_amount_paise := v_total_amount_paise + (v_menu_item.price_paise * v_item_qty);
    END LOOP;

    -- Generate sequential order and invoice numbers
    v_seq_num := EXTRACT(EPOCH FROM NOW())::BIGINT;
    v_order_num := CONCAT('ORD-', TO_CHAR(NOW(), 'YYYYMMDD'), '-', SUBSTRING(gen_random_uuid()::TEXT, 1, 4));
    v_invoice_num := CONCAT('INV-', TO_CHAR(NOW(), 'YYMM'), '-', LPAD((v_seq_num % 100000)::TEXT, 5, '0'));

    -- Process payment
    IF p_payment_method = 'wallet' THEN
        -- Lock wallet FOR UPDATE
        SELECT * INTO v_wallet FROM public.wallets WHERE customer_id = p_customer_id FOR UPDATE;
        IF NOT FOUND THEN
            RAISE EXCEPTION 'WALLET_NOT_FOUND: Customer does not have an active wallet.';
        END IF;

        v_before_promo := v_wallet.promotional_balance_paise;
        v_before_paid := v_wallet.paid_balance_paise;

        IF (v_before_promo + v_before_paid) < v_total_amount_paise THEN
            RAISE EXCEPTION 'INSUFFICIENT_WALLET_BALANCE: Available balance is ₹%, but order total is ₹%.',
                ((v_before_promo + v_before_paid)::NUMERIC / 100)::NUMERIC(10,2),
                (v_total_amount_paise::NUMERIC / 100)::NUMERIC(10,2);
        END IF;

        -- DEDUCTION PRIORITY: Promotional first!
        IF v_before_promo >= v_total_amount_paise THEN
            v_promo_deduct := v_total_amount_paise;
            v_paid_deduct := 0;
        ELSE
            v_promo_deduct := v_before_promo;
            v_paid_deduct := v_total_amount_paise - v_before_promo;
        END IF;

        v_after_promo := v_before_promo - v_promo_deduct;
        v_after_paid := v_before_paid - v_paid_deduct;

    ELSE
        -- Cash, UPI or Card order
        v_promo_deduct := 0;
        v_paid_deduct := 0;
    END IF;

    -- Insert Order
    INSERT INTO public.orders (
        order_number,
        invoice_number,
        customer_id,
        total_amount_paise,
        promo_paid_paise,
        direct_paid_paise,
        payment_method,
        order_status,
        idempotency_key,
        notes,
        created_by
    ) VALUES (
        v_order_num,
        v_invoice_num,
        p_customer_id,
        v_total_amount_paise,
        v_promo_deduct,
        v_paid_deduct,
        p_payment_method,
        'completed',
        p_idempotency_key,
        p_notes,
        p_staff_id
    ) RETURNING id INTO v_order_id;

    -- Insert Order Items with frozen snapshot
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        v_item_qty := (v_item->>'quantity')::INT;
        SELECT * INTO v_menu_item FROM public.menu_items WHERE id = (v_item->>'menu_item_id')::UUID;
        v_item_subtotal := v_menu_item.price_paise * v_item_qty;

        INSERT INTO public.order_items (
            order_id,
            menu_item_id,
            product_name,
            unit_price_paise,
            quantity,
            subtotal_paise,
            protein_grams,
            calories
        ) VALUES (
            v_order_id,
            v_menu_item.id,
            v_menu_item.name,
            v_menu_item.price_paise,
            v_item_qty,
            v_item_subtotal,
            v_menu_item.protein_grams * v_item_qty,
            v_menu_item.calories * v_item_qty
        );
    END LOOP;

    -- If Wallet was used, update wallet and record transaction ledger
    IF p_payment_method = 'wallet' THEN
        -- Insert Immutable Transaction Ledger Record
        INSERT INTO public.wallet_transactions (
            wallet_id,
            customer_id,
            order_id,
            type,
            promo_amount_paise,
            paid_amount_paise,
            total_amount_paise,
            balance_before_promo_paise,
            balance_before_paid_paise,
            balance_after_promo_paise,
            balance_after_paid_paise,
            idempotency_key,
            reference_note,
            created_by
        ) VALUES (
            v_wallet.id,
            p_customer_id,
            v_order_id,
            'order_debit',
            v_promo_deduct,
            v_paid_deduct,
            v_total_amount_paise,
            v_before_promo,
            v_before_paid,
            v_after_promo,
            v_after_paid,
            p_idempotency_key,
            CONCAT('Order POS #', v_order_num),
            p_staff_id
        );

        -- Update Wallet row
        UPDATE public.wallets
        SET paid_balance_paise = v_after_paid,
            promotional_balance_paise = v_after_promo,
            version = version + 1,
            updated_at = NOW()
        WHERE id = v_wallet.id;
    ELSE
        -- Record direct payment
        INSERT INTO public.payments (
            order_id,
            customer_id,
            amount_paise,
            payment_method,
            status
        ) VALUES (
            v_order_id,
            p_customer_id,
            v_total_amount_paise,
            p_payment_method,
            'completed'
        );
    END IF;

    RETURN jsonb_build_object(
        'success', true,
        'order_id', v_order_id,
        'order_number', v_order_num,
        'invoice_number', v_invoice_num,
        'total_amount_paise', v_total_amount_paise,
        'promo_deduct_paise', v_promo_deduct,
        'paid_deduct_paise', v_paid_deduct,
        'remaining_promo_paise', v_after_promo,
        'remaining_paid_paise', v_after_paid,
        'remaining_total_paise', v_after_promo + v_after_paid
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- Function 4: Refund Order Atomically
CREATE OR REPLACE FUNCTION public.refund_pos_order_fn(
    p_order_id UUID,
    p_reason TEXT,
    p_staff_id UUID
)
RETURNS JSONB AS $$
DECLARE
    v_order RECORD;
    v_wallet RECORD;
    v_before_paid BIGINT;
    v_before_promo BIGINT;
    v_after_paid BIGINT;
    v_after_promo BIGINT;
    v_refund_id UUID;
BEGIN
    SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'ORDER_NOT_FOUND: Order does not exist.';
    END IF;

    IF v_order.order_status = 'refunded' THEN
        RAISE EXCEPTION 'ORDER_ALREADY_REFUNDED: Order has already been refunded.';
    END IF;

    -- If paid via wallet, restore exact balances
    IF v_order.payment_method = 'wallet' THEN
        SELECT * INTO v_wallet FROM public.wallets WHERE customer_id = v_order.customer_id FOR UPDATE;
        
        v_before_promo := v_wallet.promotional_balance_paise;
        v_before_paid := v_wallet.paid_balance_paise;
        v_after_promo := v_before_promo + v_order.promo_paid_paise;
        v_after_paid := v_before_paid + v_order.direct_paid_paise;

        -- Insert Compensating Ledger Record
        INSERT INTO public.wallet_transactions (
            wallet_id,
            customer_id,
            order_id,
            type,
            promo_amount_paise,
            paid_amount_paise,
            total_amount_paise,
            balance_before_promo_paise,
            balance_before_paid_paise,
            balance_after_promo_paise,
            balance_after_paid_paise,
            reference_note,
            created_by
        ) VALUES (
            v_wallet.id,
            v_order.customer_id,
            p_order_id,
            'refund_credit',
            v_order.promo_paid_paise,
            v_order.direct_paid_paise,
            v_order.total_amount_paise,
            v_before_promo,
            v_before_paid,
            v_after_promo,
            v_after_paid,
            CONCAT('Refund for Order #', v_order.order_number, ': ', p_reason),
            p_staff_id
        );

        -- Update Wallet
        UPDATE public.wallets
        SET paid_balance_paise = v_after_paid,
            promotional_balance_paise = v_after_promo,
            version = version + 1,
            updated_at = NOW()
        WHERE id = v_wallet.id;
    END IF;

    -- Mark order refunded
    UPDATE public.orders
    SET order_status = 'refunded'
    WHERE id = p_order_id;

    -- Insert Refund Record
    INSERT INTO public.refunds (
        order_id,
        customer_id,
        amount_paise,
        promo_refund_paise,
        paid_refund_paise,
        reason,
        status,
        created_by
    ) VALUES (
        p_order_id,
        v_order.customer_id,
        v_order.total_amount_paise,
        v_order.promo_paid_paise,
        v_order.direct_paid_paise,
        p_reason,
        'completed',
        p_staff_id
    ) RETURNING id INTO v_refund_id;

    RETURN jsonb_build_object(
        'success', true,
        'refund_id', v_refund_id,
        'order_id', p_order_id,
        'amount_refunded_paise', v_order.total_amount_paise,
        'promo_refunded_paise', v_order.promo_paid_paise,
        'paid_refunded_paise', v_order.direct_paid_paise
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- Function 5: Reconcile Wallet Ledger Integrity
CREATE OR REPLACE FUNCTION public.reconcile_wallet_fn(p_customer_id UUID)
RETURNS JSONB AS $$
DECLARE
    v_wallet RECORD;
    v_calc_paid BIGINT := 0;
    v_calc_promo BIGINT := 0;
    v_tx RECORD;
BEGIN
    SELECT * INTO v_wallet FROM public.wallets WHERE customer_id = p_customer_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Customer wallet not found';
    END IF;

    -- Sum credits and debits from ledger
    FOR v_tx IN SELECT * FROM public.wallet_transactions WHERE customer_id = p_customer_id ORDER BY created_at ASC
    LOOP
        IF v_tx.type IN ('paid_credit', 'manual_credit') THEN
            v_calc_paid := v_calc_paid + v_tx.paid_amount_paise;
        ELSIF v_tx.type = 'bonus_credit' THEN
            v_calc_promo := v_calc_promo + v_tx.promo_amount_paise;
        ELSIF v_tx.type = 'order_debit' THEN
            v_calc_promo := v_calc_promo - v_tx.promo_amount_paise;
            v_calc_paid := v_calc_paid - v_tx.paid_amount_paise;
        ELSIF v_tx.type = 'refund_credit' THEN
            v_calc_promo := v_calc_promo + v_tx.promo_amount_paise;
            v_calc_paid := v_calc_paid + v_tx.paid_amount_paise;
        ELSIF v_tx.type = 'manual_debit' THEN
            v_calc_paid := v_calc_paid - v_tx.paid_amount_paise;
            v_calc_promo := v_calc_promo - v_tx.promo_amount_paise;
        END IF;
    END LOOP;

    RETURN jsonb_build_object(
        'reconciled', (v_wallet.paid_balance_paise = v_calc_paid AND v_wallet.promotional_balance_paise = v_calc_promo),
        'stored_paid_paise', v_wallet.paid_balance_paise,
        'ledger_paid_paise', v_calc_paid,
        'stored_promo_paise', v_wallet.promotional_balance_paise,
        'ledger_promo_paise', v_calc_promo,
        'difference_paise', (v_wallet.total_balance_paise - (v_calc_paid + v_calc_promo))
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

