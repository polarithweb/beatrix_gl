import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  ArrowRight,
  MessageCircle,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { matchesGameQuery } from '../data/gamesCatalogue';
import { extractReadableErrorMessage } from '../types';

export const OrdersPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    user,
    signInWithGoogle,
    orders,
    allSellers,
    formatPrice,
    updateOrderStatus,
    startOrOpenConversation,
    addToast,
  } = useMarketplace();

  const [orderSearch, setOrderSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'Completed' | 'Cancelled'>(
    'All'
  );
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);

  const myOrders = useMemo(() => {
    if (!user) return [];
    return orders.filter((o) => o.buyerUid === user.uid);
  }, [orders, user]);

  const filteredOrders = useMemo(() => {
    return myOrders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (orderSearch.trim()) {
        const q = orderSearch.trim().toLowerCase();
        const derivedSlug = o.gameTitle
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/[\s_]+/g, '-');
        return (
          o.id.toLowerCase().includes(q) ||
          o.listingTitle.toLowerCase().includes(q) ||
          o.gameTitle.toLowerCase().includes(q) ||
          matchesGameQuery({ title: o.gameTitle, slug: derivedSlug }, q)
        );
      }
      return true;
    });
  }, [myOrders, statusFilter, orderSearch]);

  if (!user) {
    return (
      <main className="max-w-[1400px] w-full max-w-full min-w-0 mx-auto px-4 sm:px-6 py-16">
        <div className="max-w-md w-full mx-auto black-box-strong rounded-md p-8 text-center space-y-5 min-w-0">
          <div className="space-y-2">
            <h1 className="font-display font-semibold text-2xl text-white">
              Sign In to View Your Orders
            </h1>
            <p className="text-xs sm:text-sm text-neutral-300 font-normal leading-relaxed">
              Your marketplace purchases and live delivery status updates are securely linked to
              your Google account.
            </p>
          </div>
          <button
            type="button"
            onClick={signInWithGoogle}
            className="btn-navy w-full py-3.5 px-5 rounded-md text-white font-display font-medium text-sm shadow-md transition-all"
          >
            Sign In with Google
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-[1400px] w-full max-w-full min-w-0 overflow-x-hidden mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 min-w-0">
        <div>
          <h1 className="font-vintage font-black text-2xl sm:text-3xl text-on-silk-white text-white">
            My Marketplace Orders
          </h1>
          <p className="text-sm text-white/95 drop-shadow-[0_1px_6px_rgba(15,23,42,0.65)] font-medium mt-1 truncate">
            Signed in as <span className="text-white font-extrabold">{user.email}</span>
          </p>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-md black-subbox border border-red-500/35">
          {(['All', 'Pending', 'Completed', 'Cancelled'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-all ${
                statusFilter === st
                  ? 'btn-navy text-white shadow-xs'
                  : 'text-neutral-300 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Hardtekk Search Bar */}
      <div className="relative max-w-md w-full">
        <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-red-500 z-10" />
        <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-red-500 z-10" />
        <Search className="w-4 h-4 text-red-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
        <input
          type="text"
          value={orderSearch}
          onChange={(e) => setOrderSearch(e.target.value)}
          placeholder="Search by Order ID, game, or offer title..."
          aria-label="Search orders"
          className="w-full black-input rounded-md pl-10 pr-4 py-2.5 text-xs text-white font-medium placeholder:text-neutral-400 focus:outline-none transition-all"
        />
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="black-box rounded-md p-10 sm:p-12 text-center space-y-4">
          <div className="space-y-1">
            <h2 className="font-display font-semibold text-lg text-white">No Orders Found</h2>
            <p className="text-xs text-neutral-300 font-normal">
              You haven&apos;t placed any orders matching this filter yet.
            </p>
          </div>
          <Link
            to="/"
            className="btn-navy inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-white font-medium text-xs shadow-md"
          >
            <span>Browse Marketplace</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4 min-w-0">
          {filteredOrders.map((order) => {
            const dateStr = order.createdAt?.toDate
              ? order.createdAt.toDate().toLocaleString()
              : 'Just now';

            return (
              <div
                key={order.id}
                className="black-box rounded-md p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 min-w-0"
              >
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-300 font-normal">
                    <span className="font-mono text-red-400 font-semibold break-all">
                      #{order.id.slice(0, 10).toUpperCase()}
                    </span>
                    <span aria-hidden="true" className="text-neutral-600">·</span>
                    <span className="font-medium text-white">{order.gameTitle}</span>
                    <span aria-hidden="true" className="text-neutral-600">·</span>
                    <span className="text-neutral-300">{order.categoryName}</span>
                    <span aria-hidden="true" className="text-neutral-600">·</span>
                    <span className="font-mono text-neutral-400">{dateStr}</span>
                  </div>

                  <h3 className="font-display font-semibold text-base text-white break-words">
                    {order.listingTitle}
                  </h3>

                  <div className="text-xs text-neutral-300 space-y-1.5 font-normal">
                    <div>
                      Seller: <span className="text-white font-medium">{order.sellerName}</span> · Quantity:{' '}
                      <span className="font-mono text-white font-medium tabular-nums">{order.quantity}</span>
                    </div>
                    <div className="text-neutral-100 black-input rounded-md px-3 py-1.5 inline-block break-words max-w-full font-normal">
                      Delivery Details: {order.deliveryInstructions}
                    </div>
                  </div>
                </div>

                <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 border-t lg:border-t-0 pt-3 lg:pt-0 border-red-950/70 shrink-0">
                  <div className="font-mono font-semibold text-xl text-white tabular-nums">
                    {formatPrice(order.totalPrice)}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {(order.sellerUid ||
                      allSellers.some(
                        (s) => s.fullName.toLowerCase() === order.sellerName.toLowerCase()
                      )) && (
                      <button
                        type="button"
                        onClick={async () => {
                          const targetSellerUid =
                            order.sellerUid ||
                            allSellers.find(
                              (s) => s.fullName.toLowerCase() === order.sellerName.toLowerCase()
                            )?.userId ||
                            '';
                          if (!targetSellerUid) return;
                          try {
                            const convId = await startOrOpenConversation({
                              sellerUid: targetSellerUid,
                              sellerName: order.sellerName,
                              listingId: order.listingId,
                              listingTitle: order.listingTitle,
                            });
                            navigate(`/chat?conversationId=${encodeURIComponent(convId)}`);
                          } catch (err: unknown) {
                            addToast(
                              extractReadableErrorMessage(err, 'Unable to open chat.'),
                              'error'
                            );
                          }
                        }}
                        className="btn-pink px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Chat with Seller</span>
                      </button>
                    )}

                    {order.status === 'Completed' && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300 bg-emerald-950/80 px-3 py-1 rounded-md border border-emerald-500/50">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>Completed</span>
                      </span>
                    )}
                    {order.status === 'Pending' && (
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300 bg-amber-950/80 px-3 py-1 rounded-md border border-amber-500/50">
                          <Clock className="w-4 h-4 text-amber-400" />
                          <span>Pending Delivery</span>
                        </span>
                        <button
                          type="button"
                          disabled={cancellingOrderId === order.id}
                          onClick={async () => {
                            setCancellingOrderId(order.id);
                            try {
                              await updateOrderStatus(order.id, 'Cancelled');
                            } catch (err: unknown) {
                              addToast(
                                extractReadableErrorMessage(err, 'Failed to cancel order.'),
                                'error'
                              );
                            } finally {
                              setCancellingOrderId(null);
                            }
                          }}
                          className="text-xs text-rose-400 hover:text-rose-300 underline font-medium disabled:opacity-50"
                        >
                          {cancellingOrderId === order.id ? 'Cancelling...' : 'Cancel Order'}
                        </button>
                      </div>
                    )}
                    {order.status === 'Cancelled' && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-300 bg-rose-950/80 px-3 py-1 rounded-md border border-rose-500/50">
                        <XCircle className="w-4 h-4 text-rose-400" />
                        <span>Cancelled</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
};

