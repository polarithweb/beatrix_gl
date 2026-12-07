import React, { useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldCheck,
  Clock,
  Star,
  Minus,
  Plus,
  Lock,
  UserCheck,
  AlertCircle,
  Loader2,
  MessageCircle,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { extractReadableErrorMessage } from '../types';

export const ListingDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    listings,
    loadingData,
    user,
    signInWithGoogle,
    formatPrice,
    formatInr,
    wallet,
    allSellers,
    createOrder,
    startOrOpenConversation,
    addToast,
  } = useMarketplace();

  const listing = useMemo(() => listings.find((l) => l.id === id), [listings, id]);

  const [quantity, setQuantity] = useState(1);
  const [deliveryInstructions, setDeliveryInstructions] = useState('');
  const [useWallet, setUseWallet] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [openingChat, setOpeningChat] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  const resolvedSellerUid = useMemo(() => {
    if (!listing) return '';
    if (listing.sellerUid) return listing.sellerUid;
    return (
      allSellers.find((s) => s.fullName.toLowerCase() === listing.sellerName.toLowerCase())?.userId ||
      ''
    );
  }, [listing, allSellers]);

  const handleChatWithSeller = async () => {
    if (!listing) return;
    if (!user) {
      const signedIn = await signInWithGoogle();
      if (!signedIn) return;
    }
    if (!resolvedSellerUid) {
      addToast('Seller chat is unavailable for this legacy listing.', 'info');
      return;
    }
    setOpeningChat(true);
    try {
      const convId = await startOrOpenConversation({
        sellerUid: resolvedSellerUid,
        sellerName: listing.sellerName,
        listingId: listing.id,
        listingTitle: listing.title,
      });
      navigate(`/chat?conversationId=${encodeURIComponent(convId)}`);
    } catch (err: unknown) {
      addToast(extractReadableErrorMessage(err, 'Unable to start chat.'), 'error');
    } finally {
      setOpeningChat(false);
    }
  };

  if (loadingData) {
    return (
      <main className="max-w-[1400px] w-full max-w-full min-w-0 mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 h-96 rounded-md black-box animate-pulse" />
        <div className="h-96 rounded-md black-box animate-pulse" />
      </main>
    );
  }

  if (!listing) {
    return (
      <main className="max-w-[1400px] w-full max-w-full min-w-0 mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="font-vintage font-black text-2xl text-on-silk-white text-white">Listing Not Found</h1>
        <p className="text-sm text-white/95 drop-shadow-[0_1px_6px_rgba(15,23,42,0.65)] font-medium">
          This marketplace offer may have been removed or is no longer active.
        </p>
        <Link
          to="/"
          className="btn-navy inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-white font-bold text-xs shadow-md"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Storefront</span>
        </Link>
      </main>
    );
  }

  const maxQty = Math.max(1, listing.stock);
  const safeQty = Math.min(Math.max(1, quantity), maxQty);
  const totalUsd = listing.price * safeQty;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!user) {
      const signedIn = await signInWithGoogle();
      if (!signedIn) return;
    }

    if (listing.stock <= 0) {
      setErrorMsg('This offer is currently out of stock.');
      return;
    }

    if (!deliveryInstructions.trim()) {
      setErrorMsg('Please enter your in-game character name, server/realm, or delivery instructions.');
      return;
    }

    setSubmitting(true);
    try {
      const orderId = await createOrder({
        listing,
        quantity: safeQty,
        deliveryInstructions,
        useWallet,
      });
      setConfirmedOrderId(orderId);
      setDeliveryInstructions('');
    } catch (err: unknown) {
      const msg = extractReadableErrorMessage(err, 'Checkout failed. Please try again.');
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-[1400px] w-full max-w-full min-w-0 overflow-x-hidden mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center justify-between gap-4 flex-wrap min-w-0">
        <div className="flex items-center gap-2 text-xs text-white/90 drop-shadow-[0_1px_6px_rgba(15,23,42,0.65)] font-medium flex-wrap min-w-0">
          <Link to="/" className="hover:text-slate-200 text-white transition-colors font-bold">
            Storefront
          </Link>
          <span aria-hidden="true" className="text-white/70">/</span>
          <Link
            to={`/game/${listing.gameSlug}`}
            className="hover:text-slate-200 text-white font-extrabold transition-colors"
          >
            {listing.gameTitle}
          </Link>
          <span aria-hidden="true" className="text-white/70">/</span>
          <span className="text-white font-bold">{listing.categoryName}</span>
        </div>
      </div>

      {/* Main Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start min-w-0">
        {/* Left 2 Columns: Offer Details, Seller Card, TradeShield Protection */}
        <div className="lg:col-span-2 space-y-6 min-w-0">
          {/* Primary Offer Card */}
          <section className="black-box-strong rounded-md p-6 sm:p-8 space-y-6 min-w-0 overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-start gap-5 min-w-0">
              {listing.imageUrl && (
                <img
                  src={listing.imageUrl}
                  alt={listing.title}
                  referrerPolicy="no-referrer"
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-md object-cover bg-neutral-950 border border-red-500/45 shadow-md shrink-0"
                />
              )}
              <div className="space-y-2 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-300 font-medium">
                  <span className="font-medium text-white">{listing.gameTitle}</span>
                  <span aria-hidden="true" className="text-neutral-600">·</span>
                  <span>{listing.categoryName}</span>
                  <span aria-hidden="true" className="text-neutral-600">·</span>
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                    <Clock className="w-3.5 h-3.5 text-emerald-400" />
                    Delivery: {listing.deliverySpeed}
                  </span>
                </div>

                <h1 className="font-display font-semibold text-2xl sm:text-3xl text-white break-words">
                  {listing.title}
                </h1>

                <div className="text-xs text-neutral-300 font-mono font-medium tabular-nums">
                  Available Stock: <strong className="text-white">{listing.stock} units</strong>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-red-950/70 space-y-3 min-w-0">
              <h2 className="font-display font-semibold text-sm text-white tracking-tight">
                Offer Description &amp; Delivery Specifications
              </h2>
              <div className="text-sm text-neutral-200 font-normal whitespace-pre-wrap leading-relaxed break-words">
                {listing.description || 'Verified digital offer. Follow standard in-game delivery instructions during checkout.'}
              </div>
            </div>
          </section>

          {/* Seller Rating Card */}
          <section className="black-box rounded-md p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-w-0">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-12 h-12 rounded-md btn-navy flex items-center justify-center text-white font-brand font-normal text-xl shrink-0 shadow-sm">
                {listing.sellerName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="font-display font-semibold text-base text-white truncate">
                    {listing.sellerName}
                  </h2>
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-400 font-medium shrink-0">
                    <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                    Verified Seller
                  </span>
                </div>
                <p className="text-xs text-neutral-300 font-normal mt-0.5">
                  Protected by escrow until delivery is completed.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5 border-t sm:border-t-0 pt-3 sm:pt-0 border-red-950/70 shrink-0">
              <div>
                <div className="text-xs font-medium text-neutral-400">Seller Rating</div>
                <div className="flex items-center gap-1 font-mono font-semibold text-base text-white tabular-nums mt-0.5">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span>{Number(listing.sellerRating).toFixed(1)} / 5.0</span>
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-neutral-400">Guaranteed Speed</div>
                <div className="font-mono font-medium text-sm text-white mt-0.5">
                  {listing.deliverySpeed}
                </div>
              </div>
              {(!user || !resolvedSellerUid || user.uid !== resolvedSellerUid) && (
                <button
                  type="button"
                  onClick={handleChatWithSeller}
                  disabled={openingChat}
                  className="btn-pink inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-medium disabled:opacity-50"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{openingChat ? 'Opening...' : 'Chat with Seller'}</span>
                </button>
              )}
            </div>
          </section>

          {/* TradeShield Buyer Protection Badge UI */}
          <section className="black-box rounded-md p-6 space-y-4 min-w-0">
            <div>
              <h2 className="font-vintage font-semibold text-base text-white">
                TradeShield Buyer Protection
              </h2>
              <p className="font-editorial text-sm text-neutral-300 font-normal">
                Every order on our marketplace is backed by 3-point buyer security.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-md black-subbox space-y-1">
                <div className="text-xs font-medium text-white">100% Delivery Guarantee</div>
                <p className="text-xs text-neutral-300 font-normal">
                  Receive your exact ordered item or full refund protection.
                </p>
              </div>
              <div className="p-4 rounded-md black-subbox space-y-1">
                <div className="text-xs font-medium text-white">Escrow Payment Hold</div>
                <p className="text-xs text-neutral-300 font-normal">
                  Sellers are only credited once your order status reaches Completed.
                </p>
              </div>
              <div className="p-4 rounded-md black-subbox space-y-1">
                <div className="text-xs font-medium text-white">Live Order Tracking</div>
                <p className="text-xs text-neutral-300 font-normal">
                  Monitor real-time fulfillment directly in your Google account orders tab.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Contiguous Purchase & Checkout Module */}
        <aside className="black-box-strong rounded-md p-6 sm:p-7 space-y-6 lg:sticky lg:top-24 min-w-0 w-full">
          {confirmedOrderId ? (
            <div className="space-y-5 text-center py-4 min-w-0">
              <div className="space-y-1 min-w-0">
                <h2 className="font-display font-semibold text-xl text-white">
                  Order Confirmed!
                </h2>
                <p className="text-xs text-red-400 font-mono font-medium break-all">
                  Order ID: #{confirmedOrderId.slice(0, 10).toUpperCase()}
                </p>
              </div>
              <p className="text-xs text-neutral-300 font-normal leading-relaxed break-words">
                Your order has been recorded in Firestore and assigned to{' '}
                <strong className="text-white">{listing.sellerName}</strong> for{' '}
                <strong className="text-emerald-400">{listing.deliverySpeed}</strong> delivery.
              </p>
              <div className="flex flex-col gap-2.5 pt-2">
                {resolvedSellerUid && (!user || user.uid !== resolvedSellerUid) && (
                  <button
                    type="button"
                    onClick={handleChatWithSeller}
                    disabled={openingChat}
                    className="btn-pink w-full py-3 rounded-md font-display font-medium text-xs transition-all shadow-md inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{openingChat ? 'Opening Chat...' : `Chat with ${listing.sellerName} Now`}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => navigate('/orders')}
                  className="btn-navy w-full py-3 rounded-md text-white font-display font-medium text-xs transition-all shadow-md"
                >
                  Track Order Status
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmedOrderId(null)}
                  className="w-full py-2.5 rounded-md black-subbox text-white text-xs font-medium transition-all"
                >
                  Place Another Order
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleCheckout} className="space-y-5 min-w-0">
              <div className="flex items-baseline justify-between border-b border-red-950/70 pb-4">
                <span className="text-xs font-medium text-neutral-300">Unit Price</span>
                <span className="font-mono font-semibold text-2xl text-white tabular-nums">
                  {formatPrice(listing.price)}
                </span>
              </div>

              {/* Quantity Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-white font-medium">Quantity</span>
                  <span className="text-neutral-300 font-mono font-normal tabular-nums">
                    Max: {listing.stock}
                  </span>
                </div>
                <div className="flex items-center justify-between black-input rounded-md p-1.5">
                  <button
                    type="button"
                    disabled={safeQty <= 1 || listing.stock <= 0}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-9 h-9 rounded-md black-subbox disabled:opacity-40 flex items-center justify-center text-white transition-colors font-medium"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-mono font-semibold text-base text-white tabular-nums">
                    {safeQty}
                  </span>
                  <button
                    type="button"
                    disabled={safeQty >= maxQty || listing.stock <= 0}
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    className="w-9 h-9 rounded-md black-subbox disabled:opacity-40 flex items-center justify-center text-white transition-colors font-medium"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Delivery Instructions Input */}
              <div className="space-y-2">
                <label
                  htmlFor="delivery-notes"
                  className="block text-xs font-medium text-white"
                >
                  In-Game Character Name / Server / Delivery Instructions *
                </label>
                <textarea
                  id="delivery-notes"
                  rows={3}
                  required
                  value={deliveryInstructions}
                  onChange={(e) => setDeliveryInstructions(e.target.value)}
                  placeholder="Enter your Character ID, Server/Realm, or delivery notes..."
                  className="w-full black-input rounded-md p-3.5 text-xs text-white font-normal placeholder:text-neutral-400 focus:outline-none transition-all"
                />
              </div>

              {/* Total Price Summary */}
              <div className="p-4 rounded-md black-subbox space-y-2">
                <div className="flex items-center justify-between text-xs text-neutral-300 font-normal">
                  <span>Subtotal ({safeQty}x)</span>
                  <span className="font-mono font-medium text-white tabular-nums">{formatPrice(totalUsd)}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-neutral-300 font-normal">
                  <span>TradeShield Protection</span>
                  <span className="text-emerald-400 font-medium">Included</span>
                </div>
                <div className="pt-2 border-t border-red-950/70 flex items-center justify-between">
                  <span className="text-sm font-medium text-white">Total Price</span>
                  <span className="font-mono font-semibold text-2xl text-white tabular-nums">
                    {formatPrice(totalUsd)}
                  </span>
                </div>
              </div>

              {/* Wallet Payment Method Option */}
              {user && (
                <div className="p-3.5 rounded-md black-subbox space-y-2">
                  <label className="flex items-center justify-between cursor-pointer">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={useWallet}
                        onChange={(e) => setUseWallet(e.target.checked)}
                        className="rounded accent-red-500 w-4 h-4 cursor-pointer"
                      />
                      <span className="text-xs font-medium text-white">
                        Pay with Beatrix.gl Digital Wallet
                      </span>
                    </div>
                    <span className="font-mono text-xs font-medium text-red-400">
                      Balance: {formatInr(wallet?.balanceInr || 0)}
                    </span>
                  </label>
                  {useWallet && (
                    <div className="text-[11px] text-neutral-300 font-normal pl-6">
                      Funds will be deducted immediately from your digital wallet balance.
                    </div>
                  )}
                </div>
              )}

              {errorMsg && (
                <div className="p-3 rounded-md bg-rose-950/90 border border-rose-500/60 text-rose-200 text-xs font-medium flex items-start gap-2 break-words">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Google Sign-In Gate or Submit Order CTA */}
              {!user ? (
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={signInWithGoogle}
                    className="btn-navy w-full py-3.5 px-4 rounded-md text-white font-display font-medium text-sm flex items-center justify-center gap-2 transition-all shadow-md"
                  >
                    <Lock className="w-4 h-4" />
                    <span>Sign in with Google to Checkout</span>
                  </button>
                  <p className="text-[11px] text-center text-neutral-300 font-normal">
                    Google Sign-In is required to bind your order to TradeShield Buyer Protection.
                  </p>
                </div>
              ) : (
                <button
                  type="submit"
                  disabled={submitting || listing.stock <= 0}
                  className="btn-navy w-full py-3.5 px-4 rounded-md disabled:opacity-50 text-white font-display font-medium text-sm flex items-center justify-center gap-2 transition-all shadow-md"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting Order...</span>
                    </>
                  ) : listing.stock <= 0 ? (
                    <span>Out of Stock</span>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Buy Now — {formatPrice(totalUsd)}</span>
                    </>
                  )}
                </button>
              )}
            </form>
          )}
        </aside>
      </div>
    </main>
  );
};

