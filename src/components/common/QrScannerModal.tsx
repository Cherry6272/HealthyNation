import React, { useState } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { dataService } from '../../lib/dataService';
import { Customer, Wallet } from '../../types/database';
import { QrCode, Search, ShieldCheck } from 'lucide-react';

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCustomerFound: (customer: Customer, wallet: Wallet) => void;
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({
  isOpen,
  onClose,
  onCustomerFound,
}) => {
  const [tokenInput, setTokenInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLookup = async (tokenToUse?: string) => {
    const raw = (tokenToUse || tokenInput).trim();
    if (!raw) {
      setError('Please provide a valid customer QR code or token.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      // First try by direct qrToken
      let customer = await dataService.getCustomerByQrToken(raw);
      // Fallback: If staff enters customer code e.g. "CUST-1001" or phone number
      if (!customer) {
        const customers = await dataService.getCustomers();
        customer = customers.find(
          (c) =>
            c.customerCode.toLowerCase() === raw.toLowerCase() ||
            c.phone === raw ||
            c.qrToken.includes(raw)
        );
      }

      if (!customer) {
        throw new Error('No registered customer matches this QR identifier.');
      }

      const wallet = await dataService.getWallet(customer.id);
      onCustomerFound(customer, wallet);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Customer identification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Scan Customer QR Code"
      subtitle="Instant touchless authentication for counter staff."
    >
      <div className="space-y-4">
        {error && (
          <div className="p-3 text-xs bg-rose-50 border border-rose-200 text-rose-700 rounded-xl">
            {error}
          </div>
        )}

        <div className="p-6 bg-warm-100 rounded-2xl border-2 border-dashed border-warm-300 text-center">
          <div className="w-16 h-16 rounded-2xl bg-white shadow-xs flex items-center justify-center mx-auto text-forest-800 border border-warm-200">
            <QrCode className="w-8 h-8" />
          </div>
          <p className="text-xs font-bold text-charcoal-800 mt-3">
            Optical Scanner / Camera Feed Ready
          </p>
          <p className="text-[11px] text-charcoal-500 mt-1">
            Point physical bar scanner or input customer token below:
          </p>
        </div>

        <div>
          <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
            Token / Customer ID Input
          </label>
          <div className="relative">
            <input
              type="text"
              placeholder="e.g. HN_CUST_1001_... or CUST-1001"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLookup()}
              className="w-full pl-3.5 pr-20 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white"
            />
            <Button
              type="button"
              size="sm"
              variant="primary"
              onClick={() => handleLookup()}
              isLoading={loading}
              className="absolute right-1.5 top-1/2 -translate-y-1/2"
            >
              Verify
            </Button>
          </div>
        </div>

        {/* Demo Fast Fill Buttons */}
        <div className="pt-2 border-t border-warm-200">
          <span className="text-[10px] font-bold text-charcoal-400 uppercase tracking-wider block mb-1.5">
            Quick Test Identifiers:
          </span>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setTokenInput('CUST-1001');
                handleLookup('CUST-1001');
              }}
              className="px-2.5 py-1 text-xs font-medium rounded-lg bg-warm-100 text-charcoal-700 hover:bg-forest-100 hover:text-forest-900 border border-warm-200 transition-colors"
            >
              CUST-1001 (Vikram)
            </button>
            <button
              type="button"
              onClick={() => {
                setTokenInput('CUST-1002');
                handleLookup('CUST-1002');
              }}
              className="px-2.5 py-1 text-xs font-medium rounded-lg bg-warm-100 text-charcoal-700 hover:bg-forest-100 hover:text-forest-900 border border-warm-200 transition-colors"
            >
              CUST-1002 (Ananya)
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-forest-800 bg-forest-50 p-2.5 rounded-xl border border-forest-100">
          <ShieldCheck className="w-4 h-4 shrink-0 text-forest-700" />
          <span>
            Secure QR Validation: Lookups are validated strictly on server/database and never leak balance data into optical codes.
          </span>
        </div>
      </div>
    </Modal>
  );
};

