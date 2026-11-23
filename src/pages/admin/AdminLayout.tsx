import React from 'react';
import { NavLink, Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  UtensilsCrossed,
  CreditCard,
  BarChart3,
  Users,
  Settings,
  ShieldAlert,
  ArrowLeft,
  Coffee,
} from 'lucide-react';

export const AdminLayout: React.FC = () => {
  const { role, isAdmin } = useAuth();

  // If not admin, show clear authorization message with one-click demo switch
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-warm-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl p-6 border border-warm-200 text-center shadow-lg space-y-4">
          <div className="w-14 h-14 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-charcoal-900">Admin Authorization Required</h2>
            <p className="text-xs text-charcoal-500 mt-1">
              You are currently authenticated with the <strong className="uppercase">{role || 'GUEST'}</strong> role.
              Admin privileges are restricted to managerial operations.
            </p>
          </div>
          <div className="p-3 bg-warm-100 rounded-xl text-xs text-charcoal-700 font-medium">
            Click &quot;Admin&quot; in the top navigation bar to switch into the managerial profile.
          </div>
        </div>
      </div>
    );
  }

  const navItems = [
    { to: '/admin', label: 'Executive Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/plans', label: 'Subscription Plans', icon: CreditCard, end: false },
    { to: '/admin/menu', label: 'Menu & Macros', icon: UtensilsCrossed, end: false },
    { to: '/admin/reports', label: 'Financial Reports', icon: BarChart3, end: false },
    { to: '/admin/settings', label: 'Brand & Tax Settings', icon: Settings, end: false },
  ];

  return (
    <div className="min-h-screen bg-warm-100/60 flex flex-col md:flex-row">
      {/* Desktop Admin Sidebar */}
      <aside className="w-full md:w-64 bg-forest-950 text-white shrink-0 border-r border-forest-900 flex flex-col justify-between">
        <div className="p-5">
          <div className="flex items-center gap-2.5 mb-6 pb-4 border-b border-forest-900">
            <div className="w-8 h-8 rounded-lg bg-amber-600 flex items-center justify-center text-white font-black text-sm">
              A
            </div>
            <div>
              <span className="font-bold text-sm block leading-tight text-white">Management Suite</span>
              <span className="text-[10px] text-olive-400 uppercase tracking-wider font-semibold">
                Café Owner & Admin
              </span>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-forest-800 text-white shadow-xs'
                        : 'text-warm-300 hover:text-white hover:bg-forest-900'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 text-olive-400" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-forest-900 text-xs text-warm-400">
          <NavLink
            to="/staff/pos"
            className="flex items-center gap-2 text-olive-300 hover:text-white font-medium transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Switch to Mobile Staff POS</span>
          </NavLink>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};

