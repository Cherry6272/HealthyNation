import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { dataService } from '../../lib/dataService';
import { isValidPhone, normalizePhone } from '../../utils/phone';
import { Customer } from '../../types/database';

interface CustomerRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCustomerCreated: (customer: Customer) => void;
  initialPhone?: string;
}

export const CustomerRegistrationModal: React.FC<CustomerRegistrationModalProps> = ({
  isOpen,
  onClose,
  onCustomerCreated,
  initialPhone = '',
}) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState(initialPhone);
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [whatsappConsent, setWhatsappConsent] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = fullName.trim();
    if (!trimmedName) {
      setError('Please provide customer full name.');
      return;
    }

    if (!isValidPhone(phone)) {
      setError('Please enter a valid 10-digit Indian mobile number (e.g. 9876543210).');
      return;
    }

    setLoading(true);
    try {
      const created = await dataService.registerCustomer({
        fullName: trimmedName,
        phone: normalizePhone(phone),
        email: email.trim() || undefined,
        notes: notes.trim() || undefined,
        whatsappConsent,
      });

      // Reset form
      setFullName('');
      setPhone('');
      setEmail('');
      setNotes('');
      setWhatsappConsent(true);

      onCustomerCreated(created);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to register customer');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Register New Customer"
      subtitle="Create customer profile and initialize lifetime prepaid wallet."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 text-xs bg-rose-50 border border-rose-200 text-rose-700 rounded-xl">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
            Full Name <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Vikram Malhotra"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
            Mobile Number (Primary ID) <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-charcoal-400">
              +91
            </span>
            <input
              type="tel"
              required
              maxLength={10}
              placeholder="9876543210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full pl-12 pr-4 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white"
            />
          </div>
          <p className="text-[10px] text-charcoal-500 mt-1">
            Normalized to 10 digits to prevent duplicate accounts.
          </p>
        </div>

        <div>
          <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
            Email (Optional)
          </label>
          <input
            type="email"
            placeholder="e.g. vikram@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
            Dietary Notes / Preferences (Optional)
          </label>
          <textarea
            rows={2}
            placeholder="e.g. High-protein, lactose intolerant, gluten free..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-2 pt-1">
          <input
            type="checkbox"
            id="whatsapp-consent"
            checked={whatsappConsent}
            onChange={(e) => setWhatsappConsent(e.target.checked)}
            className="w-4 h-4 rounded text-forest-700 focus:ring-forest-600 border-warm-400"
          />
          <label htmlFor="whatsapp-consent" className="text-xs text-charcoal-700 font-medium">
            Customer consents to receive digital receipts on WhatsApp
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-warm-100">
          <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={loading}>
            Register & Create Wallet
          </Button>
        </div>
      </form>
    </Modal>
  );
};

