import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Lock,
  LogOut,
  LayoutDashboard,
  Settings,
  Layers,
  Gamepad2,
  Package,
  ShoppingBag,
  Plus,
  Trash2,
  Edit3,
  Check,
  Upload,
  Star,
  ArrowUp,
  ArrowDown,
  ShieldAlert,
  UserCheck,
  ShieldCheck,
  Ban,
  Eye,
  Phone,
  MessageSquare,
  MapPin,
  RefreshCw,
  Bell,
  Send,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  Category,
  DEFAULT_BRAND_LOGO_PATH,
  FIELD_LIMITS,
  Game,
  Listing,
  OrderStatus,
  compressImageToDataUrl,
  extractReadableErrorMessage,
} from '../types';
import { scoreGameSearchMatch } from '../data/gamesCatalogue';

type AdminTab =
  | 'overview'
  | 'settings'
  | 'categories'
  | 'games'
  | 'listings'
  | 'orders'
  | 'sellers'
  | 'notifications';

export const AdminPage: React.FC = () => {
  const {
    user,
    signInWithGoogle,
    isAdminUnlocked,
    isAdminAuthorized,
    adminSyncError,
    unlockAdminWithPassword,
    retryAdminSync,
    logoutAdmin,
    siteSettings,
    categories,
    games,
    catalogueGames,
    listings,
    orders,
    formatPrice,
    addToast,
    saveSiteSettings,
    createCategory,
    updateCategory,
    deleteCategory,
    createGame,
    updateGame,
    deleteGame,
    ensureCatalogueGameInFirestore,
    createListing,
    updateListing,
    deleteListing,
    updateOrderStatus,
    deleteOrder,
    allSellerApplications,
    allSellers,
    approveSellerApplication,
    rejectSellerApplication,
    banSeller,
    unbanSeller,
    adminNotifications,
    sendNotification,
    deleteNotification,
  } = useMarketplace();

  // Password Gate State
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [verifyingAccess, setVerifyingAccess] = useState(false);
  const [syncingAdmin, setSyncingAdmin] = useState(false);
  const [processingAppId, setProcessingAppId] = useState<string | null>(null);
  const [processingSellerId, setProcessingSellerId] = useState<string | null>(null);

  // Notifications Composer State
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [notifTargetType, setNotifTargetType] = useState<'all' | 'user'>('all');
  const [notifTargetUid, setNotifTargetUid] = useState('');
  const [sendingNotif, setSendingNotif] = useState(false);
  const [deletingNotifId, setDeletingNotifId] = useState<string | null>(null);

  // National ID Modal Preview
  const [inspectingIdUrl, setInspectingIdUrl] = useState<string | null>(null);

  // Active Dashboard Tab
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // --- Tab 2: Site Settings Form State ---
  const [siteName, setSiteName] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [announcementText, setAnnouncementText] = useState('');
  const [heroBannerUrl, setHeroBannerUrl] = useState('');
  const [heroTitle, setHeroTitle] = useState('');
  const [heroSubtitle, setHeroSubtitle] = useState('');
  const [heroCtaText, setHeroCtaText] = useState('');
  const [paymentBadgesText, setPaymentBadgesText] = useState('');
  const [supportLinksText, setSupportLinksText] = useState('');
  const [legalLinksText, setLegalLinksText] = useState('');
  const [copyrightText, setCopyrightText] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const [adminLogoError, setAdminLogoError] = useState(false);

  const defaultBrandLogoSrc = `${import.meta.env.BASE_URL}${DEFAULT_BRAND_LOGO_PATH}`;
  const activePreviewLogoSrc = logoUrl.trim() || defaultBrandLogoSrc;

  useEffect(() => {
    if (siteSettings) {
      setSiteName(siteSettings.siteName || '');
      setLogoUrl(siteSettings.logoUrl || '');
      setAnnouncementText(siteSettings.announcementText || '');
      setHeroBannerUrl(siteSettings.heroBannerUrl || '');
      setHeroTitle(siteSettings.heroTitle || '');
      setHeroSubtitle(siteSettings.heroSubtitle || '');
      setHeroCtaText(siteSettings.heroCtaText || '');
      setPaymentBadgesText((siteSettings.paymentBadges || []).join(', '));
      setSupportLinksText((siteSettings.supportLinks || []).join('\n'));
      setLegalLinksText((siteSettings.legalLinks || []).join('\n'));
      setCopyrightText(siteSettings.copyrightText || '');
    }
  }, [siteSettings]);

  // --- Tab 3: Category Form State ---
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catOrder, setCatOrder] = useState<number>(0);
  const [savingCategory, setSavingCategory] = useState(false);

  // --- Tab 4: Game Form State ---
  const [editingGameId, setEditingGameId] = useState<string | null>(null);
  const [gameTitle, setGameTitle] = useState('');
  const [gameSlug, setGameSlug] = useState('');
  const [gameIconUrl, setGameIconUrl] = useState('');
  const [gameBannerUrl, setGameBannerUrl] = useState('');
  const [gameFeatured, setGameFeatured] = useState(true);
  const [gameCategoryIds, setGameCategoryIds] = useState<string[]>([]);
  const [savingGame, setSavingGame] = useState(false);

  // --- Tab 5: Listing Form State ---
  const [editingListingId, setEditingListingId] = useState<string | null>(null);
  const [listingGameId, setListingGameId] = useState('');
  const [listingGameSearch, setListingGameSearch] = useState('');
  const [listingGameDropdownOpen, setListingGameDropdownOpen] = useState(false);
  const [listingCategoryId, setListingCategoryId] = useState('');
  const [listingTitle, setListingTitle] = useState('');
  const [listingDesc, setListingDesc] = useState('');
  const [listingPrice, setListingPrice] = useState('9.99');
  const [listingStock, setListingStock] = useState('10');
  const [listingSpeed, setListingSpeed] = useState('Instant');
  const [listingSellerName, setListingSellerName] = useState('BeatrixVault');
  const [listingSellerRating, setListingSellerRating] = useState('4.9');
  const [listingImageUrl, setListingImageUrl] = useState('');
  const [listingActive, setListingActive] = useState(true);
  const [savingListing, setSavingListing] = useState(false);

  // --- Tab 6: Orders Manager Filters ---
  const [adminOrderStatusFilter, setAdminOrderStatusFilter] = useState<'All' | OrderStatus>('All');
  const [adminOrderSearch, setAdminOrderSearch] = useState('');

  const filteredAdminOrders = orders.filter((o) => {
    if (adminOrderStatusFilter !== 'All' && o.status !== adminOrderStatusFilter) return false;
    if (adminOrderSearch.trim()) {
      const q = adminOrderSearch.trim().toLowerCase();
      return (
        o.id.toLowerCase().includes(q) ||
        o.listingTitle.toLowerCase().includes(q) ||
        o.gameTitle.toLowerCase().includes(q) ||
        o.buyerEmail.toLowerCase().includes(q) ||
        o.sellerName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Keep default dropdown selections in sync when games/categories change
  useEffect(() => {
    if (!listingGameId && games.length > 0) {
      setListingGameId(games[0].id);
      setListingGameSearch(games[0].title);
    }
  }, [games, listingGameId]);

  useEffect(() => {
    if (!listingCategoryId && categories.length > 0) {
      setListingCategoryId(categories[0].id);
    }
  }, [categories, listingCategoryId]);

  // Password Gate Submit
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setVerifyingAccess(true);
    try {
      const ok = await unlockAdminWithPassword(passwordInput);
      if (!ok) {
        setPasswordError('Invalid administrator password. Access denied.');
      } else {
        setPasswordInput('');
      }
    } finally {
      setVerifyingAccess(false);
    }
  };

  // Image File Upload Helper
  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    onResult: (dataUrl: string) => void,
    maxW = 1200,
    maxH = 720
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, maxW, maxH);
      onResult(dataUrl);
      addToast('Image processed and ready to save.', 'info');
    } catch (err: unknown) {
      addToast(extractReadableErrorMessage(err, 'Image upload failed.'), 'error');
    } finally {
      e.target.value = '';
    }
  };

  // Save Site Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdminAuthorized) {
      addToast('Please sign in with Google below to write to Firestore.', 'error');
      return;
    }
    setSavingSettings(true);
    try {
      const paymentBadges = paymentBadgesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const supportLinks = supportLinksText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const legalLinks = legalLinksText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      await saveSiteSettings({
        siteName: siteName || 'Beatrix.gl',
        logoUrl,
        announcementText,
        heroBannerUrl,
        heroTitle,
        heroSubtitle,
        heroCtaText,
        paymentBadges,
        supportLinks,
        legalLinks,
        copyrightText,
      });
    } catch (err: unknown) {
      addToast(extractReadableErrorMessage(err, 'Failed to save site settings.'), 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  // Save Category
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdminAuthorized) {
      addToast('Please sign in with Google to manage categories.', 'error');
      return;
    }
    setSavingCategory(true);
    try {
      const payload = {
        name: catName,
        slug: catSlug || catName,
        description: catDesc,
        iconName: 'Layers',
        order: Number(catOrder) || 0,
      };
      if (editingCategoryId) {
        await updateCategory(editingCategoryId, payload);
      } else {
        await createCategory(payload);
      }
      setEditingCategoryId(null);
      setCatName('');
      setCatSlug('');
      setCatDesc('');
      setCatOrder(categories.length + 1);
    } catch (err: unknown) {
      addToast(extractReadableErrorMessage(err, 'Failed to save category.'), 'error');
    } finally {
      setSavingCategory(false);
    }
  };

  const startEditCategory = (cat: Category) => {
    setEditingCategoryId(cat.id);
    setCatName(cat.name);
    setCatSlug(cat.slug);
    setCatDesc(cat.description);
    setCatOrder(cat.order);
  };

  const runAdminAction = async (action: () => Promise<void>, fallbackMsg: string) => {
    try {
      await action();
    } catch (err: unknown) {
      addToast(extractReadableErrorMessage(err, fallbackMsg), 'error');
    }
  };

  const handleManualSync = async () => {
    setSyncingAdmin(true);
    try {
      await retryAdminSync();
    } finally {
      setSyncingAdmin(false);
    }
  };

  const handleMoveCategoryOrder = async (cat: Category, delta: number) => {
    if (!isAdminAuthorized) return;
    const nextOrder = Math.max(0, cat.order + delta);
    await runAdminAction(
      () =>
        updateCategory(cat.id, {
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          iconName: cat.iconName,
          order: nextOrder,
        }),
      'Failed to reorder category.'
    );
  };

  // Save Game
  const handleSaveGame = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdminAuthorized) {
      addToast('Please sign in with Google to manage games.', 'error');
      return;
    }
    setSavingGame(true);
    try {
      const payload = {
        title: gameTitle,
        slug: gameSlug || gameTitle,
        iconUrl: gameIconUrl,
        bannerUrl: gameBannerUrl,
        featured: gameFeatured,
        categoryIds: gameCategoryIds,
      };
      if (editingGameId) {
        await updateGame(editingGameId, payload);
      } else {
        await createGame(payload);
      }
      setEditingGameId(null);
      setGameTitle('');
      setGameSlug('');
      setGameIconUrl('');
      setGameBannerUrl('');
      setGameFeatured(true);
      setGameCategoryIds([]);
    } catch (err: unknown) {
      addToast(extractReadableErrorMessage(err, 'Failed to save game.'), 'error');
    } finally {
      setSavingGame(false);
    }
  };

  const startEditGame = (g: Game) => {
    setEditingGameId(g.id);
    setGameTitle(g.title);
    setGameSlug(g.slug);
    setGameIconUrl(g.iconUrl);
    setGameBannerUrl(g.bannerUrl);
    setGameFeatured(g.featured);
    setGameCategoryIds(g.categoryIds || []);
  };

  const toggleGameCategoryCheckbox = (catId: string) => {
    setGameCategoryIds((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId].slice(0, 10)
    );
  };

  // Save Listing
  const handleSaveListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdminAuthorized) {
      addToast('Please sign in with Google to manage listings.', 'error');
      return;
    }
    const foundFirestoreGame = games.find((g) => g.id === listingGameId);
    const foundCatalogueGame =
      catalogueGames.find(
        (g) =>
          g.id === listingGameId ||
          g.title.toLowerCase() === listingGameSearch.trim().toLowerCase()
      ) ||
      catalogueGames
        .map((game) => ({ game, score: scoreGameSearchMatch(game, listingGameSearch) }))
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score)[0]?.game;
    const selectedGame = foundFirestoreGame || foundCatalogueGame;
    const targetCat = categories.find((c) => c.id === listingCategoryId);
    if (!selectedGame) {
      addToast('Please search and select a valid Game from the list.', 'error');
      return;
    }
    if (!targetCat) {
      addToast('Please create and select a valid Category first.', 'error');
      return;
    }

    setSavingListing(true);
    try {
      const targetGame = foundFirestoreGame
        ? foundFirestoreGame
        : await ensureCatalogueGameInFirestore(selectedGame);

      const payload = {
        gameId: targetGame.id,
        gameSlug: targetGame.slug,
        gameTitle: targetGame.title,
        categoryId: targetCat.id,
        categoryName: targetCat.name,
        title: listingTitle,
        description: listingDesc,
        price: Number(listingPrice),
        stock: Math.floor(Number(listingStock)),
        deliverySpeed: listingSpeed,
        sellerName: listingSellerName,
        sellerRating: Number(listingSellerRating),
        imageUrl: listingImageUrl,
        active: listingActive,
      };

      if (editingListingId) {
        await updateListing(editingListingId, payload);
      } else {
        await createListing(payload);
      }

      setEditingListingId(null);
      setListingTitle('');
      setListingDesc('');
      setListingPrice('9.99');
      setListingStock('10');
      setListingImageUrl('');
    } catch (err: unknown) {
      addToast(extractReadableErrorMessage(err, 'Failed to save listing.'), 'error');
    } finally {
      setSavingListing(false);
    }
  };

  const startEditListing = (l: Listing) => {
    setEditingListingId(l.id);
    setListingGameId(l.gameId);
    setListingGameSearch(l.gameTitle);
    setListingCategoryId(l.categoryId);
    setListingTitle(l.title);
    setListingDesc(l.description);
    setListingPrice(String(l.price));
    setListingStock(String(l.stock));
    setListingSpeed(l.deliverySpeed);
    setListingSellerName(l.sellerName);
    setListingSellerRating(String(l.sellerRating));
    setListingImageUrl(l.imageUrl);
    setListingActive(l.active);
  };

  // --- GATE 1: Password Gate ---
  if (!isAdminUnlocked) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-[#FFF0F5] to-[#FCE8F0] flex items-center justify-center p-4">
        <div className="max-w-md w-full frosted-glass-strong rounded-3xl border border-white/90 p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="neu-circle w-14 h-14 mx-auto flex items-center justify-center text-slate-900">
              <Lock className="w-7 h-7" />
            </div>
            <h1 className="font-display font-black text-2xl text-slate-900">
              Administrator Control Gate
            </h1>
            <p className="text-xs text-slate-500">
              Enter the confidential administrator password to unlock marketplace controls.
            </p>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-bold text-slate-700 mb-1.5"
              >
                Admin Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter administrator password..."
                className="w-full neu-pressed rounded-xl px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/20"
              />
            </div>

            {passwordError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {passwordError}
              </div>
            )}

            <button
              type="submit"
              disabled={verifyingAccess || !passwordInput}
              className="w-full py-3.5 rounded-md btn-navy text-sm font-extrabold shadow-lg"
            >
              {verifyingAccess ? 'Verifying...' : 'Unlock Admin Dashboard'}
            </button>
          </form>

          <div className="pt-2 border-t border-pink-100 text-center">
            <Link
              to="/"
              className="text-xs text-slate-500 hover:text-slate-900 transition-colors font-semibold"
            >
              ← Return to Public Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // --- ACTIVE ADMIN DASHBOARD ---
  const activeListingsCount = listings.filter((l) => l.active).length;
  const pendingApplications = allSellerApplications.filter((a) => a.status === 'Pending');
  const reviewedApplications = allSellerApplications.filter((a) => a.status !== 'Pending');

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-[#FFF0F5] to-[#FCE8F0] flex flex-col lg:flex-row w-full max-w-full overflow-x-hidden">
      {/* Sidebar Navigation */}
      <aside className="w-full lg:w-72 frosted-glass-strong border-b lg:border-b-0 lg:border-r border-pink-100 p-5 sm:p-6 flex flex-col justify-between gap-6 shrink-0">
        <div className="space-y-6">
          <div className="flex items-center gap-2.5">
            {!adminLogoError ? (
              <img
                src={defaultBrandLogoSrc}
                alt="Beatrix.gl"
                onError={() => setAdminLogoError(true)}
                className="w-9 h-9 rounded-xl object-cover border border-pink-200 shadow-sm shrink-0 bg-white"
              />
            ) : (
              <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-white font-display font-bold text-base shadow-sm shrink-0">
                B
              </div>
            )}
            <div>
              <div className="font-display font-extrabold text-sm text-slate-900">
                Admin Control Center
              </div>
              <div className="text-[11px] text-emerald-700 font-bold">Session Unlocked</div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1.5">
            {(
              [
                { id: 'overview', label: '1. Overview', icon: LayoutDashboard },
                { id: 'settings', label: '2. Site & Banners', icon: Settings },
                { id: 'categories', label: '3. Categories', icon: Layers },
                { id: 'games', label: '4. Games & Banners', icon: Gamepad2 },
                { id: 'listings', label: '5. Listings / Offers', icon: Package },
                { id: 'orders', label: '6. Orders Manager', icon: ShoppingBag },
                { id: 'sellers', label: '7. Seller KYC & Bans', icon: ShieldCheck },
                { id: 'notifications', label: '8. Notifications', icon: Bell },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
                    active
                      ? 'btn-navy shadow-md'
                      : 'neu-flat text-slate-600 hover:text-slate-900 border border-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === 'sellers' && pendingApplications.length > 0 && (
                    <span className="px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 font-mono text-[10px] font-black shrink-0">
                      {pendingApplications.length}
                    </span>
                  )}
                  {item.id === 'notifications' && adminNotifications.length > 0 && (
                    <span className="px-2 py-0.5 rounded-md bg-pink-100 text-slate-900 font-mono text-[10px] font-black shrink-0">
                      {adminNotifications.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Auth Status & Logout */}
        <div className="space-y-3 pt-4 border-t border-pink-100">
          {isAdminAuthorized && user ? (
            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <UserCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Firestore Sync &amp; Writes Active</span>
              </div>
              <div className="text-[11px] text-slate-600 truncate font-mono">{user.email}</div>
              <button
                type="button"
                onClick={handleManualSync}
                disabled={syncingAdmin}
                className="w-full py-1.5 px-3 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors"
              >
                <RefreshCw className={`w-3 h-3 ${syncingAdmin ? 'animate-spin' : ''}`} />
                <span>{syncingAdmin ? 'Syncing...' : 'Sync Admin Data'}</span>
              </button>
            </div>
          ) : user ? (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>Admin Grant Sync Needed</span>
              </div>
              <div className="text-[11px] text-slate-600 truncate font-mono">{user.email}</div>
              <p className="text-[11px] text-amber-900/90">
                {!user.emailVerified
                  ? 'Your Google email must be verified to sync admin collections.'
                  : 'Authorizing your verified Google session with Firestore admin rules.'}
              </p>
              <button
                type="button"
                onClick={handleManualSync}
                disabled={syncingAdmin}
                className="w-full py-2 rounded-md btn-navy text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncingAdmin ? 'animate-spin' : ''}`} />
                <span>{syncingAdmin ? 'Syncing...' : 'Sync Admin Access'}</span>
              </button>
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>Sign In for DB Sync &amp; Writes</span>
              </div>
              <p className="text-[11px] text-amber-900/80">
                Firestore Security Rules require a verified Google session alongside your admin password to view seller KYC requests, orders, and publish changes.
              </p>
              <button
                type="button"
                onClick={signInWithGoogle}
                className="w-full py-2 rounded-md btn-navy text-xs font-bold shadow-sm"
              >
                Connect Google Account
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="flex-1 py-2 px-3 rounded-md neu-flat border border-white text-slate-700 hover:text-slate-900 text-xs font-bold text-center transition-colors"
            >
              Storefront
            </Link>
            <button
              type="button"
              onClick={logoutAdmin}
              className="py-2 px-3.5 rounded-md bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-6 lg:p-10 max-w-full lg:max-w-6xl space-y-8 overflow-y-auto min-w-0 overflow-x-hidden">
        {!isAdminAuthorized && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs text-amber-950">
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">Admin Firestore Sync Paused</div>
                <p className="mt-0.5 text-amber-900">
                  {!user
                    ? 'Connect your verified Google admin account to load pending seller KYC verifications, customer orders, and save changes.'
                    : 'Click Sync Admin Access to register your Google session with Firestore security rules so seller KYC requests appear.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={!user ? signInWithGoogle : handleManualSync}
              disabled={syncingAdmin}
              className="px-4 py-2 rounded-md btn-navy text-xs font-bold shrink-0 shadow-sm"
            >
              {!user ? 'Connect Google Account' : syncingAdmin ? 'Syncing...' : 'Sync Admin Access'}
            </button>
          </div>
        )}

        {adminSyncError && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-300 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs text-rose-950 min-w-0">
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="font-bold">Firestore Sync Error</div>
                <p className="mt-0.5 text-rose-800 break-words">{adminSyncError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleManualSync}
              disabled={syncingAdmin}
              className="px-4 py-2 rounded-md bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shrink-0"
            >
              {syncingAdmin ? 'Retrying...' : 'Retry Sync'}
            </button>
          </div>
        )}

        {pendingApplications.length > 0 && activeTab !== 'sellers' && (
          <div className="p-4 rounded-2xl bg-pink-50 border border-pink-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-800">
              <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>{pendingApplications.length}</strong> seller verification{' '}
                {pendingApplications.length === 1 ? 'application is' : 'applications are'} waiting for admin review!
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('sellers')}
              className="px-4 py-2 rounded-md btn-navy text-xs font-bold shrink-0"
            >
              Review Seller KYC →
            </button>
          </div>
        )}

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div>
              <h1 className="font-display font-black text-2xl sm:text-3xl text-slate-900">
                Marketplace Overview
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Live Firestore metrics, seller verifications, and recent order activity.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="frosted-glass p-5 rounded-3xl border border-white space-y-2 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-slate-500">Total Games</div>
                  <div className="neu-circle w-8 h-8 flex items-center justify-center text-slate-700">
                    <Gamepad2 className="w-4 h-4" />
                  </div>
                </div>
                <div className="font-mono font-black text-3xl text-slate-900">{games.length}</div>
                <button
                  type="button"
                  onClick={() => setActiveTab('games')}
                  className="text-xs text-slate-700 hover:underline font-bold"
                >
                  Manage Games →
                </button>
              </div>

              <div className="frosted-glass p-5 rounded-3xl border border-white space-y-2 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-slate-500">Active Listings</div>
                  <div className="neu-circle w-8 h-8 flex items-center justify-center text-pink-600">
                    <Package className="w-4 h-4" />
                  </div>
                </div>
                <div className="font-mono font-black text-3xl text-pink-600">
                  {activeListingsCount}{' '}
                  <span className="text-sm text-slate-400 font-normal">/ {listings.length}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('listings')}
                  className="text-xs text-slate-700 hover:underline font-bold"
                >
                  Manage Offers →
                </button>
              </div>

              <div className="frosted-glass p-5 rounded-3xl border border-white space-y-2 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-slate-500">Product Categories</div>
                  <div className="neu-circle w-8 h-8 flex items-center justify-center text-slate-700">
                    <Layers className="w-4 h-4" />
                  </div>
                </div>
                <div className="font-mono font-black text-3xl text-slate-900">
                  {categories.length}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('categories')}
                  className="text-xs text-slate-700 hover:underline font-bold"
                >
                  Manage Categories →
                </button>
              </div>

              <div className="frosted-glass p-5 rounded-3xl border border-white space-y-2 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-slate-500">Recorded Orders</div>
                  <div className="neu-circle w-8 h-8 flex items-center justify-center text-emerald-600">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                </div>
                <div className="font-mono font-black text-3xl text-emerald-700">
                  {orders.length}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="text-xs text-slate-700 hover:underline font-bold"
                >
                  View Orders →
                </button>
              </div>

              <div className="frosted-glass p-5 rounded-3xl border border-white space-y-2 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-slate-500">Pending Seller KYC</div>
                  <div className="neu-circle w-8 h-8 flex items-center justify-center text-amber-600">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                </div>
                <div className="font-mono font-black text-3xl text-amber-600">
                  {pendingApplications.length}{' '}
                  <span className="text-sm text-slate-400 font-normal">
                    / {allSellers.length} sellers
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('sellers')}
                  className="text-xs text-slate-700 hover:underline font-bold"
                >
                  Review Seller KYC →
                </button>
              </div>
            </div>

            {/* Recent Orders Table */}
            <div className="frosted-glass rounded-3xl border border-white p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-slate-900">Recent Orders</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="text-xs text-slate-700 hover:underline font-bold"
                >
                  Open Full Orders Manager →
                </button>
              </div>

              {orders.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">
                  No customer orders have been submitted yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-pink-100 text-slate-500">
                        <th className="py-2.5 pr-4 font-bold">Order ID</th>
                        <th className="py-2.5 px-4 font-bold">Item</th>
                        <th className="py-2.5 px-4 font-bold">Buyer</th>
                        <th className="py-2.5 px-4 text-right font-bold">Total</th>
                        <th className="py-2.5 pl-4 text-right font-bold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-pink-100">
                      {orders.slice(0, 6).map((o) => (
                        <tr key={o.id} className="hover:bg-pink-50/40">
                          <td className="py-3 pr-4 font-mono text-pink-600 font-bold">
                            #{o.id.slice(0, 8).toUpperCase()}
                          </td>
                          <td className="py-3 px-4 text-slate-800 font-semibold">
                            {o.listingTitle}{' '}
                            <span className="text-slate-400 font-normal">({o.gameTitle})</span>
                          </td>
                          <td className="py-3 px-4 text-slate-500">{o.buyerEmail}</td>
                          <td className="py-3 px-4 text-right font-mono text-slate-900 font-bold">
                            {formatPrice(o.totalPrice)}
                          </td>
                          <td className="py-3 pl-4 text-right font-bold">
                            <span
                              className={
                                o.status === 'Completed'
                                  ? 'text-emerald-700'
                                  : o.status === 'Cancelled'
                                  ? 'text-rose-600'
                                  : 'text-amber-600'
                              }
                            >
                              {o.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: GLOBAL SITE & BANNER SETTINGS */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            <div>
              <h1 className="font-display font-black text-2xl sm:text-3xl text-slate-900">
                Global Site &amp; Banner Settings
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Control the marketplace name, logo, announcement bar, hero banner, payment methods, and footer links.
              </p>
            </div>

            <form
              onSubmit={handleSaveSettings}
              className="frosted-glass rounded-3xl border border-white p-6 sm:p-8 space-y-6 shadow-sm"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Site Brand Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={siteName}
                    onChange={(e) => setSiteName(e.target.value)}
                    placeholder="e.g., Beatrix.gl"
                    className="w-full neu-pressed rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900/20"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Top Announcement Bar Text (leave empty to hide)
                  </label>
                  <input
                    type="text"
                    value={announcementText}
                    onChange={(e) => setAnnouncementText(e.target.value)}
                    placeholder="e.g., TradeShield Protection Active · Instant Delivery on Currency"
                    className="w-full neu-pressed rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900/20"
                  />
                </div>
              </div>

              {/* Logo URL / Upload */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Site Logo Image (Leave empty for default Beatrix.gl logo, paste URL, or upload file)
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    placeholder="Leave empty for default Beatrix.gl logo, or paste URL..."
                    className="flex-1 neu-pressed rounded-xl px-4 py-2.5 text-sm text-slate-800"
                  />
                  <label className="px-4 py-2.5 rounded-md neu-flat border border-white hover:border-pink-200 text-xs font-bold text-slate-700 flex items-center justify-center gap-2 cursor-pointer shrink-0">
                    <Upload className="w-4 h-4" />
                    <span>Upload Logo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, setLogoUrl, 256, 256)}
                      className="hidden"
                    />
                  </label>
                </div>
                <div className="flex items-center gap-3 pt-1">
                  <img
                    src={activePreviewLogoSrc}
                    alt="Active site logo preview"
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-xl object-cover border border-pink-200 bg-white shadow-sm"
                  />
                  <span className="text-xs text-slate-500 font-medium">
                    {logoUrl.trim() ? 'Custom logo active' : 'Default Beatrix.gl logo active'}
                  </span>
                </div>
              </div>

              {/* Hero Banner URL / Upload */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Hero Showcase Image (Paste URL or Upload File)
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={heroBannerUrl}
                    onChange={(e) => setHeroBannerUrl(e.target.value)}
                    placeholder="https://... or upload a 16:9 banner image"
                    className="flex-1 neu-pressed rounded-xl px-4 py-2.5 text-sm text-slate-800"
                  />
                  <label className="px-4 py-2.5 rounded-md neu-flat border border-white hover:border-pink-200 text-xs font-bold text-slate-700 flex items-center justify-center gap-2 cursor-pointer shrink-0">
                    <Upload className="w-4 h-4" />
                    <span>Upload Hero Banner</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, setHeroBannerUrl, 1400, 700)}
                      className="hidden"
                    />
                  </label>
                </div>
                {heroBannerUrl && (
                  <img
                    src={heroBannerUrl}
                    alt="Hero banner preview"
                    referrerPolicy="no-referrer"
                    className="h-28 w-full object-cover rounded-2xl border border-pink-100 mt-2"
                  />
                )}
              </div>

              {/* Hero Headlines & CTA */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">Hero Headline</label>
                  <input
                    type="text"
                    value={heroTitle}
                    onChange={(e) => setHeroTitle(e.target.value)}
                    placeholder="e.g., The Trusted Gaming Marketplace"
                    className="w-full neu-pressed rounded-xl px-4 py-2.5 text-sm text-slate-800"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Hero CTA Button Text
                  </label>
                  <input
                    type="text"
                    value={heroCtaText}
                    onChange={(e) => setHeroCtaText(e.target.value)}
                    placeholder="e.g., Explore Games"
                    className="w-full neu-pressed rounded-xl px-4 py-2.5 text-sm text-slate-800"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Hero Subheadline
                </label>
                <textarea
                  rows={2}
                  value={heroSubtitle}
                  onChange={(e) => setHeroSubtitle(e.target.value)}
                  placeholder="Instant delivery on verified game currency, accounts, items, and boosting."
                  className="w-full neu-pressed rounded-xl p-4 text-sm text-slate-800"
                />
              </div>

              {/* Payment Method Labels & Footer Links */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Supported Payment Methods (comma-separated, max 10)
                </label>
                <input
                  type="text"
                  value={paymentBadgesText}
                  onChange={(e) => setPaymentBadgesText(e.target.value)}
                  placeholder="Visa, Mastercard, Apple Pay, Google Pay, PayPal, Crypto"
                  className="w-full neu-pressed rounded-xl px-4 py-2.5 text-sm text-slate-800"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Footer Support Links (one per line as Label|Route)
                  </label>
                  <textarea
                    rows={3}
                    value={supportLinksText}
                    onChange={(e) => setSupportLinksText(e.target.value)}
                    placeholder={'Order History|/orders\nDigital Wallet|/wallet\nBuyer & Seller Chat|/chat'}
                    className="w-full neu-pressed rounded-xl p-3 text-xs text-slate-800 font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Footer Seller Links (one per line as Label|Route)
                  </label>
                  <textarea
                    rows={3}
                    value={legalLinksText}
                    onChange={(e) => setLegalLinksText(e.target.value)}
                    placeholder={'Become a Verified Seller|/become-seller\nSeller Studio|/seller\nBrowse Games|/'}
                    className="w-full neu-pressed rounded-xl p-3 text-xs text-slate-800 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Footer Copyright Text
                </label>
                <input
                  type="text"
                  value={copyrightText}
                  onChange={(e) => setCopyrightText(e.target.value)}
                  placeholder="© 2026 Beatrix.gl Marketplace. All rights reserved."
                  className="w-full neu-pressed rounded-xl px-4 py-2.5 text-sm text-slate-800"
                />
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="px-6 py-3 rounded-md btn-navy text-sm font-extrabold shadow-lg"
              >
                {savingSettings ? 'Saving Settings...' : 'Save Global Site Settings'}
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: CATEGORY MANAGER */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            <div>
              <h1 className="font-display font-black text-2xl sm:text-3xl text-slate-900">
                Category Manager
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Create, rename, reorder, or delete marketplace product types (Currency, Accounts, Items, Boosting, Top Up, Gift Cards).
              </p>
            </div>

            <form
              onSubmit={handleSaveCategory}
              className="frosted-glass rounded-3xl border border-white p-6 sm:p-8 space-y-4 shadow-sm"
            >
              <h2 className="font-display font-bold text-base text-slate-900">
                {editingCategoryId ? 'Edit Category' : 'Add New Category'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Category Name *</label>
                  <input
                    type="text"
                    required
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="e.g., Currency"
                    className="w-full neu-pressed rounded-xl px-4 py-2 text-sm text-slate-800"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">
                    Slug (auto if blank)
                  </label>
                  <input
                    type="text"
                    value={catSlug}
                    onChange={(e) => setCatSlug(e.target.value)}
                    placeholder="currency"
                    className="w-full neu-pressed rounded-xl px-4 py-2 text-sm text-slate-800 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Display Order</label>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={catOrder}
                    onChange={(e) => setCatOrder(Number(e.target.value))}
                    className="w-full neu-pressed rounded-xl px-4 py-2 text-sm text-slate-800 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700">
                  Short Description
                </label>
                <input
                  type="text"
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="In-game gold, coins, orbs, and tradeable currencies."
                  className="w-full neu-pressed rounded-xl px-4 py-2 text-sm text-slate-800"
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={savingCategory}
                  className="px-5 py-2.5 rounded-md btn-navy text-xs font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>{editingCategoryId ? 'Update Category' : 'Add Category'}</span>
                </button>
                {editingCategoryId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCategoryId(null);
                      setCatName('');
                      setCatSlug('');
                      setCatDesc('');
                    }}
                    className="px-4 py-2.5 rounded-md neu-flat border border-white text-slate-600 hover:text-slate-900 text-xs font-bold"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>

            {/* Category List */}
            <div className="frosted-glass rounded-3xl border border-white p-6 space-y-3 shadow-sm">
              <h2 className="font-display font-bold text-base text-slate-900">
                Configured Categories ({categories.length})
              </h2>
              {categories.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">
                  No categories created yet. Add categories above.
                </p>
              ) : (
                <div className="divide-y divide-pink-100">
                  {categories.map((cat) => (
                    <div key={cat.id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-pink-600 font-bold">
                            #{cat.order}
                          </span>
                          <span className="font-display font-bold text-sm text-slate-900">
                            {cat.name}
                          </span>
                          <span className="text-xs font-mono text-slate-400">({cat.slug})</span>
                        </div>
                        {cat.description && (
                          <p className="text-xs text-slate-500 mt-0.5">{cat.description}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleMoveCategoryOrder(cat, -1)}
                          className="p-1.5 rounded-md neu-flat border border-white text-slate-500 hover:text-slate-900"
                          title="Move Up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveCategoryOrder(cat, 1)}
                          className="p-1.5 rounded-md neu-flat border border-white text-slate-500 hover:text-slate-900"
                          title="Move Down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => startEditCategory(cat)}
                          className="p-1.5 rounded-md neu-flat border border-white text-pink-600 hover:text-pink-700"
                          title="Edit"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            runAdminAction(() => deleteCategory(cat.id), 'Failed to delete category.')
                          }
                          className="p-1.5 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: GAME & BANNER MANAGER */}
        {activeTab === 'games' && (
          <div className="space-y-6">
            <div>
              <h1 className="font-display font-black text-2xl sm:text-3xl text-slate-900">
                Game &amp; Banner Manager
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Create, edit, feature/unfeature, and delete games, including game icons, cover banners, and linked categories.
              </p>
            </div>

            <form
              onSubmit={handleSaveGame}
              className="frosted-glass rounded-3xl border border-white p-6 sm:p-8 space-y-5 shadow-sm"
            >
              <h2 className="font-display font-bold text-base text-slate-900">
                {editingGameId ? 'Edit Game' : 'Add New Game'}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Game Title *</label>
                  <input
                    type="text"
                    required
                    value={gameTitle}
                    onChange={(e) => setGameTitle(e.target.value)}
                    placeholder="e.g., Path of Exile 2"
                    className="w-full neu-pressed rounded-xl px-4 py-2.5 text-sm text-slate-800"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">
                    URL Slug (for /#/game/:slug)
                  </label>
                  <input
                    type="text"
                    value={gameSlug}
                    onChange={(e) => setGameSlug(e.target.value)}
                    placeholder="path-of-exile-2"
                    className="w-full neu-pressed rounded-xl px-4 py-2.5 text-sm text-slate-800 font-mono"
                  />
                </div>
              </div>

              {/* Game Icon & Cover Banner */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Game Icon (URL or Upload)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={gameIconUrl}
                      onChange={(e) => setGameIconUrl(e.target.value)}
                      placeholder="https://... or upload icon"
                      className="flex-1 neu-pressed rounded-xl px-3 py-2 text-xs text-slate-800"
                    />
                    <label className="px-3.5 py-2 rounded-md neu-flat border border-white text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, setGameIconUrl, 300, 300)}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Game Cover Banner (URL or Upload)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={gameBannerUrl}
                      onChange={(e) => setGameBannerUrl(e.target.value)}
                      placeholder="https://... or upload cover banner"
                      className="flex-1 neu-pressed rounded-xl px-3 py-2 text-xs text-slate-800"
                    />
                    <label className="px-3.5 py-2 rounded-md neu-flat border border-white text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, setGameBannerUrl, 1200, 600)}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Linked Categories & Featured Toggle */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Linked Categories (select up to 10)
                </label>
                {categories.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Create categories in Tab 3 first to link them to games.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => {
                      const checked = gameCategoryIds.includes(cat.id);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => toggleGameCategoryCheckbox(cat.id)}
                          className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                            checked
                              ? 'btn-navy shadow-sm'
                              : 'neu-flat border border-white text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {cat.name}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-pink-100">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={gameFeatured}
                    onChange={(e) => setGameFeatured(e.target.checked)}
                    className="rounded accent-slate-900"
                  />
                  <span>Feature this game prominently on the storefront</span>
                </label>

                <div className="flex items-center gap-3">
                  {editingGameId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingGameId(null);
                        setGameTitle('');
                        setGameSlug('');
                        setGameIconUrl('');
                        setGameBannerUrl('');
                        setGameCategoryIds([]);
                      }}
                      className="px-4 py-2 rounded-md neu-flat border border-white text-slate-600 text-xs font-bold"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={savingGame}
                    className="px-5 py-2.5 rounded-md btn-navy text-xs font-bold flex items-center gap-1.5 shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{editingGameId ? 'Update Game' : 'Add Game'}</span>
                  </button>
                </div>
              </div>
            </form>

            {/* Games List */}
            <div className="frosted-glass rounded-3xl border border-white p-6 space-y-4 shadow-sm">
              <h2 className="font-display font-bold text-base text-slate-900">
                Games Catalog ({games.length})
              </h2>
              {games.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">
                  No games added yet. Create your first game above.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {games.map((g) => (
                    <div
                      key={g.id}
                      className="neu-flat p-4 rounded-2xl border border-white flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {g.iconUrl ? (
                          <img
                            src={g.iconUrl}
                            alt={g.title}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-xl object-cover bg-white border border-pink-100 shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-xl btn-navy font-display font-bold flex items-center justify-center shrink-0">
                            {g.title.charAt(0)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-display font-bold text-sm text-slate-900 truncate">
                              {g.title}
                            </span>
                            {g.featured && (
                              <Star className="w-3.5 h-3.5 text-pink-500 fill-pink-500 shrink-0" />
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono truncate">
                            /#/game/{g.slug}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            runAdminAction(
                              () =>
                                updateGame(g.id, {
                                  title: g.title,
                                  slug: g.slug,
                                  iconUrl: g.iconUrl,
                                  bannerUrl: g.bannerUrl,
                                  featured: !g.featured,
                                  categoryIds: g.categoryIds,
                                }),
                              'Failed to update game.'
                            )
                          }
                          className="px-2.5 py-1 rounded-md neu-flat border border-white text-[11px] font-bold text-slate-600 hover:text-slate-900"
                        >
                          {g.featured ? 'Unfeature' : 'Feature'}
                        </button>
                        <button
                          type="button"
                          onClick={() => startEditGame(g)}
                          className="p-1.5 rounded-md neu-flat border border-white text-pink-600 hover:text-pink-700"
                          title="Edit"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            runAdminAction(() => deleteGame(g.id), 'Failed to delete game.')
                          }
                          className="p-1.5 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: LISTINGS / OFFERS MANAGER */}
        {activeTab === 'listings' && (
          <div className="space-y-6">
            <div>
              <h1 className="font-display font-black text-2xl sm:text-3xl text-slate-900">
                Listings &amp; Offers Manager
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Create, edit, toggle active status, and adjust stock or pricing for marketplace offers.
              </p>
            </div>

            {/* Listing Form */}
            <form
              onSubmit={handleSaveListing}
              className="frosted-glass rounded-3xl border border-white p-6 sm:p-8 space-y-4 shadow-sm"
            >
              <h2 className="font-display font-bold text-base text-slate-900">
                {editingListingId ? 'Edit Listing Offer' : 'Create New Listing Offer'}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1 relative">
                  <label className="block text-xs font-bold text-slate-700">
                    Search &amp; Select Game ({catalogueGames.length} Catalogue Titles) *
                  </label>
                  <input
                    type="text"
                    required
                    value={listingGameSearch}
                    onFocus={() => setListingGameDropdownOpen(true)}
                    onBlur={() => setTimeout(() => setListingGameDropdownOpen(false), 180)}
                    onChange={(e) => {
                      setListingGameSearch(e.target.value);
                      setListingGameId('');
                      setListingGameDropdownOpen(true);
                    }}
                    placeholder="Type to search game (e.g., MCPE, GTA V, Valorant)..."
                    className="w-full neu-pressed rounded-xl px-4 py-2.5 text-sm text-slate-800 font-medium"
                  />
                  {listingGameDropdownOpen && (
                    <div className="absolute left-0 right-0 top-full mt-1 z-30 max-h-52 overflow-y-auto bg-white rounded-2xl border border-pink-200 shadow-xl divide-y divide-pink-100">
                      {(() => {
                        const q = listingGameSearch.trim();
                        const merged = new Map<string, Game>();
                        games.forEach((g) => merged.set(g.slug.toLowerCase(), g));
                        catalogueGames.forEach((g) => {
                          if (!merged.has(g.slug.toLowerCase())) {
                            merged.set(g.slug.toLowerCase(), g);
                          }
                        });
                        const all = Array.from(merged.values());
                        const list = q
                          ? all
                              .map((game) => ({ game, score: scoreGameSearchMatch(game, q) }))
                              .filter((entry) => entry.score > 0)
                              .sort(
                                (a, b) =>
                                  b.score - a.score || a.game.title.localeCompare(b.game.title)
                              )
                              .slice(0, 20)
                              .map((entry) => entry.game)
                          : all.slice(0, 20);

                        if (list.length === 0) {
                          return (
                            <div className="px-4 py-2.5 text-xs text-slate-500">
                              No matching game found.
                            </div>
                          );
                        }

                        return list.map((g) => (
                          <button
                            key={g.id}
                            type="button"
                            onMouseDown={(ev) => {
                              ev.preventDefault();
                              setListingGameId(g.id);
                              setListingGameSearch(g.title);
                              setListingGameDropdownOpen(false);
                            }}
                            className="w-full text-left px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-pink-50 flex items-center justify-between"
                          >
                            <span>{g.title}</span>
                            <span className="text-[11px] text-slate-400 font-mono">/{g.slug}</span>
                          </button>
                        ));
                      })()}
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">
                    Select Category *
                  </label>
                  <select
                    required
                    value={listingCategoryId}
                    onChange={(e) => setListingCategoryId(e.target.value)}
                    className="w-full neu-pressed rounded-xl px-4 py-2.5 text-sm text-slate-800 font-medium"
                  >
                    <option value="">-- Choose Category --</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700">Offer Title *</label>
                <input
                  type="text"
                  required
                  value={listingTitle}
                  onChange={(e) => setListingTitle(e.target.value)}
                  placeholder="e.g., 1,000 Divine Orbs — Softcore League — Instant Face-to-Face Trade"
                  className="w-full neu-pressed rounded-xl px-4 py-2.5 text-sm text-slate-800"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700">
                  Offer Description &amp; Delivery Instructions
                </label>
                <textarea
                  rows={3}
                  value={listingDesc}
                  onChange={(e) => setListingDesc(e.target.value)}
                  placeholder="Detailed item specifications, server compatibility, and delivery steps..."
                  className="w-full neu-pressed rounded-xl p-4 text-sm text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Price (USD) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={listingPrice}
                    onChange={(e) => setListingPrice(e.target.value)}
                    className="w-full neu-pressed rounded-xl px-3 py-2 text-sm text-slate-800 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Stock Qty *</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={listingStock}
                    onChange={(e) => setListingStock(e.target.value)}
                    className="w-full neu-pressed rounded-xl px-3 py-2 text-sm text-slate-800 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Delivery Speed</label>
                  <input
                    type="text"
                    value={listingSpeed}
                    onChange={(e) => setListingSpeed(e.target.value)}
                    placeholder="Instant"
                    className="w-full neu-pressed rounded-xl px-3 py-2 text-sm text-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Seller Name</label>
                  <input
                    type="text"
                    value={listingSellerName}
                    onChange={(e) => setListingSellerName(e.target.value)}
                    className="w-full neu-pressed rounded-xl px-3 py-2 text-sm text-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Rating (0-5)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    value={listingSellerRating}
                    onChange={(e) => setListingSellerRating(e.target.value)}
                    className="w-full neu-pressed rounded-xl px-3 py-2 text-sm text-slate-800 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Offer Image (Optional URL or Upload)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={listingImageUrl}
                    onChange={(e) => setListingImageUrl(e.target.value)}
                    placeholder="https://... or upload thumbnail"
                    className="flex-1 neu-pressed rounded-xl px-4 py-2 text-xs text-slate-800"
                  />
                  <label className="px-3.5 py-2 rounded-md neu-flat border border-white text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, setListingImageUrl, 600, 600)}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-pink-100">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={listingActive}
                    onChange={(e) => setListingActive(e.target.checked)}
                    className="rounded accent-slate-900"
                  />
                  <span>Offer Active &amp; Visible on Storefront</span>
                </label>

                <div className="flex items-center gap-3">
                  {editingListingId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingListingId(null);
                        setListingTitle('');
                        setListingDesc('');
                      }}
                      className="px-4 py-2 rounded-md neu-flat border border-white text-slate-600 text-xs font-bold"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={savingListing}
                    className="px-5 py-2.5 rounded-md btn-navy text-xs font-bold flex items-center gap-1.5 shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{editingListingId ? 'Update Listing' : 'Publish Listing'}</span>
                  </button>
                </div>
              </div>
            </form>

            {/* Existing Listings Table */}
            <div className="frosted-glass rounded-3xl border border-white p-6 space-y-4 shadow-sm">
              <h2 className="font-display font-bold text-base text-slate-900">
                All Listings ({listings.length})
              </h2>
              {listings.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">
                  No marketplace offers created yet.
                </p>
              ) : (
                <div className="divide-y divide-pink-100">
                  {listings.map((item) => (
                    <div
                      key={item.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-pink-600 font-bold">{item.gameTitle}</span>
                          <span className="text-slate-400">•</span>
                          <span className="text-slate-600">{item.categoryName}</span>
                          <span className="text-slate-400">•</span>
                          <span className={item.active ? 'text-emerald-700' : 'text-rose-600'}>
                            {item.active ? 'Active' : 'Hidden'}
                          </span>
                        </div>
                        <div className="font-display font-bold text-sm text-slate-900 truncate">
                          {item.title}
                        </div>
                        <div className="text-xs text-slate-500 font-mono">
                          Price: {formatPrice(item.price)} • Stock: {item.stock} • Speed:{' '}
                          {item.deliverySpeed}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            runAdminAction(
                              () =>
                                updateListing(item.id, {
                                  gameId: item.gameId,
                                  gameSlug: item.gameSlug,
                                  gameTitle: item.gameTitle,
                                  categoryId: item.categoryId,
                                  categoryName: item.categoryName,
                                  title: item.title,
                                  description: item.description,
                                  price: item.price,
                                  stock: item.stock,
                                  deliverySpeed: item.deliverySpeed,
                                  sellerName: item.sellerName,
                                  sellerRating: item.sellerRating,
                                  imageUrl: item.imageUrl,
                                  active: !item.active,
                                }),
                              'Failed to update listing status.'
                            )
                          }
                          className="px-3 py-1 rounded-md neu-flat border border-white text-xs font-bold text-slate-700 hover:text-slate-900"
                        >
                          {item.active ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => startEditListing(item)}
                          className="p-1.5 rounded-md neu-flat border border-white text-pink-600 hover:text-pink-700"
                          title="Edit"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            runAdminAction(() => deleteListing(item.id), 'Failed to delete listing.')
                          }
                          className="p-1.5 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 6: ORDERS MANAGER */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h1 className="font-display font-black text-2xl sm:text-3xl text-slate-900">
                  Orders Manager
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  Review customer orders, inspect delivery character details, update fulfillment status, or remove test orders.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {(['All', 'Pending', 'Completed', 'Cancelled'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setAdminOrderStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${
                      adminOrderStatusFilter === st
                        ? 'btn-navy text-white shadow-sm'
                        : 'neu-flat border border-white text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-w-md">
              <input
                type="text"
                value={adminOrderSearch}
                onChange={(e) => setAdminOrderSearch(e.target.value)}
                placeholder="Search by Order ID, game, offer, buyer email, or seller..."
                aria-label="Search platform orders"
                className="w-full neu-pressed rounded-xl px-4 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-400"
              />
            </div>

            <div className="frosted-glass rounded-3xl border border-white p-6 shadow-sm">
              {filteredAdminOrders.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">
                  No orders matching this filter yet.
                </p>
              ) : (
                <div className="divide-y divide-pink-100">
                  {filteredAdminOrders.map((o) => (
                    <div
                      key={o.id}
                      className="py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono text-pink-600 font-bold">
                            #{o.id.slice(0, 10).toUpperCase()}
                          </span>
                          <span className="text-slate-400">•</span>
                          <span className="text-slate-900 font-bold">{o.gameTitle}</span>
                          <span className="text-slate-400">•</span>
                          <span className="text-slate-600">{o.categoryName}</span>
                          <span className="text-slate-400">•</span>
                          <span className="text-slate-500">Buyer: {o.buyerEmail}</span>
                        </div>

                        <div className="font-display font-bold text-sm text-slate-900">
                          {o.listingTitle} (Qty: {o.quantity}) — {formatPrice(o.totalPrice)}
                        </div>

                        <div className="text-xs text-slate-700 neu-pressed px-3 py-1.5 rounded-xl inline-block">
                          Delivery Instructions: {o.deliveryInstructions}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {(['Pending', 'Completed', 'Cancelled'] as OrderStatus[]).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() =>
                              runAdminAction(
                                () => updateOrderStatus(o.id, st),
                                'Failed to update order status.'
                              )
                            }
                            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors flex items-center gap-1 ${
                              o.status === st
                                ? st === 'Completed'
                                  ? 'bg-emerald-600 text-white shadow-sm'
                                  : st === 'Cancelled'
                                  ? 'bg-rose-600 text-white shadow-sm'
                                  : 'bg-amber-500 text-white shadow-sm'
                                : 'neu-flat border border-white text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {o.status === st && <Check className="w-3 h-3" />}
                            <span>{st}</span>
                          </button>
                        ))}

                        <button
                          type="button"
                          onClick={() =>
                            runAdminAction(() => deleteOrder(o.id), 'Failed to delete order.')
                          }
                          className="p-2 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200"
                          title="Delete Order"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 7: SELLER KYC & BAN MANAGEMENT */}
        {activeTab === 'sellers' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h1 className="font-display font-black text-2xl sm:text-3xl text-slate-900">
                  Seller KYC &amp; Ban Management
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  Verify government-approved national IDs, approve new seller applications, and exercise absolute ban control over all marketplace sellers.
                </p>
              </div>
              <button
                type="button"
                onClick={handleManualSync}
                disabled={syncingAdmin}
                className="px-4 py-2.5 rounded-md btn-navy text-xs font-bold flex items-center gap-2 shrink-0 shadow-sm self-start sm:self-auto"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncingAdmin ? 'animate-spin' : ''}`} />
                <span>{syncingAdmin ? 'Syncing...' : 'Sync Applications Now'}</span>
              </button>
            </div>

            {/* Sub-Section A: Pending Applications */}
            <div className="frosted-glass rounded-3xl border border-white p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between border-b border-pink-100 pb-3">
                <h2 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-amber-500" />
                  <span>Pending Verification Applications ({pendingApplications.length})</span>
                </h2>
              </div>

              {!isAdminAuthorized ? (
                <div className="py-8 text-center text-amber-700 text-xs font-bold">
                  Connect and sync your verified Google admin account above to view pending seller verification applications.
                </div>
              ) : pendingApplications.length === 0 ? (
                <div className="py-8 text-center text-slate-500 text-xs">
                  No seller applications are currently waiting for review.
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingApplications.map((app) => (
                    <div
                      key={app.id}
                      className="neu-flat rounded-2xl border border-white p-5 space-y-4 shadow-xs"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="font-display font-bold text-base text-slate-900">
                            {app.fullName}
                          </div>
                          <div className="text-xs text-slate-500 font-mono">
                            Email: {app.userEmail} • UID: {app.userId}
                          </div>
                        </div>
                        <span className="px-3 py-1 rounded-md bg-amber-100 text-amber-800 text-xs font-bold">
                          Under Review
                        </span>
                      </div>

                      {/* Details Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-700">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="text-slate-500">Phone:</span>
                            <span className="font-bold font-mono">{app.phoneNumber}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <MessageSquare className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            <span className="text-slate-500">WhatsApp:</span>
                            <span className="font-bold font-mono">{app.whatsappNumber}</span>
                          </div>
                          <div className="flex items-start gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                            <span className="text-slate-500">Address:</span>
                            <span className="font-semibold">{app.address}</span>
                          </div>
                        </div>

                        {/* ID Document Preview */}
                        <div>
                          <span className="text-slate-500 block mb-1.5">National ID Document:</span>
                          <div className="relative group inline-block">
                            <img
                              src={app.nationalIdUrl}
                              alt={`National ID for ${app.fullName}`}
                              className="w-44 h-28 object-cover rounded-xl border border-pink-200 shadow-xs cursor-pointer"
                              onClick={() => setInspectingIdUrl(app.nationalIdUrl)}
                            />
                            <button
                              type="button"
                              onClick={() => setInspectingIdUrl(app.nationalIdUrl)}
                              className="mt-1.5 text-[11px] font-bold text-pink-600 hover:underline flex items-center gap-1"
                            >
                              <Eye className="w-3 h-3" />
                              <span>Inspect Full ID</span>
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Decision Action Buttons */}
                      <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-pink-100">
                        <button
                          type="button"
                          disabled={processingAppId === app.id}
                          onClick={async () => {
                            setProcessingAppId(app.id);
                            try {
                              await approveSellerApplication(app);
                            } catch (err: unknown) {
                              addToast(
                                extractReadableErrorMessage(
                                  err,
                                  'Failed to approve seller application.'
                                ),
                                'error'
                              );
                            } finally {
                              setProcessingAppId(null);
                            }
                          }}
                          className="px-5 py-2 rounded-md bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors"
                        >
                          <ShieldCheck className="w-4 h-4" />
                          <span>
                            {processingAppId === app.id
                              ? 'Processing...'
                              : 'Approve as Verified Seller'}
                          </span>
                        </button>
                        <button
                          type="button"
                          disabled={processingAppId === app.id}
                          onClick={async () => {
                            setProcessingAppId(app.id);
                            try {
                              await rejectSellerApplication(app.id);
                            } catch (err: unknown) {
                              addToast(
                                extractReadableErrorMessage(
                                  err,
                                  'Failed to reject seller application.'
                                ),
                                'error'
                              );
                            } finally {
                              setProcessingAppId(null);
                            }
                          }}
                          className="px-4 py-2 rounded-md bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-rose-700 font-bold text-xs border border-rose-200 transition-colors"
                        >
                          Reject Application
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Sub-Section B: Reviewed Applications History */}
            {reviewedApplications.length > 0 && (
              <div className="frosted-glass rounded-3xl border border-white p-6 space-y-4 shadow-sm">
                <div className="border-b border-pink-100 pb-3">
                  <h2 className="font-display font-bold text-base text-slate-900">
                    Reviewed KYC Applications ({reviewedApplications.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Previously approved, rejected, or suspended seller verification records.
                  </p>
                </div>

                <div className="divide-y divide-pink-100">
                  {reviewedApplications.map((app) => (
                    <div
                      key={app.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display font-bold text-sm text-slate-900">
                            {app.fullName}
                          </span>
                          <span className="text-xs text-slate-500 font-mono">
                            ({app.userEmail})
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold ${
                              app.status === 'Approved'
                                ? 'bg-emerald-100 text-emerald-700'
                                : app.status === 'Rejected'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-700'
                            }`}
                          >
                            {app.status}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 font-mono">
                          WhatsApp: {app.whatsappNumber} • Phone: {app.phoneNumber}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {app.nationalIdUrl && (
                          <button
                            type="button"
                            onClick={() => setInspectingIdUrl(app.nationalIdUrl)}
                            className="px-3 py-1.5 rounded-md neu-flat border border-white text-xs font-bold text-slate-700 flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View ID</span>
                          </button>
                        )}
                        {app.status === 'Rejected' && (
                          <button
                            type="button"
                            disabled={processingAppId === app.id}
                            onClick={async () => {
                              setProcessingAppId(app.id);
                              try {
                                await approveSellerApplication(app);
                              } catch (err: unknown) {
                                addToast(
                                  extractReadableErrorMessage(err, 'Failed to approve seller.'),
                                  'error'
                                );
                              } finally {
                                setProcessingAppId(null);
                              }
                            }}
                            className="px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                          >
                            Approve Now
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sub-Section C: All Verified Sellers & Ban Controls */}
            <div className="frosted-glass rounded-3xl border border-white p-6 space-y-4 shadow-sm">
              <div className="border-b border-pink-100 pb-3">
                <h2 className="font-display font-bold text-base text-slate-900">
                  All Platform Sellers ({allSellers.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Administrator authority to review and ban or restore any seller account.
                </p>
              </div>

              {allSellers.length === 0 ? (
                <div className="py-8 text-center text-slate-500 text-xs">
                  No verified sellers currently registered.
                </div>
              ) : (
                <div className="divide-y divide-pink-100">
                  {allSellers.map((seller) => (
                    <div
                      key={seller.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display font-bold text-sm text-slate-900">
                            {seller.fullName}
                          </span>
                          <span className="text-xs text-slate-500 font-mono">
                            ({seller.userEmail})
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold ${
                              seller.status === 'Active'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-rose-100 text-rose-700'
                            }`}
                          >
                            {seller.status}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                          {seller.whatsappNumber && <span>WhatsApp: {seller.whatsappNumber}</span>}
                          {seller.phoneNumber && <span>Phone: {seller.phoneNumber}</span>}
                          {seller.address && <span>Address: {seller.address}</span>}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {seller.status === 'Active' ? (
                          <button
                            type="button"
                            disabled={processingSellerId === seller.id}
                            onClick={async () => {
                              setProcessingSellerId(seller.id);
                              try {
                                await banSeller(seller.id);
                              } catch (err: unknown) {
                                addToast(
                                  extractReadableErrorMessage(err, 'Failed to ban seller.'),
                                  'error'
                                );
                              } finally {
                                setProcessingSellerId(null);
                              }
                            }}
                            className="px-4 py-1.5 rounded-md bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-rose-700 font-bold text-xs border border-rose-200 flex items-center gap-1.5 transition-colors"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            <span>
                              {processingSellerId === seller.id ? 'Updating...' : 'Ban Seller'}
                            </span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={processingSellerId === seller.id}
                            onClick={async () => {
                              setProcessingSellerId(seller.id);
                              try {
                                await unbanSeller(seller.id);
                              } catch (err: unknown) {
                                addToast(
                                  extractReadableErrorMessage(err, 'Failed to unban seller.'),
                                  'error'
                                );
                              } finally {
                                setProcessingSellerId(null);
                              }
                            }}
                            className="px-4 py-1.5 rounded-md bg-emerald-50 hover:bg-emerald-100 disabled:opacity-50 text-emerald-700 font-bold text-xs border border-emerald-200 flex items-center gap-1.5 transition-colors"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>
                              {processingSellerId === seller.id
                                ? 'Updating...'
                                : 'Unban / Restore'}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 8: NOTIFICATIONS */}
        {activeTab === 'notifications' && (
          <div className="space-y-6 animate-in fade-in">
            <div>
              <h1 className="font-display font-extrabold text-2xl text-slate-900">
                Notification Center
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Send real-time broadcast announcements to all users or target a specific buyer/seller directly in the storefront title bar.
              </p>
            </div>

            {!isAdminAuthorized && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-semibold">
                Sign in with your authorized Google account in the sidebar before sending notifications.
              </div>
            )}

            {/* Composer Card */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!isAdminAuthorized) {
                  addToast('Please sign in with Google in the sidebar first.', 'error');
                  return;
                }
                setSendingNotif(true);
                try {
                  await sendNotification({
                    title: notifTitle,
                    message: notifMessage,
                    targetType: notifTargetType,
                    targetUid: notifTargetUid,
                  });
                  setNotifTitle('');
                  setNotifMessage('');
                  if (notifTargetType === 'user') {
                    setNotifTargetUid('');
                  }
                } catch (err: unknown) {
                  addToast(
                    extractReadableErrorMessage(err, 'Failed to send notification.'),
                    'error'
                  );
                } finally {
                  setSendingNotif(false);
                }
              }}
              className="frosted-glass rounded-3xl border border-white p-6 space-y-5 shadow-sm"
            >
              <div className="border-b border-pink-100 pb-3 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-base text-slate-900">
                    Compose Notification
                  </h2>
                  <p className="text-xs text-slate-500">
                    Delivered immediately to the bell button beside Chat.
                  </p>
                </div>
                <Bell className="w-5 h-5 text-slate-700 shrink-0" />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">Target Audience</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setNotifTargetType('all')}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
                      notifTargetType === 'all'
                        ? 'btn-navy shadow-md'
                        : 'neu-flat text-slate-700 border border-white'
                    }`}
                  >
                    All Users (Broadcast)
                  </button>
                  <button
                    type="button"
                    onClick={() => setNotifTargetType('user')}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
                      notifTargetType === 'user'
                        ? 'btn-navy shadow-md'
                        : 'neu-flat text-slate-700 border border-white'
                    }`}
                  >
                    Specific User (By UID)
                  </button>
                </div>
              </div>

              {notifTargetType === 'user' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">
                      Select Known Seller / Buyer
                    </label>
                    <select
                      value={notifTargetUid}
                      onChange={(e) => setNotifTargetUid(e.target.value)}
                      className="w-full neu-pressed rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-semibold focus:outline-none"
                    >
                      <option value="">Choose a user (optional)...</option>
                      {Array.from(
                        new Map<string, string>([
                          ...allSellers.map((s) => [
                            s.userId,
                            `${s.fullName} (${s.userEmail}) — Seller`,
                          ] as const),
                          ...allSellerApplications.map((a) => [
                            a.userId,
                            `${a.fullName} (${a.userEmail}) — Applicant`,
                          ] as const),
                          ...orders.map((o) => [
                            o.buyerUid,
                            `${o.buyerName} (${o.buyerEmail}) — Buyer`,
                          ] as const),
                        ]).entries()
                      ).map(([uid, label]) => (
                        <option key={uid} value={uid}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">
                      Target User UID
                    </label>
                    <input
                      type="text"
                      value={notifTargetUid}
                      onChange={(e) => setNotifTargetUid(e.target.value)}
                      placeholder="Paste Firebase Auth UID..."
                      maxLength={128}
                      required
                      className="w-full neu-pressed rounded-xl px-3.5 py-2.5 text-xs font-mono text-slate-900 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Notification Title ({notifTitle.length}/{FIELD_LIMITS.NOTIFICATION_TITLE_MAX})
                </label>
                <input
                  type="text"
                  value={notifTitle}
                  onChange={(e) => setNotifTitle(e.target.value)}
                  placeholder="e.g. Weekend Bonus Sale Live Now!"
                  maxLength={FIELD_LIMITS.NOTIFICATION_TITLE_MAX}
                  required
                  className="w-full neu-pressed rounded-xl px-4 py-2.5 text-sm text-slate-900 font-semibold focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Message ({notifMessage.length}/{FIELD_LIMITS.NOTIFICATION_MESSAGE_MAX})
                </label>
                <textarea
                  value={notifMessage}
                  onChange={(e) => setNotifMessage(e.target.value)}
                  placeholder="Write your announcement or update for players..."
                  rows={4}
                  maxLength={FIELD_LIMITS.NOTIFICATION_MESSAGE_MAX}
                  required
                  className="w-full neu-pressed rounded-2xl px-4 py-3 text-sm text-slate-900 focus:outline-none resize-y"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={sendingNotif || !isAdminAuthorized}
                  className="btn-navy px-6 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 shadow-md disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{sendingNotif ? 'Sending...' : 'Send Notification'}</span>
                </button>
              </div>
            </form>

            {/* Sent Notifications History */}
            <div className="frosted-glass rounded-3xl border border-white p-6 space-y-4 shadow-sm">
              <div className="border-b border-pink-100 pb-3">
                <h2 className="font-display font-bold text-base text-slate-900">
                  Sent Notifications ({adminNotifications.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Manage active broadcast and direct notifications visible to users.
                </p>
              </div>

              {adminNotifications.length === 0 ? (
                <div className="py-10 text-center text-slate-500 text-xs">
                  No notifications have been sent yet.
                </div>
              ) : (
                <div className="divide-y divide-pink-100">
                  {adminNotifications.map((notif) => {
                    const sentDate = notif.createdAt?.toDate?.()
                      ? notif.createdAt.toDate().toLocaleString()
                      : 'Sending...';
                    return (
                      <div
                        key={notif.id}
                        className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                      >
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display font-bold text-sm text-slate-900">
                              {notif.title}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold ${
                                notif.targetType === 'all'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-sky-100 text-sky-700'
                              }`}
                            >
                              {notif.targetType === 'all'
                                ? 'Broadcast • All Users'
                                : `Direct • ${notif.targetUid}`}
                            </span>
                          </div>
                          <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap break-words">
                            {notif.message}
                          </p>
                          <div className="text-[11px] font-mono text-slate-400">
                            By {notif.senderName} • {sentDate}
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={deletingNotifId === notif.id}
                          onClick={async () => {
                            setDeletingNotifId(notif.id);
                            try {
                              await deleteNotification(notif.id);
                            } catch (err: unknown) {
                              addToast(
                                extractReadableErrorMessage(err, 'Failed to delete notification.'),
                                'error'
                              );
                            } finally {
                              setDeletingNotifId(null);
                            }
                          }}
                          className="px-3 py-1.5 rounded-md bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-rose-700 font-bold text-xs border border-rose-200 flex items-center gap-1.5 shrink-0 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{deletingNotifId === notif.id ? 'Deleting...' : 'Delete'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Full-Size National ID Inspection Modal */}
      {inspectingIdUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in"
          onClick={() => setInspectingIdUrl(null)}
        >
          <div
            className="relative frosted-glass-strong rounded-3xl border border-white p-5 max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between pb-3 border-b border-pink-100 mb-4">
              <span className="font-display font-bold text-sm text-slate-900">
                Government-Approved National ID Inspection
              </span>
              <button
                type="button"
                onClick={() => setInspectingIdUrl(null)}
                className="px-3 py-1 rounded-md neu-flat border border-white text-xs font-bold text-slate-700"
              >
                ✕ Close
              </button>
            </div>
            <img
              src={inspectingIdUrl}
              alt="Full National ID"
              className="max-h-[75vh] w-auto max-w-full rounded-2xl object-contain border border-pink-100"
            />
          </div>
        </div>
      )}
    </div>
  );
};
