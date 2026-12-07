import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  where,
  limit,
  getDoc,
  getDocs,
  writeBatch,
  runTransaction,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  SiteSettings,
  Category,
  Game,
  Listing,
  Order,
  OrderStatus,
  CurrencyCode,
  CURRENCIES,
  FIELD_LIMITS,
  ADMIN_GRANT_TOKEN,
  ADMIN_SESSION_STORAGE_KEY,
  NOTIFICATIONS_READ_AT_STORAGE_KEY,
  SellerApplication,
  Seller,
  Wallet,
  WalletTransaction,
  Conversation,
  MarketplaceNotification,
  NotificationTargetType,
  MIN_WITHDRAWAL_INR,
  getMinWithdrawalInCurrency,
  sanitizeText,
  sanitizeSlug,
  isValidImageUrlOrDataUri,
  formatFirebaseAuthError,
  extractReadableErrorMessage,
} from '../types';
import { DEFAULT_GAMES_CATALOGUE } from '../data/gamesCatalogue';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface MarketplaceContextValue {
  // Auth
  user: User | null;
  authReady: boolean;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;

  // Admin Gate
  isAdminUnlocked: boolean;
  isAdminAuthorized: boolean;
  adminSyncError: string | null;
  unlockAdminWithPassword: (password: string) => Promise<boolean>;
  syncAdminGrantForUser: (currentUser: User) => Promise<void>;
  retryAdminSync: () => Promise<void>;
  logoutAdmin: () => void;

  // Data
  siteSettings: SiteSettings | null;
  categories: Category[];
  games: Game[];
  catalogueGames: Game[];
  listings: Listing[];
  orders: Order[];
  loadingData: boolean;

  // Currency & UI
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  formatPrice: (usdAmount: number) => string;
  formatInr: (inrAmount: number) => string;
  selectedCategoryId: string;
  setSelectedCategoryId: (id: string) => void;
  filterGameSlug: string;
  setFilterGameSlug: (slug: string) => void;
  priceFilterMax: number;
  setPriceFilterMax: (max: number) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // Seller System
  sellerRecord: Seller | null;
  isSeller: boolean;
  sellerApplication: SellerApplication | null;
  allSellerApplications: SellerApplication[];
  allSellers: Seller[];
  submitSellerApplication: (input: {
    fullName: string;
    address: string;
    phoneNumber: string;
    whatsappNumber: string;
    nationalIdUrl: string;
  }) => Promise<void>;
  approveSellerApplication: (app: SellerApplication) => Promise<void>;
  rejectSellerApplication: (appId: string) => Promise<void>;
  banSeller: (sellerId: string) => Promise<void>;
  unbanSeller: (sellerId: string) => Promise<void>;

  // Wallet System
  wallet: Wallet | null;
  walletTransactions: WalletTransaction[];
  minWithdrawalInr: number;
  minWithdrawalActiveCurrency: number;
  depositToWallet: (amountInr: number, description?: string) => Promise<void>;
  withdrawFromWallet: (amountInr: number, payoutDetails: string) => Promise<void>;

  // Seller Orders & Fulfillment
  sellerOrders: Order[];
  completeSellerOrder: (order: Order) => Promise<void>;
  cancelSellerOrder: (order: Order) => Promise<void>;

  // Buyer-Seller Real-Time Chat
  conversations: Conversation[];
  startOrOpenConversation: (input: {
    buyerUid?: string;
    buyerName?: string;
    sellerUid: string;
    sellerName: string;
    listingId?: string;
    listingTitle?: string;
  }) => Promise<string>;
  sendChatMessage: (conversation: Conversation, text: string) => Promise<void>;

  // Notifications
  notifications: MarketplaceNotification[];
  adminNotifications: MarketplaceNotification[];
  unreadNotificationCount: number;
  markNotificationsRead: () => void;
  sendNotification: (input: {
    title: string;
    message: string;
    targetType: NotificationTargetType;
    targetUid?: string;
  }) => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;

  // Toasts
  toasts: ToastMessage[];
  addToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;

  // CRUD Operations
  saveSiteSettings: (input: Omit<SiteSettings, 'updatedAt'>) => Promise<void>;
  createCategory: (input: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateCategory: (id: string, input: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  createGame: (input: Omit<Game, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateGame: (id: string, input: Omit<Game, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  deleteGame: (id: string) => Promise<void>;
  ensureCatalogueGameInFirestore: (game: Game) => Promise<Game>;
  createListing: (input: Omit<Listing, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateListing: (id: string, input: Omit<Listing, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  deleteListing: (id: string) => Promise<void>;
  createOrder: (input: {
    listing: Listing;
    quantity: number;
    deliveryInstructions: string;
    useWallet?: boolean;
  }) => Promise<string>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;
}

const MarketplaceContext = createContext<MarketplaceContextValue | undefined>(undefined);

export const MarketplaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(ADMIN_SESSION_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [hasAdminGrantDoc, setHasAdminGrantDoc] = useState(false);
  const [adminSyncError, setAdminSyncError] = useState<string | null>(null);

  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  // Seller, Wallet & Chat states
  const [sellerRecord, setSellerRecord] = useState<Seller | null>(null);
  const [sellerApplication, setSellerApplication] = useState<SellerApplication | null>(null);
  const [allSellerApplications, setAllSellerApplications] = useState<SellerApplication[]>([]);
  const [allSellers, setAllSellers] = useState<Seller[]>([]);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [walletTransactions, setWalletTransactions] = useState<WalletTransaction[]>([]);
  const [sellerOrders, setSellerOrders] = useState<Order[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [broadcastNotifications, setBroadcastNotifications] = useState<MarketplaceNotification[]>([]);
  const [userNotifications, setUserNotifications] = useState<MarketplaceNotification[]>([]);
  const [adminNotifications, setAdminNotifications] = useState<MarketplaceNotification[]>([]);
  const [lastNotificationsReadAt, setLastNotificationsReadAt] = useState<number>(() => {
    try {
      const stored = localStorage.getItem(NOTIFICATIONS_READ_AT_STORAGE_KEY);
      const parsed = stored ? Number(stored) : 0;
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    } catch {
      return 0;
    }
  });

  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [categoriesLoaded, setCategoriesLoaded] = useState(false);
  const [gamesLoaded, setGamesLoaded] = useState(false);
  const [listingsLoaded, setListingsLoaded] = useState(false);

  // Global filters
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [filterGameSlug, setFilterGameSlug] = useState<string>('all');
  const [priceFilterMax, setPriceFilterMax] = useState<number>(1000);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(
      () => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      },
      type === 'error' ? 9000 : 4200
    );
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Sync admin grant document in Firestore if user has unlocked the password gate
  const syncAdminGrantForUser = useCallback(async (currentUser: User) => {
    if (!currentUser.email) return;
    if (!currentUser.emailVerified) {
      setAdminSyncError('Your Google account email must be verified before accessing Admin Portal data.');
      return;
    }
    if (currentUser.email.toLowerCase() === 'priyam.dgp13@gmail.com') {
      setHasAdminGrantDoc(true);
      setAdminSyncError(null);
      return;
    }
    const adminRef = doc(db, 'admins', currentUser.uid);
    try {
      const snap = await getDoc(adminRef);
      if (snap.exists()) {
        setHasAdminGrantDoc(true);
        setAdminSyncError(null);
        return;
      }
      await setDoc(adminRef, {
        uid: currentUser.uid,
        email: sanitizeText(currentUser.email, 160),
        grantToken: ADMIN_GRANT_TOKEN,
        createdAt: serverTimestamp(),
      });
      setHasAdminGrantDoc(true);
      setAdminSyncError(null);
    } catch (error) {
      setAdminSyncError(
        extractReadableErrorMessage(error, 'Failed to authorize admin session in Firestore.')
      );
      handleFirestoreError(error, OperationType.WRITE, `admins/${currentUser.uid}`);
    }
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser && isAdminUnlocked) {
        try {
          await syncAdminGrantForUser(currentUser);
        } catch {
          // Handled inside syncAdminGrantForUser
        }
      } else {
        setHasAdminGrantDoc(currentUser?.email?.toLowerCase() === 'priyam.dgp13@gmail.com');
        if (!currentUser) {
          setAdminSyncError(null);
        }
      }
    });
    return () => unsub();
  }, [isAdminUnlocked, syncAdminGrantForUser]);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user && isAdminUnlocked) {
        try {
          await syncAdminGrantForUser(result.user);
        } catch {
          // Non-blocking admin grant sync; user is still authenticated
        }
      }
      addToast(`Signed in as ${result.user.displayName || result.user.email}`, 'success');
      return result.user;
    } catch (error: unknown) {
      const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
      const formatted = formatFirebaseAuthError(error, hostname);
      if (formatted) {
        addToast(`Sign-In error: ${formatted}`, 'error');
      }
      return null;
    }
  }, [isAdminUnlocked, syncAdminGrantForUser, addToast]);

  const signOutUser = useCallback(async () => {
    try {
      await signOut(auth);
      setHasAdminGrantDoc(false);
      setAdminSyncError(null);
      setSellerRecord(null);
      setSellerApplication(null);
      setAllSellers([]);
      setAllSellerApplications([]);
      setWallet(null);
      setWalletTransactions([]);
      setOrders([]);
      setSellerOrders([]);
      setConversations([]);
      setUserNotifications([]);
      setAdminNotifications([]);
      addToast('Signed out successfully.', 'info');
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to sign out';
      addToast(msg, 'error');
    }
  }, [addToast]);

  const unlockAdminWithPassword = useCallback(
    async (password: string): Promise<boolean> => {
      if (password === 'PolarithWeb8825') {
        try {
          sessionStorage.setItem(ADMIN_SESSION_STORAGE_KEY, 'true');
        } catch {
          // Ignore storage quota errors
        }
        setIsAdminUnlocked(true);
        if (user) {
          await syncAdminGrantForUser(user);
        }
        addToast('Admin Panel unlocked.', 'success');
        return true;
      }
      return false;
    },
    [user, syncAdminGrantForUser, addToast]
  );

  const logoutAdmin = useCallback(() => {
    try {
      sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setIsAdminUnlocked(false);
    setAdminSyncError(null);
    addToast('Logged out of Admin Panel.', 'info');
  }, [addToast]);

  const isAdminAuthorized = Boolean(
    isAdminUnlocked &&
      user &&
      user.emailVerified &&
      (user.email?.toLowerCase() === 'priyam.dgp13@gmail.com' || hasAdminGrantDoc)
  );

  // Public Marketplace Real-Time Subscriptions
  useEffect(() => {
    const settingsRef = doc(db, 'siteSettings', 'global');
    const unsubSettings = onSnapshot(
      settingsRef,
      (snap) => {
        if (snap.exists()) {
          setSiteSettings(snap.data() as SiteSettings);
        } else {
          setSiteSettings(null);
        }
        setSettingsLoaded(true);
      },
      (error) => {
        setSettingsLoaded(true);
        handleFirestoreError(error, OperationType.GET, 'siteSettings/global');
      }
    );

    const categoriesRef = query(collection(db, 'categories'), limit(100));
    const unsubCategories = onSnapshot(
      categoriesRef,
      (snap) => {
        const items: Category[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Category, 'id'>),
        }));
        items.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
        setCategories(items);
        setCategoriesLoaded(true);
      },
      (error) => {
        setCategoriesLoaded(true);
        handleFirestoreError(error, OperationType.LIST, 'categories');
      }
    );

    const gamesRef = query(collection(db, 'games'), limit(300));
    const unsubGames = onSnapshot(
      gamesRef,
      (snap) => {
        const items: Game[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Game, 'id'>),
        }));
        items.sort((a, b) => Number(b.featured) - Number(a.featured) || a.title.localeCompare(b.title));
        setGames(items);
        setGamesLoaded(true);
      },
      (error) => {
        setGamesLoaded(true);
        handleFirestoreError(error, OperationType.LIST, 'games');
      }
    );

    const listingsRef = query(collection(db, 'listings'), limit(300));
    const unsubListings = onSnapshot(
      listingsRef,
      (snap) => {
        const items: Listing[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Listing, 'id'>),
        }));
        items.sort((a, b) => {
          const tA = a.createdAt?.toMillis?.() || 0;
          const tB = b.createdAt?.toMillis?.() || 0;
          return tB - tA;
        });
        setListings(items);
        setListingsLoaded(true);
      },
      (error) => {
        setListingsLoaded(true);
        handleFirestoreError(error, OperationType.LIST, 'listings');
      }
    );

    // Public broadcast notifications (targetType === 'all')
    const broadcastNotifsQuery = query(
      collection(db, 'notifications'),
      where('targetType', '==', 'all'),
      limit(50)
    );
    const unsubBroadcastNotifs = onSnapshot(
      broadcastNotifsQuery,
      (snap) => {
        const items: MarketplaceNotification[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<MarketplaceNotification, 'id'>),
        }));
        setBroadcastNotifications(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'notifications');
      }
    );

    return () => {
      unsubSettings();
      unsubCategories();
      unsubGames();
      unsubListings();
      unsubBroadcastNotifs();
    };
  }, []);

  // User-scoped listeners: Seller Record, Seller Application, Wallet, Transactions, Orders
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      setSellerRecord(null);
      setSellerApplication(null);
      setWallet(null);
      setWalletTransactions([]);
      setOrders([]);
      setSellerOrders([]);
      setConversations([]);
      setUserNotifications([]);
      return;
    }

    // 1. Check seller status for user
    const sellerDocRef = doc(db, 'sellers', user.uid);
    const unsubSellerDoc = onSnapshot(
      sellerDocRef,
      (snap) => {
        if (snap.exists()) {
          setSellerRecord({ id: snap.id, ...(snap.data() as Omit<Seller, 'id'>) });
        } else {
          setSellerRecord(null);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, `sellers/${user.uid}`);
      }
    );

    // 2. Check seller application for user
    const appDocRef = doc(db, 'sellerApplications', user.uid);
    const unsubAppDoc = onSnapshot(
      appDocRef,
      (snap) => {
        if (snap.exists()) {
          setSellerApplication({ id: snap.id, ...(snap.data() as Omit<SellerApplication, 'id'>) });
        } else {
          setSellerApplication(null);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, `sellerApplications/${user.uid}`);
      }
    );

    // 3. User Wallet (Read-only listener — zero writes inside onSnapshot)
    const walletDocRef = doc(db, 'wallets', user.uid);
    const unsubWallet = onSnapshot(
      walletDocRef,
      (snap) => {
        if (snap.exists()) {
          setWallet(snap.data() as Wallet);
        } else {
          setWallet({ userId: user.uid, balanceInr: 0 });
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, `wallets/${user.uid}`);
      }
    );

    // 4. User Wallet Transactions (bounded)
    const txQuery = query(
      collection(db, 'walletTransactions'),
      where('userId', '==', user.uid),
      limit(150)
    );
    const unsubTx = onSnapshot(
      txQuery,
      (snap) => {
        const items: WalletTransaction[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<WalletTransaction, 'id'>),
        }));
        items.sort((a, b) => {
          const tA = a.createdAt?.toMillis?.() || 0;
          const tB = b.createdAt?.toMillis?.() || 0;
          return tB - tA;
        });
        setWalletTransactions(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'walletTransactions');
      }
    );

    // 5. Orders Subscription (Admin sees all platform orders; Buyer sees own orders)
    const ordersRef = collection(db, 'orders');
    const ordersQuery = isAdminAuthorized
      ? query(ordersRef, limit(200))
      : query(ordersRef, where('buyerUid', '==', user.uid), limit(200));

    const unsubOrders = onSnapshot(
      ordersQuery,
      (snap) => {
        const items: Order[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Order, 'id'>),
        }));
        items.sort((a, b) => {
          const tA = a.createdAt?.toMillis?.() || 0;
          const tB = b.createdAt?.toMillis?.() || 0;
          return tB - tA;
        });
        setOrders(items);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'orders');
        } catch (err) {
          if (isAdminAuthorized) {
            setAdminSyncError(
              extractReadableErrorMessage(err, 'Failed to sync orders from Firestore.')
            );
          }
        }
      }
    );

    // 6. Buyer & Seller Real-Time Chat Conversations
    const buyerConvsMap = new Map<string, Conversation>();
    const sellerConvsMap = new Map<string, Conversation>();

    const syncMergedConversations = () => {
      const merged = new Map<string, Conversation>();
      buyerConvsMap.forEach((v, k) => merged.set(k, v));
      sellerConvsMap.forEach((v, k) => merged.set(k, v));
      const sorted = Array.from(merged.values()).sort((a, b) => {
        const tA = a.updatedAt?.toMillis?.() || a.createdAt?.toMillis?.() || 0;
        const tB = b.updatedAt?.toMillis?.() || b.createdAt?.toMillis?.() || 0;
        return tB - tA;
      });
      setConversations(sorted);
    };

    const buyerConvsQuery = query(
      collection(db, 'conversations'),
      where('buyerUid', '==', user.uid),
      limit(100)
    );
    const unsubBuyerConvs = onSnapshot(
      buyerConvsQuery,
      (snap) => {
        buyerConvsMap.clear();
        snap.docs.forEach((d) => {
          buyerConvsMap.set(d.id, { id: d.id, ...(d.data() as Omit<Conversation, 'id'>) });
        });
        syncMergedConversations();
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'conversations');
      }
    );

    const sellerConvsQuery = query(
      collection(db, 'conversations'),
      where('sellerUid', '==', user.uid),
      limit(100)
    );
    const unsubSellerConvs = onSnapshot(
      sellerConvsQuery,
      (snap) => {
        sellerConvsMap.clear();
        snap.docs.forEach((d) => {
          sellerConvsMap.set(d.id, { id: d.id, ...(d.data() as Omit<Conversation, 'id'>) });
        });
        syncMergedConversations();
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'conversations');
      }
    );

    // 7. User-targeted notifications (targetUid === user.uid)
    const userNotifsQuery = query(
      collection(db, 'notifications'),
      where('targetUid', '==', user.uid),
      limit(50)
    );
    const unsubUserNotifs = onSnapshot(
      userNotifsQuery,
      (snap) => {
        const items: MarketplaceNotification[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<MarketplaceNotification, 'id'>),
        }));
        setUserNotifications(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'notifications');
      }
    );

    return () => {
      unsubSellerDoc();
      unsubAppDoc();
      unsubWallet();
      unsubTx();
      unsubOrders();
      unsubBuyerConvs();
      unsubSellerConvs();
      unsubUserNotifs();
    };
  }, [authReady, user, isAdminAuthorized]);

  // Seller-scoped listener: Orders received by this verified seller
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified || !sellerRecord || sellerRecord.status !== 'Active') {
      setSellerOrders([]);
      return;
    }

    const sellerOrdersQuery = query(
      collection(db, 'orders'),
      where('sellerUid', '==', user.uid),
      limit(200)
    );
    const unsubSellerOrders = onSnapshot(
      sellerOrdersQuery,
      (snap) => {
        const items: Order[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Order, 'id'>),
        }));
        items.sort((a, b) => {
          const tA = a.createdAt?.toMillis?.() || 0;
          const tB = b.createdAt?.toMillis?.() || 0;
          return tB - tA;
        });
        setSellerOrders(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    );
    return () => unsubSellerOrders();
  }, [authReady, user, sellerRecord]);

  // Admin-scoped listeners: All Seller Applications & Verified Sellers Directory (PII Isolated)
  useEffect(() => {
    if (!isAdminAuthorized) {
      setAllSellerApplications([]);
      setAllSellers([]);
      return;
    }
    const appsQuery = query(collection(db, 'sellerApplications'), limit(200));
    const unsubApps = onSnapshot(
      appsQuery,
      (snap) => {
        const items: SellerApplication[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<SellerApplication, 'id'>),
        }));
        items.sort((a, b) => {
          const tA = a.updatedAt?.toMillis?.() || a.createdAt?.toMillis?.() || Date.now();
          const tB = b.updatedAt?.toMillis?.() || b.createdAt?.toMillis?.() || Date.now();
          return tB - tA;
        });
        setAllSellerApplications(items);
        setAdminSyncError(null);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'sellerApplications');
        } catch (err) {
          const msg = extractReadableErrorMessage(
            err,
            'Failed to load seller verification applications from Firestore.'
          );
          setAdminSyncError(msg);
          addToast(`Admin sync error: ${msg}`, 'error');
        }
      }
    );

    const sellersQuery = query(collection(db, 'sellers'), limit(200));
    const unsubSellers = onSnapshot(
      sellersQuery,
      (snap) => {
        const items: Seller[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Seller, 'id'>),
        }));
        items.sort((a, b) => {
          const tA = a.updatedAt?.toMillis?.() || a.createdAt?.toMillis?.() || 0;
          const tB = b.updatedAt?.toMillis?.() || b.createdAt?.toMillis?.() || 0;
          return tB - tA;
        });
        setAllSellers(items);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'sellers');
        } catch (err) {
          const msg = extractReadableErrorMessage(err, 'Failed to load verified sellers from Firestore.');
          setAdminSyncError(msg);
          addToast(`Admin sync error: ${msg}`, 'error');
        }
      }
    );

    return () => {
      unsubApps();
      unsubSellers();
    };
  }, [isAdminAuthorized, addToast]);

  // Admin-scoped listener: All Notifications
  useEffect(() => {
    if (!isAdminAuthorized) {
      setAdminNotifications([]);
      return;
    }
    const adminNotifsQuery = query(collection(db, 'notifications'), limit(100));
    const unsubAdminNotifs = onSnapshot(
      adminNotifsQuery,
      (snap) => {
        const items: MarketplaceNotification[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<MarketplaceNotification, 'id'>),
        }));
        items.sort((a, b) => {
          const tA = a.createdAt?.toMillis?.() || 0;
          const tB = b.createdAt?.toMillis?.() || 0;
          return tB - tA;
        });
        setAdminNotifications(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'notifications');
      }
    );
    return () => unsubAdminNotifs();
  }, [isAdminAuthorized]);

  const retryAdminSync = useCallback(async () => {
    if (!user) {
      addToast('Sign in with your Google account first to sync admin data.', 'error');
      return;
    }
    if (!isAdminUnlocked) {
      addToast('Unlock the admin gate first.', 'error');
      return;
    }
    try {
      setAdminSyncError(null);
      await syncAdminGrantForUser(user);

      const [appsSnap, sellersSnap, ordersSnap, notifsSnap] = await Promise.all([
        getDocs(query(collection(db, 'sellerApplications'), limit(200))),
        getDocs(query(collection(db, 'sellers'), limit(200))),
        getDocs(query(collection(db, 'orders'), limit(200))),
        getDocs(query(collection(db, 'notifications'), limit(100))),
      ]);

      const appItems: SellerApplication[] = appsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<SellerApplication, 'id'>),
      }));
      appItems.sort((a, b) => {
        const tA = a.updatedAt?.toMillis?.() || a.createdAt?.toMillis?.() || Date.now();
        const tB = b.updatedAt?.toMillis?.() || b.createdAt?.toMillis?.() || Date.now();
        return tB - tA;
      });
      setAllSellerApplications(appItems);

      const sellerItems: Seller[] = sellersSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Seller, 'id'>),
      }));
      setAllSellers(sellerItems);

      const orderItems: Order[] = ordersSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Order, 'id'>),
      }));
      orderItems.sort((a, b) => {
        const tA = a.createdAt?.toMillis?.() || 0;
        const tB = b.createdAt?.toMillis?.() || 0;
        return tB - tA;
      });
      setOrders(orderItems);

      const notifItems: MarketplaceNotification[] = notifsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<MarketplaceNotification, 'id'>),
      }));
      notifItems.sort((a, b) => {
        const tA = a.createdAt?.toMillis?.() || 0;
        const tB = b.createdAt?.toMillis?.() || 0;
        return tB - tA;
      });
      setAdminNotifications(notifItems);

      addToast('Admin portal synced with Firestore.', 'success');
    } catch (error) {
      const msg = extractReadableErrorMessage(error, 'Failed to sync admin portal with Firestore.');
      setAdminSyncError(msg);
      addToast(`Admin sync error: ${msg}`, 'error');
    }
  }, [user, isAdminUnlocked, syncAdminGrantForUser, addToast]);

  const isSeller = Boolean(sellerRecord && sellerRecord.status === 'Active');

  const formatPrice = useCallback(
    (usdAmount: number): string => {
      const cfg = CURRENCIES[currency] || CURRENCIES.USD;
      const converted = Math.max(0, Number(usdAmount) || 0) * cfg.rate;
      return `${cfg.symbol}${converted.toFixed(2)}`;
    },
    [currency]
  );

  const formatInr = useCallback((inrAmount: number): string => {
    return `₹${Math.max(0, inrAmount).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  }, []);

  // Seller Operations
  const submitSellerApplication = useCallback(
    async (input: {
      fullName: string;
      address: string;
      phoneNumber: string;
      whatsappNumber: string;
      nationalIdUrl: string;
    }) => {
      if (!user || !user.email) {
        throw new Error('Please sign in with Google to apply as a seller.');
      }
      if (!user.emailVerified) {
        throw new Error('Your Google account email must be verified to submit KYC verification.');
      }
      const fullName = sanitizeText(input.fullName, 120);
      const address = sanitizeText(input.address, 400);
      const phoneNumber = sanitizeText(input.phoneNumber, 30);
      const whatsappNumber = sanitizeText(input.whatsappNumber, 30);

      if (fullName.length < 2) throw new Error('Full legal name is required.');
      if (address.length < 5) throw new Error('Full physical address is required.');
      if (phoneNumber.length < 5) throw new Error('Valid phone number is required.');
      if (whatsappNumber.length < 5) throw new Error('WhatsApp contact number is required.');
      if (!input.nationalIdUrl) throw new Error('Government approved national ID upload is required.');

      const appRef = doc(db, 'sellerApplications', user.uid);
      const payload = {
        userEmail: sanitizeText(user.email, 160),
        fullName,
        address,
        phoneNumber,
        whatsappNumber,
        nationalIdUrl: input.nationalIdUrl.slice(0, FIELD_LIMITS.IMAGE_URL_MAX),
        status: 'Pending' as const,
        updatedAt: serverTimestamp(),
      };

      try {
        const existingSnap = await getDoc(appRef);
        if (existingSnap.exists()) {
          const existingStatus = (existingSnap.data() as { status?: string })?.status;
          if (existingStatus === 'Banned') {
            throw new Error('Your seller application has been suspended by the platform administrator.');
          }
          if (existingStatus === 'Approved') {
            throw new Error('Your seller application is already approved.');
          }
          await updateDoc(appRef, payload);
        } else {
          await setDoc(appRef, {
            userId: user.uid,
            ...payload,
            createdAt: serverTimestamp(),
          });
        }
        addToast('Seller application submitted! Status: Under Review.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `sellerApplications/${user.uid}`);
      }
    },
    [user, addToast]
  );

  const notifyUserSilently = useCallback(
    async (targetUid: string, title: string, message: string) => {
      if (!isAdminAuthorized || !user || !user.emailVerified) return;
      const cleanTarget = sanitizeText(targetUid, 128).replace(/[^a-zA-Z0-9_-]/g, '');
      if (!cleanTarget) return;
      try {
        await addDoc(collection(db, 'notifications'), {
          title: sanitizeText(title, FIELD_LIMITS.NOTIFICATION_TITLE_MAX),
          message: sanitizeText(message, FIELD_LIMITS.NOTIFICATION_MESSAGE_MAX),
          targetType: 'user',
          targetUid: cleanTarget,
          senderUid: user.uid,
          senderName:
            sanitizeText(
              user.displayName || user.email?.split('@')[0] || 'Admin',
              FIELD_LIMITS.NOTIFICATION_SENDER_MAX
            ) || 'Admin',
          createdAt: serverTimestamp(),
        });
      } catch {
        // Non-blocking notification delivery
      }
    },
    [isAdminAuthorized, user]
  );

  const approveSellerApplication = useCallback(
    async (app: SellerApplication) => {
      if (!isAdminAuthorized) throw new Error('Admin privileges required.');
      try {
        const appRef = doc(db, 'sellerApplications', app.id);
        const sellerRef = doc(db, 'sellers', app.userId);
        const existingSellerSnap = await getDoc(sellerRef);

        const sellerPayload = {
          userEmail: sanitizeText(app.userEmail, 160),
          fullName: sanitizeText(app.fullName, 120),
          phoneNumber: sanitizeText(app.phoneNumber || '', 30),
          whatsappNumber: sanitizeText(app.whatsappNumber || '', 30),
          address: sanitizeText(app.address || '', 400),
          status: 'Active' as const,
          updatedAt: serverTimestamp(),
        };

        const batch = writeBatch(db);
        batch.update(appRef, {
          status: 'Approved',
          updatedAt: serverTimestamp(),
        });

        if (existingSellerSnap.exists()) {
          batch.update(sellerRef, sellerPayload);
        } else {
          batch.set(sellerRef, {
            userId: app.userId,
            ...sellerPayload,
            createdAt: serverTimestamp(),
          });
        }

        await batch.commit();
        void notifyUserSilently(
          app.userId,
          'Seller Application Approved',
          'Congratulations! Your seller KYC verification has been approved. You can now publish offers in the Seller Studio.'
        );
        addToast(`Seller "${app.fullName}" has been approved!`, 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `sellers/${app.userId}`);
      }
    },
    [isAdminAuthorized, addToast, notifyUserSilently]
  );

  const rejectSellerApplication = useCallback(
    async (appId: string) => {
      if (!isAdminAuthorized) throw new Error('Admin privileges required.');
      try {
        await updateDoc(doc(db, 'sellerApplications', appId), {
          status: 'Rejected',
          updatedAt: serverTimestamp(),
        });
        void notifyUserSilently(
          appId,
          'Seller Application Rejected',
          'Your seller KYC application was rejected. Please review your details and National ID photo on the Become a Seller page and resubmit.'
        );
        addToast('Seller application rejected.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `sellerApplications/${appId}`);
      }
    },
    [isAdminAuthorized, addToast, notifyUserSilently]
  );

  const banSeller = useCallback(
    async (sellerId: string) => {
      if (!isAdminAuthorized) throw new Error('Admin privileges required.');
      try {
        const sellerRef = doc(db, 'sellers', sellerId);
        const appRef = doc(db, 'sellerApplications', sellerId);
        const appSnap = await getDoc(appRef);

        const batch = writeBatch(db);
        batch.update(sellerRef, {
          status: 'Banned',
          updatedAt: serverTimestamp(),
        });
        if (appSnap.exists()) {
          batch.update(appRef, {
            status: 'Banned',
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
        void notifyUserSilently(
          sellerId,
          'Seller Account Suspended',
          'Your seller privileges have been suspended by the marketplace administrator.'
        );
        addToast('Seller banned.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `sellers/${sellerId}`);
      }
    },
    [isAdminAuthorized, addToast, notifyUserSilently]
  );

  const unbanSeller = useCallback(
    async (sellerId: string) => {
      if (!isAdminAuthorized) throw new Error('Admin privileges required.');
      try {
        const sellerRef = doc(db, 'sellers', sellerId);
        const appRef = doc(db, 'sellerApplications', sellerId);
        const appSnap = await getDoc(appRef);

        const batch = writeBatch(db);
        batch.update(sellerRef, {
          status: 'Active',
          updatedAt: serverTimestamp(),
        });
        if (appSnap.exists()) {
          batch.update(appRef, {
            status: 'Approved',
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
        void notifyUserSilently(
          sellerId,
          'Seller Account Restored',
          'Your seller privileges have been restored. You can manage your listings and orders in the Seller Studio.'
        );
        addToast('Seller unbanned and restored.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `sellers/${sellerId}`);
      }
    },
    [isAdminAuthorized, addToast, notifyUserSilently]
  );

  // Wallet Operations (Atomic Firestore Transactions)
  const depositToWallet = useCallback(
    async (amountInr: number, description = 'Wallet Top Up') => {
      if (!user) throw new Error('Please sign in to access your wallet.');
      if (!user.emailVerified) {
        throw new Error('Your Google account email must be verified to deposit funds.');
      }
      const amount = Math.floor(Number(amountInr));
      if (isNaN(amount) || amount <= 0 || amount > 10000000) {
        throw new Error('Please enter a valid deposit amount.');
      }

      try {
        const walletRef = doc(db, 'wallets', user.uid);
        const txRef = doc(collection(db, 'walletTransactions'));
        const cleanDesc = sanitizeText(description || 'Wallet Top Up', 300) || 'Wallet Top Up';

        await runTransaction(db, async (tx) => {
          const walletSnap = await tx.get(walletRef);
          const currentBalance = walletSnap.exists()
            ? Number((walletSnap.data() as Wallet).balanceInr) || 0
            : 0;
          const newBalance = currentBalance + amount;
          if (newBalance > 100000000) {
            throw new Error('Wallet balance limit exceeded.');
          }
          tx.set(walletRef, {
            userId: user.uid,
            balanceInr: newBalance,
            updatedAt: serverTimestamp(),
          });
          tx.set(txRef, {
            userId: user.uid,
            type: 'Deposit',
            amountInr: amount,
            description: cleanDesc,
            status: 'Completed',
            createdAt: serverTimestamp(),
          });
        });

        addToast(`Added ₹${amount.toLocaleString()} to your wallet.`, 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `wallets/${user.uid}`);
      }
    },
    [user, addToast]
  );

  const withdrawFromWallet = useCallback(
    async (amountInr: number, payoutDetails: string) => {
      if (!user) throw new Error('Please sign in to withdraw funds.');
      if (!user.emailVerified) {
        throw new Error('Your Google account email must be verified to withdraw funds.');
      }
      const amount = Math.floor(Number(amountInr));
      if (isNaN(amount) || amount <= 0 || amount > 10000000) {
        throw new Error('Please enter a valid withdrawal amount.');
      }
      if (amount < MIN_WITHDRAWAL_INR) {
        throw new Error(`Minimum withdrawal limit is ₹${MIN_WITHDRAWAL_INR.toLocaleString()} INR.`);
      }
      const payout = sanitizeText(payoutDetails, 200);
      if (!payout) {
        throw new Error('Please provide your bank details, UPI ID, or payout account.');
      }

      try {
        const walletRef = doc(db, 'wallets', user.uid);
        const txRef = doc(collection(db, 'walletTransactions'));

        await runTransaction(db, async (tx) => {
          const walletSnap = await tx.get(walletRef);
          const currentBalance = walletSnap.exists()
            ? Number((walletSnap.data() as Wallet).balanceInr) || 0
            : 0;
          if (currentBalance < amount) {
            throw new Error(
              `Insufficient wallet balance. You have ₹${currentBalance.toLocaleString()} INR.`
            );
          }
          tx.set(walletRef, {
            userId: user.uid,
            balanceInr: currentBalance - amount,
            updatedAt: serverTimestamp(),
          });
          tx.set(txRef, {
            userId: user.uid,
            type: 'Withdrawal',
            amountInr: amount,
            description: sanitizeText(`Withdrawal request to: ${payout}`, 300),
            payoutDetails: payout,
            status: 'Pending',
            createdAt: serverTimestamp(),
          });
        });

        addToast(`Withdrawal of ₹${amount.toLocaleString()} submitted for payout.`, 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `wallets/${user.uid}`);
      }
    },
    [user, addToast]
  );

  // CRUD 1: Global Site Settings
  const saveSiteSettings = useCallback(
    async (input: Omit<SiteSettings, 'updatedAt'>) => {
      const siteName = sanitizeText(input.siteName, FIELD_LIMITS.SITE_NAME_MAX);
      if (!siteName) throw new Error('Site Name is required.');
      if (!isValidImageUrlOrDataUri(input.logoUrl)) {
        throw new Error('Logo URL must be a valid HTTP(S) URL or uploaded image.');
      }
      if (!isValidImageUrlOrDataUri(input.heroBannerUrl)) {
        throw new Error('Hero Banner URL must be a valid HTTP(S) URL or uploaded image.');
      }

      const payload = {
        siteName,
        logoUrl: input.logoUrl.trim().slice(0, FIELD_LIMITS.IMAGE_URL_MAX),
        announcementText: sanitizeText(input.announcementText, FIELD_LIMITS.ANNOUNCEMENT_MAX),
        heroBannerUrl: input.heroBannerUrl.trim().slice(0, FIELD_LIMITS.IMAGE_URL_MAX),
        heroTitle: sanitizeText(input.heroTitle, FIELD_LIMITS.HERO_TITLE_MAX),
        heroSubtitle: sanitizeText(input.heroSubtitle, FIELD_LIMITS.HERO_SUBTITLE_MAX),
        heroCtaText: sanitizeText(input.heroCtaText, FIELD_LIMITS.HERO_CTA_MAX),
        paymentBadges: (input.paymentBadges || [])
          .map((b) => sanitizeText(b, 50))
          .filter(Boolean)
          .slice(0, FIELD_LIMITS.MAX_ARRAY_ITEMS),
        supportLinks: (input.supportLinks || [])
          .map((l) => sanitizeText(l, 200))
          .filter(Boolean)
          .slice(0, FIELD_LIMITS.MAX_ARRAY_ITEMS),
        legalLinks: (input.legalLinks || [])
          .map((l) => sanitizeText(l, 200))
          .filter(Boolean)
          .slice(0, FIELD_LIMITS.MAX_ARRAY_ITEMS),
        copyrightText: sanitizeText(input.copyrightText, FIELD_LIMITS.COPYRIGHT_MAX),
        updatedAt: serverTimestamp(),
      };

      try {
        await setDoc(doc(db, 'siteSettings', 'global'), payload);
        addToast('Global site settings saved.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'siteSettings/global');
      }
    },
    [addToast]
  );

  // CRUD 2: Categories
  const createCategory = useCallback(
    async (input: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>) => {
      const name = sanitizeText(input.name, FIELD_LIMITS.CATEGORY_NAME_MAX);
      if (!name) throw new Error('Category name is required.');
      const slug = sanitizeSlug(input.slug || name, FIELD_LIMITS.CATEGORY_NAME_MAX);
      const order = Math.max(0, Math.min(10000, Math.floor(Number(input.order) || 0)));

      try {
        await addDoc(collection(db, 'categories'), {
          name,
          slug,
          description: sanitizeText(input.description, FIELD_LIMITS.CATEGORY_DESC_MAX),
          iconName: sanitizeText(input.iconName || 'Package', 40),
          order,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        addToast(`Category "${name}" created.`, 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'categories');
      }
    },
    [addToast]
  );

  const updateCategory = useCallback(
    async (id: string, input: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>) => {
      const name = sanitizeText(input.name, FIELD_LIMITS.CATEGORY_NAME_MAX);
      if (!name) throw new Error('Category name is required.');
      const slug = sanitizeSlug(input.slug || name, FIELD_LIMITS.CATEGORY_NAME_MAX);
      const order = Math.max(0, Math.min(10000, Math.floor(Number(input.order) || 0)));

      try {
        await updateDoc(doc(db, 'categories', id), {
          name,
          slug,
          description: sanitizeText(input.description, FIELD_LIMITS.CATEGORY_DESC_MAX),
          iconName: sanitizeText(input.iconName || 'Package', 40),
          order,
          updatedAt: serverTimestamp(),
        });
        addToast(`Category "${name}" updated.`, 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `categories/${id}`);
      }
    },
    [addToast]
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'categories', id));
        addToast('Category deleted.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `categories/${id}`);
      }
    },
    [addToast]
  );

  // CRUD 3: Games
  const createGame = useCallback(
    async (input: Omit<Game, 'id' | 'createdAt' | 'updatedAt'>) => {
      const title = sanitizeText(input.title, FIELD_LIMITS.GAME_TITLE_MAX);
      if (!title) throw new Error('Game title is required.');
      const slug = sanitizeSlug(input.slug || title, FIELD_LIMITS.GAME_TITLE_MAX);
      if (!isValidImageUrlOrDataUri(input.iconUrl)) {
        throw new Error('Invalid Game Icon URL or image format.');
      }
      if (!isValidImageUrlOrDataUri(input.bannerUrl)) {
        throw new Error('Invalid Game Banner URL or image format.');
      }

      try {
        await addDoc(collection(db, 'games'), {
          title,
          slug,
          iconUrl: input.iconUrl.trim().slice(0, FIELD_LIMITS.IMAGE_URL_MAX),
          bannerUrl: input.bannerUrl.trim().slice(0, FIELD_LIMITS.IMAGE_URL_MAX),
          featured: Boolean(input.featured),
          categoryIds: (input.categoryIds || [])
            .map((cid) => sanitizeText(cid, 128))
            .filter(Boolean)
            .slice(0, FIELD_LIMITS.MAX_ARRAY_ITEMS),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        addToast(`Game "${title}" added to marketplace.`, 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'games');
      }
    },
    [addToast]
  );

  const updateGame = useCallback(
    async (id: string, input: Omit<Game, 'id' | 'createdAt' | 'updatedAt'>) => {
      const title = sanitizeText(input.title, FIELD_LIMITS.GAME_TITLE_MAX);
      if (!title) throw new Error('Game title is required.');
      const slug = sanitizeSlug(input.slug || title, FIELD_LIMITS.GAME_TITLE_MAX);
      if (!isValidImageUrlOrDataUri(input.iconUrl)) {
        throw new Error('Invalid Game Icon URL or image format.');
      }
      if (!isValidImageUrlOrDataUri(input.bannerUrl)) {
        throw new Error('Invalid Game Banner URL or image format.');
      }

      try {
        await updateDoc(doc(db, 'games', id), {
          title,
          slug,
          iconUrl: input.iconUrl.trim().slice(0, FIELD_LIMITS.IMAGE_URL_MAX),
          bannerUrl: input.bannerUrl.trim().slice(0, FIELD_LIMITS.IMAGE_URL_MAX),
          featured: Boolean(input.featured),
          categoryIds: (input.categoryIds || [])
            .map((cid) => sanitizeText(cid, 128))
            .filter(Boolean)
            .slice(0, FIELD_LIMITS.MAX_ARRAY_ITEMS),
          updatedAt: serverTimestamp(),
        });
        addToast(`Game "${title}" updated.`, 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `games/${id}`);
      }
    },
    [addToast]
  );

  const deleteGame = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'games', id));
        addToast('Game deleted.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `games/${id}`);
      }
    },
    [addToast]
  );

  const ensureCatalogueGameInFirestore = useCallback(
    async (catalogueGame: Game): Promise<Game> => {
      const existing = games.find(
        (g) => g.id === catalogueGame.id || g.slug.toLowerCase() === catalogueGame.slug.toLowerCase()
      );
      if (existing) return existing;

      const safeSlug = sanitizeSlug(catalogueGame.slug || catalogueGame.title, FIELD_LIMITS.GAME_TITLE_MAX);
      const docId = `cat_${safeSlug}`.slice(0, 128);
      const title = sanitizeText(catalogueGame.title, FIELD_LIMITS.GAME_TITLE_MAX);
      const iconUrl =
        catalogueGame.iconUrl && isValidImageUrlOrDataUri(catalogueGame.iconUrl)
          ? catalogueGame.iconUrl.trim().slice(0, FIELD_LIMITS.IMAGE_URL_MAX)
          : '';
      try {
        const gameRef = doc(db, 'games', docId);
        const existingGameSnap = await getDoc(gameRef);
        if (existingGameSnap.exists()) {
          return {
            id: existingGameSnap.id,
            ...(existingGameSnap.data() as Omit<Game, 'id'>),
          };
        }
        await setDoc(gameRef, {
          title,
          slug: safeSlug,
          iconUrl,
          bannerUrl: '',
          featured: false,
          categoryIds: [],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return {
          ...catalogueGame,
          id: docId,
          title,
          slug: safeSlug,
          iconUrl,
          bannerUrl: '',
          featured: false,
          categoryIds: [],
        };
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `games/${docId}`);
      }
    },
    [games]
  );

  // CRUD 4: Listings
  const createListing = useCallback(
    async (input: Omit<Listing, 'id' | 'createdAt' | 'updatedAt'>) => {
      const title = sanitizeText(input.title, FIELD_LIMITS.LISTING_TITLE_MAX);
      if (!title) throw new Error('Offer title is required.');
      const price = Number(input.price);
      const stock = Math.floor(Number(input.stock));
      const sellerRating = Number(input.sellerRating);

      if (isNaN(price) || price < 0 || price > 1000000) {
        throw new Error('Price must be a valid non-negative number.');
      }
      if (isNaN(stock) || stock < 0 || stock > 1000000) {
        throw new Error('Stock must be a valid non-negative integer.');
      }
      if (isNaN(sellerRating) || sellerRating < 0 || sellerRating > 5) {
        throw new Error('Seller rating must be between 0 and 5.');
      }
      if (!isValidImageUrlOrDataUri(input.imageUrl)) {
        throw new Error('Invalid offer image URL or uploaded file.');
      }

      try {
        const resolvedSellerUid = sanitizeText(input.sellerUid || user?.uid || '', 128);
        await addDoc(collection(db, 'listings'), {
          gameId: sanitizeText(input.gameId, 128),
          gameSlug: sanitizeSlug(input.gameSlug, 100),
          gameTitle: sanitizeText(input.gameTitle, FIELD_LIMITS.GAME_TITLE_MAX),
          categoryId: sanitizeText(input.categoryId, 128),
          categoryName: sanitizeText(input.categoryName, FIELD_LIMITS.CATEGORY_NAME_MAX),
          title,
          description: sanitizeText(input.description, FIELD_LIMITS.LISTING_DESC_MAX),
          price: Math.round(price * 100) / 100,
          stock,
          deliverySpeed: sanitizeText(input.deliverySpeed || 'Instant', FIELD_LIMITS.DELIVERY_SPEED_MAX),
          sellerName: sanitizeText(input.sellerName || 'VerifiedSeller', FIELD_LIMITS.SELLER_NAME_MAX),
          sellerRating: Math.round(sellerRating * 10) / 10,
          imageUrl: input.imageUrl.trim().slice(0, FIELD_LIMITS.IMAGE_URL_MAX),
          active: Boolean(input.active),
          ...(resolvedSellerUid ? { sellerUid: resolvedSellerUid } : {}),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        addToast(`Listing "${title}" published.`, 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'listings');
      }
    },
    [user, addToast]
  );

  const updateListing = useCallback(
    async (id: string, input: Omit<Listing, 'id' | 'createdAt' | 'updatedAt'>) => {
      const title = sanitizeText(input.title, FIELD_LIMITS.LISTING_TITLE_MAX);
      if (!title) throw new Error('Offer title is required.');
      const price = Number(input.price);
      const stock = Math.floor(Number(input.stock));
      const sellerRating = Number(input.sellerRating);

      if (isNaN(price) || price < 0 || price > 1000000) {
        throw new Error('Price must be a valid non-negative number.');
      }
      if (isNaN(stock) || stock < 0 || stock > 1000000) {
        throw new Error('Stock must be a valid non-negative integer.');
      }
      if (isNaN(sellerRating) || sellerRating < 0 || sellerRating > 5) {
        throw new Error('Seller rating must be between 0 and 5.');
      }
      if (!isValidImageUrlOrDataUri(input.imageUrl)) {
        throw new Error('Invalid offer image URL or uploaded file.');
      }

      try {
        await updateDoc(doc(db, 'listings', id), {
          gameId: sanitizeText(input.gameId, 128),
          gameSlug: sanitizeSlug(input.gameSlug, 100),
          gameTitle: sanitizeText(input.gameTitle, FIELD_LIMITS.GAME_TITLE_MAX),
          categoryId: sanitizeText(input.categoryId, 128),
          categoryName: sanitizeText(input.categoryName, FIELD_LIMITS.CATEGORY_NAME_MAX),
          title,
          description: sanitizeText(input.description, FIELD_LIMITS.LISTING_DESC_MAX),
          price: Math.round(price * 100) / 100,
          stock,
          deliverySpeed: sanitizeText(input.deliverySpeed || 'Instant', FIELD_LIMITS.DELIVERY_SPEED_MAX),
          sellerName: sanitizeText(input.sellerName || 'VerifiedSeller', FIELD_LIMITS.SELLER_NAME_MAX),
          sellerRating: Math.round(sellerRating * 10) / 10,
          imageUrl: input.imageUrl.trim().slice(0, FIELD_LIMITS.IMAGE_URL_MAX),
          active: Boolean(input.active),
          updatedAt: serverTimestamp(),
        });
        addToast(`Listing "${title}" updated.`, 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `listings/${id}`);
      }
    },
    [addToast]
  );

  const deleteListing = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'listings', id));
        addToast('Listing deleted.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `listings/${id}`);
      }
    },
    [addToast]
  );

  // CRUD 5: Orders (Atomic Transaction for Checkout, Stock Decrement, and Wallet Debit)
  const createOrder = useCallback(
    async (input: {
      listing: Listing;
      quantity: number;
      deliveryInstructions: string;
      useWallet?: boolean;
    }): Promise<string> => {
      if (!user || !user.email) {
        throw new Error('You must sign in with Google to place an order.');
      }
      if (!user.emailVerified) {
        throw new Error('Your Google account email must be verified to place an order.');
      }
      const qty = Math.floor(Number(input.quantity));
      if (isNaN(qty) || qty < 1 || qty > 10000) {
        throw new Error('Please choose a valid order quantity.');
      }
      const instructions = sanitizeText(
        input.deliveryInstructions,
        FIELD_LIMITS.ORDER_INSTRUCTIONS_MAX
      );
      if (!instructions) {
        throw new Error('Please provide your in-game character name, server, or delivery details.');
      }

      const resolvedSellerUid =
        input.listing.sellerUid ||
        allSellers.find((s) => s.fullName.toLowerCase() === input.listing.sellerName.toLowerCase())?.userId ||
        '';

      try {
        const listingRef = doc(db, 'listings', input.listing.id);
        const orderRef = doc(collection(db, 'orders'));
        const walletRef = doc(db, 'wallets', user.uid);
        const txRef = doc(collection(db, 'walletTransactions'));

        await runTransaction(db, async (tx) => {
          const listingSnap = await tx.get(listingRef);
          if (!listingSnap.exists()) {
            throw new Error('This listing is no longer available.');
          }
          const liveListing = listingSnap.data() as Omit<Listing, 'id'>;
          if (!liveListing.active) {
            throw new Error('This offer is currently paused by the seller.');
          }
          const liveStock = Number(liveListing.stock) || 0;
          if (qty > liveStock) {
            throw new Error(`Requested quantity exceeds available stock (${liveStock} remaining).`);
          }

          const unitPrice = Math.round(Number(liveListing.price) * 100) / 100;
          const totalPrice = Math.round(unitPrice * qty * 100) / 100;
          const priceInInr = Math.round(totalPrice * CURRENCIES.INR.rate);

          let liveWalletBalance = 0;
          if (input.useWallet) {
            const walletSnap = await tx.get(walletRef);
            liveWalletBalance = walletSnap.exists()
              ? Number((walletSnap.data() as Wallet).balanceInr) || 0
              : 0;
            if (liveWalletBalance < priceInInr) {
              throw new Error(
                `Insufficient wallet balance. Total is ₹${priceInInr.toLocaleString()} INR, but your wallet has ₹${liveWalletBalance.toLocaleString()} INR.`
              );
            }
          }

          const finalSellerUid = sanitizeText(liveListing.sellerUid || resolvedSellerUid, 128);

          tx.set(orderRef, {
            listingId: input.listing.id,
            listingTitle: sanitizeText(liveListing.title, FIELD_LIMITS.LISTING_TITLE_MAX),
            gameTitle: sanitizeText(liveListing.gameTitle, FIELD_LIMITS.GAME_TITLE_MAX),
            categoryName: sanitizeText(liveListing.categoryName, FIELD_LIMITS.CATEGORY_NAME_MAX),
            sellerName: sanitizeText(liveListing.sellerName, FIELD_LIMITS.SELLER_NAME_MAX),
            quantity: qty,
            unitPrice,
            totalPrice,
            buyerUid: user.uid,
            buyerEmail: sanitizeText(user.email || '', 160),
            buyerName: sanitizeText(user.displayName || (user.email || '').split('@')[0], 100),
            deliveryInstructions: instructions,
            status: 'Pending',
            ...(finalSellerUid ? { sellerUid: finalSellerUid } : {}),
            payoutCredited: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          tx.update(listingRef, {
            stock: liveStock - qty,
            updatedAt: serverTimestamp(),
          });

          if (input.useWallet && priceInInr > 0) {
            tx.set(walletRef, {
              userId: user.uid,
              balanceInr: liveWalletBalance - priceInInr,
              updatedAt: serverTimestamp(),
            });
            tx.set(txRef, {
              userId: user.uid,
              type: 'Purchase',
              amountInr: priceInInr,
              description: sanitizeText(
                `Order #${orderRef.id.slice(0, 8).toUpperCase()} - ${liveListing.title} x${qty}`,
                300
              ),
              status: 'Completed',
              createdAt: serverTimestamp(),
            });
          }
        });

        addToast(`Order #${orderRef.id.slice(0, 8).toUpperCase()} placed!`, 'success');
        return orderRef.id;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'orders');
      }
    },
    [user, allSellers, addToast]
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          status,
          updatedAt: serverTimestamp(),
        });
        addToast(`Order status updated to ${status}.`, 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
      }
    },
    [addToast]
  );

  const completeSellerOrder = useCallback(
    async (order: Order) => {
      if (!user || !isSeller) {
        throw new Error('Verified active seller access required.');
      }
      if (order.sellerUid !== user.uid) {
        throw new Error('You can only fulfill orders assigned to your seller account.');
      }
      if (order.status !== 'Pending') {
        throw new Error('Only pending orders can be completed.');
      }

      try {
        const orderRef = doc(db, 'orders', order.id);
        const walletRef = doc(db, 'wallets', user.uid);
        const txRef = doc(collection(db, 'walletTransactions'));
        let creditedAmount = 0;

        await runTransaction(db, async (tx) => {
          const orderSnap = await tx.get(orderRef);
          if (!orderSnap.exists()) {
            throw new Error('Order could not be found.');
          }
          const liveOrder = orderSnap.data() as Omit<Order, 'id'>;
          if (liveOrder.sellerUid !== user.uid) {
            throw new Error('You can only fulfill orders assigned to your seller account.');
          }
          if (liveOrder.status !== 'Pending') {
            throw new Error('This order has already been processed.');
          }

          const payoutInr = Math.round((Number(liveOrder.totalPrice) || 0) * CURRENCIES.INR.rate);
          const shouldCredit = !liveOrder.payoutCredited && payoutInr > 0;

          let currentBalance = 0;
          if (shouldCredit) {
            const walletSnap = await tx.get(walletRef);
            currentBalance = walletSnap.exists()
              ? Number((walletSnap.data() as Wallet).balanceInr) || 0
              : 0;
          }

          tx.update(orderRef, {
            status: 'Completed',
            payoutCredited: true,
            updatedAt: serverTimestamp(),
          });

          if (shouldCredit) {
            creditedAmount = payoutInr;
            tx.set(walletRef, {
              userId: user.uid,
              balanceInr: currentBalance + payoutInr,
              updatedAt: serverTimestamp(),
            });
            tx.set(txRef, {
              userId: user.uid,
              type: 'Sale',
              amountInr: payoutInr,
              description: sanitizeText(
                `Sale payout: Order #${order.id.slice(0, 8).toUpperCase()} (${liveOrder.listingTitle} x${liveOrder.quantity})`,
                300
              ),
              status: 'Completed',
              createdAt: serverTimestamp(),
            });
          }
        });

        if (creditedAmount > 0) {
          addToast(
            `Order #${order.id.slice(0, 8).toUpperCase()} completed! ₹${creditedAmount.toLocaleString()} INR credited to your wallet.`,
            'success'
          );
        } else {
          addToast(`Order #${order.id.slice(0, 8).toUpperCase()} marked Completed.`, 'success');
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `orders/${order.id}`);
      }
    },
    [user, isSeller, addToast]
  );

  const cancelSellerOrder = useCallback(
    async (order: Order) => {
      if (!user || !isSeller) {
        throw new Error('Verified active seller access required.');
      }
      if (order.sellerUid !== user.uid) {
        throw new Error('You can only cancel orders assigned to your seller account.');
      }
      if (order.status !== 'Pending') {
        throw new Error('Only pending orders can be cancelled.');
      }
      try {
        await updateDoc(doc(db, 'orders', order.id), {
          status: 'Cancelled',
          updatedAt: serverTimestamp(),
        });
        addToast(`Order #${order.id.slice(0, 8).toUpperCase()} cancelled.`, 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `orders/${order.id}`);
      }
    },
    [user, isSeller, addToast]
  );

  // Buyer-Seller Real-Time Chat Actions
  const startOrOpenConversation = useCallback(
    async (input: {
      buyerUid?: string;
      buyerName?: string;
      sellerUid: string;
      sellerName: string;
      listingId?: string;
      listingTitle?: string;
    }): Promise<string> => {
      if (!user || !user.emailVerified) {
        throw new Error('Please sign in with a verified Google account to use chat.');
      }
      const buyerUid = sanitizeText(input.buyerUid || user.uid, 128).replace(/[^a-zA-Z0-9_-]/g, '_');
      const sellerUid = sanitizeText(input.sellerUid, 128).replace(/[^a-zA-Z0-9_-]/g, '_');
      if (!sellerUid) {
        throw new Error('Seller information is unavailable for this item.');
      }
      if (buyerUid === sellerUid) {
        throw new Error('You cannot start a chat conversation with yourself.');
      }

      const convId = `conv_${buyerUid}_${sellerUid}`.slice(0, 128);
      const listingId = sanitizeText(input.listingId || '', 128);
      const listingTitle = sanitizeText(input.listingTitle || '', FIELD_LIMITS.LISTING_TITLE_MAX);
      const buyerName = sanitizeText(
        input.buyerName || user.displayName || user.email?.split('@')[0] || 'Buyer',
        100
      );
      const sellerName = sanitizeText(input.sellerName || 'Verified Seller', FIELD_LIMITS.SELLER_NAME_MAX);

      const existingConv = conversations.find(
        (c) => c.id === convId || (c.buyerUid === buyerUid && c.sellerUid === sellerUid)
      );

      if (existingConv) {
        if (listingId && listingTitle && existingConv.listingId !== listingId) {
          try {
            await updateDoc(doc(db, 'conversations', existingConv.id), {
              listingId,
              listingTitle,
              updatedAt: serverTimestamp(),
            });
          } catch {
            // Non-blocking context topic refresh
          }
        }
        return existingConv.id;
      }

      try {
        await setDoc(doc(db, 'conversations', convId), {
          buyerUid,
          sellerUid,
          buyerName,
          sellerName,
          listingId,
          listingTitle,
          lastMessage: '',
          lastSenderUid: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return convId;
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `conversations/${convId}`);
      }
    },
    [user, conversations]
  );

  const sendChatMessage = useCallback(
    async (conversation: Conversation, text: string) => {
      if (!user || !user.emailVerified) {
        throw new Error('Please sign in with Google to send messages.');
      }
      const cleanText = sanitizeText(text, FIELD_LIMITS.CHAT_MESSAGE_MAX);
      if (!cleanText) {
        throw new Error('Message cannot be empty.');
      }
      if (user.uid !== conversation.buyerUid && user.uid !== conversation.sellerUid) {
        throw new Error('You are not a participant in this conversation.');
      }
      const senderName = sanitizeText(
        user.uid === conversation.sellerUid
          ? sellerRecord?.fullName || conversation.sellerName
          : user.displayName || conversation.buyerName || user.email?.split('@')[0] || 'User',
        100
      );

      try {
        await addDoc(collection(db, 'conversations', conversation.id, 'messages'), {
          conversationId: conversation.id,
          buyerUid: conversation.buyerUid,
          sellerUid: conversation.sellerUid,
          senderUid: user.uid,
          senderName,
          text: cleanText,
          createdAt: serverTimestamp(),
        });
        await updateDoc(doc(db, 'conversations', conversation.id), {
          lastMessage: cleanText.slice(0, FIELD_LIMITS.CONVERSATION_PREVIEW_MAX),
          lastSenderUid: user.uid,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `conversations/${conversation.id}/messages`);
      }
    },
    [user, sellerRecord]
  );

  const deleteOrder = useCallback(
    async (orderId: string) => {
      try {
        await deleteDoc(doc(db, 'orders', orderId));
        addToast('Order deleted.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `orders/${orderId}`);
      }
    },
    [addToast]
  );

  const notifications = React.useMemo(() => {
    const merged = new Map<string, MarketplaceNotification>();
    broadcastNotifications.forEach((n) => merged.set(n.id, n));
    userNotifications.forEach((n) => merged.set(n.id, n));
    return Array.from(merged.values()).sort((a, b) => {
      const tA = a.createdAt?.toMillis?.() || Date.now();
      const tB = b.createdAt?.toMillis?.() || Date.now();
      return tB - tA;
    });
  }, [broadcastNotifications, userNotifications]);

  const unreadNotificationCount = React.useMemo(() => {
    return notifications.filter((n) => {
      const ts = n.createdAt?.toMillis?.() ?? Date.now();
      return ts > lastNotificationsReadAt;
    }).length;
  }, [notifications, lastNotificationsReadAt]);

  const markNotificationsRead = useCallback(() => {
    const latestTs = Math.max(
      Date.now(),
      ...notifications.map((n) => n.createdAt?.toMillis?.() || 0)
    );
    setLastNotificationsReadAt(latestTs);
    try {
      localStorage.setItem(NOTIFICATIONS_READ_AT_STORAGE_KEY, String(latestTs));
    } catch {
      // Ignore storage quota issues
    }
  }, [notifications]);

  const sendNotification = useCallback(
    async (input: {
      title: string;
      message: string;
      targetType: NotificationTargetType;
      targetUid?: string;
    }) => {
      if (!isAdminAuthorized || !user || !user.emailVerified) {
        throw new Error('Admin authorization and verified Google sign-in are required.');
      }
      const cleanTitle = sanitizeText(input.title, FIELD_LIMITS.NOTIFICATION_TITLE_MAX);
      const cleanMessage = sanitizeText(input.message, FIELD_LIMITS.NOTIFICATION_MESSAGE_MAX);
      if (!cleanTitle) {
        throw new Error('Notification title is required.');
      }
      if (!cleanMessage) {
        throw new Error('Notification message is required.');
      }

      const targetType: NotificationTargetType = input.targetType === 'user' ? 'user' : 'all';
      const cleanTargetUid =
        targetType === 'user'
          ? sanitizeText(input.targetUid || '', 128).replace(/[^a-zA-Z0-9_-]/g, '')
          : '';
      if (targetType === 'user' && !cleanTargetUid) {
        throw new Error('Please select or enter a valid target User UID.');
      }

      const senderName = sanitizeText(
        user.displayName || user.email?.split('@')[0] || 'Admin',
        FIELD_LIMITS.NOTIFICATION_SENDER_MAX
      );

      try {
        await addDoc(collection(db, 'notifications'), {
          title: cleanTitle,
          message: cleanMessage,
          targetType,
          targetUid: cleanTargetUid,
          senderUid: user.uid,
          senderName: senderName || 'Admin',
          createdAt: serverTimestamp(),
        });
        addToast(
          targetType === 'all'
            ? 'Broadcast notification sent to all users.'
            : 'Notification sent to target user.',
          'success'
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'notifications');
      }
    },
    [isAdminAuthorized, user, addToast]
  );

  const deleteNotification = useCallback(
    async (notificationId: string) => {
      if (!isAdminAuthorized) {
        throw new Error('Admin authorization is required.');
      }
      try {
        await deleteDoc(doc(db, 'notifications', notificationId));
        addToast('Notification deleted.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `notifications/${notificationId}`);
      }
    },
    [isAdminAuthorized, addToast]
  );

  const loadingData = !(settingsLoaded && categoriesLoaded && gamesLoaded && listingsLoaded);
  const minWithdrawalActiveCurrency = getMinWithdrawalInCurrency(currency);

  return (
    <MarketplaceContext.Provider
      value={{
        user,
        authReady,
        signInWithGoogle,
        signOutUser,
        isAdminUnlocked,
        isAdminAuthorized,
        adminSyncError,
        unlockAdminWithPassword,
        syncAdminGrantForUser,
        retryAdminSync,
        logoutAdmin,
        siteSettings,
        categories,
        games,
        catalogueGames: DEFAULT_GAMES_CATALOGUE,
        listings,
        orders,
        loadingData,
        currency,
        setCurrency,
        formatPrice,
        formatInr,
        selectedCategoryId,
        setSelectedCategoryId,
        filterGameSlug,
        setFilterGameSlug,
        priceFilterMax,
        setPriceFilterMax,
        searchQuery,
        setSearchQuery,
        sellerRecord,
        isSeller,
        sellerApplication,
        allSellerApplications,
        allSellers,
        submitSellerApplication,
        approveSellerApplication,
        rejectSellerApplication,
        banSeller,
        unbanSeller,
        wallet,
        walletTransactions,
        minWithdrawalInr: MIN_WITHDRAWAL_INR,
        minWithdrawalActiveCurrency,
        depositToWallet,
        withdrawFromWallet,
        sellerOrders,
        completeSellerOrder,
        cancelSellerOrder,
        conversations,
        startOrOpenConversation,
        sendChatMessage,
        notifications,
        adminNotifications,
        unreadNotificationCount,
        markNotificationsRead,
        sendNotification,
        deleteNotification,
        toasts,
        addToast,
        removeToast,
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
        createOrder,
        updateOrderStatus,
        deleteOrder,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
};

export function useMarketplace(): MarketplaceContextValue {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error('useMarketplace must be used within a MarketplaceProvider');
  }
  return ctx;
}
