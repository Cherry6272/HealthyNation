import {
  Customer,
  MenuItem,
  MenuCategory,
  Order,
  OrderItem,
  PaymentMethod,
  Refund,
  Subscription,
  SubscriptionPlan,
  Wallet,
  WalletTransaction,
  WhatsAppLog,
  AppSettings,
} from '../types/database';
import {
  INITIAL_APP_SETTINGS,
  INITIAL_CATEGORIES,
  INITIAL_CUSTOMERS,
  INITIAL_MENU_ITEMS,
  INITIAL_PLANS,
  INITIAL_WALLETS,
} from './mockData';
import { generateCustomerQrToken } from '../utils/qr';
import { normalizePhone } from '../utils/phone';

// Keys for LocalStorage
const STORAGE_KEYS = {
  SETTINGS: 'hn_app_settings',
  PLANS: 'hn_subscription_plans',
  CATEGORIES: 'hn_menu_categories',
  MENU_ITEMS: 'hn_menu_items',
  CUSTOMERS: 'hn_customers',
  WALLETS: 'hn_wallets',
  SUBSCRIPTIONS: 'hn_subscriptions',
  ORDERS: 'hn_orders',
  ORDER_ITEMS: 'hn_order_items',
  TRANSACTIONS: 'hn_wallet_transactions',
  REFUNDS: 'hn_refunds',
  WHATSAPP_LOGS: 'hn_whatsapp_logs',
};

const inMemoryStorage: Record<string, string> = {};

function getStorage<T>(key: string, fallback: T): T {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(key);
      if (!raw) {
        localStorage.setItem(key, JSON.stringify(fallback));
        return fallback;
      }
      return JSON.parse(raw);
    } else {
      const raw = inMemoryStorage[key];
      if (!raw) {
        inMemoryStorage[key] = JSON.stringify(fallback);
        return fallback;
      }
      return JSON.parse(raw);
    }
  } catch (err) {
    return fallback;
  }
}

function setStorage<T>(key: string, value: T): void {
  try {
    const serialized = JSON.stringify(value);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, serialized);
    }
    inMemoryStorage[key] = serialized;
  } catch (err) {}
}

export function resetStore(): void {
  for (const k of Object.keys(inMemoryStorage)) {
    delete inMemoryStorage[k];
  }
  if (typeof localStorage !== 'undefined') {
    localStorage.clear();
  }
}

// Storage Engine Class
class LocalDataStore {
  // --- APP SETTINGS ---
  getSettings(): AppSettings {
    return getStorage<AppSettings>(STORAGE_KEYS.SETTINGS, INITIAL_APP_SETTINGS);
  }

  updateSettings(updates: Partial<AppSettings>): AppSettings {
    const current = this.getSettings();
    const updated = { ...current, ...updates };
    setStorage(STORAGE_KEYS.SETTINGS, updated);
    return updated;
  }

  // --- SUBSCRIPTION PLANS ---
  getPlans(): SubscriptionPlan[] {
    return getStorage<SubscriptionPlan[]>(STORAGE_KEYS.PLANS, INITIAL_PLANS);
  }

