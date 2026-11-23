import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useBrand } from '../../context/BrandContext';
import { Menu, X, ArrowUpRight, Smartphone } from 'lucide-react';

export const WebsiteNavbar: React.FC = () => {
  const { settings } = useBrand();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-warm-50/90 backdrop-blur-md border-b border-warm-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo & Name */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-forest-900 border border-olive-500/30 flex items-center justify-center font-editorial italic font-bold text-white text-xl shadow-xs group-hover:bg-forest-800 transition-colors">
              {(settings.cafeName || 'H').charAt(0)}
            </div>
            <div>
              <span className="font-editorial text-xl font-bold tracking-tight text-charcoal-900 block leading-tight">
                {settings.cafeName}
              </span>
              <span className="text-[10px] text-olive-800 font-semibold tracking-widest uppercase block">
                Pure Fuel • Precision Macros
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-bold tracking-wide uppercase text-charcoal-700">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `hover:text-forest-900 transition-colors ${isActive ? 'text-forest-900 border-b-2 border-forest-900 pb-1' : ''}`
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/menu"
              className={({ isActive }) =>
                `hover:text-forest-900 transition-colors ${isActive ? 'text-forest-900 border-b-2 border-forest-900 pb-1' : ''}`
              }
            >
              Menu & Nutrition
            </NavLink>
            <NavLink
              to="/subscriptions"
              className={({ isActive }) =>
                `hover:text-forest-900 transition-colors ${isActive ? 'text-forest-900 border-b-2 border-forest-900 pb-1' : ''}`
              }
            >
              Prepaid Plans
            </NavLink>
            <a href="/#philosophy" className="hover:text-forest-900 transition-colors">
              Philosophy
            </a>
            <a href="/#contact" className="hover:text-forest-900 transition-colors">
              Visit Café
            </a>
          </nav>

          {/* Right Action: Staff App Link */}
          <div className="hidden sm:flex items-center gap-3">
            <Link
              to="/staff"
              className="px-4 py-2.5 rounded-xl bg-forest-900 hover:bg-forest-800 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-2"
            >
              <Smartphone className="w-3.5 h-3.5 text-olive-400" />
              <span>Staff Terminal</span>
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-charcoal-700 hover:bg-warm-200 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-warm-50 border-b border-warm-200 px-4 pt-2 pb-6 space-y-3">
          <NavLink
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-bold uppercase tracking-wide text-charcoal-800"
          >
            Home
          </NavLink>
          <NavLink
            to="/menu"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-bold uppercase tracking-wide text-charcoal-800"
          >
            Menu & Nutrition
          </NavLink>
          <NavLink
            to="/subscriptions"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-bold uppercase tracking-wide text-charcoal-800"
          >
            Prepaid Fuel Plans
          </NavLink>
          <a
            href="/#philosophy"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-bold uppercase tracking-wide text-charcoal-800"
          >
            Our Philosophy
          </a>
          <a
            href="/#contact"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-bold uppercase tracking-wide text-charcoal-800"
          >
            Location & Hours
          </a>
          <div className="pt-2 border-t border-warm-200">
            <Link
              to="/staff"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-2.5 rounded-xl bg-forest-900 text-white text-xs font-bold flex items-center justify-center gap-2"
            >
              <Smartphone className="w-4 h-4 text-olive-400" />
              <span>Open Staff Terminal</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

