import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Customer, Order } from '../../types/database';
import { dataService } from '../../lib/dataService';
import { formatPaiseSimple } from '../../utils/currency';
import { StaffBottomNav } from '../../components/pos/StaffBottomNav';
import { CustomerRegistrationModal } from '../../components/customers/CustomerRegistrationModal';
import { QrScannerModal } from '../../components/common/QrScannerModal';
import {
  ShoppingCart,
  Users,
  QrCode,
  Zap,
  TrendingUp,
  Receipt,
  ArrowRight,
  Clock,
} from 'lucide-react';

export const StaffDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isQrOpen, setIsQrOpen] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [allOrders, allCustomers] = await Promise.all([
        dataService.getOrders(),
        dataService.getCustomers(),
      ]);
      setOrders(allOrders);
      setCustomers(allCustomers);
    } catch (err) {
      console.error(err);
    }
  };

  // Calculations
  const todayOrders = orders.filter((o) => {
    const today = new Date().toISOString().slice(0, 10);
    return o.createdAt.startsWith(today);
  });

  const todaySalesPaise = todayOrders
    .filter((o) => o.orderStatus === 'completed')
    .reduce((sum, o) => sum + o.totalAmountPaise, 0);

  return (
    <div className="min-h-screen bg-warm-50 pb-24">
      <div className="max-w-md mx-auto px-4 py-5 space-y-5">
        {/* Top Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-black text-charcoal-900 tracking-tight">
              Staff POS Terminal
            </h1>
            <p className="text-xs text-charcoal-500 mt-0.5">
              Protein Café Fast Billing & Customer Service
            </p>
          </div>
          <button
            onClick={() => setIsQrOpen(true)}
            className="p-2.5 rounded-xl bg-forest-800 text-white shadow-sm hover:bg-forest-900 transition-colors"
            title="Scan QR"
          >
            <QrCode className="w-5 h-5" />
          </button>
        </div>

        {/* Today's Snapshot Metric Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-4 bg-white rounded-2xl border border-warm-200 shadow-xs">
            <div className="flex items-center justify-between text-charcoal-400 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider">Today's Sales</span>
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
            <span className="text-xl font-black text-forest-900 font-mono">
              {formatPaiseSimple(todaySalesPaise)}
            </span>
            <span className="text-[10px] text-charcoal-400 block mt-1">
              {todayOrders.length} orders billed today
            </span>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-warm-200 shadow-xs">
            <div className="flex items-center justify-between text-charcoal-400 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider">Active Customers</span>
              <Users className="w-4 h-4 text-olive-600" />
            </div>
            <span className="text-xl font-black text-charcoal-900 font-mono">
              {customers.length}
            </span>
            <span className="text-[10px] text-charcoal-400 block mt-1">
              Registered in program
            </span>
          </div>
        </div>

        {/* Primary Action Tiles */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-charcoal-600 uppercase tracking-wide block">
            Quick Counter Actions
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => navigate('/staff/pos')}
              className="p-4 rounded-2xl bg-forest-800 text-white hover:bg-forest-900 transition-all text-left flex flex-col justify-between shadow-sm active:scale-[0.98]"
            >
              <div className="w-9 h-9 rounded-xl bg-forest-900 flex items-center justify-center text-olive-300 mb-2">
                <ShoppingCart className="w-5 h-5" />
              </div>
              <div>
                <span className="text-sm font-bold block leading-tight">Create Order</span>
                <span className="text-[10px] text-warm-300 mt-0.5 block">Fast Food POS</span>
              </div>
            </button>

            <button
              onClick={() => setIsRegisterOpen(true)}
              className="p-4 rounded-2xl bg-white border border-warm-300 hover:border-warm-400 text-charcoal-900 transition-all text-left flex flex-col justify-between shadow-xs active:scale-[0.98]"
            >
              <div className="w-9 h-9 rounded-xl bg-warm-100 flex items-center justify-center text-forest-800 mb-2">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <span className="text-sm font-bold block leading-tight">New Customer</span>
                <span className="text-[10px] text-charcoal-500 mt-0.5 block">Register Profile</span>
              </div>
            </button>

            <button
              onClick={() => setIsQrOpen(true)}
              className="p-4 rounded-2xl bg-white border border-warm-300 hover:border-warm-400 text-charcoal-900 transition-all text-left flex flex-col justify-between shadow-xs active:scale-[0.98]"
            >
              <div className="w-9 h-9 rounded-xl bg-warm-100 flex items-center justify-center text-olive-700 mb-2">
                <QrCode className="w-5 h-5" />
              </div>
              <div>
                <span className="text-sm font-bold block leading-tight">Scan QR Code</span>
                <span className="text-[10px] text-charcoal-500 mt-0.5 block">Customer Lookup</span>
              </div>
            </button>

            <button
              onClick={() => navigate('/staff/customers')}
              className="p-4 rounded-2xl bg-white border border-warm-300 hover:border-warm-400 text-charcoal-900 transition-all text-left flex flex-col justify-between shadow-xs active:scale-[0.98]"
            >
              <div className="w-9 h-9 rounded-xl bg-warm-100 flex items-center justify-center text-amber-600 mb-2">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <span className="text-sm font-bold block leading-tight">Subscriptions</span>
                <span className="text-[10px] text-charcoal-500 mt-0.5 block">Activate & Top Up</span>
              </div>
            </button>
          </div>
        </div>

        {/* Recent Orders List */}
        <div className="bg-white rounded-2xl p-4 border border-warm-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-charcoal-700 uppercase tracking-wide">
              Recent Counter Orders
            </span>
            <button
              onClick={() => navigate('/staff/orders')}
              className="text-xs font-bold text-forest-700 hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {orders.length === 0 ? (
            <div className="text-center py-6 text-xs text-charcoal-400">
              No orders placed yet. Tap "Create Order" to begin.
            </div>
          ) : (
            <div className="space-y-2 divide-y divide-warm-100">
              {orders.slice(0, 5).map((order) => (
                <div key={order.id} className="pt-2 first:pt-0 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs text-charcoal-900">
                        {order.customerName || 'Customer'}
                      </span>
                      <span className="text-[10px] text-charcoal-400 font-mono">
                        ({order.orderNumber})
                      </span>
                    </div>
                    <span className="text-[10px] text-charcoal-500 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" />
                      <span>
                        {new Date(order.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      <span>•</span>
                      <span className="font-semibold uppercase text-forest-800">
                        {order.paymentMethod}
                      </span>
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="font-bold text-sm text-charcoal-900 font-mono block">
                      {formatPaiseSimple(order.totalAmountPaise)}
                    </span>
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                        order.orderStatus === 'completed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {order.orderStatus.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <StaffBottomNav />

      {/* Modals */}
      <CustomerRegistrationModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        onCustomerCreated={() => {
          loadDashboardData();
          navigate('/staff/pos');
        }}
      />

      <QrScannerModal
        isOpen={isQrOpen}
        onClose={() => setIsQrOpen(false)}
        onCustomerFound={() => {
          navigate('/staff/pos');
        }}
      />
    </div>
  );
};

