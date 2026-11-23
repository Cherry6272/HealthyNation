import React, { useState, useEffect } from 'react';
import { MenuCategory, MenuItem, DietaryType } from '../../types/database';
import { dataService } from '../../lib/dataService';
import { formatPaiseSimple, inrToPaise, paiseToRupees } from '../../utils/currency';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import {
  UtensilsCrossed,
  Plus,
  Edit2,
  Power,
  Flame,
  Search,
  Filter,
} from 'lucide-react';

export const AdminMenuPage: React.FC = () => {
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [query, setQuery] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // Form Fields
  const [categoryId, setCategoryId] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [priceRupees, setPriceRupees] = useState<number>(350);
  const [proteinGrams, setProteinGrams] = useState<number>(35);
  const [calories, setCalories] = useState<number>(450);
  const [carbsGrams, setCarbsGrams] = useState<number>(40);
  const [fatGrams, setFatGrams] = useState<number>(12);
  const [dietaryType, setDietaryType] = useState<DietaryType>('veg');
  const [imageUrl, setImageUrl] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadMenu();
  }, []);

  const loadMenu = async () => {
    try {
      const [cats, items] = await Promise.all([
        dataService.getCategories(),
        dataService.getMenuItems(),
      ]);
      setCategories(cats);
      setMenuItems(items);
      if (cats.length > 0 && !categoryId) {
        setCategoryId(cats[0].id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenCreate = () => {
    setEditingItem(null);
    setName('');
    setDescription('');
    setPriceRupees(350);
    setProteinGrams(35);
    setCalories(450);
    setCarbsGrams(40);
    setFatGrams(12);
    setDietaryType('veg');
    setImageUrl('https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80');
    setIsAvailable(true);
    setError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: MenuItem) => {
    setEditingItem(item);
    setCategoryId(item.categoryId);
    setName(item.name);
    setDescription(item.description);
    setPriceRupees(paiseToRupees(item.pricePaise));
    setProteinGrams(item.proteinGrams);
    setCalories(item.calories);
    setCarbsGrams(item.carbsGrams);
    setFatGrams(item.fatGrams);
    setDietaryType(item.dietaryType);
    setImageUrl(item.imageUrl || '');
    setIsAvailable(item.isAvailable);
    setError(null);
    setIsModalOpen(true);
  };

  const handleToggleAvailability = async (id: string) => {
    try {
      await dataService.toggleMenuItemAvailability(id);
      loadMenu();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Dish name is required.');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await dataService.saveMenuItem({
        id: editingItem?.id,
        categoryId,
        name: name.trim(),
        description: description.trim(),
        pricePaise: inrToPaise(priceRupees),
        proteinGrams,
        calories,
        carbsGrams,
        fatGrams,
        dietaryType,
        isAvailable,
        displayOrder: editingItem ? editingItem.displayOrder : menuItems.length + 1,
        imageUrl: imageUrl.trim() || undefined,
      });
      setIsModalOpen(false);
      loadMenu();
    } catch (err: any) {
      setError(err?.message || 'Failed to save menu item.');
    } finally {
      setSaving(false);
    }
  };

  const filteredItems = menuItems.filter((i) => {
    const matchesCat = selectedCat === 'all' || i.categoryId === selectedCat;
    const matchesQuery =
      !query ||
      i.name.toLowerCase().includes(query.toLowerCase()) ||
      i.description.toLowerCase().includes(query.toLowerCase());
    return matchesCat && matchesQuery;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-charcoal-900 tracking-tight">
            Menu & Nutrition Management
          </h1>
          <p className="text-xs text-charcoal-500 mt-1">
            Dynamic menu builder with exact macro breakdowns (Protein, Calories, Carbs, Fats) and allergen tags.
          </p>
        </div>
        <Button onClick={handleOpenCreate} variant="primary" className="gap-2">
          <Plus className="w-4 h-4" />
          <span>Add New Dish</span>
        </Button>
      </div>

      {/* Categories & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-warm-200 shadow-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          <button
            onClick={() => setSelectedCat('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedCat === 'all'
                ? 'bg-forest-800 text-white shadow-xs'
                : 'bg-warm-100 text-charcoal-700 hover:bg-warm-200'
            }`}
          >
            All Categories ({menuItems.length})
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCat(c.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCat === c.id
                  ? 'bg-forest-800 text-white shadow-xs'
                  : 'bg-warm-100 text-charcoal-700 hover:bg-warm-200'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search className="w-3.5 h-3.5 text-charcoal-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search dishes or macros..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-warm-50 border border-warm-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-forest-600 focus:bg-white"
          />
        </div>
      </div>

      {/* Menu Items Table / Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className={`bg-white rounded-2xl border p-4 flex flex-col justify-between shadow-xs transition-all ${
              item.isAvailable
                ? 'border-warm-200 hover:border-warm-300'
                : 'border-warm-200 opacity-60 bg-warm-50/50'
            }`}
          >
            <div>
              <div className="flex gap-3 mb-3">
                <img
                  src={item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80'}
                  alt={item.name}
                  className="w-16 h-16 rounded-xl object-cover shrink-0 bg-warm-100"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <h3 className="font-bold text-sm text-charcoal-900 truncate">{item.name}</h3>
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.2 rounded uppercase ${
                        item.dietaryType === 'veg'
                          ? 'bg-emerald-100 text-emerald-800'
                          : item.dietaryType === 'vegan'
                          ? 'bg-olive-100 text-olive-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {item.dietaryType}
                    </span>
                  </div>
                  <span className="font-black text-sm text-forest-900 font-mono block mt-0.5">
                    {formatPaiseSimple(item.pricePaise)}
                  </span>
                  <p className="text-[11px] text-charcoal-500 line-clamp-1 mt-0.5">
                    {item.description}
                  </p>
                </div>
              </div>

              {/* Macro Nutrients Grid */}
              <div className="grid grid-cols-4 gap-1 p-2 bg-warm-50 rounded-xl border border-warm-200 text-center font-mono text-[10px] mb-3">
                <div>
                  <span className="text-olive-700 block font-bold">{item.proteinGrams}g</span>
                  <span className="text-charcoal-400 text-[9px]">Protein</span>
                </div>
                <div>
                  <span className="text-charcoal-900 block font-bold">{item.calories}</span>
                  <span className="text-charcoal-400 text-[9px]">kcal</span>
                </div>
                <div>
                  <span className="text-charcoal-900 block font-bold">{item.carbsGrams}g</span>
                  <span className="text-charcoal-400 text-[9px]">Carbs</span>
                </div>
                <div>
                  <span className="text-charcoal-900 block font-bold">{item.fatGrams}g</span>
                  <span className="text-charcoal-400 text-[9px]">Fat</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-2 border-t border-warm-100">
              <button
                type="button"
                onClick={() => handleToggleAvailability(item.id)}
                className={`text-xs font-bold px-2 py-1 rounded-lg flex items-center gap-1 transition-colors ${
                  item.isAvailable
                    ? 'text-charcoal-600 hover:text-charcoal-900'
                    : 'text-emerald-700 bg-emerald-50'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                <span>{item.isAvailable ? 'Mark Sold Out' : 'Enable Item'}</span>
              </button>

              <Button
                size="sm"
                variant="outline"
                onClick={() => handleOpenEdit(item)}
                className="gap-1"
              >
                <Edit2 className="w-3 h-3" />
                <span>Edit</span>
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? `Edit ${editingItem.name}` : 'Add New Menu Item'}
        subtitle="Manage dish pricing, ingredients, and nutritional profile."
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 text-xs bg-rose-50 border border-rose-200 text-rose-700 rounded-xl">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
                Category <span className="text-rose-500">*</span>
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
                Dietary Tag
              </label>
              <select
                value={dietaryType}
                onChange={(e) => setDietaryType(e.target.value as DietaryType)}
                className="w-full px-3 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white"
              >
                <option value="veg">Vegetarian</option>
                <option value="non_veg">Non-Vegetarian (Chicken/Meat)</option>
                <option value="vegan">100% Plant-Based Vegan</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
              Dish Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Grilled Herb Chicken Power Bowl"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
              Description & Ingredients
            </label>
            <textarea
              rows={2}
              placeholder="Detailed ingredients, cooking technique, protein sources..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white"
            />
          </div>

          {/* Pricing & Image URL */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
                Selling Price (₹) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min={10}
                required
                value={priceRupees}
                onChange={(e) => setPriceRupees(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1">
                Image URL
              </label>
              <input
                type="url"
                placeholder="https://images.unsplash.com/..."
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-warm-50 border border-warm-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-600 focus:bg-white"
              />
            </div>
          </div>

          {/* Nutritional Macros Quad */}
          <div>
            <label className="block text-xs font-bold text-charcoal-700 uppercase tracking-wide mb-1.5">
              Nutrition Science Profile (Precision Macros)
            </label>
            <div className="grid grid-cols-4 gap-2">
              <div>
                <span className="text-[10px] text-olive-700 font-bold block mb-1">Protein (g)</span>
                <input
                  type="number"
                  step="0.5"
                  value={proteinGrams}
                  onChange={(e) => setProteinGrams(Number(e.target.value))}
                  className="w-full px-2.5 py-2 bg-warm-50 border border-warm-300 rounded-xl text-xs font-mono"
                />
              </div>
              <div>
                <span className="text-[10px] text-charcoal-700 font-bold block mb-1">Calories (kcal)</span>
                <input
                  type="number"
                  value={calories}
                  onChange={(e) => setCalories(Number(e.target.value))}
                  className="w-full px-2.5 py-2 bg-warm-50 border border-warm-300 rounded-xl text-xs font-mono"
                />
              </div>
              <div>
                <span className="text-[10px] text-charcoal-700 font-bold block mb-1">Carbs (g)</span>
                <input
                  type="number"
                  step="0.5"
                  value={carbsGrams}
                  onChange={(e) => setCarbsGrams(Number(e.target.value))}
                  className="w-full px-2.5 py-2 bg-warm-50 border border-warm-300 rounded-xl text-xs font-mono"
                />
              </div>
              <div>
                <span className="text-[10px] text-charcoal-700 font-bold block mb-1">Fat (g)</span>
                <input
                  type="number"
                  step="0.5"
                  value={fatGrams}
                  onChange={(e) => setFatGrams(Number(e.target.value))}
                  className="w-full px-2.5 py-2 bg-warm-50 border border-warm-300 rounded-xl text-xs font-mono"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="item-available"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
              className="w-4 h-4 rounded text-forest-700 focus:ring-forest-600"
            />
            <label htmlFor="item-available" className="text-xs text-charcoal-800 font-medium">
              Product is currently available for counter ordering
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
              {editingItem ? 'Update Dish' : 'Add to Menu'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

