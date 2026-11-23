import { describe, it, expect, beforeEach } from 'vitest';
import { localStore, resetStore } from '../lib/storage';
import { normalizePhone, isValidPhone } from '../utils/phone';
import {
  formatPaiseToInr,
  formatPaiseSimple,
  inrToPaise,
  paiseToRupees,
  calculateGstBreakdown,
} from '../utils/currency';
import {
  generateWhatsAppOrderUrl,
  generateWhatsAppSubscriptionUrl,
  generateWhatsAppRefundUrl,
} from '../utils/whatsapp';
import { generateCustomerQrToken } from '../utils/qr';

describe('Protein Café Digital Ecosystem Test Suite', () => {
  beforeEach(() => {
    resetStore();
  });

  describe('1. Phone Number Normalization & Validation', () => {
    it('normalizes 10-digit, +91, and spaced numbers accurately', () => {
      expect(normalizePhone('9876543210')).toBe('9876543210');
      expect(normalizePhone('+91 98765 43210')).toBe('9876543210');
      expect(normalizePhone('+91-98765-43210')).toBe('9876543210');
      expect(normalizePhone('09876543210')).toBe('9876543210');
    });

    it('validates authentic Indian 10-digit mobile numbers', () => {
      expect(isValidPhone('9876543210')).toBe(true);
      expect(isValidPhone('8765432109')).toBe(true);
      expect(isValidPhone('7876543210')).toBe(true);
      expect(isValidPhone('6876543210')).toBe(true);
      expect(isValidPhone('1234567890')).toBe(false); // Invalid starting digit
      expect(isValidPhone('98765')).toBe(false); // Too short
    });
  });

  describe('2. Currency & Integer Paise Math', () => {
    it('converts between rupees and integer paise without floating point error', () => {
      expect(inrToPaise(6000)).toBe(600000);
      expect(inrToPaise(700)).toBe(70000);
      expect(paiseToRupees(670000)).toBe(6700);
      expect(formatPaiseSimple(670000)).toBe('₹6,700');
    });

    it('calculates GST breakdown correctly for inclusive prices', () => {
      // 5% GST on ₹380 order: base = 380 / 1.05 = ~361.90, gst = ~18.10
      const gst = calculateGstBreakdown(38000, 5.0);
      expect(gst.basePaise + gst.gstPaise).toBe(38000);
      expect(gst.cgstPaise + gst.sgstPaise).toBe(gst.gstPaise);
      expect(gst.basePaise).toBe(36190);
      expect(gst.gstPaise).toBe(1810);
    });
  });

  describe('3. Customer Registration & Duplicate Prevention', () => {
    it('registers customer and initializes 0 balance wallet', () => {
      const customer = localStore.registerCustomer({
        fullName: 'Rahul Bose',
        phone: '9988776655',
        notes: 'Marathon runner',
      });

      expect(customer.id).toBeDefined();
      expect(customer.customerCode).toContain('CUST-');
      expect(customer.phone).toBe('9988776655');

      const wallet = localStore.getWallet(customer.id);
      expect(wallet.paidBalancePaise).toBe(0);
      expect(wallet.promotionalBalancePaise).toBe(0);
      expect(wallet.totalBalancePaise).toBe(0);
    });

    it('prevents duplicate customer registration with same phone number', () => {
      localStore.registerCustomer({
        fullName: 'Sameer Sen',
        phone: '9811122233',
      });

      expect(() => {
        localStore.registerCustomer({
          fullName: 'Sameer Duplicate',
          phone: '+91 98111 22233',
        });
      }).toThrow(/already exists/);
    });
  });

  describe('4. Subscription Activation & Bonus Calculation', () => {
    it('correctly credits ₹6,000 paid + ₹700 bonus = ₹6,700 usable balance', () => {
      const customer = localStore.registerCustomer({
        fullName: 'Karan Mehra',
        phone: '9123456780',
      });

      const plans = localStore.getPlans();
      const premiumPlan = plans.find((p) => p.name === 'Premium Athlete')!;
      expect(premiumPlan).toBeDefined();
      expect(premiumPlan.pricePaise).toBe(600000); // ₹6,000
      expect(premiumPlan.bonusPaise).toBe(70000); // ₹700
      expect(premiumPlan.totalCreditPaise).toBe(670000); // ₹6,700

      const result = localStore.activateSubscription({
        customerId: customer.id,
        planId: premiumPlan.id,
        paymentMethod: 'upi',
        paymentRef: 'UPI-TEST-123456',
      });

      expect(result.wallet.paidBalancePaise).toBe(600000);
      expect(result.wallet.promotionalBalancePaise).toBe(70000);
      expect(result.wallet.totalBalancePaise).toBe(670000);

      // Check transaction ledger records
      const txs = localStore.getTransactions(customer.id);
      expect(txs.length).toBe(2); // Paid credit + bonus credit
      const paidTx = txs.find((t) => t.type === 'paid_credit')!;
      const bonusTx = txs.find((t) => t.type === 'bonus_credit')!;
      expect(paidTx.paidAmountPaise).toBe(600000);
      expect(bonusTx.promoAmountPaise).toBe(70000);
    });

    it('supports multiple subscription purchases and carries forward balance', () => {
      const customer = localStore.registerCustomer({
        fullName: 'Pooja Hegde',
        phone: '9123456789',
      });

      const plans = localStore.getPlans();
      const starter = plans.find((p) => p.name === 'Starter Fuel')!; // ₹3,000 + ₹200 = ₹3,200
      const premium = plans.find((p) => p.name === 'Premium Athlete')!; // ₹6,000 + ₹700 = ₹6,700

      // First activation
      localStore.activateSubscription({
        customerId: customer.id,
        planId: starter.id,
        paymentMethod: 'cash',
      });

      // Second activation
      const result2 = localStore.activateSubscription({
        customerId: customer.id,
        planId: premium.id,
        paymentMethod: 'card',
      });

      expect(result2.wallet.paidBalancePaise).toBe(300000 + 600000); // ₹9,000
      expect(result2.wallet.promotionalBalancePaise).toBe(20000 + 70000); // ₹900
      expect(result2.wallet.totalBalancePaise).toBe(990000); // ₹9,900
    });
  });

  describe('5. Wallet Deduction Priority: Promotional First, Then Paid', () => {
    it('consumes promotional bonus first, and paid credit second', () => {
      const customer = localStore.registerCustomer({
        fullName: 'Aditya Roy',
        phone: '9234567890',
      });

      // Activate Premium Plan: ₹6,000 paid + ₹700 bonus
      const plans = localStore.getPlans();
      const premium = plans.find((p) => p.name === 'Premium Athlete')!;
      localStore.activateSubscription({
        customerId: customer.id,
        planId: premium.id,
        paymentMethod: 'upi',
      });

      const menu = localStore.getMenuItems();
      const chickenBowl = menu.find((m) => m.name.includes('BBQ Chicken Burrito Bowl'))!; // ₹380
      expect(chickenBowl.pricePaise).toBe(38000);

      // Order 1: ₹380 (Promotional balance is ₹700, so entire ₹380 deducted from Promo!)
      const order1 = localStore.createPosOrder({
        customerId: customer.id,
        items: [{ menuItemId: chickenBowl.id, quantity: 1 }],
        paymentMethod: 'wallet',
      });

      expect(order1.order.promoPaidPaise).toBe(38000);
      expect(order1.order.directPaidPaise).toBe(0);
      expect(order1.wallet?.promotionalBalancePaise).toBe(70000 - 38000); // ₹320 left in promo
      expect(order1.wallet?.paidBalancePaise).toBe(600000); // ₹6,000 intact!
      expect(order1.wallet?.totalBalancePaise).toBe(632000);

      // Order 2: 2 Chicken Bowls = ₹760
      // Available promo is ₹320. So promo consumes ₹320, remaining ₹440 deducted from paid!
      const order2 = localStore.createPosOrder({
        customerId: customer.id,
        items: [{ menuItemId: chickenBowl.id, quantity: 2 }],
        paymentMethod: 'wallet',
      });

      expect(order2.order.promoPaidPaise).toBe(32000); // All remaining promo
      expect(order2.order.directPaidPaise).toBe(44000); // Rest from paid
      expect(order2.wallet?.promotionalBalancePaise).toBe(0); // Promo exhausted
      expect(order2.wallet?.paidBalancePaise).toBe(600000 - 44000); // 556000 (₹5,560)
      expect(order2.wallet?.totalBalancePaise).toBe(556000);
    });

    it('rejects order if wallet balance is insufficient', () => {
      const customer = localStore.registerCustomer({
        fullName: 'Low Balance User',
        phone: '9345678901',
      });

      const menu = localStore.getMenuItems();
      const chickenBowl = menu[0];

      expect(() => {
        localStore.createPosOrder({
          customerId: customer.id,
          items: [{ menuItemId: chickenBowl.id, quantity: 1 }],
          paymentMethod: 'wallet',
        });
      }).toThrow(/Insufficient wallet balance/);
    });
  });

  describe('6. Compensating Refunds & Wallet Restoration', () => {
    it('restores exact promo and paid amounts when order is refunded', () => {
      const customer = localStore.registerCustomer({
        fullName: 'Refund User',
        phone: '9456789012',
      });

      const plans = localStore.getPlans();
      const premium = plans.find((p) => p.name === 'Premium Athlete')!;
      localStore.activateSubscription({
        customerId: customer.id,
        planId: premium.id,
        paymentMethod: 'cash',
      });

      const menu = localStore.getMenuItems();
      const chickenBowl = menu.find((m) => m.name.includes('BBQ Chicken Burrito Bowl'))!;

      // Order: 2 Bowls = ₹760 (320 promo + 440 paid)
      // First burn ₹380
      localStore.createPosOrder({
        customerId: customer.id,
        items: [{ menuItemId: chickenBowl.id, quantity: 1 }],
        paymentMethod: 'wallet',
      });

      // Second order: ₹760
      const order = localStore.createPosOrder({
        customerId: customer.id,
        items: [{ menuItemId: chickenBowl.id, quantity: 2 }],
        paymentMethod: 'wallet',
      });

      const balanceBeforeRefund = localStore.getWallet(customer.id);
      expect(balanceBeforeRefund.promotionalBalancePaise).toBe(0);
      expect(balanceBeforeRefund.paidBalancePaise).toBe(556000);

      // Refund the second order
      const refundResult = localStore.refundOrder({
        orderId: order.order.id,
        reason: 'Customer cancelled before preparation',
      });

      expect(refundResult.refund.promoRefundPaise).toBe(32000);
      expect(refundResult.refund.paidRefundPaise).toBe(44000);
      expect(refundResult.wallet?.promotionalBalancePaise).toBe(32000);
      expect(refundResult.wallet?.paidBalancePaise).toBe(600000);
      expect(refundResult.order.orderStatus).toBe('refunded');

      // Check reconciliation integrity
      const recon = localStore.reconcileWallet(customer.id);
      expect(recon.reconciled).toBe(true);
      expect(recon.differencePaise).toBe(0);
    });
  });

  describe('7. Safe QR Code Generation & WhatsApp URLs', () => {
    it('generates customer QR token without leaking phone numbers or balances', () => {
      const token = generateCustomerQrToken('CUST-1001', 'cust_12345_abcde');
      expect(token).toBe('HN_CUST_CUST-1001_cust_12345_a');
      expect(token).not.toContain('9876543210');
      expect(token).not.toContain('balance');
    });

    it('generates compliant, encoded WhatsApp Click-to-chat receipt URL', () => {
      const url = generateWhatsAppOrderUrl({
        phone: '9876543210',
        customerName: 'Vikram Malhotra',
        cafeName: 'Healthy Nation',
        orderNumber: 'ORD-20261123-1001',
        items: [{ name: 'BBQ Chicken Burrito Bowl', quantity: 1, subtotalPaise: 38000 }],
        totalPaise: 38000,
        previousBalancePaise: 670000,
        remainingBalancePaise: 632000,
      });

      expect(url).toContain('https://wa.me/919876543210');
      expect(url).toContain('text=');
      const decoded = decodeURIComponent(url);
      expect(decoded).toContain('Hello Vikram Malhotra!');
      expect(decoded).toContain('Healthy Nation');
      expect(decoded).toContain('*Total consumed:* ₹380');
      expect(decoded).toContain('*Remaining balance:* ₹6,320');
      expect(decoded).toContain('Keep eating healthy!');
    });

    it('generates compliant subscription activation WhatsApp URL', () => {
      const url = generateWhatsAppSubscriptionUrl({
        phone: '+91 98765 43210',
        customerName: 'Vikram Malhotra',
        cafeName: 'Healthy Nation',
        planName: 'Premium Athlete',
        paidPaise: 600000,
        bonusPaise: 70000,
        totalCreditPaise: 670000,
        newBalancePaise: 670000,
      });

      expect(url).toContain('https://wa.me/919876543210');
      const decoded = decodeURIComponent(url);
      expect(decoded).toContain('Premium Athlete');
      expect(decoded).toContain('Paid Amount: ₹6,000');
      expect(decoded).toContain('Promotional Bonus: +₹700');
      expect(decoded).toContain('Total Credit Added: ₹6,700');
      expect(decoded).toContain('Validity: Unlimited');
    });
  });
});
