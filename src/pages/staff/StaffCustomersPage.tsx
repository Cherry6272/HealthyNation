import React, { useState, useEffect } from 'react';
import { Customer, Wallet } from '../../types/database';
import { dataService } from '../../lib/dataService';
import { formatPaiseSimple } from '../../utils/currency';
import { formatPhoneDisplay } from '../../utils/phone';
import { StaffBottomNav } from '../../components/pos/StaffBottomNav';
import { CustomerRegistrationModal } from '../../components/customers/CustomerRegistrationModal';
import { CustomerDetailsDrawer } from '../../components/customers/CustomerDetailsDrawer';
import { SubscriptionActivationModal } from '../../components/subscriptions/SubscriptionActivationModal';
import { Search, UserPlus, Phone, Wallet as WalletIcon, ChevronRight } from 'lucide-react';

export const StaffCustomersPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [walletsMap, setWalletsMap] = useState<Record<string, Wallet>>({});
  const [loading, setLoading] = useState(false);

  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);

  useEffect(() => {
    loadCustomers();
  }, [query]);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const results = await dataService.searchCustomers(query);
      setCustomers(results);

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
    <div className="min-h-screen bg-warm-50 pb-24">
      <div className="max-w-md mx-auto px-4 py-5 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-black text-charcoal-900 tracking-tight">
              Customer Directory
            </h1>
            <p className="text-xs text-charcoal-500 mt-0.5">
              Wallet records, prepaid plans & customer search
            </p>
          </div>
          <button
            onClick={() => setIsRegisterOpen(true)}
            className="px-3 py-2 rounded-xl bg-forest-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm hover:bg-forest-900 transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Register</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by 10-digit phone, name, or ID..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-warm-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-600 shadow-xs"
          />
        </div>

        {/* Customer Cards List */}
        <div className="space-y-2.5">
          {loading ? (
            <div className="text-center py-8 text-xs text-charcoal-400">Loading customers...</div>
          ) : customers.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-warm-200 p-6">
              <p className="text-sm font-bold text-charcoal-700">No customers found</p>
              <p className="text-xs text-charcoal-400 mt-1">
                No customer matching "{query}".
              </p>
              <button
                onClick={() => setIsRegisterOpen(true)}
                className="mt-3 px-3 py-1.5 rounded-lg bg-forest-800 text-white text-xs font-bold"
              >
                + Register New Profile
              </button>
            </div>
          ) : (
            customers.map((c) => {
              const w = walletsMap[c.id];
              return (
                <div
                  key={c.id}
                  onClick={() => setSelectedCustomer(c)}
                  className="p-3.5 bg-white rounded-2xl border border-warm-200 hover:border-warm-300 shadow-xs cursor-pointer transition-all flex items-center justify-between"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-forest-100 border border-forest-200 text-forest-800 font-bold text-sm flex items-center justify-center shrink-0">
                      {c.fullName.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-charcoal-900 truncate">
                          {c.fullName}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.2 bg-warm-200 text-charcoal-600 rounded font-mono">
                          {c.customerCode}
                        </span>
                      </div>
                      <span className="text-xs text-charcoal-500 flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3 text-olive-600" />
                        <span>{formatPhoneDisplay(c.phone)}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <span className="text-[9px] text-charcoal-400 uppercase font-medium block">
                        Wallet Balance
                      </span>
                      <span className="text-sm font-extrabold text-forest-900 font-mono">
                        {w ? formatPaiseSimple(w.totalBalancePaise) : '...'}
                      </span>
                      {w && w.promotionalBalancePaise > 0 && (
                        <span className="text-[9px] text-olive-700 block font-semibold">
                          +{formatPaiseSimple(w.promotionalBalancePaise)} promo
                        </span>
                      )}
                    </div>
                    <ChevronRight className="w-4 h-4 text-charcoal-400" />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <StaffBottomNav />

      {/* Modals & Drawer */}
      <CustomerRegistrationModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        onCustomerCreated={() => loadCustomers()}
      />

      <CustomerDetailsDrawer
        customer={selectedCustomer}
        onClose={() => setSelectedCustomer(null)}
        onOpenSubscriptionModal={(cust) => {
          setSelectedCustomer(cust);
          setIsSubscriptionModalOpen(true);
        }}
        onCustomerUpdated={() => loadCustomers()}
      />

      <SubscriptionActivationModal
        isOpen={isSubscriptionModalOpen}
        onClose={() => setIsSubscriptionModalOpen(false)}
        customer={selectedCustomer}
        onActivated={() => {
          loadCustomers();
          if (selectedCustomer) {
            dataService.getWallet(selectedCustomer.id);
          }
        }}
      />
    </div>
  );
};

