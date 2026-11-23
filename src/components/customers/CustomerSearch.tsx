import React, { useState, useEffect } from 'react';
import { Customer, Wallet } from '../../types/database';
import { dataService } from '../../lib/dataService';
import { Search, UserCheck, Phone, Wallet as WalletIcon, Plus, QrCode } from 'lucide-react';
import { formatPaiseSimple } from '../../utils/currency';
import { formatPhoneDisplay } from '../../utils/phone';

interface CustomerSearchProps {
  onSelectCustomer: (customer: Customer, wallet: Wallet) => void;
  onOpenRegisterModal: () => void;
  onOpenQrScanner?: () => void;
  selectedCustomerId?: string;
}

export const CustomerSearch: React.FC<CustomerSearchProps> = ({
  onSelectCustomer,
  onOpenRegisterModal,
  onOpenQrScanner,
  selectedCustomerId,
}) => {
  const [query, setQuery] = useState('');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [walletsMap, setWalletsMap] = useState<Record<string, Wallet>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCustomers();
  }, [query]);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const results = await dataService.searchCustomers(query);
      setCustomers(results);

      // Load wallets for found customers
      const wMap: Record<string, Wallet> = {};
      await Promise.all(
        results.map(async (c) => {
          const w = await dataService.getWallet(c.id);
          wMap[c.id] = w;
        })
      );
      setWalletsMap(wMap);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-white rounded-2xl p-4 shadow-sm border border-warm-200">
      <div className="flex items-center justify-between gap-2 mb-3">
        <label className="text-xs font-bold uppercase tracking-wider text-charcoal-500">
          Customer Lookup
        </label>
        <div className="flex items-center gap-1.5">
          {onOpenQrScanner && (
            <button
              onClick={onOpenQrScanner}
              type="button"
              className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-warm-100 text-charcoal-700 hover:bg-warm-200 flex items-center gap-1 transition-colors"
            >
              <QrCode className="w-3.5 h-3.5 text-forest-700" />
              <span>Scan QR</span>
            </button>
          )}
          <button
            onClick={onOpenRegisterModal}
            type="button"
            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-forest-800 text-white hover:bg-forest-900 flex items-center gap-1 transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Customer</span>
          </button>
        </div>
      </div>

      {/* Search Input Box */}
      <div className="relative">
        <Search className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search by 10-digit mobile number, name, or ID..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white transition-all text-charcoal-900 placeholder:text-charcoal-400"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-charcoal-400 hover:text-charcoal-700"
          >
            Clear
          </button>
        )}
      </div>

      {/* Customer Quick List */}
      <div className="mt-3 max-h-56 overflow-y-auto space-y-2 divide-y divide-warm-100">
        {loading ? (
          <div className="text-center py-4 text-xs text-charcoal-400">Searching customers...</div>
        ) : customers.length === 0 ? (
          <div className="text-center py-5">
            <p className="text-xs text-charcoal-500 font-medium">No matching customer found.</p>
            <button
              onClick={onOpenRegisterModal}
              className="mt-2 text-xs text-forest-700 hover:underline font-semibold"
            >
              + Register "{query}" as a new customer
            </button>
          </div>
        ) : (
          customers.slice(0, 5).map((customer) => {
            const wallet = walletsMap[customer.id];
            const isSelected = selectedCustomerId === customer.id;

            return (
              <div
                key={customer.id}
                onClick={() => wallet && onSelectCustomer(customer, wallet)}
                className={`pt-2 first:pt-0 cursor-pointer p-2 rounded-xl transition-all flex items-center justify-between ${
                  isSelected
                    ? 'bg-forest-50 border border-forest-300'
                    : 'hover:bg-warm-50'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                      isSelected
                        ? 'bg-forest-800 text-white'
                        : 'bg-warm-200 text-charcoal-700'
                    }`}
                  >
                    {customer.fullName.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-charcoal-900 truncate">
                        {customer.fullName}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.2 bg-warm-200 text-charcoal-600 rounded font-mono">
                        {customer.customerCode}
                      </span>
                    </div>
                    <div className="text-xs text-charcoal-500 flex items-center gap-1 mt-0.5">
                      <Phone className="w-3 h-3 text-olive-600" />
                      <span>{formatPhoneDisplay(customer.phone)}</span>
                    </div>
                  </div>
                </div>

                {/* Wallet Balance Preview */}
                <div className="text-right shrink-0">
                  <span className="text-[10px] text-charcoal-400 block uppercase font-medium">
                    Wallet Balance
                  </span>
                  <span className="text-sm font-extrabold text-forest-800">
                    {wallet ? formatPaiseSimple(wallet.totalBalancePaise) : '...'}
                  </span>
                  {wallet && wallet.promotionalBalancePaise > 0 && (
                    <span className="block text-[9px] text-olive-600 font-semibold">
                      +{formatPaiseSimple(wallet.promotionalBalancePaise)} promo
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

