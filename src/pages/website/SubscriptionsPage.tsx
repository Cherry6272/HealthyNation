import React, { useState, useEffect } from 'react';
import { SubscriptionPlan } from '../../types/database';
import { dataService } from '../../lib/dataService';
import { formatPaiseSimple } from '../../utils/currency';
import { CheckCircle2, Zap, ShieldCheck, MapPin } from 'lucide-react';
import { useBrand } from '../../context/BrandContext';

export const SubscriptionsPage: React.FC = () => {
  const { settings } = useBrand();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      const all = await dataService.getPlans();
      setPlans(all.filter((p) => p.isActive));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-olive-800">
          Prepaid Performance Memberships
        </span>
        <h1 className="font-editorial text-4xl sm:text-5xl font-black text-charcoal-900 tracking-tight">
          Fuel Subscription Plans
        </h1>
        <p className="text-sm text-charcoal-600 leading-relaxed">
          Prepay your monthly or seasonal nutrition budget, receive instant promotional bonus credit, and enjoy unlimited carry-forward validity.
        </p>
      </div>

      {/* Plans Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className="bg-white rounded-3xl p-6 border-2 border-warm-200 hover:border-forest-800 transition-all shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-black text-lg text-charcoal-900">{plan.name}</span>
                {plan.bonusPaise > 0 && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-olive-100 text-olive-800 font-bold">
                    +{formatPaiseSimple(plan.bonusPaise)} Free
                  </span>
                )}
              </div>

              <p className="text-xs text-charcoal-500 min-h-10 leading-normal">
                {plan.description}
              </p>

              {/* Price Callout */}
              <div className="my-4 p-3.5 bg-warm-50 rounded-2xl border border-warm-200 font-mono text-center">
                <span className="text-2xl font-black text-forest-900 block">
                  {formatPaiseSimple(plan.pricePaise)}
                </span>
                <span className="text-xs font-bold text-olive-700 block mt-0.5">
                  Total Usable: {formatPaiseSimple(plan.totalCreditPaise)}
                </span>
              </div>

              {/* Benefits */}
              <div className="space-y-2 pt-2 border-t border-warm-100 text-xs text-charcoal-700">
                {plan.benefits.map((b, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-forest-700 shrink-0" />
                    <span>{b}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Counter activation button note */}
            <div className="pt-6 border-t border-warm-100 mt-6">
              <a
                href="/#contact"
                className="w-full py-2.5 px-3 rounded-xl bg-forest-900 hover:bg-forest-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
              >
                <Zap className="w-3.5 h-3.5 text-amber-300" />
                <span>Activate at Café Counter</span>
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* How it works info section */}
      <div className="bg-forest-950 text-white rounded-3xl p-8 sm:p-12 space-y-8">
        <div className="max-w-2xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-olive-400">
            Frictionless & Transparent
          </span>
          <h2 className="font-editorial text-3xl font-black text-white">
            How The Fuel Program Operates
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-warm-300">
          <div className="space-y-2">
            <span className="w-8 h-8 rounded-lg bg-forest-800 flex items-center justify-center font-bold text-olive-400 text-sm">
              1
            </span>
            <h4 className="font-bold text-white text-sm">Staff Assisted Activation</h4>
            <p className="leading-relaxed">
              Visit our café counter. Staff registers your normalized phone number and activates your chosen plan with Cash, UPI, or Card.
            </p>
          </div>

          <div className="space-y-2">
            <span className="w-8 h-8 rounded-lg bg-forest-800 flex items-center justify-center font-bold text-olive-400 text-sm">
              2
            </span>
            <h4 className="font-bold text-white text-sm">Promotional Bonus First</h4>
            <p className="leading-relaxed">
              Every time you order a protein bowl or shake, the system automatically consumes your promotional free bonus credit before touching your paid balance.
            </p>
          </div>

          <div className="space-y-2">
            <span className="w-8 h-8 rounded-lg bg-forest-800 flex items-center justify-center font-bold text-olive-400 text-sm">
              3
            </span>
            <h4 className="font-bold text-white text-sm">Unlimited Validity</h4>
            <p className="leading-relaxed">
              Zero expiry. Unused balances carry forward indefinitely. Instant WhatsApp receipts sent after every counter order.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

