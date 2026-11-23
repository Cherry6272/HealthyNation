import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, ShoppingCart, History } from 'lucide-react';

interface StaffBottomNavProps {
  cartCount?: number;
  onOpenCart?: () => void;
}

export const StaffBottomNav: React.FC<StaffBottomNavProps> = ({ cartCount = 0, onOpenCart }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-forest-950 text-white border-t border-forest-900 pb-[env(safe-area-inset-bottom)]">
      <div className="max-w-md mx-auto grid grid-cols-4 h-16">
        <NavLink
          to="/staff"
          end
          className={({ isActive }) =>
            `flex flex-col items-center justify-center text-[10px] font-bold transition-colors ${
              isActive ? 'text-olive-400' : 'text-warm-400 hover:text-white'
            }`
          }
        >
          <LayoutDashboard className="w-5 h-5 mb-1" />
          <span>Home</span>
        </NavLink>

        <NavLink
          to="/staff/customers"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center text-[10px] font-bold transition-colors ${
              isActive ? 'text-olive-400' : 'text-warm-400 hover:text-white'
            }`
          }
        >
          <Users className="w-5 h-5 mb-1" />
          <span>Customers</span>
        </NavLink>

        <NavLink
          to="/staff/pos"
          className={({ isActive }) =>
            `relative flex flex-col items-center justify-center text-[10px] font-bold transition-colors ${
              isActive ? 'text-olive-400' : 'text-warm-400 hover:text-white'
            }`
          }
        >
          <div className="relative">
            <ShoppingCart className="w-5 h-5 mb-1" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-amber-500 text-charcoal-950 font-black text-[9px] w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                {cartCount}
              </span>
            )}
          </div>
          <span>New Order</span>
        </NavLink>

        <NavLink
          to="/staff/orders"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center text-[10px] font-bold transition-colors ${
              isActive ? 'text-olive-400' : 'text-warm-400 hover:text-white'
            }`
          }
        >
          <History className="w-5 h-5 mb-1" />
          <span>History</span>
        </NavLink>
      </div>
    </div>
  );
};

