import React, { useState, useEffect } from 'react';
import { Customer, Order, Subscription, Wallet, WalletTransaction } from '../../types/database';
import { dataService } from '../../lib/dataService';
import { formatPaiseSimple } from '../../utils/currency';
import { useBrand } from '../../context/BrandContext';
import { Button } from '../../components/common/Button';
import {
  BarChart3,
  Download,
  Calendar,
  CheckCircle2,
  ShieldCheck,
  TrendingUp,
  Receipt,
  FileSpreadsheet,
} from 'lucide-react';

export const AdminReportsPage: React.FC = () => {
  const { settings } = useBrand();
  const [orders, setOrders] = useState<Order[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [dateFilter, setDateFilter] = useState<'today' | '7d' | '30d' | 'all'>('30d');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReportsData();
  }, []);

  const loadReportsData = async () => {
    setLoading(true);
    try {
      const [allOrders, allSubs, allTxs, custs] = await Promise.all([
        dataService.getOrders(),
        dataService.getSubscriptions(),
        dataService.getTransactions(),
        dataService.getCustomers(),
      ]);
      setOrders(allOrders);
      setSubscriptions(allSubs);
      setTransactions(allTxs);

      const allWallets = await Promise.all(custs.map((c) => dataService.getWallet(c.id)));
      setWallets(allWallets);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Filter by selected date
  const now = new Date();
  const filterTimestamp =
    dateFilter === 'today'
      ? new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
      : dateFilter === '7d'
      ? now.getTime() - 7 * 24 * 60 * 60 * 1000
      : dateFilter === '30d'
      ? now.getTime() - 30 * 24 * 60 * 60 * 1000
      : 0;

  const filteredOrders = orders.filter(
    (o) => new Date(o.createdAt).getTime() >= filterTimestamp
  );
  const filteredSubs = subscriptions.filter(
    (s) => new Date(s.createdAt).getTime() >= filterTimestamp
  );
  const filteredTxs = transactions.filter(
    (t) => new Date(t.createdAt).getTime() >= filterTimestamp
  );

  // Financial aggregates
  const totalCollectionsPaise = filteredSubs.reduce((sum, s) => sum + s.paidAmountPaise, 0);
  const totalPromoGrantedPaise = filteredSubs.reduce((sum, s) => sum + s.bonusAmountPaise, 0);

  const completedOrders = filteredOrders.filter((o) => o.orderStatus === 'completed');
  const totalSalesPaise = completedOrders.reduce((sum, o) => sum + o.totalAmountPaise, 0);
  const promoBurnedPaise = completedOrders.reduce((sum, o) => sum + o.promoPaidPaise, 0);
  const paidBurnedPaise = completedOrders.reduce((sum, o) => sum + o.directPaidPaise, 0);

  const totalOutstandingPaise = wallets.reduce((sum, w) => sum + w.totalBalancePaise, 0);
  const paidOutstandingPaise = wallets.reduce((sum, w) => sum + w.paidBalancePaise, 0);
  const promoOutstandingPaise = wallets.reduce((sum, w) => sum + w.promotionalBalancePaise, 0);

  // CSV Export Utility
  const exportCsv = (filename: string, rows: string[][]) => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      rows.map((e) => e.map((cell) => `"${cell}"`).join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportOrdersCsv = () => {
    const headers = [
      'Order Number',
      'Invoice Number',
      'Customer',
      'Phone',
      'Total Amount (INR)',
      'Promo Credit (INR)',
      'Paid Credit (INR)',
      'Payment Method',
      'Status',
      'Date Time',
    ];
    const data = filteredOrders.map((o) => [
      o.orderNumber,
      o.invoiceNumber,
      o.customerName || '',
      o.customerPhone || '',
      ((o.totalAmountPaise || 0) / 100).toFixed(2),
      ((o.promoPaidPaise || 0) / 100).toFixed(2),
      ((o.directPaidPaise || 0) / 100).toFixed(2),
      o.paymentMethod,
      o.orderStatus,
      new Date(o.createdAt).toLocaleString('en-IN'),
    ]);
    exportCsv(`healthynation_orders_${dateFilter}.csv`, [headers, ...data]);
  };

  const handleExportLedgerCsv = () => {
    const headers = [
      'Transaction ID',
      'Customer ID',
      'Type',
      'Note',
      'Total Amount (INR)',
      'Paid Amount (INR)',
      'Promo Amount (INR)',
      'Balance After Paid',
      'Balance After Promo',
      'Timestamp',
    ];
    const data = filteredTxs.map((t) => [
      t.id,
      t.customerId,
      t.type,
      t.referenceNote || '',
      ((t.totalAmountPaise || 0) / 100).toFixed(2),
      ((t.paidAmountPaise || 0) / 100).toFixed(2),
      ((t.promoAmountPaise || 0) / 100).toFixed(2),
      ((t.balanceAfterPaidPaise || 0) / 100).toFixed(2),
      ((t.balanceAfterPromoPaise || 0) / 100).toFixed(2),
      new Date(t.createdAt).toLocaleString('en-IN'),
    ]);
    exportCsv(`healthynation_ledger_audit_${dateFilter}.csv`, [headers, ...data]);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-charcoal-900 tracking-tight">
            Financial & Consumption Reports
          </h1>
          <p className="text-xs text-charcoal-500 mt-1">
            Reconcile prepaid inflow, food consumption debits, and outstanding customer wallet liability.
          </p>
        </div>

        {/* Date Filters */}
        <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-warm-200 shadow-xs">
          {(['today', '7d', '30d', 'all'] as const).map((key) => (
            <button
              key={key}
              onClick={() => setDateFilter(key)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg uppercase transition-all ${
                dateFilter === key
                  ? 'bg-forest-800 text-white shadow-xs'
                  : 'text-charcoal-600 hover:text-charcoal-900 hover:bg-warm-100'
              }`}
            >
              {key === 'today' ? 'Today' : key === '7d' ? '7 Days' : key === '30d' ? '30 Days' : 'All Time'}
            </button>
          ))}
        </div>
      </div>

      {/* Financial Breakdown Table */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Metric 1 */}
        <div className="p-5 bg-white rounded-2xl border border-warm-200 shadow-xs space-y-2">
          <span className="text-xs font-bold text-charcoal-500 uppercase tracking-wider block">
            Subscription Plan Cash Inflow
          </span>
          <span className="text-2xl font-black text-forest-900 font-mono block">
            {formatPaiseSimple(totalCollectionsPaise)}
          </span>
          <div className="text-[11px] text-charcoal-500 pt-2 border-t border-warm-100 flex justify-between font-mono">
            <span>Promo Bonus Granted:</span>
            <span className="text-olive-700 font-semibold">+{formatPaiseSimple(totalPromoGrantedPaise)}</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="p-5 bg-white rounded-2xl border border-warm-200 shadow-xs space-y-2">
          <span className="text-xs font-bold text-charcoal-500 uppercase tracking-wider block">
            Food & Beverage Consumption
          </span>
          <span className="text-2xl font-black text-charcoal-900 font-mono block">
            {formatPaiseSimple(totalSalesPaise)}
          </span>
          <div className="text-[11px] text-charcoal-500 pt-2 border-t border-warm-100 space-y-0.5 font-mono">
            <div className="flex justify-between">
              <span>Promo Consumed:</span>
              <span className="text-olive-700 font-semibold">{formatPaiseSimple(promoBurnedPaise)}</span>
            </div>
            <div className="flex justify-between">
              <span>Paid Consumed:</span>
              <span className="font-semibold text-charcoal-800">{formatPaiseSimple(paidBurnedPaise)}</span>
            </div>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="p-5 bg-white rounded-2xl border border-warm-200 shadow-xs space-y-2">
          <span className="text-xs font-bold text-charcoal-500 uppercase tracking-wider block">
            Outstanding Customer Liability
          </span>
          <span className="text-2xl font-black text-amber-600 font-mono block">
            {formatPaiseSimple(totalOutstandingPaise)}
          </span>
          <div className="text-[11px] text-charcoal-500 pt-2 border-t border-warm-100 space-y-0.5 font-mono">
            <div className="flex justify-between">
              <span>Paid Balances:</span>
              <span>{formatPaiseSimple(paidOutstandingPaise)}</span>
            </div>
            <div className="flex justify-between">
              <span>Promo Balances:</span>
              <span className="text-olive-700">{formatPaiseSimple(promoOutstandingPaise)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* CSV Export Bar */}
      <div className="p-5 bg-white rounded-2xl border border-warm-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-sm text-charcoal-900">
            Export Audit Ledger & Sales Records
          </h3>
          <p className="text-xs text-charcoal-500 mt-0.5">
            Download raw comma-separated spreadsheets for accounting and reconciliation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportOrdersCsv}
            className="gap-1.5"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
            <span>Export Orders CSV</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportLedgerCsv}
            className="gap-1.5"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-forest-700" />
            <span>Export Ledger CSV</span>
          </Button>
        </div>
      </div>

      {/* Recent Ledger Audit Entries Table */}
      <div className="bg-white rounded-2xl border border-warm-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-warm-100 flex items-center justify-between">
          <h3 className="font-bold text-sm text-charcoal-900">
            Immutable Transaction Ledger Stream ({filteredTxs.length})
          </h3>
          <span className="text-[11px] text-charcoal-500 font-mono">
            Chronological audit log
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-warm-50 text-charcoal-500 font-bold uppercase text-[10px] border-b border-warm-200">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Reference / Note</th>
                <th className="px-4 py-3 text-right">Debit / Credit</th>
                <th className="px-4 py-3 text-right">Promo Bal After</th>
                <th className="px-4 py-3 text-right">Paid Bal After</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-warm-100 font-mono text-charcoal-700">
              {filteredTxs.slice(0, 10).map((tx) => {
                const isCredit =
                  tx.type === 'paid_credit' ||
                  tx.type === 'bonus_credit' ||
                  tx.type === 'refund_credit';
                return (
                  <tr key={tx.id} className="hover:bg-warm-50/60 transition-colors">
                    <td className="px-4 py-3 text-charcoal-500 whitespace-nowrap">
                      {new Date(tx.createdAt).toLocaleString('en-IN', {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          isCredit
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-warm-200 text-charcoal-800'
                        }`}
                      >
                        {tx.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-sans text-charcoal-900 font-medium max-w-xs truncate">
                      {tx.referenceNote}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-bold ${
                        isCredit ? 'text-emerald-700' : 'text-charcoal-900'
                      }`}
                    >
                      {isCredit ? '+' : '-'}
                      {formatPaiseSimple(tx.totalAmountPaise)}
                    </td>
                    <td className="px-4 py-3 text-right text-olive-700">
                      {formatPaiseSimple(tx.balanceAfterPromoPaise)}
                    </td>
                    <td className="px-4 py-3 text-right text-charcoal-900">
                      {formatPaiseSimple(tx.balanceAfterPaidPaise)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

