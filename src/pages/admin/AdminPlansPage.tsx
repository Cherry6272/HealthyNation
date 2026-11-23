import React, { useState, useEffect } from 'react';
import { SubscriptionPlan } from '../../types/database';
import { dataService } from '../../lib/dataService';
import { formatPaiseSimple, inrToPaise, paiseToRupees } from '../../utils/currency';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import {
  CreditCard,
  Plus,
  Edit2,
  Copy,
  Power,
  CheckCircle2,
  XCircle,
  Sparkles,
} from 'lucide-react';

export const AdminPlansPage: React.FC = () => {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit/Create Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [priceRupees, setPriceRupees] = useState<number>(6000);
  const [bonusRupees, setBonusRupees] = useState<number>(700);
  const [benefitsString, setBenefitsString] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    setLoading(true);
    try {
      const all = await dataService.getPlans();
      setPlans(all);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingPlan(null);
    setName('');
    setDescription('');
    setPriceRupees(5000);
    setBonusRupees(500);
    setBenefitsString('Unlimited Validity\nFull Menu Access\nCarry Forward');
    setIsActive(true);
    setError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (plan: SubscriptionPlan) => {
    setEditingPlan(plan);
    setName(plan.name);
    setDescription(plan.description);
    setPriceRupees(paiseToRupees(plan.pricePaise));
    setBonusRupees(paiseToRupees(plan.bonusPaise));
    setBenefitsString(plan.benefits.join('\n'));
    setIsActive(plan.isActive);
    setError(null);
    setIsModalOpen(true);
  };

  const handleDuplicate = async (plan: SubscriptionPlan) => {
    try {
      await dataService.savePlan({
        name: `${plan.name} (Copy)`,
        description: plan.description,
        pricePaise: plan.pricePaise,
        bonusPaise: plan.bonusPaise,
        validityType: 'unlimited',
        isActive: true,
        benefits: [...plan.benefits],
        displayOrder: plan.displayOrder + 1,
      });
      loadPlans();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleStatus = async (id: string) => {
    try {
      await dataService.togglePlanStatus(id);
      loadPlans();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Plan name is required.');
      return;
    }
    if (priceRupees <= 0) {
      setError('Plan price must be greater than zero.');
      return;
    }

    setSaving(true);
    setError(null);

    const benefits = benefitsString
      .split('\n')
      .map((b) => b.trim())
      .filter(Boolean);

    try {
      await dataService.savePlan({
        id: editingPlan?.id,
        name: name.trim(),
        description: description.trim(),
        pricePaise: inrToPaise(priceRupees),
        bonusPaise: inrToPaise(bonusRupees),
        validityType: 'unlimited',
        isActive,
        benefits,
        displayOrder: editingPlan ? editingPlan.displayOrder : plans.length + 1,
      });
      setIsModalOpen(false);
      loadPlans();
    } catch (err: any) {
      setError(err?.message || 'Failed to save plan.');
    } finally {
      setSaving(false);
    }
  };

  const computedTotalPaise = inrToPaise(priceRupees) + inrToPaise(bonusRupees);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-charcoal-900 tracking-tight">
            Subscription Plan Builder
          </h1>
          <p className="text-xs text-charcoal-500 mt-1">
            Configure dynamic prepaid plans, promotional bonus credits, and unlimited validity tiers.
          </p>
        </div>
        <Button onClick={handleOpenCreate} variant="primary" className="gap-2">
          <Plus className="w-4 h-4" />
          <span>Create New Plan</span>
        </Button>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`bg-white rounded-2xl border p-5 flex flex-col justify-between shadow-xs transition-all ${
              plan.isActive
                ? 'border-warm-200 hover:border-warm-300'
                : 'border-warm-200 opacity-60 bg-warm-50/50'
            }`}
          >
            <div>
              {/* Header */}
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="font-extrabold text-base text-charcoal-900">{plan.name}</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    plan.isActive
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-warm-200 text-charcoal-600'
                  }`}
                >
                  {plan.isActive ? 'Active' : 'Deactivated'}
                </span>
              </div>
              <p className="text-xs text-charcoal-500 line-clamp-2 mb-4">{plan.description}</p>

              {/* Pricing breakdown */}
              <div className="p-3.5 bg-warm-50 rounded-xl border border-warm-200 space-y-2 mb-4 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-charcoal-600">Purchase Price:</span>
                  <span className="font-bold text-charcoal-900">
                    {formatPaiseSimple(plan.pricePaise)}
                  </span>
                </div>
                <div className="flex justify-between text-olive-700">
                  <span className="font-medium">Promotional Bonus:</span>
                  <span className="font-bold">+{formatPaiseSimple(plan.bonusPaise)}</span>
                </div>
                <div className="flex justify-between border-t border-warm-200 pt-1.5 font-bold text-forest-900 text-sm">
                  <span>Total Usable Credit:</span>
                  <span>{formatPaiseSimple(plan.totalCreditPaise)}</span>
                </div>
              </div>

              {/* Benefits list */}
              <div className="space-y-1.5 mb-4">
                <span className="text-[10px] font-bold text-charcoal-400 uppercase tracking-wider block">
                  Configured Privileges
                </span>
                {plan.benefits.map((b, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs text-charcoal-700">
                    <CheckCircle2 className="w-3.5 h-3.5 text-forest-700 shrink-0" />
                    <span>{b}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-warm-100 gap-2">
              <button
                type="button"
                onClick={() => handleToggleStatus(plan.id)}
                className={`text-xs font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-colors ${
                  plan.isActive
                    ? 'text-rose-700 hover:bg-rose-50'
                    : 'text-emerald-700 hover:bg-emerald-50'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                <span>{plan.isActive ? 'Deactivate' : 'Activate'}</span>
              </button>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleDuplicate(plan)}
                  className="p-1.5 rounded-lg text-charcoal-500 hover:bg-warm-100 hover:text-charcoal-800 transition-colors"
                  title="Duplicate Plan"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleOpenEdit(plan)}
                  className="gap-1"
                >
                  <Edit2 className="w-3 h-3" />
                  <span>Edit</span>
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingPlan ? `Edit ${editingPlan.name}` : 'Create Subscription Plan'}
        subtitle="Dynamic pricing, promotional bonus credit, and perks."
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 text-xs bg-rose-50 border border-rose-200 text-rose-700 rounded-xl">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
              Plan Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Premium Athlete / Starter Fuel"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
              Description
            </label>
            <textarea
              rows={2}
              placeholder="Brief summary of who this plan is tailored for..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white"
            />
          </div>

          {/* Pricing Row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
                Purchase Price (₹) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min={100}
                step={50}
                required
                value={priceRupees}
                onChange={(e) => setPriceRupees(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
                Promotional Bonus (₹)
              </label>
              <input
                type="number"
                min={0}
                step={50}
                value={bonusRupees}
                onChange={(e) => setBonusRupees(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white"
              />
            </div>
          </div>

          {/* Real-time Total Preview */}
          <div className="p-3 bg-warm-100 rounded-xl border border-warm-200 text-xs flex items-center justify-between">
            <span className="font-bold text-charcoal-700">Total Usable Customer Credit:</span>
            <span className="text-base font-black text-forest-900 font-mono">
              {formatPaiseSimple(computedTotalPaise)}
            </span>
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
              Plan Benefits & Perks (One per line)
            </label>
            <textarea
              rows={3}
              placeholder="Unlimited Validity&#10;Full Menu Access&#10;Free Monthly Macro Review"
              value={benefitsString}
              onChange={(e) => setBenefitsString(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white font-mono text-xs"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="plan-active"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 rounded text-forest-700 focus:ring-forest-600"
            />
            <label htmlFor="plan-active" className="text-xs text-charcoal-800 font-medium">
              Plan is active and immediately visible to staff and public website
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-warm-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={saving}>
              {editingPlan ? 'Update Plan' : 'Publish Plan'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

