import React, { useState } from 'react';
import { useBrand } from '../../context/BrandContext';
import { Button } from '../../components/common/Button';
import { Settings, Save, CheckCircle2 } from 'lucide-react';

export const AdminSettingsPage: React.FC = () => {
  const { settings, updateSettings } = useBrand();

  const [cafeName, setCafeName] = useState(settings.cafeName);
  const [tagline, setTagline] = useState(settings.tagline);
  const [description, setDescription] = useState(settings.description);
  const [phone, setPhone] = useState(settings.phone);
  const [email, setEmail] = useState(settings.email);
  const [address, setAddress] = useState(settings.address);
  const [openingHours, setOpeningHours] = useState(settings.openingHours);
  const [gstNumber, setGstNumber] = useState(settings.gstNumber);
  const [gstRatePercent, setGstRatePercent] = useState<number>(settings.gstRatePercent);
  const [fssaiLicNo, setFssaiLicNo] = useState(settings.fssaiLicNo);
  const [instagram, setInstagram] = useState(settings.instagram);

  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);

    try {
      await updateSettings({
        cafeName: cafeName.trim(),
        tagline: tagline.trim(),
        description: description.trim(),
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        openingHours: openingHours.trim(),
        gstNumber: gstNumber.trim(),
        gstRatePercent,
        fssaiLicNo: fssaiLicNo.trim(),
        instagram: instagram.trim(),
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-black text-charcoal-900 tracking-tight">
          Brand Identity & Tax Configuration
        </h1>
        <p className="text-xs text-charcoal-500 mt-1">
          Configure temporary café brand name, address, tax breakdown rules, and legal licenses.
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-warm-200 p-6 shadow-xs space-y-5">
        {savedSuccess && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Settings updated successfully! Changes reflected immediately across all screens.</span>
          </div>
        )}

        {/* Section 1: Brand Tokens */}
        <div>
          <h3 className="text-sm font-bold text-charcoal-900 uppercase tracking-wide border-b border-warm-100 pb-2 mb-3">
            1. Brand Identity Tokens
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
                Café Brand Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={cafeName}
                onChange={(e) => setCafeName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
                Brand Tagline
              </label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
                Brand Narrative / Philosophy Summary
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Contact & Location */}
        <div>
          <h3 className="text-sm font-bold text-charcoal-900 uppercase tracking-wide border-b border-warm-100 pb-2 mb-3">
            2. Contact & Physical Outlet
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
                Official Phone Number
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
                Official Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
                Physical Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
                Operating Hours
              </label>
              <input
                type="text"
                value={openingHours}
                onChange={(e) => setOpeningHours(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
                Instagram Handle
              </label>
              <input
                type="text"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Taxation & Licensing */}
        <div>
          <h3 className="text-sm font-bold text-charcoal-900 uppercase tracking-wide border-b border-warm-100 pb-2 mb-3">
            3. GST & Food Safety (FSSAI)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
                GSTIN Number
              </label>
              <input
                type="text"
                value={gstNumber}
                onChange={(e) => setGstNumber(e.target.value)}
                placeholder="29AABCU9603R1Z7"
                className="w-full px-3.5 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
                GST Rate (%)
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="28"
                value={gstRatePercent}
                onChange={(e) => setGstRatePercent(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
                FSSAI License No.
              </label>
              <input
                type="text"
                value={fssaiLicNo}
                onChange={(e) => setFssaiLicNo(e.target.value)}
                placeholder="11224333000456"
                className="w-full px-3.5 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-3 border-t border-warm-100">
          <Button type="submit" variant="primary" isLoading={saving} className="gap-2">
            <Save className="w-4 h-4" />
            <span>Save Brand & Tax Tokens</span>
          </Button>
        </div>
      </form>
    </div>
  );
};