  savePlan(plan: Omit<SubscriptionPlan, 'id' | 'totalCreditPaise'> & { id?: string }): SubscriptionPlan {
    const plans = this.getPlans();
    const totalCreditPaise = plan.pricePaise + plan.bonusPaise;

    if (plan.id) {
      // Update
      const index = plans.findIndex((p) => p.id === plan.id);
      if (index === -1) throw new Error('Plan not found');
      const updated: SubscriptionPlan = {
        ...plans[index],
        ...plan,
        totalCreditPaise,
      };
      plans[index] = updated;
      setStorage(STORAGE_KEYS.PLANS, plans);
      return updated;
    } else {
      // Create
      const newPlan: SubscriptionPlan = {
        ...plan,
        id: `plan_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        totalCreditPaise,
        createdAt: new Date().toISOString(),
      };
      plans.push(newPlan);
      setStorage(STORAGE_KEYS.PLANS, plans);
      return newPlan;
    }
  }

  togglePlanStatus(id: string): SubscriptionPlan {
    const plans = this.getPlans();
    const plan = plans.find((p) => p.id === id);
    if (!plan) throw new Error('Plan not found');
    plan.isActive = !plan.isActive;
    setStorage(STORAGE_KEYS.PLANS, plans);
    return plan;
  }

  // --- MENU CATEGORIES & ITEMS ---
  getCategories(): MenuCategory[] {
    return getStorage<MenuCategory[]>(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
  }

  saveCategory(cat: Omit<MenuCategory, 'id'> & { id?: string }): MenuCategory {
    const categories = this.getCategories();
    if (cat.id) {
      const idx = categories.findIndex((c) => c.id === cat.id);
      if (idx === -1) throw new Error('Category not found');
      categories[idx] = { ...categories[idx], ...cat };
      setStorage(STORAGE_KEYS.CATEGORIES, categories);
      return categories[idx];
    } else {
      const newCat: MenuCategory = {
        ...cat,
        id: `cat_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      };
      categories.push(newCat);
      setStorage(STORAGE_KEYS.CATEGORIES, categories);
      return newCat;
    }
  }

  getMenuItems(): MenuItem[] {
    return getStorage<MenuItem[]>(STORAGE_KEYS.MENU_ITEMS, INITIAL_MENU_ITEMS);
  }

