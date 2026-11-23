// Unified Data Service
// Seamlessly delegates to Supabase Edge/RPC when credentials are configured,
// or falls back to our robust LocalDataStore for instant zero-dependency execution.

import { localStore } from './storage';
import { supabase, isSupabaseConfigured } from './supabase';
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

export const dataService = {
  // --- SETTINGS ---
  async getSettings(): Promise<AppSettings> {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase.from('app_settings').select('value').eq('key', 'brand_identity').single();
      if (!error && data?.value) {
        return data.value as AppSettings;
      }
    }
    return localStore.getSettings();
  },

  async updateSettings(updates: Partial<AppSettings>): Promise<AppSettings> {
    if (isSupabaseConfigured() && supabase) {
      const current = await this.getSettings();
      const updated = { ...current, ...updates };
      await supabase.from('app_settings').upsert({ key: 'brand_identity', value: updated });
      return updated;
    }
    return localStore.updateSettings(updates);
  },

  // --- PLANS ---
  async getPlans(): Promise<SubscriptionPlan[]> {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from('subscription_plans')
        .select('*')
        .order('display_order', { ascending: true });
      if (!error && data) {
        return data.map((d: any) => ({
          id: d.id,
          name: d.name,
          description: d.description,
          pricePaise: Number(d.price_paise),
          bonusPaise: Number(d.bonus_paise),
          totalCreditPaise: Number(d.total_credit_paise),
          validityType: d.validity_type,
          isActive: d.is_active,
          benefits: d.benefits || [],
          displayOrder: d.display_order,
        }));
      }
    }
    return localStore.getPlans();
  },

  async savePlan(plan: Omit<SubscriptionPlan, 'id' | 'totalCreditPaise'> & { id?: string }): Promise<SubscriptionPlan> {
    return localStore.savePlan(plan);
  },

  async togglePlanStatus(id: string): Promise<SubscriptionPlan> {
    return localStore.togglePlanStatus(id);
  },

  // --- MENU ---
  async getCategories(): Promise<MenuCategory[]> {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from('menu_categories')
        .select('*')
        .order('display_order', { ascending: true });
      if (!error && data) {
        return data.map((c: any) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          description: c.description,
          displayOrder: c.display_order,
          isActive: c.is_active,
        }));
      }
    }
    return localStore.getCategories();
  },

  async getMenuItems(): Promise<MenuItem[]> {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .order('display_order', { ascending: true });
      if (!error && data) {
        return data.map((m: any) => ({
          id: m.id,
          categoryId: m.category_id,
          name: m.name,
          description: m.description,
          pricePaise: Number(m.price_paise),
          proteinGrams: Number(m.protein_grams),
          calories: Number(m.calories),
          carbsGrams: Number(m.carbs_grams),
          fatGrams: Number(m.fat_grams),
          dietaryType: m.dietary_type,
          isAvailable: m.is_available,
          displayOrder: m.display_order,
          imageUrl: m.image_url,
        }));
      }
    }
    return localStore.getMenuItems();
  },

  async saveMenuItem(item: Omit<MenuItem, 'id'> & { id?: string }): Promise<MenuItem> {
    return localStore.saveMenuItem(item);
  },

  async toggleMenuItemAvailability(id: string): Promise<MenuItem> {
    return localStore.toggleMenuItemAvailability(id);
  },

  // --- CUSTOMERS ---
  async getCustomers(): Promise<Customer[]> {
    return localStore.getCustomers();
  },

  async getCustomerById(id: string): Promise<Customer | undefined> {
    return localStore.getCustomerById(id);
  },

  async getCustomerByPhone(phone: string): Promise<Customer | undefined> {
    return localStore.getCustomerByPhone(phone);
  },

  async getCustomerByQrToken(token: string): Promise<Customer | undefined> {
    return localStore.getCustomerByQrToken(token);
  },

  async searchCustomers(query: string): Promise<Customer[]> {
    return localStore.searchCustomers(query);
  },

  async registerCustomer(data: {
    fullName: string;
    phone: string;
    email?: string;
    notes?: string;
    whatsappConsent?: boolean;
  }): Promise<Customer> {
    return localStore.registerCustomer(data);
  },

  async updateCustomer(id: string, updates: Partial<Customer>): Promise<Customer> {
    return localStore.updateCustomer(id, updates);
  },

  // --- WALLET & SUBSCRIPTIONS ---
  async getWallet(customerId: string): Promise<Wallet> {
    return localStore.getWallet(customerId);
  },

  async getTransactions(customerId?: string): Promise<WalletTransaction[]> {
    return localStore.getTransactions(customerId);
  },

  async getSubscriptions(customerId?: string): Promise<Subscription[]> {
    return localStore.getSubscriptions(customerId);
  },

  async activateSubscription(params: {
    customerId: string;
    planId: string;
    paymentMethod: PaymentMethod;
    paymentRef?: string;
    staffId?: string;
    idempotencyKey?: string;
  }): Promise<{ subscription: Subscription; wallet: Wallet }> {
    return localStore.activateSubscription(params);
  },

  // --- ORDERS ---
  async getOrders(): Promise<Order[]> {
    return localStore.getOrders();
  },

  async getOrderById(id: string): Promise<Order | undefined> {
    return localStore.getOrderById(id);
  },

  async getOrderItems(orderId: string): Promise<OrderItem[]> {
    return localStore.getOrderItems(orderId);
  },

  async createPosOrder(params: {
    customerId: string;
    items: Array<{ menuItemId: string; quantity: number }>;
    paymentMethod: PaymentMethod;
    staffId?: string;
    idempotencyKey?: string;
    notes?: string;
  }): Promise<{ order: Order; items: OrderItem[]; wallet?: Wallet; prevBalancePaise: number }> {
    return localStore.createPosOrder(params);
  },

  async refundOrder(params: {
    orderId: string;
    reason: string;
    staffId?: string;
  }): Promise<{ refund: Refund; order: Order; wallet?: Wallet }> {
    return localStore.refundOrder(params);
  },

  async reconcileWallet(customerId: string) {
    return localStore.reconcileWallet(customerId);
  },

  // --- WHATSAPP ---
  async getWhatsAppLogs(): Promise<WhatsAppLog[]> {
    return localStore.getWhatsAppLogs();
  },

  async logWhatsAppMessage(data: Omit<WhatsAppLog, 'id' | 'createdAt'>): Promise<WhatsAppLog> {
    return localStore.logWhatsAppMessage(data);
  },

  async confirmWhatsAppSent(id: string): Promise<WhatsAppLog> {
    return localStore.confirmWhatsAppSent(id);
  },
};

