/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { MarketplaceProvider, useMarketplace } from './context/MarketplaceContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HardtekkRushIntro } from './components/HardtekkRushIntro';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomePage } from './pages/HomePage';
import { GameMarketplacePage } from './pages/GameMarketplacePage';
import { ListingDetailPage } from './pages/ListingDetailPage';
import { OrdersPage } from './pages/OrdersPage';
import { AdminPage } from './pages/AdminPage';
import { BecomeSellerPage } from './pages/BecomeSellerPage';
import { WalletPage } from './pages/WalletPage';
import { SellerDashboardPage } from './pages/SellerDashboardPage';
import { ChatPage } from './pages/ChatPage';
import hardtekkBg from './assets/images/hardtekk_gaming_bg_1796620968688.jpg';

const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useMarketplace();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 left-5 sm:left-auto sm:right-24 z-50 flex flex-col gap-2.5 max-w-[calc(100vw-2.5rem)] w-96 pointer-events-none"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-start justify-between gap-3 px-4 py-3 rounded-md border text-xs font-medium black-box-strong shadow-[0_14px_32px_rgba(0,0,0,0.65)] ${
            t.type === 'success'
              ? 'border-emerald-500/70 text-emerald-100'
              : t.type === 'error'
              ? 'border-rose-500/80 text-rose-100'
              : 'border-red-500/50 text-white'
          }`}
        >
          <div className="flex items-start gap-2 min-w-0">
            {t.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
            ) : t.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
            ) : (
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
            )}
            <span className="break-words leading-relaxed">{t.message}</span>
          </div>
          <button
            type="button"
            onClick={() => removeToast(t.id)}
            className="text-neutral-400 hover:text-white p-0.5 shrink-0"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};

const AppRoutes: React.FC = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div
      className={`relative min-h-screen w-full max-w-full flex flex-col overflow-x-hidden ${
        !isAdminRoute ? 'frosted-storefront text-white' : 'text-slate-800'
      }`}
    >
      {/* Global Hardtekk Gaming Backdrop */}
      <div aria-hidden="true" className="fixed inset-0 -z-10 pointer-events-none bg-black">
        <img
          src={hardtekkBg}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center select-none"
        />
      </div>
      {!isAdminRoute && <HardtekkRushIntro />}
      {!isAdminRoute && <Navbar />}
      <div className="flex-1 w-full max-w-full min-w-0">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/game/:slug" element={<GameMarketplacePage />} />
          <Route path="/listing/:id" element={<ListingDetailPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/become-seller" element={<BecomeSellerPage />} />
          <Route path="/seller" element={<SellerDashboardPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/wallet" element={<WalletPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </div>
      {!isAdminRoute && <Footer />}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <MarketplaceProvider>
        <HashRouter>
          <AppRoutes />
        </HashRouter>
      </MarketplaceProvider>
    </ErrorBoundary>
  );
}
