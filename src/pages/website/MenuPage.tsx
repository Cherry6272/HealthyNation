import React, { useState, useEffect } from 'react';
import { MenuCategory, MenuItem } from '../../types/database';
import { dataService } from '../../lib/dataService';
import { formatPaiseSimple } from '../../utils/currency';
import { Search, Flame, Sparkles } from 'lucide-react';

export const MenuPage: React.FC = () => {
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [dietaryFilter, setDietaryFilter] = useState<'all' | 'veg' | 'non_veg' | 'vegan'>('all');

  useEffect(() => {
    loadMenu();
  }, []);

  const loadMenu = async () => {
    try {
      const [cats, items] = await Promise.all([
        dataService.getCategories(),
        dataService.getMenuItems(),
      ]);
      setCategories(cats.filter((c) => c.isActive));
      setMenuItems(items.filter((i) => i.isAvailable));
    } catch (err) {
      console.error(err);
    }
  };

  const filteredItems = menuItems.filter((i) => {
    const matchesCat = selectedCat === 'all' || i.categoryId === selectedCat;
    const matchesDiet = dietaryFilter === 'all' || i.dietaryType === dietaryFilter;
    const matchesQuery =
      !query ||
      i.name.toLowerCase().includes(query.toLowerCase()) ||
      i.description.toLowerCase().includes(query.toLowerCase());
    return matchesCat && matchesDiet && matchesQuery;
  });

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-olive-800">
          Nutrition Calibrated Kitchen
        </span>
        <h1 className="font-editorial text-4xl sm:text-5xl font-black text-charcoal-900 tracking-tight">
          Precision Menu & Macros
        </h1>
        <p className="text-sm text-charcoal-600 leading-relaxed">
          Crafted from raw whole foods. Every serving displays exact grams of protein, calories, carbs, and healthy fats.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-warm-200 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Category Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full sm:w-auto py-1">
            <button
              onClick={() => setSelectedCat('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCat === 'all'
                  ? 'bg-forest-900 text-white shadow-xs'
                  : 'bg-warm-100 text-charcoal-700 hover:bg-warm-200'
              }`}
            >
              All Items ({menuItems.length})
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCat(c.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  selectedCat === c.id
                    ? 'bg-forest-900 text-white shadow-xs'
                    : 'bg-warm-100 text-charcoal-700 hover:bg-warm-200'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          {/* Search box */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-charcoal-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter dishes or ingredients..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-2 bg-warm-50 border border-warm-300 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-forest-600"
            />
          </div>
        </div>

        {/* Dietary toggle chips */}
        <div className="flex items-center gap-2 pt-2 border-t border-warm-100 text-xs">
          <span className="text-[10px] text-charcoal-400 uppercase font-bold">Diet:</span>
          <button
            onClick={() => setDietaryFilter('all')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
              dietaryFilter === 'all' ? 'bg-forest-100 text-forest-900 font-bold' : 'text-charcoal-600'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setDietaryFilter('veg')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
              dietaryFilter === 'veg' ? 'bg-emerald-100 text-emerald-900 font-bold' : 'text-charcoal-600'
            }`}
          >
            Vegetarian
          </button>
          <button
            onClick={() => setDietaryFilter('non_veg')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
              dietaryFilter === 'non_veg' ? 'bg-rose-100 text-rose-900 font-bold' : 'text-charcoal-600'
            }`}
          >
            Non-Veg
          </button>
          <button
            onClick={() => setDietaryFilter('vegan')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
              dietaryFilter === 'vegan' ? 'bg-olive-100 text-olive-900 font-bold' : 'text-charcoal-600'
            }`}
          >
            Vegan
          </button>
        </div>
      </div>

      {/* Menu Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-3xl overflow-hidden border border-warm-200 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
          >
            <div>
              <div className="aspect-[16/10] bg-warm-200 overflow-hidden relative">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 left-3 px-2 py-0.5 rounded-md bg-forest-950/85 backdrop-blur-xs text-olive-300 text-[10px] font-bold">
                  {item.proteinGrams}g Protein
                </div>
                <div className="absolute top-3 right-3 px-2 py-0.5 rounded-md bg-charcoal-950/80 backdrop-blur-xs text-white text-[10px] font-mono flex items-center gap-1">
                  <Flame className="w-3 h-3 text-amber-400 fill-amber-400" />
                  <span>{item.calories} kcal</span>
                </div>
              </div>

              <div className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-base text-charcoal-900 leading-snug">
                    {item.name}
                  </h3>
                  <span className="font-black text-base text-forest-900 font-mono shrink-0">
                    {formatPaiseSimple(item.pricePaise)}
                  </span>
                </div>

                <p className="text-xs text-charcoal-500 leading-relaxed line-clamp-2">
                  {item.description}
                </p>

                {/* Macro Quad */}
                <div className="grid grid-cols-4 gap-1 p-2 bg-warm-50 rounded-xl border border-warm-200 text-center text-xs font-mono">
                  <div>
                    <span className="text-olive-700 font-bold block">{item.proteinGrams}g</span>
                    <span className="text-[9px] text-charcoal-400 font-sans">Protein</span>
                  </div>
                  <div>
                    <span className="text-charcoal-800 font-bold block">{item.calories}</span>
                    <span className="text-[9px] text-charcoal-400 font-sans">kcal</span>
                  </div>
                  <div>
                    <span className="text-charcoal-800 font-bold block">{item.carbsGrams}g</span>
                    <span className="text-[9px] text-charcoal-400 font-sans">Carbs</span>
                  </div>
                  <div>
                    <span className="text-charcoal-800 font-bold block">{item.fatGrams}g</span>
                    <span className="text-[9px] text-charcoal-400 font-sans">Fat</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-5 pb-5 pt-1">
              <span className="text-[11px] text-charcoal-500 block italic">
                Available at café counter & for active prepaid subscriptions.
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

