// Database and Business Types for Protein Café Ecosystem
// All currency is modeled in integer paise (1 INR = 100 Paise) to avoid floating-point math errors.

export type UserRole = 'admin' | 'staff';

export interface UserProfile {
  id: string;
  role: UserRole;
  fullName: string;
  email: string;
  phone?: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface Customer {
  id: string;
  customerCode: string;
  fullName: string;
  phone: string; // Normalized 10-digit or E.164
  email?: string;
  notes?: string;
  whatsappConsent: boolean;
  status: 'active' | 'inactive' | 'suspended';
  qrToken: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  pricePaise: number; // e.g. 600000 for ₹6,000
  bonusPaise: number; // e.g. 70000 for ₹700
  totalCreditPaise: number; // e.g. 670000 for ₹6,700
  validityType: 'unlimited';
  isActive: boolean;
  benefits: string[];
  displayOrder: number;
  createdAt?: string;
}

export type PaymentMethod = 'wallet' | 'cash' | 'upi' | 'card' | 'other';

export interface Subscription {
  id: string;
  customerId: string;
  planId: string;
  planName: string;
  paidAmountPaise: number;
  bonusAmountPaise: number;
  totalCreditPaise: number;
  paymentMethod: PaymentMethod;
  paymentRef?: string;
  activatedBy?: string;
  status: 'active' | 'consumed' | 'cancelled';
  createdAt: string;
}

export interface Wallet {
  id: string;
  customerId: string;
  paidBalancePaise: number;
  promotionalBalancePaise: number;
  totalBalancePaise: number;
  version: number;
  updatedAt: string;
}

export type TransactionType =
  | 'paid_credit'
  | 'bonus_credit'
  | 'order_debit'
  | 'refund_credit'
  | 'manual_credit'
  | 'manual_debit';

export interface WalletTransaction {
  id: string;
  walletId: string;
  customerId: string;
  orderId?: string;
  subscriptionId?: string;
  type: TransactionType;
  promoAmountPaise: number;
  paidAmountPaise: number;
  totalAmountPaise: number;
  balanceBeforePromoPaise: number;
  balanceBeforePaidPaise: number;
  balanceAfterPromoPaise: number;
  balanceAfterPaidPaise: number;
  idempotencyKey?: string;
  referenceNote?: string;
  createdBy?: string;
  createdAt: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  displayOrder: number;
  isActive: boolean;
}

export type DietaryType = 'veg' | 'non_veg' | 'vegan';

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  pricePaise: number;
  proteinGrams: number;
  calories: number;
  carbsGrams: number;
  fatGrams: number;
  dietaryType: DietaryType;
  isAvailable: boolean;
  displayOrder: number;
  imageUrl?: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId?: string;
  productName: string;
  unitPricePaise: number;
  quantity: number;
  subtotalPaise: number;
  proteinGrams: number;
  calories: number;
}

export type OrderStatus = 'completed' | 'cancelled' | 'refunded';

export interface Order {
  id: string;
  orderNumber: string;
  invoiceNumber: string;
  customerId: string;
  customerName?: string;
  customerPhone?: string;
  totalAmountPaise: number;
  promoPaidPaise: number;
  directPaidPaise: number;
  paymentMethod: PaymentMethod;
  orderStatus: OrderStatus;
  idempotencyKey?: string;
  notes?: string;
  createdBy?: string;
  createdAt: string;
  items?: OrderItem[];
}

export interface Refund {
  id: string;
  orderId: string;
  customerId: string;
  amountPaise: number;
  promoRefundPaise: number;
  paidRefundPaise: number;
  reason: string;
  status: 'completed';
  createdBy?: string;
  createdAt: string;
}

export interface WhatsAppLog {
  id: string;
  customerId: string;
  orderId?: string;
  subscriptionId?: string;
  phone: string;
  messageType: 'order_receipt' | 'subscription_activation' | 'balance_update' | 'refund_receipt';
  messageBody: string;
  status: 'pending' | 'prepared' | 'sent' | 'failed';
  staffConfirmedAt?: string;
  createdAt: string;
}

export interface AppSettings {
  cafeName: string;
  tagline: string;
  description: string;
  phone: string;
  email: string;
  address: string;
  openingHours: string;
  instagram: string;
  gstNumber: string;
  gstRatePercent: number;
  fssaiLicNo: string;
  currencySymbol: string;
  currencyCode: string;
}

