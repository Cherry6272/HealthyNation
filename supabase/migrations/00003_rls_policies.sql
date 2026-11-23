-- Migration: 00003_rls_policies.sql
-- Row Level Security (RLS) Policies
-- Ensures public access is restricted to website menu and plans only.
-- Financial data, wallets, orders and customer records are protected.

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refunds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

-- Helper function: Is current user Admin?
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin' AND status = 'active'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function: Is current user Staff or Admin?
CREATE OR REPLACE FUNCTION public.is_staff_or_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role IN ('admin', 'staff') AND status = 'active'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 1. PROFILES
CREATE POLICY "Profiles read by staff/admin" ON public.profiles
    FOR SELECT TO authenticated USING (public.is_staff_or_admin());

CREATE POLICY "Profiles managed by admin only" ON public.profiles
    FOR ALL TO authenticated USING (public.is_admin());

-- 2. CUSTOMERS
CREATE POLICY "Customers viewable by staff/admin" ON public.customers
    FOR SELECT TO authenticated USING (public.is_staff_or_admin());

CREATE POLICY "Customers insert/update by staff/admin" ON public.customers
    FOR INSERT TO authenticated WITH CHECK (public.is_staff_or_admin());

CREATE POLICY "Customers update by staff/admin" ON public.customers
    FOR UPDATE TO authenticated USING (public.is_staff_or_admin());

-- 3. SUBSCRIPTION PLANS
-- Public can view active plans on the website
CREATE POLICY "Public read active subscription plans" ON public.subscription_plans
    FOR SELECT TO anon, authenticated USING (is_active = true);

-- Admin can manage subscription plans
CREATE POLICY "Admin manage subscription plans" ON public.subscription_plans
    FOR ALL TO authenticated USING (public.is_admin());

-- 4. SUBSCRIPTIONS
CREATE POLICY "Subscriptions viewable by staff/admin" ON public.subscriptions
    FOR SELECT TO authenticated USING (public.is_staff_or_admin());

CREATE POLICY "Subscriptions insert by staff/admin" ON public.subscriptions
    FOR INSERT TO authenticated WITH CHECK (public.is_staff_or_admin());

-- 5. WALLETS
-- Direct update/insert restricted; modifications happen through stored procedures
CREATE POLICY "Wallets viewable by staff/admin" ON public.wallets
    FOR SELECT TO authenticated USING (public.is_staff_or_admin());

-- 6. WALLET TRANSACTIONS
-- Immutable ledger: Read-only for staff/admin, inserts handled by SECURITY DEFINER functions
CREATE POLICY "Ledger viewable by staff/admin" ON public.wallet_transactions
    FOR SELECT TO authenticated USING (public.is_staff_or_admin());

-- 7. MENU CATEGORIES & ITEMS
-- Public read access for active items on website
CREATE POLICY "Public read active categories" ON public.menu_categories
    FOR SELECT TO anon, authenticated USING (is_active = true);

CREATE POLICY "Admin manage categories" ON public.menu_categories
    FOR ALL TO authenticated USING (public.is_admin());

CREATE POLICY "Public read available menu items" ON public.menu_items
    FOR SELECT TO anon, authenticated USING (is_available = true);

CREATE POLICY "Staff read all menu items" ON public.menu_items
    FOR SELECT TO authenticated USING (public.is_staff_or_admin());

CREATE POLICY "Admin manage menu items" ON public.menu_items
    FOR ALL TO authenticated USING (public.is_admin());

-- 8. ORDERS & ORDER ITEMS
CREATE POLICY "Orders read by staff/admin" ON public.orders
    FOR SELECT TO authenticated USING (public.is_staff_or_admin());

CREATE POLICY "Orders insert by staff/admin" ON public.orders
    FOR INSERT TO authenticated WITH CHECK (public.is_staff_or_admin());

CREATE POLICY "Order items read by staff/admin" ON public.order_items
    FOR SELECT TO authenticated USING (public.is_staff_or_admin());

CREATE POLICY "Order items insert by staff/admin" ON public.order_items
    FOR INSERT TO authenticated WITH CHECK (public.is_staff_or_admin());

-- 9. PAYMENTS & REFUNDS
CREATE POLICY "Payments viewable by staff/admin" ON public.payments
    FOR SELECT TO authenticated USING (public.is_staff_or_admin());

CREATE POLICY "Refunds viewable by staff/admin" ON public.refunds
    FOR SELECT TO authenticated USING (public.is_staff_or_admin());

CREATE POLICY "Admin manage refunds" ON public.refunds
    FOR ALL TO authenticated USING (public.is_admin());

-- 10. WHATSAPP LOGS
CREATE POLICY "WhatsApp logs read/insert by staff/admin" ON public.whatsapp_logs
    FOR ALL TO authenticated USING (public.is_staff_or_admin());

-- 11. APP SETTINGS
-- Public can read general brand settings
CREATE POLICY "Public read app settings" ON public.app_settings
    FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Admin update app settings" ON public.app_settings
    FOR ALL TO authenticated USING (public.is_admin());

