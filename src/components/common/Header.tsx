import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useBrand } from '../../context/BrandContext';
import { ShieldCheck, UserCheck, UtensilsCrossed, Smartphone, Globe } from 'lucide-react';

export const NavigationHeader: React.FC = () => {
  const { settings } = useBrand();
  const { role, loginAs, logout } = useAuth();
  const location = useLocation();

  const isStaffPath = location.pathname.startsWith('/staff');
  const isAdminPath = location.pathname.startsWith('/admin');

  return (
    <header className="bg-forest-950 text-white border-b border-forest-900 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-forest-800 border border-olive-500/40 flex items-center justify-center font-bold text-olive-400 text-lg shadow-inner">
              {(settings.cafeName || 'H').charAt(0)}
            </div>
            <div>
              <span className="font-bold tracking-tight text-white text-base block leading-none">
                {settings.cafeName}
              </span>
              <span className="text-[10px] text-olive-300 font-medium tracking-wider uppercase block mt-1">
                Zero-Cost Digital Platform
              </span>
            </div>
          </Link>

          {/* Quick Nav Switches */}
          <nav className="flex items-center gap-1 sm:gap-2">
            <Link
              to="/"
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
                !isStaffPath && !isAdminPath
                  ? 'bg-forest-800 text-white'
                  : 'text-warm-300 hover:text-white hover:bg-forest-900'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Website</span>
            </Link>

            <Link
              to="/staff"
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
                isStaffPath
                  ? 'bg-forest-800 text-white'
                  : 'text-warm-300 hover:text-white hover:bg-forest-900'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 text-olive-400" />
              <span>Staff POS</span>
            </Link>

            <Link
              to="/admin"
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
                isAdminPath
                  ? 'bg-forest-800 text-white'
                  : 'text-warm-300 hover:text-white hover:bg-forest-900'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Admin</span>
            </Link>

            {/* Role Switcher Pill for Testing / Demonstration */}
            <div className="ml-2 pl-2 border-l border-forest-800 flex items-center gap-1 bg-forest-900/60 p-1 rounded-xl text-xs">
              <span className="text-[10px] text-warm-400 px-1 font-semibold uppercase">Role:</span>
              <button
                onClick={() => loginAs('staff')}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all ${
                  role === 'staff'
                    ? 'bg-olive-600 text-white font-bold'
                    : 'text-warm-300 hover:text-white'
                }`}
              >
                Staff
              </button>
              <button
                onClick={() => loginAs('admin')}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all ${
                  role === 'admin'
                    ? 'bg-amber-600 text-white font-bold'
                    : 'text-warm-300 hover:text-white'
                }`}
              >
                Admin
              </button>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
};

