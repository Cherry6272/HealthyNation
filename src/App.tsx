import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { OfflineBanner } from './components/common/OfflineBanner';
import { WebsiteLayout } from './pages/website/WebsiteLayout';
import { HomePage } from './pages/website/HomePage';
import { MenuPage } from './pages/website/MenuPage';
import { SubscriptionsPage } from './pages/website/SubscriptionsPage';
import { StaffDashboardPage } from './pages/staff/StaffDashboardPage';
import { StaffPosPage } from './pages/staff/StaffPosPage';
import { StaffCustomersPage } from './pages/staff/StaffCustomersPage';
import { StaffOrdersHistoryPage } from './pages/staff/StaffOrdersHistoryPage';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminPlansPage } from './pages/admin/AdminPlansPage';
import { AdminMenuPage } from './pages/admin/AdminMenuPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

export const App: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col font-sans">
      {/* Offline Status Detector & Banner */}
      <OfflineBanner />

      <Routes>
        {/* INTERFACE A: PUBLIC WEBSITE (Route: /) */}
        <Route path="/" element={<WebsiteLayout />}>
          <Route index element={<HomePage />} />
          <Route path="menu" element={<MenuPage />} />
          <Route path="subscriptions" element={<SubscriptionsPage />} />
        </Route>

        {/* INTERFACE B: STAFF POS APPLICATION (Route: /staff) */}
        <Route path="/staff" element={<StaffDashboardPage />} />
        <Route path="/staff/pos" element={<StaffPosPage />} />
        <Route path="/staff/customers" element={<StaffCustomersPage />} />
        <Route path="/staff/orders" element={<StaffOrdersHistoryPage />} />

        {/* INTERFACE C: ADMIN DASHBOARD (Route: /admin) */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminOverviewPage />} />
          <Route path="plans" element={<AdminPlansPage />} />
          <Route path="menu" element={<AdminMenuPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
};

export default App;