  saveMenuItem(item: Omit<MenuItem, 'id'> & { id?: string }): MenuItem {
    const items = this.getMenuItems();
    if (item.id) {
      const idx = items.findIndex((i) => i.id === item.id);
      if (idx === -1) throw new Error('Menu item not found');
      items[idx] = { ...items[idx], ...item };
      setStorage(STORAGE_KEYS.MENU_ITEMS, items);
      return items[idx];
    } else {
      const newItem: MenuItem = {
        ...item,
        id: `m_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      };
      items.push(newItem);
      setStorage(STORAGE_KEYS.MENU_ITEMS, items);
      return newItem;
    }
  }

  toggleMenuItemAvailability(id: string): MenuItem {
    const items = this.getMenuItems();
    const item = items.find((i) => i.id === id);
    if (!item) throw new Error('Menu item not found');
    item.isAvailable = !item.isAvailable;
    setStorage(STORAGE_KEYS.MENU_ITEMS, items);
    return item;
  }

  // --- CUSTOMERS ---
  getCustomers(): Customer[] {
    return getStorage<Customer[]>(STORAGE_KEYS.CUSTOMERS, INITIAL_CUSTOMERS);
  }

  getCustomerById(id: string): Customer | undefined {
    return this.getCustomers().find((c) => c.id === id);
  }

  getCustomerByPhone(phone: string): Customer | undefined {
    const norm = normalizePhone(phone);
    return this.getCustomers().find((c) => normalizePhone(c.phone) === norm);
  }

  getCustomerByQrToken(token: string): Customer | undefined {
    return this.getCustomers().find((c) => c.qrToken === token);
  }

  searchCustomers(query: string): Customer[] {
    if (!query.trim()) return this.getCustomers();
    const q = query.toLowerCase().trim();
    const normQ = normalizePhone(query);
    return this.getCustomers().filter(
      (c) =>
        c.fullName.toLowerCase().includes(q) ||
        (normQ && normalizePhone(c.phone).includes(normQ)) ||
        c.customerCode.toLowerCase().includes(q)
    );
  }

  registerCustomer(data: {
    fullName: string;
    phone: string;
    email?: string;
    notes?: string;
    whatsappConsent?: boolean;
  }): Customer {
    const normalized = normalizePhone(data.phone);
    if (this.getCustomerByPhone(normalized)) {
      throw new Error(`A customer with phone number ${data.phone} already exists.`);
    }

    const customers = this.getCustomers();
    const nextCodeNum = 1001 + customers.length;
    const customerCode = `CUST-${nextCodeNum}`;
    const id = `cust_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const qrToken = generateCustomerQrToken(customerCode, id);

    const newCustomer: Customer = {
      id,
      customerCode,
      fullName: data.fullName.trim(),
      phone: normalized,
      email: data.email?.trim() || undefined,
      notes: data.notes?.trim() || undefined,
      whatsappConsent: data.whatsappConsent !== false,
      status: 'active',
      qrToken,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    customers.unshift(newCustomer);
    setStorage(STORAGE_KEYS.CUSTOMERS, customers);

    // Automatically initialize empty wallet
    this.getWallet(id);

    return newCustomer;
  }

  updateCustomer(id: string, updates: Partial<Customer>): Customer {
    const customers = this.getCustomers();
    const idx = customers.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error('Customer not found');

    if (updates.phone) {
      const normalized = normalizePhone(updates.phone);
      const existing = this.getCustomerByPhone(normalized);
      if (existing && existing.id !== id) {
        throw new Error(`Phone number ${updates.phone} is already registered to another customer.`);
      }
      updates.phone = normalized;
    }

    customers[idx] = {
      ...customers[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    setStorage(STORAGE_KEYS.CUSTOMERS, customers);
    return customers[idx];
  }

  // --- WALLETS ---
  getWallets(): Wallet[] {
    return getStorage<Wallet[]>(STORAGE_KEYS.WALLETS, INITIAL_WALLETS);
  }

  getWallet(customerId: string): Wallet {
    const wallets = this.getWallets();
    let wallet = wallets.find((w) => w.customerId === customerId);
    if (!wallet) {
      wallet = {
        id: `wallet_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        customerId,
        paidBalancePaise: 0,
        promotionalBalancePaise: 0,
        totalBalancePaise: 0,
        version: 1,
        updatedAt: new Date().toISOString(),
      };
      wallets.push(wallet);
      setStorage(STORAGE_KEYS.WALLETS, wallets);
    }
    return wallet;
  }

  // --- TRANSACTIONS LEDGER ---
  getTransactions(customerId?: string): WalletTransaction[] {
    const all = getStorage<WalletTransaction[]>(STORAGE_KEYS.TRANSACTIONS, []);
    if (customerId) {
      return all.filter((t) => t.customerId === customerId);
    }
    return all.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // --- SUBSCRIPTIONS ---
  getSubscriptions(customerId?: string): Subscription[] {
    const all = getStorage<Subscription[]>(STORAGE_KEYS.SUBSCRIPTIONS, []);
    if (customerId) {
      return all.filter((s) => s.customerId === customerId);
    }
    return all.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  /**
   * ACTIVATE SUBSCRIPTION
   * Atomically adds paid credit and bonus credit to customer wallet.
   * Logs separate ledger entries and records payment.
   */
  activateSubscription(params: {
    customerId: string;
    planId: string;
    paymentMethod: PaymentMethod;
    paymentRef?: string;
    staffId?: string;
    idempotencyKey?: string;
  }): { subscription: Subscription; wallet: Wallet } {
    const { customerId, planId, paymentMethod, paymentRef, staffId, idempotencyKey } = params;

    // Idempotency check
    if (idempotencyKey) {
      const existingTx = this.getTransactions().find((t) => t.idempotencyKey === idempotencyKey);
      if (existingTx) {
        throw new Error('This subscription activation has already been processed.');
      }
    }

    const plan = this.getPlans().find((p) => p.id === planId && p.isActive);
    if (!plan) throw new Error('Selected subscription plan does not exist or is inactive.');

    const customer = this.getCustomerById(customerId);
    if (!customer) throw new Error('Customer not found.');

    const wallets = this.getWallets();
    let wallet = wallets.find((w) => w.customerId === customerId);
    if (!wallet) {
      wallet = this.getWallet(customerId);
    }

    const beforePaid = wallet.paidBalancePaise;
    const beforePromo = wallet.promotionalBalancePaise;
    const afterPaid = beforePaid + plan.pricePaise;
    const afterPromo = beforePromo + plan.bonusPaise;

    // Create Subscription record
    const subId = `sub_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const newSub: Subscription = {
      id: subId,
      customerId,
      planId: plan.id,
      planName: plan.name,
      paidAmountPaise: plan.pricePaise,
      bonusAmountPaise: plan.bonusPaise,
      totalCreditPaise: plan.pricePaise + plan.bonusPaise,
      paymentMethod,
      paymentRef,
      activatedBy: staffId,
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    const subs = this.getSubscriptions();
    subs.unshift(newSub);
    setStorage(STORAGE_KEYS.SUBSCRIPTIONS, subs);

    // Create Ledger entries
    const txs = this.getTransactions();
    const paidTx: WalletTransaction = {
      id: `tx_${Date.now()}_paid`,
      walletId: wallet.id,
      customerId,
      subscriptionId: subId,
      type: 'paid_credit',
      promoAmountPaise: 0,
      paidAmountPaise: plan.pricePaise,
      totalAmountPaise: plan.pricePaise,
      balanceBeforePromoPaise: beforePromo,
      balanceBeforePaidPaise: beforePaid,
      balanceAfterPromoPaise: beforePromo,
      balanceAfterPaidPaise: afterPaid,
      idempotencyKey,
      referenceNote: `Subscription Activation: ${plan.name} (Paid Credit)`,
      createdBy: staffId,
      createdAt: new Date().toISOString(),
    };
    txs.unshift(paidTx);

    if (plan.bonusPaise > 0) {
      const bonusTx: WalletTransaction = {
        id: `tx_${Date.now()}_bonus`,
        walletId: wallet.id,
        customerId,
        subscriptionId: subId,
        type: 'bonus_credit',
        promoAmountPaise: plan.bonusPaise,
        paidAmountPaise: 0,
        totalAmountPaise: plan.bonusPaise,
        balanceBeforePromoPaise: beforePromo,
        balanceBeforePaidPaise: afterPaid,
        balanceAfterPromoPaise: afterPromo,
        balanceAfterPaidPaise: afterPaid,
        idempotencyKey: idempotencyKey ? `${idempotencyKey}-bonus` : undefined,
        referenceNote: `Subscription Activation: ${plan.name} (Promotional Bonus)`,
        createdBy: staffId,
        createdAt: new Date().toISOString(),
      };
      txs.unshift(bonusTx);
    }
    setStorage(STORAGE_KEYS.TRANSACTIONS, txs);

    // Update wallet
    wallet.paidBalancePaise = afterPaid;
    wallet.promotionalBalancePaise = afterPromo;
    wallet.totalBalancePaise = afterPaid + afterPromo;
    wallet.version += 1;
    wallet.updatedAt = new Date().toISOString();
    setStorage(STORAGE_KEYS.WALLETS, wallets);

    return { subscription: newSub, wallet };
  }

  // --- ORDERS ---
  getOrders(): Order[] {
    const orders = getStorage<Order[]>(STORAGE_KEYS.ORDERS, []);
    return orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  getOrderById(id: string): Order | undefined {
    return this.getOrders().find((o) => o.id === id);
  }

  getOrderItems(orderId: string): OrderItem[] {
    const all = getStorage<OrderItem[]>(STORAGE_KEYS.ORDER_ITEMS, []);
    return all.filter((it) => it.orderId === orderId);
  }

  /**
   * CREATE POS ORDER
   * Atomic wallet deduction.
   * Priority:
   * 1. Promotional credit consumed FIRST.
   * 2. Remaining amount deducted from Paid credit.
   */
  createPosOrder(params: {
    customerId: string;
    items: Array<{ menuItemId: string; quantity: number }>;
    paymentMethod: PaymentMethod;
    staffId?: string;
    idempotencyKey?: string;
    notes?: string;
  }): { order: Order; items: OrderItem[]; wallet?: Wallet; prevBalancePaise: number } {
    const { customerId, items, paymentMethod, staffId, idempotencyKey, notes } = params;

    if (idempotencyKey) {
      const existing = this.getOrders().find((o) => o.idempotencyKey === idempotencyKey);
      if (existing) throw new Error('This order has already been submitted.');
    }

    if (!items || items.length === 0) {
      throw new Error('Cart is empty.');
    }

    const customer = this.getCustomerById(customerId);
    if (!customer) throw new Error('Customer not found.');

    const menuItems = this.getMenuItems();
    let totalAmountPaise = 0;
    const resolvedOrderItems: Array<Omit<OrderItem, 'id' | 'orderId'>> = [];

    for (const entry of items) {
      const menuItem = menuItems.find((m) => m.id === entry.menuItemId);
      if (!menuItem) throw new Error(`Product ID ${entry.menuItemId} not found.`);
      if (!menuItem.isAvailable) throw new Error(`"${menuItem.name}" is currently unavailable.`);
      if (entry.quantity <= 0) throw new Error('Invalid quantity.');

      const subtotalPaise = menuItem.pricePaise * entry.quantity;
      totalAmountPaise += subtotalPaise;

      resolvedOrderItems.push({
        menuItemId: menuItem.id,
        productName: menuItem.name,
        unitPricePaise: menuItem.pricePaise,
        quantity: entry.quantity,
        subtotalPaise,
        proteinGrams: menuItem.proteinGrams * entry.quantity,
        calories: menuItem.calories * entry.quantity,
      });
    }

    const orderId = `ord_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    const orderNumber = `ORD-${dateStr}-${Math.floor(1000 + Math.random() * 9000)}`;
    const invoiceNumber = `INV-${dateStr.slice(2, 6)}-${Math.floor(10000 + Math.random() * 90000)}`;

    let promoDeduct = 0;
    let paidDeduct = 0;
    let wallet = this.getWallet(customerId);
    const prevBalancePaise = wallet.totalBalancePaise;

    if (paymentMethod === 'wallet') {
      const beforePromo = wallet.promotionalBalancePaise;
      const beforePaid = wallet.paidBalancePaise;
      const totalAvailable = beforePromo + beforePaid;

      if (totalAvailable < totalAmountPaise) {
        throw new Error(
          `Insufficient wallet balance. Total required is ₹${(totalAmountPaise / 100).toFixed(2)}, but available balance is ₹${(totalAvailable / 100).toFixed(2)}.`
        );
      }

      // DEDUCTION PRIORITY: Promotional first!
      if (beforePromo >= totalAmountPaise) {
        promoDeduct = totalAmountPaise;
        paidDeduct = 0;
      } else {
        promoDeduct = beforePromo;
        paidDeduct = totalAmountPaise - beforePromo;
      }

      const afterPromo = beforePromo - promoDeduct;
      const afterPaid = beforePaid - paidDeduct;

      // Update Wallet
      const wallets = this.getWallets();
      const wIdx = wallets.findIndex((w) => w.customerId === customerId);
      wallet = {
        ...wallet,
        promotionalBalancePaise: afterPromo,
        paidBalancePaise: afterPaid,
        totalBalancePaise: afterPromo + afterPaid,
        version: wallet.version + 1,
        updatedAt: now.toISOString(),
      };
      wallets[wIdx] = wallet;
      setStorage(STORAGE_KEYS.WALLETS, wallets);

      // Ledger entry
      const txs = this.getTransactions();
      const ledgerEntry: WalletTransaction = {
        id: `tx_${Date.now()}_debit`,
        walletId: wallet.id,
        customerId,
        orderId,
        type: 'order_debit',
        promoAmountPaise: promoDeduct,
        paidAmountPaise: paidDeduct,
        totalAmountPaise,
        balanceBeforePromoPaise: beforePromo,
        balanceBeforePaidPaise: beforePaid,
        balanceAfterPromoPaise: afterPromo,
        balanceAfterPaidPaise: afterPaid,
        idempotencyKey,
        referenceNote: `Order POS #${orderNumber}`,
        createdBy: staffId,
        createdAt: now.toISOString(),
      };
      txs.unshift(ledgerEntry);
      setStorage(STORAGE_KEYS.TRANSACTIONS, txs);
    }

    // Insert Order
    const newOrder: Order = {
      id: orderId,
      orderNumber,
      invoiceNumber,
      customerId,
      customerName: customer.fullName,
      customerPhone: customer.phone,
      totalAmountPaise,
      promoPaidPaise: promoDeduct,
      directPaidPaise: paidDeduct,
      paymentMethod,
      orderStatus: 'completed',
      idempotencyKey,
      notes,
      createdBy: staffId,
      createdAt: now.toISOString(),
    };

    const orders = this.getOrders();
    orders.unshift(newOrder);
    setStorage(STORAGE_KEYS.ORDERS, orders);

    // Insert Order Items
    const allItems = getStorage<OrderItem[]>(STORAGE_KEYS.ORDER_ITEMS, []);
    const createdItems: OrderItem[] = resolvedOrderItems.map((item, idx) => ({
      ...item,
      id: `oi_${Date.now()}_${idx}`,
      orderId,
    }));
    allItems.push(...createdItems);
    setStorage(STORAGE_KEYS.ORDER_ITEMS, allItems);

    return {
      order: newOrder,
      items: createdItems,
      wallet: paymentMethod === 'wallet' ? wallet : undefined,
      prevBalancePaise,
    };
  }

  /**
   * REFUND ORDER
   * Reimburses wallet with exact promo and paid amounts previously consumed.
   */
  refundOrder(params: {
    orderId: string;
    reason: string;
    staffId?: string;
  }): { refund: Refund; order: Order; wallet?: Wallet } {
    const { orderId, reason, staffId } = params;
    const orders = this.getOrders();
    const order = orders.find((o) => o.id === orderId);
    if (!order) throw new Error('Order not found.');
    if (order.orderStatus === 'refunded') throw new Error('Order has already been refunded.');

    let wallet: Wallet | undefined;
    if (order.paymentMethod === 'wallet') {
      wallet = this.getWallet(order.customerId);
      const beforePromo = wallet.promotionalBalancePaise;
      const beforePaid = wallet.paidBalancePaise;
      const afterPromo = beforePromo + order.promoPaidPaise;
      const afterPaid = beforePaid + order.directPaidPaise;

      // Update wallet
      const wallets = this.getWallets();
      const wIdx = wallets.findIndex((w) => w.customerId === order.customerId);
      wallet = {
        ...wallet,
        promotionalBalancePaise: afterPromo,
        paidBalancePaise: afterPaid,
        totalBalancePaise: afterPromo + afterPaid,
        version: wallet.version + 1,
        updatedAt: new Date().toISOString(),
      };
      wallets[wIdx] = wallet;
      setStorage(STORAGE_KEYS.WALLETS, wallets);

      // Ledger entry
      const txs = this.getTransactions();
      const refundTx: WalletTransaction = {
        id: `tx_${Date.now()}_refund`,
        walletId: wallet.id,
        customerId: order.customerId,
        orderId,
        type: 'refund_credit',
        promoAmountPaise: order.promoPaidPaise,
        paidAmountPaise: order.directPaidPaise,
        totalAmountPaise: order.totalAmountPaise,
        balanceBeforePromoPaise: beforePromo,
        balanceBeforePaidPaise: beforePaid,
        balanceAfterPromoPaise: afterPromo,
        balanceAfterPaidPaise: afterPaid,
        referenceNote: `Refund for Order #${order.orderNumber}: ${reason}`,
        createdBy: staffId,
        createdAt: new Date().toISOString(),
      };
      txs.unshift(refundTx);
      setStorage(STORAGE_KEYS.TRANSACTIONS, txs);
    }

    // Mark order refunded
    order.orderStatus = 'refunded';
    setStorage(STORAGE_KEYS.ORDERS, orders);

    // Record refund
    const refund: Refund = {
      id: `ref_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      orderId,
      customerId: order.customerId,
      amountPaise: order.totalAmountPaise,
      promoRefundPaise: order.promoPaidPaise,
      paidRefundPaise: order.directPaidPaise,
      reason,
      status: 'completed',
      createdBy: staffId,
      createdAt: new Date().toISOString(),
    };

    const refunds = getStorage<Refund[]>(STORAGE_KEYS.REFUNDS, []);
    refunds.unshift(refund);
    setStorage(STORAGE_KEYS.REFUNDS, refunds);

    return { refund, order, wallet };
  }

  /**
   * RECONCILE WALLET INTEGRITY
   */
  reconcileWallet(customerId: string) {
    const wallet = this.getWallet(customerId);
    const txs = this.getTransactions(customerId).sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    let calcPaid = 0;
    let calcPromo = 0;

    for (const tx of txs) {
      if (tx.type === 'paid_credit' || tx.type === 'manual_credit') {
        calcPaid += tx.paidAmountPaise;
      } else if (tx.type === 'bonus_credit') {
        calcPromo += tx.promoAmountPaise;
      } else if (tx.type === 'order_debit') {
        calcPromo -= tx.promoAmountPaise;
        calcPaid -= tx.paidAmountPaise;
      } else if (tx.type === 'refund_credit') {
        calcPromo += tx.promoAmountPaise;
        calcPaid += tx.paidAmountPaise;
      } else if (tx.type === 'manual_debit') {
        calcPaid -= tx.paidAmountPaise;
        calcPromo -= tx.promoAmountPaise;
      }
    }

    const matches =
      wallet.paidBalancePaise === calcPaid && wallet.promotionalBalancePaise === calcPromo;

    return {
      reconciled: matches,
      storedPaidPaise: wallet.paidBalancePaise,
      ledgerPaidPaise: calcPaid,
      storedPromoPaise: wallet.promotionalBalancePaise,
      ledgerPromoPaise: calcPromo,
      storedTotalPaise: wallet.totalBalancePaise,
      ledgerTotalPaise: calcPaid + calcPromo,
      differencePaise: wallet.totalBalancePaise - (calcPaid + calcPromo),
    };
  }

  // --- WHATSAPP LOGS ---
  getWhatsAppLogs(): WhatsAppLog[] {
    return getStorage<WhatsAppLog[]>(STORAGE_KEYS.WHATSAPP_LOGS, []);
  }

  logWhatsAppMessage(data: Omit<WhatsAppLog, 'id' | 'createdAt'>): WhatsAppLog {
    const logs = this.getWhatsAppLogs();
    const newLog: WhatsAppLog = {
      ...data,
      id: `walog_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    logs.unshift(newLog);
    setStorage(STORAGE_KEYS.WHATSAPP_LOGS, logs);
    return newLog;
  }

  confirmWhatsAppSent(id: string): WhatsAppLog {
    const logs = this.getWhatsAppLogs();
    const log = logs.find((l) => l.id === id);
    if (!log) throw new Error('WhatsApp log not found');
    log.status = 'sent';
    log.staffConfirmedAt = new Date().toISOString();
    setStorage(STORAGE_KEYS.WHATSAPP_LOGS, logs);
    return log;
  }
}

export const localStore = new LocalDataStore();
