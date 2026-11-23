import React from 'react';
import { Outlet } from 'react-router-dom';
import { WebsiteNavbar } from './WebsiteNavbar';
import { WebsiteFooter } from './WebsiteFooter';
import { NavigationHeader } from '../../components/common/Header';

export const WebsiteLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-warm-50 text-charcoal-900">
      {/* Top Demo Context Bar for smooth switching */}
      <NavigationHeader />
      {/* Editorial Website Navbar */}
      <WebsiteNavbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <WebsiteFooter />
    </div>
  );
};

