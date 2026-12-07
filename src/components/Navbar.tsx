import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  User as UserIcon,
  ShieldCheck,
  MessageCircle,
  Bell,
  Store,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { CURRENCIES, CurrencyCode } from '../types';
import { scoreGameSearchMatch } from '../data/gamesCatalogue';
import { BrandWordmark } from './BrandWordmark';

export const Navbar: React.FC = () => {
  const {
    siteSettings,
    games,
    catalogueGames,
    user,
    signInWithGoogle,
    signOutUser,
    currency,
    setCurrency,
    orders,
    sellerOrders,
    wallet,
    formatPrice,
    isSeller,
    conversations,
    notifications,
    unreadNotificationCount,
    markNotificationsRead,
    filterGameSlug,
    setFilterGameSlug,
    priceFilterMax,
    setPriceFilterMax,
  } = useMarketplace();

  const navigate = useNavigate();
  const location = useLocation();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [activePopup, setActivePopup] = useState<'seller' | 'currency' | 'games' | 'price' | null>(null);
  const [drawerGameQuery, setDrawerGameQuery] = useState('');
  const [failedDrawerLogos, setFailedDrawerLogos] = useState<Record<string, boolean>>({});

  // Close drawer and popup upon navigation
  useEffect(() => {
    setDrawerOpen(false);
    setNotificationsOpen(false);
    setActivePopup(null);
  }, [location.pathname]);

  // Close popup on Escape key
  useEffect(() => {
    if (!activePopup && !drawerOpen && !notificationsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activePopup) {
          setActivePopup(null);
        } else if (notificationsOpen) {
          setNotificationsOpen(false);
        } else {
          setDrawerOpen(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePopup, drawerOpen, notificationsOpen]);

  // Lock background scroll when drawer or popup is open
  useEffect(() => {
    if (drawerOpen || activePopup || notificationsOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen, activePopup, notificationsOpen]);

  const brandName = siteSettings?.siteName || 'Beatrix.gl';

  // Calculate wallet balance in current currency
  const walletInUsd = (wallet?.balanceInr || 0) / CURRENCIES.INR.rate;

  return (
    <>
      <div className="sticky top-0 z-40 w-full max-w-full">
        {/* Announcement Bar */}
        {siteSettings?.announcementText && (
          <div className="bg-black text-white text-xs font-semibold px-4 py-2 text-center tracking-wide break-words max-w-full shadow-sm border-b border-neutral-900">
            {siteSettings.announcementText}
          </div>
        )}

        {/* Strictly One-Row Solid Black Header */}
        <header className="bg-black border-b border-neutral-900 shadow-[0_4px_20px_rgba(0,0,0,0.45)] w-full max-w-full">
          <div className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 min-w-0">
            {/* Left: Hardtekk B + Normal Text Brand Wordmark (No logo) */}
            <Link
              to="/"
              aria-label={brandName}
              className="flex items-center shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-md py-1 min-w-0"
            >
              <BrandWordmark
                name={brandName}
                size="lg"
                className="group-hover:opacity-90 transition-opacity"
              />
            </Link>

            {/* Right: Wallet quick link (if logged in), Sign-In option (Navy Blue), and Hamburger Menu Button */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Direct Seller Portal & Chat Quick Links in Top Header */}
              {user && isSeller && (
                <Link
                  to="/seller"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-950 hover:bg-emerald-900 border border-emerald-700 text-xs font-medium text-emerald-200 transition-all shadow-xs"
                  title="Open Seller Portal to manage stock, listings, and buyer orders"
                >
                  <Store className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  <span className="hidden sm:inline">Seller Portal</span>
                  {sellerOrders.filter((o) => o.status === 'Pending').length > 0 && (
                    <span className="px-1.5 py-0.2 rounded-md bg-white text-black font-mono text-[10px] font-semibold">
                      {sellerOrders.filter((o) => o.status === 'Pending').length}
                    </span>
                  )}
                </Link>
              )}

              {user && (
                <Link
                  to="/chat"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 hover:border-white/70 text-xs font-medium text-white transition-all shadow-xs"
                  title="Open Buyer & Seller Chat"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-white shrink-0" />
                  <span className="hidden lg:inline">Chat</span>
                  {conversations.length > 0 && (
                    <span className="px-1.5 py-0.2 rounded-md bg-white text-black font-mono text-[10px] font-semibold">
                      {conversations.length}
                    </span>
                  )}
                </Link>
              )}

              {/* Notification Button Beside Chat */}
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen(true);
                  markNotificationsRead();
                }}
                aria-label="Open Notifications"
                title="Notifications"
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 hover:border-red-500/70 text-xs font-medium text-white transition-all shadow-xs"
              >
                <Bell className="w-3.5 h-3.5 text-white shrink-0" />
                {unreadNotificationCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-md bg-red-600 text-white font-mono text-[10px] font-semibold">
                    {unreadNotificationCount}
                  </span>
                )}
              </button>

              {/* Wallet Quick Link */}
              {user && (
                <Link
                  to="/wallet"
                  className="flex items-center px-3 py-1.5 rounded-md bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 hover:border-white/70 text-xs font-medium text-white transition-all shadow-xs"
                  title="View your wallet balance and transactions"
                >
                  <span className="font-mono text-white font-medium">
                    {formatPrice(walletInUsd)}
                  </span>
                </Link>
              )}

              {/* Sign-in / User Profile Option - Navy Blue Button */}
              {user ? (
                <div className="flex items-center gap-1.5 shrink-0">
                  <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-md bg-neutral-900 border border-neutral-700 text-xs text-white font-normal">
                    <span className="max-w-[120px] truncate">
                      {user.displayName || user.email?.split('@')[0]}
                    </span>
                    {isSeller && (
                      <Link
                        to="/seller"
                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-medium rounded-md bg-emerald-950 hover:bg-emerald-900 text-emerald-200 border border-emerald-700 transition-colors"
                        title="Go to Seller Portal"
                      >
                        <ShieldCheck className="w-3 h-3 text-emerald-300" />
                        Seller
                      </Link>
                    )}
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="btn-navy flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-md text-xs sm:text-sm transition-all whitespace-nowrap shrink-0"
                >
                  <UserIcon className="w-4 h-4 shrink-0" />
                  <span>Sign In</span>
                </button>
              )}

              {/* Beside Sign-In: Hamburger Menu Button */}
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open Navigation Menu"
                className="p-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 hover:border-white text-white transition-all shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white shadow-xs"
              >
                <Menu className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>
        </header>
      </div>

      {/* Notifications Modal */}
      {notificationsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Notifications"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setNotificationsOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md bg-black text-white rounded-md border border-red-500/45 shadow-[0_24px_60px_rgba(0,0,0,0.88),0_0_30px_rgba(220,38,38,0.18)] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-red-950/70 bg-neutral-950">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-medium text-white">Notifications</h2>
                {notifications.length > 0 && (
                  <span className="px-2 py-0.5 rounded-md bg-red-950/80 border border-red-500/40 font-mono text-[11px] text-red-200">
                    {notifications.length}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setNotificationsOpen(false)}
                aria-label="Close Notifications"
                className="w-8 h-8 flex items-center justify-center rounded-md bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-white text-base leading-none font-normal transition-colors"
              >
                ×
              </button>
            </div>

            <div className="p-4 max-h-[70vh] overflow-y-auto space-y-2.5">
              {notifications.length === 0 ? (
                <div className="py-10 px-4 text-center black-subbox rounded-md border border-neutral-800 space-y-1">
                  <div className="text-sm font-medium text-white">No notifications yet</div>
                  <p className="text-xs text-neutral-400">
                    Admin updates and direct announcements will appear here.
                  </p>
                </div>
              ) : (
                notifications.map((notif) => {
                  const dateLabel = notif.createdAt?.toDate?.()
                    ? notif.createdAt.toDate().toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : 'Just now';

                  return (
                    <div
                      key={notif.id}
                      className="black-subbox rounded-md border border-neutral-800 p-3.5 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-white leading-snug">
                          {notif.title}
                        </h3>
                        <span
                          className={`shrink-0 px-2 py-0.5 rounded-md text-[10px] font-mono uppercase ${
                            notif.targetType === 'user'
                              ? 'bg-red-950/90 border border-red-500/50 text-red-200'
                              : 'bg-neutral-900 border border-neutral-700 text-neutral-300'
                          }`}
                        >
                          {notif.targetType === 'user' ? 'Direct' : 'Broadcast'}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-200 leading-relaxed whitespace-pre-wrap break-words">
                        {notif.message}
                      </p>
                      <div className="pt-1 flex items-center justify-between text-[11px] font-mono text-neutral-400">
                        <span>From {notif.senderName}</span>
                        <span>{dateLabel}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Hamburger Overlay Drawer / Page */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end animate-in fade-in duration-200">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs transition-opacity"
            onClick={() => setDrawerOpen(false)}
          />

          {/* Sliding Side Page Container */}
          <div className="relative w-full max-w-md bg-black text-white h-full shadow-[0_0_50px_rgba(0,0,0,0.65)] border-l border-neutral-800 flex flex-col z-10 overflow-hidden animate-in slide-in-from-right duration-300">
            {/* Header of Drawer */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 bg-neutral-950">
              <div className="flex items-center">
                <span className="font-vintage font-medium text-lg text-white">
                  Menu
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActivePopup(null);
                  setDrawerOpen(false);
                }}
                className="w-8 h-8 flex items-center justify-center rounded-md bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-white text-base leading-none font-normal transition-all"
                aria-label="Close Menu"
              >
                ×
              </button>
            </div>

            {/* Drawer Body - Clean Titles Only, No SVGs */}
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-2">
              <button
                type="button"
                onClick={() => setActivePopup('seller')}
                className="w-full flex items-center justify-between px-4 py-3.5 rounded-md black-subbox text-white text-sm font-medium transition-colors text-left"
              >
                <span>{isSeller ? 'Seller Portal' : 'Become a Seller'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActivePopup('currency')}
                className="w-full flex items-center justify-between px-4 py-3.5 rounded-md black-subbox text-white text-sm font-medium transition-colors text-left"
              >
                <span>Currency</span>
              </button>

              <button
                type="button"
                onClick={() => setActivePopup('games')}
                className="w-full flex items-center justify-between px-4 py-3.5 rounded-md black-subbox text-white text-sm font-medium transition-colors text-left"
              >
                <span>Game Filter</span>
              </button>

              <button
                type="button"
                onClick={() => setActivePopup('price')}
                className="w-full flex items-center justify-between px-4 py-3.5 rounded-md black-subbox text-white text-sm font-medium transition-colors text-left"
              >
                <span>Max Price Filter</span>
              </button>

              <Link
                to="/chat"
                onClick={() => setDrawerOpen(false)}
                className="w-full flex items-center justify-between px-4 py-3.5 rounded-md black-subbox text-white text-sm font-medium transition-colors text-left"
              >
                <span>Buyer &amp; Seller Chat</span>
              </Link>

              {isSeller && (
                <Link
                  to="/seller"
                  onClick={() => setDrawerOpen(false)}
                  className="w-full flex items-center justify-between px-4 py-3.5 rounded-md black-subbox text-white text-sm font-medium transition-colors text-left"
                >
                  <span>Selling Studio</span>
                </Link>
              )}

              <Link
                to="/wallet"
                onClick={() => setDrawerOpen(false)}
                className="w-full flex items-center justify-between px-4 py-3.5 rounded-md black-subbox text-white text-sm font-medium transition-colors text-left"
              >
                <span>My Digital Wallet</span>
              </Link>

              <Link
                to="/orders"
                onClick={() => setDrawerOpen(false)}
                className="w-full flex items-center justify-between px-4 py-3.5 rounded-md black-subbox text-white text-sm font-medium transition-colors text-left"
              >
                <span>My Orders</span>
              </Link>

              <a
                href="mailto:polarithweb@gmail.com?subject=Beatrix.gl%20Feedback"
                onClick={() => setDrawerOpen(false)}
                className="w-full flex items-center justify-between px-4 py-3.5 rounded-md black-subbox text-white text-sm font-medium transition-colors text-left"
              >
                <span>Feedback</span>
              </a>
            </div>

            {/* Drawer Footer with Log Out at Bottom */}
            <div className="p-4 border-t border-neutral-800 bg-neutral-950 space-y-3 shrink-0">
              {user && (
                <button
                  type="button"
                  onClick={() => {
                    setActivePopup(null);
                    setDrawerOpen(false);
                    signOutUser();
                  }}
                  className="w-full flex items-center justify-center py-2.5 px-4 rounded-md bg-neutral-900 hover:bg-rose-950 border border-neutral-700 hover:border-rose-500/70 text-white hover:text-rose-200 text-xs font-medium transition-all"
                  title="Sign out"
                  aria-label="Log out"
                >
                  <span className="truncate">
                    Log Out ({user.displayName || user.email?.split('@')[0]})
                  </span>
                </button>
              )}
              <div className="text-center text-xs text-neutral-300 font-normal flex items-center justify-center flex-wrap gap-1.5">
                <span className="font-medium text-white">{brandName}</span>
                <span>•</span>
                <span className="text-neutral-300">Fast &amp; Secure Gaming Marketplace</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Popup Screen Modal for Clicked Hamburger Menu Title Functions */}
      {activePopup && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            activePopup === 'seller'
              ? isSeller
                ? 'Seller Portal'
                : 'Become a Seller'
              : activePopup === 'currency'
              ? 'Currency'
              : activePopup === 'games'
              ? 'Game Filter'
              : 'Max Price Filter'
          }
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setActivePopup(null)}
          />
          <div className="relative z-10 w-full max-w-md bg-black text-white rounded-md border border-red-500/45 shadow-[0_24px_60px_rgba(0,0,0,0.88),0_0_30px_rgba(220,38,38,0.18)] overflow-hidden">
            {/* Popup Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-red-950/70 bg-neutral-950">
              <h2 className="text-base font-medium text-white">
                {activePopup === 'seller'
                  ? isSeller
                    ? 'Seller Portal'
                    : 'Become a Seller'
                  : activePopup === 'currency'
                  ? 'Currency'
                  : activePopup === 'games'
                  ? 'Game Filter'
                  : 'Max Price Filter'}
              </h2>
              <button
                type="button"
                onClick={() => setActivePopup(null)}
                aria-label="Close popup"
                className="w-8 h-8 flex items-center justify-center rounded-md bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-white text-base leading-none font-normal transition-colors"
              >
                ×
              </button>
            </div>

            {/* Popup Functions Body */}
            <div className="p-5">
              {activePopup === 'seller' && (
                <div className="space-y-4">
                  <div>
                    <h3 className="font-display font-medium text-base text-white">
                      {isSeller ? 'Verified Seller Account' : 'Become a Verified Seller'}
                    </h3>
                    <p className="text-xs text-neutral-300 mt-1.5 leading-relaxed">
                      {isSeller
                        ? 'Your seller account is verified. Manage listings and receive instant payouts.'
                        : 'Submit your Google identity, phone, WhatsApp & National ID to start selling.'}
                    </p>
                  </div>
                  <Link
                    to={isSeller ? '/seller' : '/become-seller'}
                    onClick={() => {
                      setActivePopup(null);
                      setDrawerOpen(false);
                    }}
                    className="btn-navy w-full inline-flex items-center justify-center py-2.5 px-4 rounded-md text-xs font-medium uppercase tracking-wide shadow-md transition-colors"
                  >
                    <span>{isSeller ? 'Open Selling Studio' : 'Apply to Sell'}</span>
                  </Link>
                </div>
              )}

              {activePopup === 'currency' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-neutral-300">Select display currency</span>
                    <span className="font-mono text-xs font-medium text-white bg-neutral-900 px-2 py-0.5 rounded-md border border-neutral-700">
                      Active: {currency} ({CURRENCIES[currency].symbol})
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => {
                      const active = currency === code;
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => setCurrency(code)}
                          className={`flex flex-col items-center justify-center py-3 px-2 rounded-md text-xs font-mono transition-all ${
                            active
                              ? 'btn-navy shadow-sm'
                              : 'bg-neutral-900 hover:bg-neutral-800 text-white border border-neutral-700 font-medium'
                          }`}
                        >
                          <span className="text-base font-medium">{CURRENCIES[code].symbol}</span>
                          <span className="text-[11px] uppercase mt-0.5">{code}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activePopup === 'games' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-neutral-300">Choose a game to browse or filter</span>
                    {filterGameSlug !== 'all' && (
                      <button
                        type="button"
                        onClick={() => {
                          setFilterGameSlug('all');
                          setDrawerGameQuery('');
                        }}
                        className="text-xs text-white font-medium hover:underline"
                      >
                        Reset All
                      </button>
                    )}
                  </div>

                  <div>
                    <input
                      type="text"
                      value={drawerGameQuery}
                      onChange={(e) => setDrawerGameQuery(e.target.value)}
                      placeholder="Search any game..."
                      aria-label="Search games in popup"
                      autoFocus
                      className="w-full black-input rounded-md px-3 py-2 text-xs text-white font-normal placeholder:text-neutral-400 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                    <button
                      type="button"
                      onClick={() => {
                        setFilterGameSlug('all');
                        setActivePopup(null);
                        setDrawerOpen(false);
                        if (location.pathname !== '/') navigate('/');
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-xs font-medium transition-colors ${
                        filterGameSlug === 'all'
                          ? 'btn-navy'
                          : 'bg-neutral-900 hover:bg-neutral-800 text-white border border-neutral-700'
                      }`}
                    >
                      <span>All Games</span>
                      <span className={filterGameSlug === 'all' ? 'text-neutral-200 text-[11px]' : 'text-neutral-400 text-[11px]'}>
                        ({catalogueGames.length})
                      </span>
                    </button>

                    {(() => {
                      const q = drawerGameQuery.trim().toLowerCase();
                      const combinedMap = new Map<string, typeof catalogueGames[number]>();
                      games.forEach((g) => combinedMap.set(g.slug.toLowerCase(), g));
                      catalogueGames.forEach((g) => {
                        const key = g.slug.toLowerCase();
                        const existing = combinedMap.get(key);
                        if (!existing) {
                          combinedMap.set(key, g);
                        } else if (!existing.iconUrl && g.iconUrl) {
                          combinedMap.set(key, { ...existing, iconUrl: g.iconUrl });
                        }
                      });
                      const allSearchable = Array.from(combinedMap.values());
                      const matching = q
                        ? allSearchable
                            .map((game) => ({ game, score: scoreGameSearchMatch(game, q) }))
                            .filter((entry) => entry.score > 0)
                            .sort((a, b) => b.score - a.score || a.game.title.localeCompare(b.game.title))
                            .slice(0, 15)
                            .map((entry) => entry.game)
                        : allSearchable.slice(0, 10);

                      return matching.map((g) => {
                        const active = filterGameSlug === g.slug;
                        return (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => {
                              setFilterGameSlug(g.slug);
                              setActivePopup(null);
                              setDrawerOpen(false);
                              navigate(`/game/${g.slug}`);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-xs font-medium transition-colors ${
                              active
                                ? 'btn-navy'
                                : 'bg-neutral-900 hover:bg-neutral-800 text-white border border-neutral-700'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              {g.iconUrl && !failedDrawerLogos[g.slug] ? (
                                <img
                                  src={g.iconUrl}
                                  alt=""
                                  loading="lazy"
                                  decoding="async"
                                  referrerPolicy="no-referrer"
                                  onError={() =>
                                    setFailedDrawerLogos((prev) => ({ ...prev, [g.slug]: true }))
                                  }
                                  className="w-5 h-5 rounded-md object-cover bg-black border border-neutral-700 shrink-0"
                                />
                              ) : (
                                <div className="w-5 h-5 rounded-md bg-neutral-800 text-white flex items-center justify-center font-medium text-[10px] shrink-0">
                                  {g.title.charAt(0)}
                                </div>
                              )}
                              <span className="truncate">{g.title}</span>
                            </div>
                            {active && <span className="font-medium text-white">✓</span>}
                          </button>
                        );
                      });
                    })()}
                  </div>
                </div>
              )}

              {activePopup === 'price' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-neutral-300">Maximum listing price</span>
                    <span className="font-mono text-xs font-medium text-white bg-neutral-900 px-2.5 py-1 rounded-md border border-neutral-700">
                      Up to {formatPrice(priceFilterMax)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="1000"
                    step="5"
                    value={priceFilterMax}
                    onChange={(e) => setPriceFilterMax(Number(e.target.value))}
                    className="w-full accent-red-500 cursor-pointer"
                  />
                  <div className="flex items-center justify-between text-[11px] font-mono text-neutral-300">
                    <span>{formatPrice(5)}</span>
                    <span>{formatPrice(500)}</span>
                    <span>{formatPrice(1000)}</span>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-2">
                    {priceFilterMax < 1000 && (
                      <button
                        type="button"
                        onClick={() => setPriceFilterMax(1000)}
                        className="px-3 py-1.5 rounded-md bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-xs text-white font-medium"
                      >
                        Reset
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setActivePopup(null)}
                      className="btn-navy px-4 py-1.5 rounded-md text-xs font-medium"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
