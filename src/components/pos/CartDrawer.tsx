import React from 'react';
import { Customer, MenuItem, PaymentMethod, Wallet } from '../../types/database';
import { formatPaiseSimple } from '../../utils/currency';
import { Button } from '../common/Button';
import { X, Plus, Minus, AlertCircle, ShoppingBag, Zap, CreditCard, Banknote } from 'lucide-react';

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  customer: Customer | null;
  wallet: Wallet | null;
  paymentMethod: PaymentMethod;
  setPaymentMethod: (method: PaymentMethod) => void;
  onAdd: (item: MenuItem) => void;
  onRemove: (item: MenuItem) => void;
  onClear: () => void;
  onConfirmOrder: () => void;
  onOpenSubscriptionModal?: () => void;
  isLoading: boolean;
  error: string | null;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  customer,
  wallet,
  paymentMethod,
  setPaymentMethod,
  onAdd,
  onRemove,
  onClear,
  onConfirmOrder,
  onOpenSubscriptionModal,
  isLoading,
  error,
}) => {
  if (!isOpen) return null;

  const totalPaise = cart.reduce((sum, ci) => sum + ci.item.pricePaise * ci.quantity, 0);
  const totalProtein = cart.reduce((sum, ci) => sum + ci.item.proteinGrams * ci.quantity, 0);
  const totalCalories = cart.reduce((sum, ci) => sum + ci.item.calories * ci.quantity, 0);

  // Real-time deduction calculation
  const walletAvailable = wallet ? wallet.totalBalancePaise : 0;
  const promoAvailable = wallet ? wallet.promotionalBalancePaise : 0;
  const paidAvailable = wallet ? wallet.paidBalancePaise : 0;

  let promoDeduct = 0;
  let paidDeduct = 0;
  let hasInsufficientWallet = false;

  if (paymentMethod === 'wallet') {
    if (walletAvailable < totalPaise) {
      hasInsufficientWallet = true;
    } else {
      if (promoAvailable >= totalPaise) {
        promoDeduct = totalPaise;
        paidDeduct = 0;
      } else {
        promoDeduct = promoAvailable;
        paidDeduct = totalPaise - promoAvailable;
      }
    }
  }

  const remainingBalance = walletAvailable - totalPaise;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="fixed inset-0 bg-charcoal-950/60 backdrop-blur-sm transition-opacity" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-8">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col border-l border-warm-200">
          {/* Header */}
          <div className="p-4 bg-forest-950 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-olive-400" />
              <div>
                <h3 className="font-bold text-base leading-none">Order Cart</h3>
                <span className="text-[11px] text-warm-300 mt-1 block">
                  {cart.reduce((c, i) => c + i.quantity, 0)} items selected
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {cart.length > 0 && (
                <button
                  onClick={onClear}
                  className="text-xs text-warm-300 hover:text-white px-2 py-1 rounded bg-forest-900 hover:bg-forest-800 transition-colors"
                >
                  Clear
                </button>
              )}
              <button
                onClick={onClose}
                className="text-warm-400 hover:text-white rounded-lg p-1 hover:bg-forest-900 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Customer Bar in Cart */}
          <div className="px-4 py-2.5 bg-warm-100 border-b border-warm-200 flex items-center justify-between text-xs">
            {customer ? (
              <div>
                <span className="font-bold text-charcoal-900 block">{customer.fullName}</span>
                <span className="text-[10px] text-charcoal-500 font-mono">
                  Wallet: {wallet ? formatPaiseSimple(wallet.totalBalancePaise) : '₹0.00'}
                </span>
              </div>
            ) : (
              <span className="text-amber-800 font-semibold flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>No customer selected</span>
              </span>
            )}

            {/* Protein Macro Summary */}
            <div className="text-right">
              <span className="text-[10px] text-charcoal-500 block uppercase font-semibold">
                Nutritional Target
              </span>
              <span className="font-black text-forest-800">
                {totalProtein.toFixed(1)}g Protein
              </span>
              <span className="text-[10px] text-charcoal-400 block font-mono">
                {totalCalories} kcal
              </span>
            </div>
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 divide-y divide-warm-100">
            {cart.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-16 h-16 rounded-full bg-warm-100 flex items-center justify-center mx-auto text-charcoal-400 mb-3">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <p className="text-sm font-bold text-charcoal-700">Cart is empty</p>
                <p className="text-xs text-charcoal-400 mt-1">
                  Add protein bowls, oats, or shakes from the menu to start order.
                </p>
              </div>
            ) : (
              cart.map(({ item, quantity }) => (
                <div key={item.id} className="pt-3 first:pt-0 flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h5 className="font-bold text-sm text-charcoal-900 truncate">{item.name}</h5>
                    <div className="flex items-center gap-2 text-xs text-charcoal-500 mt-0.5">
                      <span className="font-mono">{formatPaiseSimple(item.pricePaise)}</span>
                      <span>•</span>
                      <span className="text-olive-700 font-semibold">{item.proteinGrams * quantity}g Protein</span>
                    </div>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex items-center gap-1 bg-warm-100 rounded-lg p-0.5 border border-warm-200">
                      <button
                        onClick={() => onRemove(item)}
                        className="w-6 h-6 rounded bg-white hover:bg-warm-200 flex items-center justify-center text-charcoal-700 transition-colors shadow-2xs"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-5 text-center font-bold text-xs font-mono">{quantity}</span>
                      <button
                        onClick={() => onAdd(item)}
                        className="w-6 h-6 rounded bg-white hover:bg-warm-200 flex items-center justify-center text-charcoal-700 transition-colors shadow-2xs"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="font-mono font-bold text-sm text-charcoal-900 min-w-16 text-right">
                      {formatPaiseSimple(item.pricePaise * quantity)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Checkout Controls */}
          {cart.length > 0 && (
            <div className="p-4 bg-warm-50 border-t border-warm-200 space-y-3">
              {error && (
                <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-start gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Payment Method Selector */}
              <div>
                <label className="block text-[11px] font-bold text-charcoal-600 uppercase tracking-wide mb-1.5">
                  Payment Method
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('wallet')}
                    className={`py-2 px-1 text-xs font-bold rounded-xl border text-center transition-all ${
                      paymentMethod === 'wallet'
                        ? 'bg-forest-800 text-white border-forest-900 shadow-xs'
                        : 'bg-white text-charcoal-700 border-warm-300 hover:bg-warm-100'
                    }`}
                  >
                    Wallet
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('upi')}
                    className={`py-2 px-1 text-xs font-bold rounded-xl border text-center transition-all ${
                      paymentMethod === 'upi'
                        ? 'bg-forest-800 text-white border-forest-900 shadow-xs'
                        : 'bg-white text-charcoal-700 border-warm-300 hover:bg-warm-100'
                    }`}
                  >
                    UPI
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cash')}
                    className={`py-2 px-1 text-xs font-bold rounded-xl border text-center transition-all ${
                      paymentMethod === 'cash'
                        ? 'bg-forest-800 text-white border-forest-900 shadow-xs'
                        : 'bg-white text-charcoal-700 border-warm-300 hover:bg-warm-100'
                    }`}
                  >
                    Cash
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`py-2 px-1 text-xs font-bold rounded-xl border text-center transition-all ${
                      paymentMethod === 'card'
                        ? 'bg-forest-800 text-white border-forest-900 shadow-xs'
                        : 'bg-white text-charcoal-700 border-warm-300 hover:bg-warm-100'
                    }`}
                  >
                    Card
                  </button>
                </div>
              </div>

              {/* Deduction Breakdown for Wallet */}
              {paymentMethod === 'wallet' && customer && (
                <div className="p-3 bg-white rounded-xl border border-warm-200 text-xs space-y-1.5">
                  <div className="flex justify-between text-charcoal-500">
                    <span>Available Balance:</span>
                    <span className="font-mono font-semibold">
                      {formatPaiseSimple(walletAvailable)}
                    </span>
                  </div>

                  {!hasInsufficientWallet ? (
                    <>
                      <div className="flex justify-between text-olive-700">
                        <span>Promo Balance Consumed (First):</span>
                        <span className="font-mono font-bold">
                          - {formatPaiseSimple(promoDeduct)}
                        </span>
                      </div>
                      <div className="flex justify-between text-charcoal-700">
                        <span>Paid Balance Consumed:</span>
                        <span className="font-mono font-bold">
                          - {formatPaiseSimple(paidDeduct)}
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-warm-100 pt-1 font-bold">
                        <span className="text-forest-900">Remaining Balance:</span>
                        <span className="font-mono text-forest-900">
                          {formatPaiseSimple(remainingBalance)}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="pt-1 border-t border-rose-100 text-rose-700">
                      <p className="font-bold flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Insufficient Wallet Balance</span>
                      </p>
                      <p className="text-[10px] mt-0.5">
                        Shortfall: {formatPaiseSimple(totalPaise - walletAvailable)}. Activate a subscription or pay via Cash/UPI.
                      </p>
                      {onOpenSubscriptionModal && (
                        <button
                          onClick={onOpenSubscriptionModal}
                          className="mt-2 text-xs font-bold text-forest-800 hover:underline flex items-center gap-1"
                        >
                          <Zap className="w-3 h-3 text-amber-500" />
                          <span>Recharge / Activate Plan for Customer</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Total & Action Button */}
              <div className="flex items-center justify-between pt-1">
                <div>
                  <span className="text-[10px] text-charcoal-500 block uppercase font-bold">
                    Total Payable
                  </span>
                  <span className="text-2xl font-black text-charcoal-900 font-mono">
                    {formatPaiseSimple(totalPaise)}
                  </span>
                </div>
                <Button
                  size="lg"
                  variant="primary"
                  onClick={onConfirmOrder}
                  isLoading={isLoading}
                  disabled={
                    !customer ||
                    (paymentMethod === 'wallet' && hasInsufficientWallet) ||
                    cart.length === 0
                  }
                  className="px-6"
                >
                  Confirm & Bill
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

