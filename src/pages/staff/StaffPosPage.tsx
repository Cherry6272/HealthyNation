import React, { useState, useEffect } from 'react';
import { Customer, MenuCategory, MenuItem, PaymentMethod, Wallet } from '../../types/database';
import { dataService } from '../../lib/dataService';
import { formatPaiseSimple } from '../../utils/currency';
import { DishCard } from '../../components/pos/DishCard';
import { CartDrawer, CartItem } from '../../components/pos/CartDrawer';
import { CustomerSearch } from '../../components/customers/CustomerSearch';
import { CustomerRegistrationModal } from '../../components/customers/CustomerRegistrationModal';
import { SubscriptionActivationModal } from '../../components/subscriptions/SubscriptionActivationModal';
import { QrScannerModal } from '../../components/common/QrScannerModal';
import { OrderInvoiceModal } from '../../components/billing/OrderInvoiceModal';
import { StaffBottomNav } from '../../components/pos/StaffBottomNav';
import {
  UserCheck,
  ShoppingBag,
  Zap,
  Search,
  RotateCcw,
  Sparkles,
  Phone,
  ShieldCheck,
  QrCode,
} from 'lucide-react';

export const StaffPosPage: React.FC = () => {
  // Data States
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchItemQuery, setSearchItemQuery] = useState<string>('');

  // Customer & Cart States
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('wallet');

  // Modals
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);
  const [isQrScannerOpen, setIsQrScannerOpen] = useState(false);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);

  // Invoice Result Modal
  const [invoiceModalData, setInvoiceModalData] = useState<{
    order: any;
    items: any[];
    prevBalancePaise: number;
  } | null>(null);

  // Loading & error
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);

  useEffect(() => {
    loadMenu();
    // Default load first customer for instant frictionless evaluation if none selected
    loadInitialCustomer();
  }, []);

  const loadMenu = async () => {
    try {
      const [cats, items] = await Promise.all([
        dataService.getCategories(),
        dataService.getMenuItems(),
      ]);
      setCategories(cats.filter((c) => c.isActive));
      setMenuItems(items.filter((i) => i.isAvailable));
    } catch (err) {
      console.error('Failed to load menu', err);
    }
  };

  const loadInitialCustomer = async () => {
    try {
      const customers = await dataService.getCustomers();
      if (customers.length > 0) {
        const first = customers[0];
        const w = await dataService.getWallet(first.id);
        setCustomer(first);
        setWallet(w);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Cart operations
  const handleAddToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((ci) => ci.item.id === item.id);
      if (existing) {
        return prev.map((ci) =>
          ci.item.id === item.id ? { ...ci, quantity: ci.quantity + 1 } : ci
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
  };

  const handleRemoveFromCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((ci) => ci.item.id === item.id);
      if (!existing) return prev;
      if (existing.quantity <= 1) {
        return prev.filter((ci) => ci.item.id !== item.id);
      }
      return prev.map((ci) =>
        ci.item.id === item.id ? { ...ci, quantity: ci.quantity - 1 } : ci
      );
    });
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const getItemQuantity = (itemId: string): number => {
    return cart.find((ci) => ci.item.id === itemId)?.quantity || 0;
  };

  // Order Submission
  const handleConfirmOrder = async () => {
    if (!customer) {
      setOrderError('Please select or register a customer first.');
      return;
    }
    if (cart.length === 0) {
      setOrderError('Cart is empty.');
      return;
    }

    setIsSubmitting(true);
    setOrderError(null);

    try {
      const idempotencyKey = `pos_ord_${customer.id}_${Date.now()}`;
      const res = await dataService.createPosOrder({
        customerId: customer.id,
        items: cart.map((ci) => ({ menuItemId: ci.item.id, quantity: ci.quantity })),
        paymentMethod,
        idempotencyKey,
      });

      // Update local wallet state
      if (res.wallet) {
        setWallet(res.wallet);
      }

      // Show Invoice Modal
      setInvoiceModalData({
        order: res.order,
        items: res.items,
        prevBalancePaise: res.prevBalancePaise,
      });

      // Reset cart
      setCart([]);
      setIsCartDrawerOpen(false);
    } catch (err: any) {
      setOrderError(err?.message || 'Failed to place order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filtered menu items
  const filteredItems = menuItems.filter((item) => {
    const matchesCategory =
      selectedCategory === 'all' || item.categoryId === selectedCategory;
    const matchesSearch =
      !searchItemQuery ||
      item.name.toLowerCase().includes(searchItemQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchItemQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const cartTotalPaise = cart.reduce((sum, ci) => sum + ci.item.pricePaise * ci.quantity, 0);
  const cartItemCount = cart.reduce((sum, ci) => sum + ci.quantity, 0);

  return (
    <div className="min-h-screen bg-warm-50 pb-24">
      {/* Sticky Top Customer Banner */}
      <div className="sticky top-16 z-30 bg-forest-950 text-white px-4 py-3 shadow-md border-b border-forest-900">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          {customer ? (
            <div className="flex items-center justify-between sm:justify-start gap-3 w-full sm:w-auto">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-forest-800 border border-olive-500/40 flex items-center justify-center font-bold text-xs text-olive-300 shrink-0">
                  {customer.fullName.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-sm text-white truncate">
                      {customer.fullName}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.2 bg-forest-900 text-olive-300 font-mono rounded">
                      {customer.customerCode}
                    </span>
                  </div>
                  <span className="text-[11px] text-warm-300 flex items-center gap-1">
                    <Phone className="w-3 h-3 text-olive-400" />
                    <span>{customer.phone}</span>
                  </span>
                </div>
              </div>

              {/* Balances Pill */}
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-[9px] text-warm-300 block uppercase font-medium">
                    Available Balance
                  </span>
                  <span className="text-base font-extrabold text-olive-400 font-mono leading-none">
                    {wallet ? formatPaiseSimple(wallet.totalBalancePaise) : '₹0.00'}
                  </span>
                  {wallet && wallet.promotionalBalancePaise > 0 && (
                    <span className="text-[9px] text-warm-300 block font-semibold">
                      (Promo: {formatPaiseSimple(wallet.promotionalBalancePaise)})
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setIsSubscriptionModalOpen(true)}
                  className="p-1.5 rounded-lg bg-olive-600 hover:bg-olive-500 text-white text-xs font-bold transition-colors flex items-center gap-1 shadow-xs"
                  title="Activate Subscription"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-300" />
                  <span className="hidden md:inline">Top Up</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between w-full">
              <span className="text-xs text-warm-300 font-medium">
                No customer selected for active order.
              </span>
              <button
                type="button"
                onClick={() => setIsRegisterModalOpen(true)}
                className="text-xs font-bold text-olive-400 hover:underline"
              >
                + Register New
              </button>
            </div>
          )}

          {/* Customer Change & Scan Actions */}
          <div className="flex items-center gap-2 justify-end">
            <button
              type="button"
              onClick={() => setIsQrScannerOpen(true)}
              className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-forest-900 text-warm-200 hover:bg-forest-800 flex items-center gap-1 border border-forest-800"
            >
              <QrCode className="w-3.5 h-3.5 text-olive-400" />
              <span>Scan QR</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setCustomer(null);
                setWallet(null);
              }}
              className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-forest-900 text-warm-200 hover:bg-forest-800 flex items-center gap-1 border border-forest-800"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Switch Customer</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-4">
        {/* If no customer selected, show prominent search box */}
        {!customer && (
          <div className="mb-4">
            <CustomerSearch
              onSelectCustomer={(cust, w) => {
                setCustomer(cust);
                setWallet(w);
              }}
              onOpenRegisterModal={() => setIsRegisterModalOpen(true)}
              onOpenQrScanner={() => setIsQrScannerOpen(true)}
            />
          </div>
        )}

        {/* Categories Bar & Search Filter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-warm-200 shadow-xs">
          {/* Category Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === 'all'
                  ? 'bg-forest-800 text-white shadow-xs'
                  : 'bg-warm-100 text-charcoal-700 hover:bg-warm-200'
              }`}
            >
              All Dishes
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-forest-800 text-white shadow-xs'
                    : 'bg-warm-100 text-charcoal-700 hover:bg-warm-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Quick Item Filter Search */}
          <div className="relative sm:w-64">
            <Search className="w-3.5 h-3.5 text-charcoal-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter menu dishes..."
              value={searchItemQuery}
              onChange={(e) => setSearchItemQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-warm-50 border border-warm-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-forest-600 focus:bg-white"
            />
          </div>
        </div>

        {/* Menu Items Grid */}
        <div>
          {filteredItems.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-warm-200 p-8">
              <p className="text-sm font-bold text-charcoal-700">No dishes found</p>
              <p className="text-xs text-charcoal-400 mt-1">
                Try selecting a different category or clearing search query.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {filteredItems.map((item) => (
                <DishCard
                  key={item.id}
                  item={item}
                  quantity={getItemQuantity(item.id)}
                  onAdd={handleAddToCart}
                  onRemove={handleRemoveFromCart}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Floating Cart Button (Mobile-first Action Trigger) */}
      {cartItemCount > 0 && (
        <div className="fixed bottom-20 left-4 right-4 z-30 max-w-md mx-auto">
          <button
            type="button"
            onClick={() => setIsCartDrawerOpen(true)}
            className="w-full bg-forest-800 hover:bg-forest-900 active:scale-[0.99] text-white p-3.5 rounded-2xl shadow-xl flex items-center justify-between transition-all border border-forest-700"
          >
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-forest-950 flex items-center justify-center font-bold text-sm text-olive-300">
                {cartItemCount}
              </span>
              <div className="text-left">
                <span className="text-[10px] text-warm-300 uppercase font-semibold block leading-tight">
                  Ready to Bill
                </span>
                <span className="text-base font-black text-white font-mono leading-none">
                  {formatPaiseSimple(cartTotalPaise)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-bold text-olive-300 bg-forest-950/80 px-3 py-1.5 rounded-xl">
              <ShoppingBag className="w-4 h-4" />
              <span>Review Order &rarr;</span>
            </div>
          </button>
        </div>
      )}

      {/* Cart Drawer & Checkout */}
      <CartDrawer
        isOpen={isCartDrawerOpen}
        onClose={() => setIsCartDrawerOpen(false)}
        cart={cart}
        customer={customer}
        wallet={wallet}
        paymentMethod={paymentMethod}
        setPaymentMethod={setPaymentMethod}
        onAdd={handleAddToCart}
        onRemove={handleRemoveFromCart}
        onClear={handleClearCart}
        onConfirmOrder={handleConfirmOrder}
        onOpenSubscriptionModal={() => setIsSubscriptionModalOpen(true)}
        isLoading={isSubmitting}
        error={orderError}
      />

      {/* Register Customer Modal */}
      <CustomerRegistrationModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        onCustomerCreated={async (newCust) => {
          setCustomer(newCust);
          const w = await dataService.getWallet(newCust.id);
          setWallet(w);
        }}
      />

      {/* Subscription Activation Modal */}
      <SubscriptionActivationModal
        isOpen={isSubscriptionModalOpen}
        onClose={() => setIsSubscriptionModalOpen(false)}
        customer={customer}
        onActivated={(updatedWallet) => {
          setWallet(updatedWallet);
        }}
      />

      {/* QR Scanner Modal */}
      <QrScannerModal
        isOpen={isQrScannerOpen}
        onClose={() => setIsQrScannerOpen(false)}
        onCustomerFound={(cust, w) => {
          setCustomer(cust);
          setWallet(w);
        }}
      />

      {/* Invoice & WhatsApp Modal */}
      {invoiceModalData && customer && (
        <OrderInvoiceModal
          isOpen={Boolean(invoiceModalData)}
          onClose={() => setInvoiceModalData(null)}
          order={invoiceModalData.order}
          items={invoiceModalData.items}
          customerName={customer.fullName}
          customerCode={customer.customerCode}
          customerPhone={customer.phone}
          previousBalancePaise={invoiceModalData.prevBalancePaise}
          promoConsumedPaise={invoiceModalData.order.promoPaidPaise}
          paidConsumedPaise={invoiceModalData.order.directPaidPaise}
          remainingBalancePaise={
            wallet ? wallet.totalBalancePaise : 0
          }
        />
      )}

      {/* Mobile Bottom Navigation */}
      <StaffBottomNav
        cartCount={cartItemCount}
        onOpenCart={() => setIsCartDrawerOpen(true)}
      />
    </div>
  );
};

