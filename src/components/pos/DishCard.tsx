import React from 'react';
import { MenuItem } from '../../types/database';
import { formatPaiseSimple } from '../../utils/currency';
import { Plus, Minus, Flame } from 'lucide-react';

interface DishCardProps {
  item: MenuItem;
  quantity: number;
  onAdd: (item: MenuItem) => void;
  onRemove: (item: MenuItem) => void;
}

export const DishCard: React.FC<DishCardProps> = ({ item, quantity, onAdd, onRemove }) => {
  return (
    <div
      className={`relative bg-white rounded-2xl overflow-hidden border transition-all flex flex-col justify-between ${
        quantity > 0
          ? 'border-forest-700 shadow-md ring-1 ring-forest-700'
          : 'border-warm-200 hover:border-warm-300 shadow-xs'
      }`}
    >
      {/* Product Image & Badges */}
      <div className="relative aspect-[16/10] bg-warm-100 overflow-hidden">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-charcoal-400">
            No image
          </div>
        )}

        {/* Dietary Tag */}
        <div className="absolute top-2 left-2">
          {item.dietaryType === 'veg' && (
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-white/90 backdrop-blur-xs border border-emerald-600 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
            </span>
          )}
          {item.dietaryType === 'non_veg' && (
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-white/90 backdrop-blur-xs border border-rose-600 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-rose-600"></span>
            </span>
          )}
          {item.dietaryType === 'vegan' && (
            <span className="px-1.5 py-0.5 rounded-md bg-olive-700 text-white text-[9px] font-bold tracking-wider uppercase shadow-xs">
              Vegan
            </span>
          )}
        </div>

        {/* Macro Pill Floating */}
        <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between pointer-events-none">
          <span className="px-2 py-0.5 rounded-lg bg-forest-950/85 backdrop-blur-xs text-olive-300 text-[10px] font-bold shadow-xs flex items-center gap-1">
            <span>{item.proteinGrams}g Protein</span>
          </span>
          <span className="px-1.5 py-0.5 rounded-lg bg-charcoal-900/80 backdrop-blur-xs text-white text-[10px] font-medium shadow-xs flex items-center gap-0.5">
            <Flame className="w-3 h-3 text-amber-400 fill-amber-400" />
            <span>{item.calories} kcal</span>
          </span>
        </div>
      </div>

      {/* Card Info */}
      <div className="p-3 flex-1 flex flex-col justify-between">
        <div>
          <h4 className="font-bold text-charcoal-900 text-sm leading-snug line-clamp-1">
            {item.name}
          </h4>
          <p className="text-[11px] text-charcoal-500 line-clamp-2 mt-1 leading-normal">
            {item.description}
          </p>
        </div>

        {/* Price & Quantity Controls */}
        <div className="flex items-center justify-between mt-3 pt-2 border-t border-warm-100">
          <span className="text-base font-extrabold text-charcoal-900 font-mono">
            {formatPaiseSimple(item.pricePaise)}
          </span>

          {quantity > 0 ? (
            <div className="flex items-center gap-2 bg-forest-800 text-white rounded-xl px-1.5 py-1 shadow-xs">
              <button
                type="button"
                onClick={() => onRemove(item)}
                className="w-6 h-6 rounded-lg bg-forest-900/80 hover:bg-forest-950 flex items-center justify-center text-white transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-extrabold text-sm min-w-4 text-center">{quantity}</span>
              <button
                type="button"
                onClick={() => onAdd(item)}
                className="w-6 h-6 rounded-lg bg-forest-900/80 hover:bg-forest-950 flex items-center justify-center text-white transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onAdd(item)}
              className="px-3 py-1.5 rounded-xl bg-warm-100 hover:bg-forest-800 hover:text-white text-forest-900 text-xs font-bold transition-all shadow-xs flex items-center gap-1 active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

