import React, { useState, useEffect } from 'react';
import { Customer, Order, OrderItem } from '../../types/database';
import { dataService } from '../../lib/dataService';
import { formatPaiseSimple } from '../../utils/currency';
import { StaffBottomNav } from '../../components/pos/StaffBottomNav';
import { OrderInvoiceModal } from '../../components/billing/OrderInvoiceModal';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import {
  Receipt,
  Search,
  RotateCcw,
  Clock,
  User,
  CreditCard,
  MessageCircle,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

export const StaffOrdersHistoryPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [query, setQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);

  // Refund Modal State
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
  const [refundReason, setRefundReason] = useState('');
  const [refundLoading, setRefundLoading] = useState(false);
  const [refundError, setRefundError] = useState<string | null>(null);

  // Invoice Preview Modal
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const all = await dataService.getOrders();
      setOrders(all);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectOrder = async (order: Order) => {
    setSelectedOrder(order);
    try {
      const items = await dataService.getOrderItems(order.id);
      setOrderItems(items);
      setIsInvoiceOpen(true);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenRefund = async (order: Order, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedOrder(order);
    setRefundReason('');
    setRefundError(null);
    setIsRefundModalOpen(true);
  };

  const handleProcessRefund = async () => {
    if (!selectedOrder) return;
    if (!refundReason.trim()) {
      setRefundError('Please specify the reason for this refund.');
      return;
    }

    setRefundLoading(true);
    setRefundError(null);
    try {
      await dataService.refundOrder({
        orderId: selectedOrder.id,
        reason: refundReason.trim(),
      });
      await loadOrders();
      setIsRefundModalOpen(false);
      setIsInvoiceOpen(false);
    } catch (err: any) {
      setRefundError(err?.message || 'Failed to refund order.');
    } finally {
      setRefundLoading(false);
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      o.orderNumber.toLowerCase().includes(q) ||
      o.invoiceNumber.toLowerCase().includes(q) ||
      (o.customerName && o.customerName.toLowerCase().includes(q)) ||
      (o.customerPhone && o.customerPhone.includes(q))
    );
  });

  return (
    <div className="min-h-screen bg-warm-50 pb-24">
      <div className="max-w-md mx-auto px-4 py-5 space-y-4">
        {/* Header */}
        <div>
          <h1 className="text-xl font-black text-charcoal-900 tracking-tight">
            Order & Invoice History
          </h1>
          <p className="text-xs text-charcoal-500 mt-0.5">
            View completed orders, reprint invoices, and issue refunds
          </p>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by order #, invoice #, or customer..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-warm-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-600 shadow-xs"
          />
        </div>

        {/* Orders Feed */}
        <div className="space-y-2.5">
          {filteredOrders.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-warm-200 p-6">
              <p className="text-sm font-bold text-charcoal-700">No orders found</p>
              <p className="text-xs text-charcoal-400 mt-1">
                No orders match your filter criteria.
              </p>
            </div>
          ) : (
            filteredOrders.map((order) => {
              const isRefunded = order.orderStatus === 'refunded';
              return (
                <div
                  key={order.id}
                  onClick={() => handleSelectOrder(order)}
                  className="p-3.5 bg-white rounded-2xl border border-warm-200 hover:border-warm-300 shadow-xs cursor-pointer transition-all space-y-2.5"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-charcoal-900 font-mono">
                          {order.orderNumber}
                        </span>
                        <span
                          className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            isRefunded
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {order.orderStatus}
                        </span>
                      </div>
                      <span className="text-[11px] text-charcoal-500 font-medium block mt-0.5">
                        {order.customerName || 'Walk-in Customer'} • {order.customerPhone}
                      </span>
                    </div>

                    <div className="text-right">
                      <span
                        className={`text-base font-black font-mono block ${
                          isRefunded ? 'line-through text-charcoal-400' : 'text-forest-900'
                        }`}
                      >
                        {formatPaiseSimple(order.totalAmountPaise)}
                      </span>
                      <span className="text-[10px] text-charcoal-400 uppercase font-semibold">
                        {order.paymentMethod}
                      </span>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex items-center justify-between pt-2 border-t border-warm-100 text-xs">
                    <span className="text-[10px] text-charcoal-400 flex items-center gap-1 font-mono">
                      <Clock className="w-3 h-3" />
                      {new Date(order.createdAt).toLocaleString('en-IN', {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                    </span>

                    <div className="flex items-center gap-2">
                      {!isRefunded && (
                        <button
                          type="button"
                          onClick={(e) => handleOpenRefund(order, e)}
                          className="px-2 py-1 text-[11px] font-bold rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors"
                        >
                          Refund
                        </button>
                      )}
                      <span className="text-forest-800 font-bold hover:underline flex items-center gap-1 text-[11px]">
                        <Receipt className="w-3 h-3" />
                        <span>View Invoice</span>
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <StaffBottomNav />

      {/* Invoice Modal */}
      {selectedOrder && isInvoiceOpen && (
        <OrderInvoiceModal
          isOpen={isInvoiceOpen}
          onClose={() => setIsInvoiceOpen(false)}
          order={selectedOrder}
          items={orderItems}
          customerName={selectedOrder.customerName || 'Customer'}
          customerCode="CUST-RECORD"
          customerPhone={selectedOrder.customerPhone || ''}
          previousBalancePaise={0}
          promoConsumedPaise={selectedOrder.promoPaidPaise}
          paidConsumedPaise={selectedOrder.directPaidPaise}
          remainingBalancePaise={0}
        />
      )}

      {/* Refund Confirmation Modal */}
      <Modal
        isOpen={isRefundModalOpen}
        onClose={() => setIsRefundModalOpen(false)}
        title="Refund Order"
        subtitle={selectedOrder ? `Refunding ${selectedOrder.orderNumber}` : undefined}
      >
        <div className="space-y-4">
          {refundError && (
            <div className="p-3 text-xs bg-rose-50 border border-rose-200 text-rose-700 rounded-xl">
              {refundError}
            </div>
          )}

          <div className="p-3 bg-warm-100 rounded-xl text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-charcoal-500">Order Total:</span>
              <span className="font-bold font-mono">
                {selectedOrder ? formatPaiseSimple(selectedOrder.totalAmountPaise) : ''}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-charcoal-500">Payment Mode:</span>
              <span className="font-semibold uppercase font-mono">
                {selectedOrder?.paymentMethod}
              </span>
            </div>
            {selectedOrder?.paymentMethod === 'wallet' && (
              <p className="text-[11px] text-forest-800 pt-1 border-t border-warm-200 font-medium">
                Wallet Refund: Reimburses exact promotional ({formatPaiseSimple(selectedOrder.promoPaidPaise)}) and paid ({formatPaiseSimple(selectedOrder.directPaidPaise)}) balances back into customer wallet.
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
              Refund Reason <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={2}
              required
              placeholder="e.g. Customer cancelled order / Wrong allergen item served"
              value={refundReason}
              onChange={(e) => setRefundReason(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-600 focus:bg-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-warm-100">
            <Button
              variant="outline"
              onClick={() => setIsRefundModalOpen(false)}
              disabled={refundLoading}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleProcessRefund}
              isLoading={refundLoading}
            >
              Confirm Refund
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

