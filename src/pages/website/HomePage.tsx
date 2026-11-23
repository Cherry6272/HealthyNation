import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useBrand } from '../../context/BrandContext';
import { dataService } from '../../lib/dataService';
import { MenuItem, SubscriptionPlan } from '../../types/database';
import { formatPaiseSimple } from '../../utils/currency';
import {
  Flame,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Zap,
  MapPin,
  Clock,
  Phone,
  MessageCircle,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const { settings } = useBrand();
  const [featuredDishes, setFeaturedDishes] = useState<MenuItem[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);

  useEffect(() => {
    loadHomeData();
  }, []);

  const loadHomeData = async () => {
    try {
      const [items, allPlans] = await Promise.all([
        dataService.getMenuItems(),
        dataService.getPlans(),
      ]);
      setFeaturedDishes(items.slice(0, 4));
      setPlans(allPlans.filter((p) => p.isActive));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-24 bg-warm-50 text-charcoal-900 overflow-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative pt-12 pb-20 md:pt-20 md:pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Narrative */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-forest-100 border border-forest-200 text-forest-900 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-forest-700" />
                <span>Culinary Craft Meets Sports Science</span>
              </div>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-black text-charcoal-900 tracking-tight leading-[1.1]">
                Precision protein meals. <br />
                <span className="italic font-normal text-forest-800">
                  Zero refined sugars.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-charcoal-600 leading-relaxed max-w-xl">
                Every single bowl, oats recipe, and shake is scientifically calibrated for exact macronutrient density. Whole food nutrition designed for peak physical performance.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/menu"
                  className="px-6 py-3.5 rounded-xl bg-forest-900 hover:bg-forest-800 text-white font-bold text-sm flex items-center gap-2 shadow-md transition-all active:scale-[0.98]"
                >
                  <span>Explore Menu & Macros</span>
                  <ArrowRight className="w-4 h-4 text-olive-400" />
                </Link>

                <Link
                  to="/subscriptions"
                  className="px-6 py-3.5 rounded-xl bg-white hover:bg-warm-100 border border-warm-300 text-charcoal-900 font-bold text-sm transition-all shadow-xs"
                >
                  <span>Prepaid Fuel Plans</span>
                </Link>
              </div>

              {/* Macro Pillar highlights */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-warm-200 text-charcoal-700">
                <div>
                  <span className="font-editorial text-2xl sm:text-3xl font-black text-forest-900 block leading-tight">
                    30g–48g
                  </span>
                  <span className="text-xs text-charcoal-500 font-medium">Protein per main bowl</span>
                </div>
                <div>
                  <span className="font-editorial text-2xl sm:text-3xl font-black text-forest-900 block leading-tight">
                    100%
                  </span>
                  <span className="text-xs text-charcoal-500 font-medium">Whole food ingredients</span>
                </div>
                <div>
                  <span className="font-editorial text-2xl sm:text-3xl font-black text-forest-900 block leading-tight">
                    Zero
                  </span>
                  <span className="text-xs text-charcoal-500 font-medium">Refined sugar or fillers</span>
                </div>
              </div>
            </div>

            {/* Right Hero Visual Showcase */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden aspect-[4/5] shadow-2xl border-4 border-white bg-warm-200">
                <img
                  src="https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=1000&q=80"
                  alt="Healthy Protein Power Bowl"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/80 via-transparent to-transparent" />

                {/* Live Macro Floating Tag */}
                <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-white/95 backdrop-blur-md shadow-xl border border-warm-100 text-charcoal-900">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-sm">Grilled Herb Chicken Bowl</span>
                    <span className="text-xs font-mono font-bold text-forest-900">₹380</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-charcoal-600 font-mono">
                    <span className="text-olive-700 font-bold">48g Protein</span>
                    <span>•</span>
                    <span>560 kcal</span>
                    <span>•</span>
                    <span>Sous-vide chicken breast</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PHILOSOPHY SECTION */}
      <section id="philosophy" className="bg-forest-950 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-olive-400">
              Our Food Philosophy
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-black text-white tracking-tight">
              Honest ingredients. Clean energy. Relentless culinary discipline.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-forest-900/60 border border-forest-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-forest-800 flex items-center justify-center text-olive-400 font-bold">
                01
              </div>
              <h3 className="text-lg font-bold text-white">Precision Macro Audit</h3>
              <p className="text-xs text-warm-300 leading-relaxed">
                We measure every portion of protein, carbohydrate, and healthy fat with culinary scales. You never have to guess what you are fueling your body with.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-forest-900/60 border border-forest-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-forest-800 flex items-center justify-center text-olive-400 font-bold">
                02
              </div>
              <h3 className="text-lg font-bold text-white">Uncompromising Quality</h3>
              <p className="text-xs text-warm-300 leading-relaxed">
                Cold-filtered whey isolate, organic rolled oats, tender sous-vide chicken, fresh avocado, ceremonial grade matcha, and cold-pressed extra virgin olive oil.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-forest-900/60 border border-forest-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-forest-800 flex items-center justify-center text-olive-400 font-bold">
                03
              </div>
              <h3 className="text-lg font-bold text-white">Zero Artificial Junk</h3>
              <p className="text-xs text-warm-300 leading-relaxed">
                No high-fructose corn syrups, no commercial seed oils, no hydrogenated fats. Just authentic, wholesome culinary nutrition crafted fresh upon order.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SIGNATURE DISHES SHOWCASE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-olive-800">
              Kitchen Highlights
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-black text-charcoal-900 tracking-tight mt-1">
              Signature Nutrition Bowls & Shakes
            </h2>
          </div>
          <Link
            to="/menu"
            className="text-xs font-bold text-forest-800 hover:text-forest-950 flex items-center gap-1"
          >
            <span>View Full Menu ({featuredDishes.length} items)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredDishes.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl overflow-hidden border border-warm-200 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div className="aspect-[4/3] bg-warm-200 overflow-hidden relative">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-forest-950/85 backdrop-blur-xs text-olive-300 text-[10px] font-bold">
                  {item.proteinGrams}g Protein
                </div>
              </div>

              <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-sm text-charcoal-900 leading-snug">
                    {item.name}
                  </h3>
                  <p className="text-xs text-charcoal-500 line-clamp-2 mt-1">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-warm-100 font-mono">
                  <span className="text-sm font-black text-forest-900">
                    {formatPaiseSimple(item.pricePaise)}
                  </span>
                  <span className="text-[11px] text-charcoal-500">
                    {item.calories} kcal
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. PREPAID FUEL PROGRAM SHOWCASE */}
      <section className="bg-warm-100 py-20 border-y border-warm-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-olive-800">
              Smart Fitness Membership
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-black text-charcoal-900 tracking-tight">
              Prepaid Nutrition Credit Program
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-600">
              Subscribe once, receive instant promotional bonus credit, and enjoy unlimited carry-forward validity. Zero expiry on your wallet.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className="bg-white rounded-3xl p-6 border-2 border-warm-200 hover:border-forest-800 transition-all shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-black text-base text-charcoal-900">{plan.name}</span>
                    {plan.bonusPaise > 0 && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-olive-100 text-olive-800 font-bold">
                        +{formatPaiseSimple(plan.bonusPaise)} Free
                      </span>
                    )}
                  </div>

                  <div className="my-3 font-mono">
                    <span className="text-2xl font-black text-forest-900">
                      {formatPaiseSimple(plan.pricePaise)}
                    </span>
                    <span className="text-xs text-charcoal-500 block mt-0.5">
                      Usable Balance: {formatPaiseSimple(plan.totalCreditPaise)}
                    </span>
                  </div>

                  <p className="text-xs text-charcoal-500 mb-4">{plan.description}</p>

                  <div className="space-y-2 text-xs text-charcoal-700 pt-2 border-t border-warm-100">
                    {plan.benefits.map((b, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-forest-700 shrink-0" />
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-6 border-t border-warm-100 mt-6">
                  <div className="p-2.5 rounded-xl bg-warm-50 text-[11px] text-center text-charcoal-600 font-medium">
                    Counter Assisted Activation
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center pt-2">
            <Link
              to="/subscriptions"
              className="inline-flex items-center gap-2 text-xs font-bold text-forest-800 hover:text-forest-950 uppercase tracking-wider"
            >
              <span>Learn how the subscription works &rarr;</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 5. VISIT THE CAFÉ & LOCATION */}
      <section id="contact" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="bg-white rounded-3xl border border-warm-200 p-8 sm:p-12 shadow-sm grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-5">
            <span className="text-xs font-bold uppercase tracking-widest text-olive-800">
              Physical Outlet
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-black text-charcoal-900 tracking-tight">
              Fuel your day with our counter team.
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed">
              Step in after your workout or pick up clean fuel before your day starts. Our team will assist with customer registration and instant wallet activation.
            </p>

            <div className="space-y-3 pt-2 text-xs text-charcoal-700">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-forest-700 shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-forest-700 shrink-0" />
                <span>{settings.openingHours}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-forest-700 shrink-0" />
                <span>{settings.phone}</span>
              </div>
            </div>

            <div className="pt-4 flex items-center gap-3">
              <a
                href={`https://wa.me/91${settings.phone.replace(/[^\d]/g, '')}?text=Hello%20${encodeURIComponent(settings.cafeName)}!%20I%20would%20like%20to%20inquire%20about%20your%20nutrition%20plans.`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Café Counter</span>
              </a>
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden aspect-[16/10] bg-warm-200 border border-warm-200">
            <img
              src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80"
              alt="Café Counter Atmosphere"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
};

