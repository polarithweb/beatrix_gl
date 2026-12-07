import React, { useState, useMemo, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Search,
  Clock,
  Star,
  ShieldCheck,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { matchesGameQuery } from '../data/gamesCatalogue';

export const GameMarketplacePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { games, catalogueGames, categories, listings, loadingData, formatPrice } =
    useMarketplace();

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [priceSort, setPriceSort] = useState<'none' | 'asc' | 'desc' | 'rating'>('none');
  const [deliveryFilter, setDeliveryFilter] = useState<string>('all');
  const [inStockOnly, setInStockOnly] = useState<boolean>(true);
  const [bannerError, setBannerError] = useState(false);
  const [iconError, setIconError] = useState(false);

  useEffect(() => {
    setBannerError(false);
    setIconError(false);
  }, [slug]);

  const game = useMemo(() => {
    const firestoreMatch = games.find((g) => g.slug === slug || g.id === slug);
    const catalogueMatch = catalogueGames.find((g) => g.slug === slug || g.id === slug);
    if (!firestoreMatch) return catalogueMatch;
    if (!firestoreMatch.iconUrl && catalogueMatch?.iconUrl) {
      return { ...firestoreMatch, iconUrl: catalogueMatch.iconUrl };
    }
    return firestoreMatch;
  }, [games, catalogueGames, slug]);

  const gameCategories = useMemo(() => {
    if (!game) return categories;
    if (!game.categoryIds || game.categoryIds.length === 0) return categories;
    const linked = categories.filter((c) => game.categoryIds.includes(c.id));
    return linked.length > 0 ? linked : categories;
  }, [game, categories]);

  const gameListings = useMemo(() => {
    if (!game) return [];
    const filtered = listings.filter((l) => {
      if (!l.active) return false;
      if (l.gameId !== game.id && l.gameSlug !== game.slug) return false;
      if (selectedCategoryId !== 'all' && l.categoryId !== selectedCategoryId) return false;
      if (inStockOnly && l.stock <= 0) return false;
      if (
        deliveryFilter !== 'all' &&
        l.deliverySpeed.toLowerCase() !== deliveryFilter.toLowerCase()
      ) {
        return false;
      }
      if (searchTerm.trim()) {
        const q = searchTerm.trim().toLowerCase();
        return (
          l.title.toLowerCase().includes(q) ||
          l.description.toLowerCase().includes(q) ||
          l.sellerName.toLowerCase().includes(q) ||
          matchesGameQuery({ title: l.gameTitle, slug: l.gameSlug }, q)
        );
      }
      return true;
    });

    if (priceSort === 'asc') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (priceSort === 'desc') {
      filtered.sort((a, b) => b.price - a.price);
    } else if (priceSort === 'rating') {
      filtered.sort((a, b) => b.sellerRating - a.sellerRating);
    }

    return filtered;
  }, [game, listings, selectedCategoryId, inStockOnly, deliveryFilter, searchTerm, priceSort]);

  const availableDeliverySpeeds = useMemo(() => {
    if (!game) return ['Instant', '15 Minutes', '1 Hour', '24 Hours'];
    const speeds = new Set<string>();
    listings
      .filter((l) => (l.gameId === game.id || l.gameSlug === game.slug) && l.active)
      .forEach((l) => {
        if (l.deliverySpeed) speeds.add(l.deliverySpeed);
      });
    return Array.from(speeds);
  }, [game, listings]);

  if (loadingData) {
    return (
      <main className="max-w-[1400px] w-full max-w-full min-w-0 mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="h-56 rounded-md black-box animate-pulse" />
        <div className="h-14 rounded-md black-box animate-pulse" />
      </main>
    );
  }

  if (!game) {
    return (
      <main className="max-w-[1400px] w-full max-w-full min-w-0 mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="font-vintage font-black text-2xl text-on-silk-white text-white">Game Not Found</h1>
        <p className="text-sm text-white/95 drop-shadow-[0_1px_6px_rgba(15,23,42,0.65)] font-medium max-w-md mx-auto">
          The requested game catalog could not be found or has not been created yet.
        </p>
        <Link
          to="/"
          className="btn-navy inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-white font-bold text-xs shadow-md"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Marketplace</span>
        </Link>
      </main>
    );
  }

  return (
    <main className="space-y-8 pb-16 w-full max-w-full overflow-x-hidden min-w-0">
      {/* Custom Game Header Banner */}
      <section className="relative w-full max-w-full py-6 px-4 sm:px-6">
        <div className="max-w-[1400px] w-full mx-auto relative rounded-md black-box-strong p-6 sm:p-10 overflow-hidden min-w-0 space-y-6">
          {game.bannerUrl && !bannerError && (
            <img
              src={game.bannerUrl}
              alt={game.title}
              referrerPolicy="no-referrer"
              onError={() => setBannerError(true)}
              className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none"
            />
          )}

          <Link
            to="/"
            className="relative z-10 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-300 hover:text-red-400 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Marketplace Games</span>
          </Link>

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 min-w-0">
            <div className="flex items-center gap-4 min-w-0">
              {game.iconUrl && !iconError ? (
                <img
                  src={game.iconUrl}
                  alt={game.title}
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setIconError(true)}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-md object-cover border border-red-500/50 bg-neutral-950 shadow-md shrink-0"
                />
              ) : (
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-md btn-navy text-white font-brand font-normal text-3xl flex items-center justify-center shadow-md shrink-0">
                  {game.title.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 font-script text-sm text-emerald-400 font-medium truncate">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                  <span>Verified Game Marketplace</span>
                </div>
                <h1 className="font-vintage font-semibold text-2xl sm:text-4xl text-white mt-0.5 truncate break-words">
                  {game.title}
                </h1>
                <p className="text-xs sm:text-sm text-neutral-300 font-normal mt-1 font-mono tabular-nums">
                  {gameListings.length} matching {gameListings.length === 1 ? 'offer' : 'offers'} available
                </p>
              </div>
            </div>
          </div>

          {/* Game-Specific Category Tabs */}
          <div className="relative z-10 pt-2 flex flex-wrap items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setSelectedCategoryId('all')}
              className={`px-4 py-2 rounded-md text-xs font-medium transition-all ${
                selectedCategoryId === 'all'
                  ? 'btn-navy shadow-xs'
                  : 'black-subbox text-neutral-200 hover:text-white'
              }`}
            >
              All Offers
            </button>
            {gameCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`px-4 py-2 rounded-md text-xs font-medium transition-all ${
                  selectedCategoryId === cat.id
                    ? 'btn-navy shadow-xs'
                    : 'black-subbox text-neutral-200 hover:text-white'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Filter & Sort Controls Bar */}
      <section className="max-w-[1400px] w-full max-w-full min-w-0 mx-auto px-4 sm:px-6 space-y-6">
        <div className="black-box rounded-md p-4 sm:p-5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 min-w-0">
          {/* Hardtekk Search within game offers */}
          <div className="relative flex-1 min-w-0">
            <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-red-500 z-10" />
            <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-red-500 z-10" />
            <Search className="w-4 h-4 text-red-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={`Search ${game.title} offers by keyword or seller...`}
              aria-label="Search game offers"
              className="w-full black-input rounded-md pl-10 pr-4 py-2 text-xs sm:text-sm text-white font-medium placeholder:text-neutral-400 focus:outline-none transition-all"
            />
          </div>

          {/* Sort & Filter Controls */}
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            {/* Delivery Speed Filter */}
            <div className="flex items-center gap-2">
              <label htmlFor="delivery-filter" className="text-xs font-medium text-neutral-200 whitespace-nowrap">
                Delivery:
              </label>
              <select
                id="delivery-filter"
                value={deliveryFilter}
                onChange={(e) => setDeliveryFilter(e.target.value)}
                className="black-input rounded-md px-3 py-1.5 text-xs text-white focus:outline-none font-medium"
              >
                <option value="all">All Speeds</option>
                {availableDeliverySpeeds.map((speed) => (
                  <option key={speed} value={speed}>
                    {speed}
                  </option>
                ))}
              </select>
            </div>

            {/* Price & Rating Sort */}
            <div className="flex items-center gap-2">
              <label htmlFor="price-sort" className="text-xs font-medium text-neutral-200 whitespace-nowrap">
                Sort:
              </label>
              <select
                id="price-sort"
                value={priceSort}
                onChange={(e) =>
                  setPriceSort(e.target.value as 'none' | 'asc' | 'desc' | 'rating')
                }
                className="black-input rounded-md px-3 py-1.5 text-xs text-white focus:outline-none font-medium"
              >
                <option value="none">Recommended</option>
                <option value="asc">Price: Low to High</option>
                <option value="desc">Price: High to Low</option>
                <option value="rating">Seller Rating</option>
              </select>
            </div>

            {/* In Stock Toggle */}
            <button
              type="button"
              onClick={() => setInStockOnly((v) => !v)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
                inStockOnly
                  ? 'btn-navy text-white shadow-xs'
                  : 'black-subbox text-neutral-200 hover:text-white'
              }`}
            >
              {inStockOnly ? 'In Stock Only: ON' : 'Include Out of Stock'}
            </button>
          </div>
        </div>

        {/* Listings Grid */}
        {gameListings.length === 0 ? (
          <div className="black-box rounded-md p-10 sm:p-12 text-center space-y-3">
            <h2 className="font-display font-semibold text-lg text-white">
              No matching offers found for {game.title}
            </h2>
            <p className="text-xs text-neutral-300 font-normal max-w-md mx-auto">
              Either no offers have been published for this category yet, or your active filters
              excluded them.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategoryId('all');
                setSearchTerm('');
                setDeliveryFilter('all');
                setPriceSort('none');
                setInStockOnly(false);
              }}
              className="btn-navy px-4 py-2 rounded-md text-white font-medium text-xs shadow-sm hover:scale-102 transition-transform"
            >
              Reset Offer Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 min-w-0">
            {gameListings.map((offer) => (
              <Link
                key={offer.id}
                to={`/listing/${offer.id}`}
                className="group black-box rounded-md p-5 flex flex-col justify-between gap-4 hover:border-red-500/75 hover:shadow-[0_18px_40px_rgba(0,0,0,0.75),0_0_24px_rgba(239,68,68,0.28)] transition-all duration-200 hover:-translate-y-1 min-w-0 overflow-hidden"
              >
                <div className="space-y-3 min-w-0">
                  <div className="flex items-center justify-between text-xs text-neutral-300 font-normal">
                    <span className="font-medium text-white truncate">{offer.categoryName}</span>
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-medium shrink-0">
                      <Clock className="w-3.5 h-3.5 text-emerald-400" />
                      {offer.deliverySpeed}
                    </span>
                  </div>

                  <div className="flex items-start gap-3.5 min-w-0">
                    {offer.imageUrl && (
                      <img
                        src={offer.imageUrl}
                        alt={offer.title}
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-md object-cover bg-neutral-950 border border-red-500/40 shadow-xs shrink-0"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="font-vintage font-medium text-base text-white group-hover:text-red-300 transition-colors line-clamp-2 break-words">
                        {offer.title}
                      </h3>
                      <p className="text-xs text-neutral-300 font-normal line-clamp-2 mt-1 break-words">
                        {offer.description}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-3.5 border-t border-red-950/70 flex items-center justify-between gap-4 min-w-0">
                  <div className="text-xs text-neutral-300 flex items-center gap-1.5 min-w-0 flex-1">
                    <span className="text-white font-medium truncate">
                      {offer.sellerName}
                    </span>
                    <span aria-hidden="true" className="text-neutral-600">·</span>
                    <span className="inline-flex items-center gap-1 text-white font-mono font-medium tabular-nums shrink-0">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      {Number(offer.sellerRating).toFixed(1)}
                    </span>
                    <span aria-hidden="true" className="text-neutral-600">·</span>
                    <span className="font-mono tabular-nums text-neutral-300 font-normal shrink-0">
                      {offer.stock > 0 ? `${offer.stock} left` : '0 left'}
                    </span>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-mono font-semibold text-lg text-white tabular-nums">
                      {formatPrice(offer.price)}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

