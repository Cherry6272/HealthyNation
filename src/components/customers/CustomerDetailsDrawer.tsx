import React, { useState, useEffect } from 'react';
import { Customer, Order, Subscription, Wallet, WalletTransaction } from '../../types/database';
import { dataService } from '../../lib/dataService';
import { formatPaiseSimple } from '../../utils/currency';
import { formatPhoneDisplay } from '../../utils/phone';
import { generateQrCodeDataUrl } from '../../utils/qr';
import { Button } from '../common/Button';
import {
  X,
  QrCode,
  ShieldAlert,
  CheckCircle2,
  Calendar,
  CreditCard,
  History,
  TrendingDown,
  TrendingUp,
  RefreshCw,
  Zap,
} from 'lucide-react';

interface CustomerDetailsDrawerProps {
  customer: Customer | null;
  onClose: () => void;
  onOpenSubscriptionModal: (customer: Customer) => void;
  onCustomerUpdated?: () => void;
}

export const CustomerDetailsDrawer: React.FC<CustomerDetailsDrawerProps> = ({
  customer,
  onClose,
  onOpenSubscriptionModal,
  onCustomerUpdated,
}) => {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'wallet' | 'subscriptions' | 'orders' | 'qr'>('wallet');
  const [reconcileResult, setReconcileResult] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (customer) {
      loadCustomerDetails(customer.id);
      generateCustomerQr(customer);
    }
  }, [customer]);

  const loadCustomerDetails = async (customerId: string) => {
    setLoading(true);
    try {
      const [w, txs, subs, ords] = await Promise.all([
        dataService.getWallet(customerId),
        dataService.getTransactions(customerId),
        dataService.getSubscriptions(customerId),
        dataService.getOrders(),
      ]);
      setWallet(w);
      setTransactions(txs);
      setSubscriptions(subs);
      setOrders(ords.filter((o) => o.customerId === customerId));
      setReconcileResult(null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const generateCustomerQr = async (cust: Customer) => {
    const dataUrl = await generateQrCodeDataUrl(cust.qrToken);
    setQrDataUrl(dataUrl);
  };

  const handleReconcile = async () => {
    if (!customer) return;
    try {
      const res = await dataService.reconcileWallet(customer.id);
      setReconcileResult(res);
    } catch (err) {
      console.error(err);
    }
  };

  if (!customer) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-charcoal-950/60 backdrop-blur-sm transition-opacity" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-lg bg-white shadow-2xl flex flex-col border-l border-warm-200">
          {/* Header */}
          <div className="p-5 bg-forest-950 text-white flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-forest-800 border border-olive-500/30 flex items-center justify-center font-bold text-lg text-olive-300">
                {customer.fullName.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-white">{customer.fullName}</h2>
                  <span className="text-[10px] px-2 py-0.5 bg-forest-800 text-olive-300 font-mono rounded-full border border-forest-700">
                    {customer.customerCode}
                  </span>
                </div>
                <p className="text-xs text-warm-300 mt-0.5">{formatPhoneDisplay(customer.phone)}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-warm-400 hover:text-white rounded-lg p-1 hover:bg-forest-900 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Balance Hero Banner */}
          <div className="p-4 bg-warm-100 border-b border-warm-200">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-charcoal-500 uppercase tracking-wider block">
                  Total Usable Balance
                </span>
                <span className="text-2xl font-black text-forest-900">
                  {wallet ? formatPaiseSimple(wallet.totalBalancePaise) : '...'}
                </span>
              </div>
              <Button
                size="sm"
                variant="primary"
                onClick={() => onOpenSubscriptionModal(customer)}
                className="gap-1.5 shadow-sm"
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>Add / Activate Plan</span>
              </Button>
            </div>

            {/* Split balance cards */}
            <div className="grid grid-cols-2 gap-2 mt-3">
              <div className="p-2.5 bg-white rounded-xl border border-warm-200 shadow-xs">
                <span className="text-[10px] font-semibold text-charcoal-400 block uppercase">
                  Paid Credit
                </span>
                <span className="text-sm font-bold text-charcoal-800">
                  {wallet ? formatPaiseSimple(wallet.paidBalancePaise) : '...'}
                </span>
              </div>
              <div className="p-2.5 bg-white rounded-xl border border-olive-200 bg-olive-50/40 shadow-xs">
                <span className="text-[10px] font-semibold text-olive-700 block uppercase">
                  Promotional Bonus
                </span>
                <span className="text-sm font-bold text-olive-800">
                  {wallet ? formatPaiseSimple(wallet.promotionalBalancePaise) : '...'}
                </span>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex border-b border-warm-200 bg-white px-4">
            <button
              onClick={() => setActiveTab('wallet')}
              className={`py-3 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${
                activeTab === 'wallet'
                  ? 'border-forest-800 text-forest-900'
                  : 'border-transparent text-charcoal-500 hover:text-charcoal-800'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Ledger ({transactions.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('subscriptions')}
              className={`py-3 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${
                activeTab === 'subscriptions'
                  ? 'border-forest-800 text-forest-900'
                  : 'border-transparent text-charcoal-500 hover:text-charcoal-800'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Plans ({subscriptions.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`py-3 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${
                activeTab === 'orders'
                  ? 'border-forest-800 text-forest-900'
                  : 'border-transparent text-charcoal-500 hover:text-charcoal-800'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Orders ({orders.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('qr')}
              className={`py-3 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${
                activeTab === 'qr'
                  ? 'border-forest-800 text-forest-900'
                  : 'border-transparent text-charcoal-500 hover:text-charcoal-800'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Safe QR</span>
            </button>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* TAB 1: LEDGER */}
            {activeTab === 'wallet' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-charcoal-600 uppercase">
                    Immutable Ledger Records
                  </span>
                  <button
                    onClick={handleReconcile}
                    className="text-xs font-semibold text-forest-700 hover:text-forest-900 flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Reconcile Ledger</span>
                  </button>
                </div>

                {reconcileResult && (
                  <div
                    className={`p-3 rounded-xl text-xs border ${
                      reconcileResult.reconciled
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-rose-50 border-rose-200 text-rose-800'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold mb-1">
                      {reconcileResult.reconciled ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>Ledger Mathematically Reconciled (100% Match)</span>
                        </>
                      ) : (
                        <>
                          <ShieldAlert className="w-4 h-4 text-rose-600" />
                          <span>Ledger Discrepancy Detected!</span>
                        </>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-1 text-[11px] mt-1 font-mono">
                      <span>Stored: {formatPaiseSimple(reconcileResult.storedTotalPaise)}</span>
                      <span>Ledger Sum: {formatPaiseSimple(reconcileResult.ledgerTotalPaise)}</span>
                    </div>
                  </div>
                )}

                {transactions.length === 0 ? (
                  <div className="text-center py-8 text-xs text-charcoal-400">
                    No transactions recorded in ledger yet.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {transactions.map((tx) => {
                      const isCredit =
                        tx.type === 'paid_credit' ||
                        tx.type === 'bonus_credit' ||
                        tx.type === 'refund_credit';
                      return (
                        <div
                          key={tx.id}
                          className="p-3 bg-warm-50 rounded-xl border border-warm-200 text-xs flex items-center justify-between"
                        >
                          <div className="flex items-start gap-2.5">
                            <div
                              className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                                isCredit ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                              }`}
                            >
                              {isCredit ? (
                                <TrendingUp className="w-3.5 h-3.5" />
                              ) : (
                                <TrendingDown className="w-3.5 h-3.5" />
                              )}
                            </div>
                            <div>
                              <p className="font-bold text-charcoal-900">{tx.referenceNote}</p>
                              <p className="text-[10px] text-charcoal-400 mt-0.5 font-mono">
                                {new Date(tx.createdAt).toLocaleString('en-IN', {
                                  dateStyle: 'short',
                                  timeStyle: 'short',
                                })}
                              </p>
                              <div className="text-[10px] text-charcoal-500 mt-1 flex gap-2 font-mono">
                                <span>Paid: {formatPaiseSimple(tx.paidAmountPaise)}</span>
                                <span>Promo: {formatPaiseSimple(tx.promoAmountPaise)}</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <span
                              className={`font-black text-sm block ${
                                isCredit ? 'text-emerald-700' : 'text-charcoal-900'
                              }`}
                            >
                              {isCredit ? '+' : '-'}
                              {formatPaiseSimple(tx.totalAmountPaise)}
                            </span>
                            <span className="text-[9px] text-charcoal-400 block font-mono">
                              Bal: {formatPaiseSimple(tx.balanceAfterPaidPaise + tx.balanceAfterPromoPaise)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: SUBSCRIPTIONS */}
            {activeTab === 'subscriptions' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-charcoal-600 uppercase">
                    Purchased Subscription Plans
                  </span>
                  <span className="text-[11px] text-olive-700 font-semibold">
                    Unlimited Carry-Forward
                  </span>
                </div>

                {subscriptions.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-xs text-charcoal-400 mb-2">No active plans purchased yet.</p>
                    <Button size="sm" onClick={() => onOpenSubscriptionModal(customer)}>
                      Activate Starter Plan
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {subscriptions.map((sub) => (
                      <div
                        key={sub.id}
                        className="p-3 bg-white rounded-xl border border-warm-200 shadow-xs"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-sm text-charcoal-900">{sub.planName}</span>
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-100 text-emerald-800 uppercase">
                            {sub.status}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs py-2 border-y border-warm-100 font-mono">
                          <div>
                            <span className="text-[9px] text-charcoal-400 block">Paid Amount</span>
                            <span className="font-semibold text-charcoal-800">
                              {formatPaiseSimple(sub.paidAmountPaise)}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] text-olive-700 block">Bonus Added</span>
                            <span className="font-semibold text-olive-700">
                              +{formatPaiseSimple(sub.bonusAmountPaise)}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] text-forest-800 block">Total Credit</span>
                            <span className="font-bold text-forest-800">
                              {formatPaiseSimple(sub.totalCreditPaise)}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-charcoal-500 pt-2">
                          <span>Mode: {sub.paymentMethod.toUpperCase()}</span>
                          <span>
                            {new Date(sub.createdAt).toLocaleDateString('en-IN', {
                              dateStyle: 'medium',
                            })}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: ORDERS */}
            {activeTab === 'orders' && (
              <div className="space-y-3">
                <span className="text-xs font-bold text-charcoal-600 uppercase block">
                  Past Food & Beverage Orders
                </span>
                {orders.length === 0 ? (
                  <div className="text-center py-8 text-xs text-charcoal-400">
                    No orders placed yet.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {orders.map((ord) => (
                      <div
                        key={ord.id}
                        className="p-3 bg-white rounded-xl border border-warm-200 flex items-center justify-between"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-charcoal-900 text-xs">
                              {ord.orderNumber}
                            </span>
                            <span className="text-[10px] text-charcoal-500 font-mono">
                              ({ord.invoiceNumber})
                            </span>
                          </div>
                          <p className="text-[10px] text-charcoal-400 mt-0.5">
                            {new Date(ord.createdAt).toLocaleString('en-IN', {
                              dateStyle: 'short',
                              timeStyle: 'short',
                            })}
                          </p>
                          <span className="text-[10px] text-forest-800 font-medium">
                            Paid via: {ord.paymentMethod.toUpperCase()}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-sm text-charcoal-900 block">
                            {formatPaiseSimple(ord.totalAmountPaise)}
                          </span>
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                              ord.orderStatus === 'completed'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {ord.orderStatus.toUpperCase()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: SAFE QR */}
            {activeTab === 'qr' && (
              <div className="text-center py-4 space-y-4">
                <div className="inline-block p-4 bg-white rounded-2xl border-2 border-forest-800 shadow-md">
                  {qrDataUrl ? (
                    <img src={qrDataUrl} alt="Customer QR" className="w-56 h-56 mx-auto" />
                  ) : (
                    <div className="w-56 h-56 flex items-center justify-center text-xs text-charcoal-400">
                      Generating QR...
                    </div>
                  )}
                  <p className="font-mono text-xs font-bold text-charcoal-900 mt-2">
                    {customer.customerCode}
                  </p>
                </div>
                <div className="max-w-xs mx-auto text-left p-3 bg-forest-50 border border-forest-200 rounded-xl text-xs text-forest-900">
                  <p className="font-bold mb-1">Zero-Leakage Security Guarantee:</p>
                  <p className="text-[11px] text-forest-700 leading-relaxed">
                    This QR code contains only a secure opaque lookup token. It does not expose mobile numbers, personal identity, or sensitive wallet balances if printed or saved.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

