import React, { useState, useEffect } from 'react';
import { Customer, PaymentMethod, SubscriptionPlan, Wallet } from '../../types/database';
import { dataService } from '../../lib/dataService';
import { formatPaiseSimple } from '../../utils/currency';
import { generateWhatsAppSubscriptionUrl } from '../../utils/whatsapp';
import { useBrand } from '../../context/BrandContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { CheckCircle2, Zap, MessageCircle } from 'lucide-react';

interface SubscriptionActivationModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: Customer | null;
  onActivated?: (wallet: Wallet) => void;
}

export const SubscriptionActivationModal: React.FC<SubscriptionActivationModalProps> = ({
  isOpen,
  onClose,
  customer,
  onActivated,
}) => {
  const { settings } = useBrand();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [paymentRef, setPaymentRef] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successResult, setSuccessResult] = useState<{
    planName: string;
    paidPaise: number;
    bonusPaise: number;
    totalCreditPaise: number;
    newBalancePaise: number;
    whatsAppUrl: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadPlans();
      setSuccessResult(null);
      setError(null);
      setPaymentRef('');
    }
  }, [isOpen]);

  const loadPlans = async () => {
    try {
      const allPlans = await dataService.getPlans();
      const active = allPlans.filter((p) => p.isActive);
      setPlans(active);
      if (active.length > 0) {
        // Default to Premium plan (popular) or first
        const defaultPlan = active.find((p) => p.pricePaise === 600000) || active[0];
        setSelectedPlanId(defaultPlan.id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleActivate = async () => {
    if (!customer) {
      setError('No customer selected.');
      return;
    }
    if (!selectedPlanId) {
      setError('Please select a subscription plan.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const idempotencyKey = `sub_act_${customer.id}_${selectedPlanId}_${Date.now()}`;
      const res = await dataService.activateSubscription({
        customerId: customer.id,
        planId: selectedPlanId,
        paymentMethod,
        paymentRef: paymentRef.trim() || undefined,
        idempotencyKey,
      });

      const selectedPlan = plans.find((p) => p.id === selectedPlanId)!;
      const waUrl = generateWhatsAppSubscriptionUrl({
        phone: customer.phone,
        customerName: customer.fullName,
        cafeName: settings.cafeName,
        planName: selectedPlan.name,
        paidPaise: selectedPlan.pricePaise,
        bonusPaise: selectedPlan.bonusPaise,
        totalCreditPaise: selectedPlan.totalCreditPaise,
        newBalancePaise: res.wallet.totalBalancePaise,
      });

      // Log WhatsApp
      await dataService.logWhatsAppMessage({
        customerId: customer.id,
        subscriptionId: res.subscription.id,
        phone: customer.phone,
        messageType: 'subscription_activation',
        messageBody: `Subscription Activated: ${selectedPlan.name}`,
        status: 'prepared',
      });

      setSuccessResult({
        planName: selectedPlan.name,
        paidPaise: selectedPlan.pricePaise,
        bonusPaise: selectedPlan.bonusPaise,
        totalCreditPaise: selectedPlan.totalCreditPaise,
        newBalancePaise: res.wallet.totalBalancePaise,
        whatsAppUrl: waUrl,
      });

      if (onActivated) {
        onActivated(res.wallet);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to activate subscription plan.');
    } finally {
      setLoading(false);
    }
  };

  const selectedPlan = plans.find((p) => p.id === selectedPlanId);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Activate Prepaid Subscription"
      subtitle={customer ? `Activating for ${customer.fullName} (${customer.phone})` : undefined}
      maxWidth="lg"
    >
      {successResult ? (
        <div className="text-center py-4 space-y-4">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-charcoal-900">
              Subscription Successfully Activated!
            </h3>
            <p className="text-xs text-charcoal-600 mt-1">
              {successResult.planName} added to {customer?.fullName}&apos;s account.
            </p>
          </div>

          <div className="p-4 bg-warm-100 rounded-xl text-left max-w-sm mx-auto space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-charcoal-500">Paid Amount:</span>
              <span className="font-bold text-charcoal-900 font-mono">
                {formatPaiseSimple(successResult.paidPaise)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-olive-700 font-medium">Promotional Bonus Credit:</span>
              <span className="font-bold text-olive-700 font-mono">
                +{formatPaiseSimple(successResult.bonusPaise)}
              </span>
            </div>
            <div className="flex justify-between border-t border-warm-200 pt-2">
              <span className="font-bold text-forest-900">Total Available Balance:</span>
              <span className="font-black text-forest-900 text-sm font-mono">
                {formatPaiseSimple(successResult.newBalancePaise)}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
            <a
              href={successResult.whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Send WhatsApp Confirmation</span>
            </a>
            <Button variant="outline" onClick={onClose}>
              Done
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {error && (
            <div className="p-3 text-xs bg-rose-50 border border-rose-200 text-rose-700 rounded-xl">
              {error}
            </div>
          )}

          {/* Plan Selector Grid */}
          <div>
            <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-2">
              Select Subscription Plan
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {plans.map((plan) => {
                const isSelected = plan.id === selectedPlanId;
                return (
                  <div
                    key={plan.id}
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                      isSelected
                        ? 'border-forest-800 bg-forest-50/70 shadow-sm'
                        : 'border-warm-200 bg-white hover:border-warm-300'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-bold text-charcoal-900 text-sm">{plan.name}</span>
                      {plan.bonusPaise > 0 && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-olive-100 text-olive-800 font-bold">
                          +{formatPaiseSimple(plan.bonusPaise)} Free
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-lg font-black text-forest-900">
                        {formatPaiseSimple(plan.pricePaise)}
                      </span>
                      <span className="text-[11px] text-charcoal-500">
                        (= {formatPaiseSimple(plan.totalCreditPaise)} credit)
                      </span>
                    </div>
                    <p className="text-[11px] text-charcoal-500 line-clamp-1 mt-1">
                      {plan.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Payment Method & Reference */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div>
              <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
                Payment Received Via <span className="text-rose-500">*</span>
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full px-3 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white font-medium"
              >
                <option value="upi">UPI / QR Payment</option>
                <option value="cash">Cash at Counter</option>
                <option value="card">Credit / Debit Card</option>
                <option value="other">Bank Transfer / Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
                Transaction / UTR Reference
              </label>
              <input
                type="text"
                placeholder="e.g. UPI Ref / Cash memo"
                value={paymentRef}
                onChange={(e) => setPaymentRef(e.target.value)}
                className="w-full px-3 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white font-mono"
              />
            </div>
          </div>

          {/* Summary Box */}
          {selectedPlan && (
            <div className="p-3.5 bg-warm-100 rounded-xl border border-warm-200 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-charcoal-600">Customer Pays:</span>
                <span className="font-bold text-charcoal-900 font-mono">
                  {formatPaiseSimple(selectedPlan.pricePaise)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-olive-700 font-medium">Promotional Credit Addition:</span>
                <span className="font-bold text-olive-700 font-mono">
                  +{formatPaiseSimple(selectedPlan.bonusPaise)}
                </span>
              </div>
              <div className="flex justify-between border-t border-warm-300 pt-1.5 font-bold">
                <span className="text-forest-900">Total Added to Wallet:</span>
                <span className="text-forest-900 text-sm font-black font-mono">
                  {formatPaiseSimple(selectedPlan.totalCreditPaise)}
                </span>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-warm-100">
            <Button variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleActivate}
              isLoading={loading}
              className="gap-1.5"
            >
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Confirm Payment & Activate</span>
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
};

