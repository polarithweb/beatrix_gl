import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Clock,
  Star,
  X,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  TOP_20_PROMINENT_GAMES,
  scoreGameSearchMatch,
  matchesGameQuery,
} from '../data/gamesCatalogue';
import { Game } from '../types';

interface TrustCardData {
  id: string;
  title: string;
}

const TRUST_CARDS: TrustCardData[] = [
  { id: 'secure', title: 'Secure' },
  { id: 'encrypted', title: 'Encrypted' },
  { id: 'perfect', title: 'Perfect' },
  { id: 'authorised', title: 'Authorised by Board' },
];

export const HomePage: React.FC = () => {
  const {
    siteSettings,
    categories,
    games,
    catalogueGames,
    listings,
    loadingData,
    selectedCategoryId,
    setSelectedCategoryId,
    formatPrice,
    filterGameSlug,
    setFilterGameSlug,
    priceFilterMax,
  } = useMarketplace();

  const navigate = useNavigate();
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const [searchFilter, setSearchFilter] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [failedLogoSlugs, setFailedLogoSlugs] = useState<Record<string, boolean>>({});

  // Swipeable 45-degree Horizontal Roll State for Top 20 Prominent Games
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const [isRollDragging, setIsRollDragging] = useState(false);
  const rollTrackRef = useRef<HTMLDivElement>(null);
  const rollOffsetRef = useRef<number>(
    typeof window !== 'undefined' && window.innerWidth < 640 ? -156 : -188
  );
  const rollMomentumRef = useRef<number>(0);
  const rollDragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    velocityX: 0,
    maxMove: 0,
    swipedSlug: '',
  });

  useEffect(() => {
    const onResize = () => setIsMobileViewport(window.innerWidth < 640);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Exact 45° diagonal panel geometry (dy = H, dx = H => 45° slope)
  const rollHeight = isMobileViewport ? 124 : 148;
  const rollStride = isMobileViewport ? 156 : 188;
  const rollGap = isMobileViewport ? 8 : 10;
  const rollPanelWidth = rollStride + rollHeight - rollGap;
  const rollLoopWidth = TOP_20_PROMINENT_GAMES.length * rollStride;

  const wrapRollOffset = useCallback(
    (rawX: number) => {
      if (rollLoopWidth <= 0) return rawX;
      const maxX = -rollStride;
      const minX = -rollLoopWidth - rollStride;
      let next = rawX;
      while (next >= maxX) next -= rollLoopWidth;
      while (next < minX) next += rollLoopWidth;
      return next;
    },
    [rollLoopWidth, rollStride]
  );

  // Preload unique Top 20 artwork images so rolling never flashes an undecoded image
  useEffect(() => {
    const uniqueUrls = Array.from(new Set(TOP_20_PROMINENT_GAMES.map((g) => g.imageUrl)));
    uniqueUrls.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // Continuous horizontal roll animation + momentum decay
  useEffect(() => {
    if (loadingData) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const baseSpeedPxPerMs = prefersReducedMotion ? 0 : -0.018;

    rollOffsetRef.current = wrapRollOffset(rollOffsetRef.current);
    if (rollTrackRef.current) {
      rollTrackRef.current.style.transform = `translate3d(${rollOffsetRef.current}px, 0, 0)`;
    }

    let rafId = 0;
    let lastTimestamp = performance.now();

    const step = (now: number) => {
      const dt = Math.min(48, Math.max(1, now - lastTimestamp));
      lastTimestamp = now;

      if (!rollDragRef.current.active) {
        let vx = baseSpeedPxPerMs;
        if (Math.abs(rollMomentumRef.current) > 0.015) {
          vx = rollMomentumRef.current;
          rollMomentumRef.current *= Math.pow(0.935, dt / 16.67);
        } else {
          rollMomentumRef.current = 0;
        }

        if (vx !== 0) {
          rollOffsetRef.current = wrapRollOffset(rollOffsetRef.current + vx * dt);
          if (rollTrackRef.current) {
            rollTrackRef.current.style.transform = `translate3d(${rollOffsetRef.current}px, 0, 0)`;
          }
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [loadingData, wrapRollOffset]);

  // Close search suggestions dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Merge Firestore games with catalogue titles for live search suggestions
  const searchableGamesList = useMemo(() => {
    const combined = new Map<string, Game>();
    games.forEach((g) => combined.set(g.slug.toLowerCase(), g));
    catalogueGames.forEach((g) => {
      const key = g.slug.toLowerCase();
      const existing = combined.get(key);
      if (!existing) {
        combined.set(key, g);
      } else if (!existing.iconUrl && g.iconUrl) {
        combined.set(key, { ...existing, iconUrl: g.iconUrl });
      }
    });
    return Array.from(combined.values());
  }, [games, catalogueGames]);

  const searchSuggestions = useMemo(() => {
    const q = searchFilter.trim();
    if (!q) return [];
    return searchableGamesList
      .map((game) => ({ game, score: scoreGameSearchMatch(game, q) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || a.game.title.localeCompare(b.game.title))
      .slice(0, 8)
      .map((entry) => entry.game);
  }, [searchableGamesList, searchFilter]);

  const activeListings = useMemo(() => {
    return listings.filter((l) => {
      if (!l.active) return false;
      if (filterGameSlug !== 'all' && l.gameSlug !== filterGameSlug) return false;
      if (l.price > priceFilterMax) return false;
      if (selectedCategoryId !== 'all' && l.categoryId !== selectedCategoryId) return false;
      if (searchFilter.trim()) {
        const q = searchFilter.trim().toLowerCase();
        return (
          l.title.toLowerCase().includes(q) ||
          l.gameTitle.toLowerCase().includes(q) ||
          l.categoryName.toLowerCase().includes(q) ||
          matchesGameQuery({ title: l.gameTitle, slug: l.gameSlug }, q)
        );
      }
      return true;
    });
  }, [listings, filterGameSlug, priceFilterMax, selectedCategoryId, searchFilter]);

  // Prominent Games Horizontal Roll Swipe Handlers (Swipe left/right to roll + tap to open)
  const handleRollPointerDown = (e: React.PointerEvent, slug = '') => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const now = performance.now();
    rollMomentumRef.current = 0;
    rollDragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: now,
      velocityX: 0,
      maxMove: 0,
      swipedSlug: slug,
    };
    setIsRollDragging(true);
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture errors
    }
  };

  const handleRollPointerMove = (e: React.PointerEvent) => {
    if (!rollDragRef.current.active || rollDragRef.current.pointerId !== e.pointerId) return;
    const now = performance.now();
    const dx = e.clientX - rollDragRef.current.lastX;
    const dt = Math.max(8, now - rollDragRef.current.lastTime);
    const totalDist = Math.hypot(
      e.clientX - rollDragRef.current.startX,
      e.clientY - rollDragRef.current.startY
    );
    if (totalDist > rollDragRef.current.maxMove) {
      rollDragRef.current.maxMove = totalDist;
    }

    const instVx = Math.max(-2.8, Math.min(2.8, dx / dt));
    rollDragRef.current.velocityX = rollDragRef.current.velocityX * 0.45 + instVx * 0.55;
    rollDragRef.current.lastX = e.clientX;
    rollDragRef.current.lastTime = now;

    rollOffsetRef.current = wrapRollOffset(rollOffsetRef.current + dx);
    if (rollTrackRef.current) {
      rollTrackRef.current.style.transform = `translate3d(${rollOffsetRef.current}px, 0, 0)`;
    }
  };

  const handleRollPointerUp = (e: React.PointerEvent) => {
    if (!rollDragRef.current.active || rollDragRef.current.pointerId !== e.pointerId) return;
    const now = performance.now();
    const wasTap = rollDragRef.current.maxMove < 10;
    const clickedSlug = rollDragRef.current.swipedSlug;
    const idleTime = now - rollDragRef.current.lastTime;
    const releaseVx = idleTime < 90 ? rollDragRef.current.velocityX : 0;

    rollDragRef.current.active = false;
    rollDragRef.current.pointerId = -1;
    setIsRollDragging(false);

    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already released
    }

    if (wasTap && clickedSlug) {
      rollMomentumRef.current = 0;
      navigate(`/game/${clickedSlug}`);
    } else {
      rollMomentumRef.current = releaseVx;
    }
  };

  const handleRollPointerCancel = (e: React.PointerEvent) => {
    if (!rollDragRef.current.active || rollDragRef.current.pointerId !== e.pointerId) return;
    rollDragRef.current.active = false;
    rollDragRef.current.pointerId = -1;
    setIsRollDragging(false);
    rollMomentumRef.current = 0;
  };

  if (loadingData) {
    return (
      <main className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-10 space-y-10 min-w-0 overflow-x-hidden">
        <div className="h-[420px] rounded-md black-box animate-pulse" />
        <div className="h-12 w-full max-w-sm rounded-md black-box animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-64 rounded-md black-box animate-pulse"
            />
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="w-full max-w-full pb-20 overflow-x-hidden min-w-0">
      {/* =========================================================================
          1. Top 20 Prominent Games: Continuous Swipeable 45-Degree Diagonal Roll at Top
         ========================================================================= */}
      <section
        aria-label="Popular Games"
        className="relative w-full mt-5 sm:mt-7 space-y-3 min-w-0"
      >
        <div className="px-4 text-center">
          <h2
            className="font-hardtekk animate-hardtekk-float inline-block text-xl sm:text-3xl lg:text-4xl text-white tracking-wider whitespace-nowrap"
            style={{
              textShadow: '0 4px 14px rgba(0, 0, 0, 0.9)',
            }}
          >
            Wassup Gamerz!!
          </h2>
        </div>

        {/* Continuous Edge-to-Edge Horizontal Rolling Strip Bounded Top & Bottom */}
        <div
          onDragStart={(e) => e.preventDefault()}
          onPointerMove={handleRollPointerMove}
          onPointerUp={handleRollPointerUp}
          onPointerCancel={handleRollPointerCancel}
          style={{
            height: `${rollHeight}px`,
            cursor: isRollDragging ? 'grabbing' : 'grab',
          }}
          className="relative w-full overflow-hidden border-y-2 border-white/85 bg-white/15 backdrop-blur-md shadow-[0_16px_38px_rgba(15,23,42,0.22)] select-none touch-pan-y"
        >
          <div
            ref={rollTrackRef}
            style={{
              width: `${rollLoopWidth * 2}px`,
              height: `${rollHeight}px`,
              transform: `translate3d(${rollOffsetRef.current}px, 0, 0)`,
            }}
            className="relative will-change-transform"
          >
            {[...TOP_20_PROMINENT_GAMES, ...TOP_20_PROMINENT_GAMES].map((gameCard, idx) => {
              const isPrimaryLoop = idx < TOP_20_PROMINENT_GAMES.length;
              const slantClip = `polygon(${rollHeight}px 0, 100% 0, calc(100% - ${rollHeight}px) 100%, 0 100%)`;

              return (
                <div
                  key={`${gameCard.id}-${idx}`}
                  role={isPrimaryLoop ? 'button' : undefined}
                  tabIndex={isPrimaryLoop ? 0 : -1}
                  aria-hidden={!isPrimaryLoop}
                  aria-label={isPrimaryLoop ? `Open ${gameCard.title} marketplace` : undefined}
                  onPointerDown={(e) => handleRollPointerDown(e, gameCard.slug)}
                  onKeyDown={
                    isPrimaryLoop
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            navigate(`/game/${gameCard.slug}`);
                          } else if (e.key === 'ArrowRight') {
                            e.preventDefault();
                            rollMomentumRef.current = -1.1;
                          } else if (e.key === 'ArrowLeft') {
                            e.preventDefault();
                            rollMomentumRef.current = 1.1;
                          }
                        }
                      : undefined
                  }
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: `${idx * rollStride}px`,
                    width: `${rollPanelWidth}px`,
                    height: `${rollHeight}px`,
                    clipPath: slantClip,
                    WebkitClipPath: slantClip,
                    background: 'rgba(255, 255, 255, 0.9)',
                  }}
                  className="group cursor-pointer focus-visible:outline-none"
                >
                  {/* Inner 45-Degree Clipped Image Layer Leaving Crisp White Edge Lines */}
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      bottom: 0,
                      left: '2px',
                      right: '2px',
                      clipPath: slantClip,
                      WebkitClipPath: slantClip,
                    }}
                    className="overflow-hidden bg-slate-950"
                  >
                    <img
                      src={gameCard.imageUrl}
                      alt={isPrimaryLoop ? gameCard.title : ''}
                      decoding="sync"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center pointer-events-none select-none transition-transform duration-300 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/95 via-slate-950/60 to-transparent pointer-events-none"
                    />
                    {/* Positioned inside unclipped parallelogram safe bounds so full title wraps cleanly */}
                    <div
                      style={{
                        bottom: isMobileViewport ? '6px' : '8px',
                        left: isMobileViewport ? '34px' : '38px',
                        right: `${rollHeight - 4}px`,
                      }}
                      className="absolute pointer-events-none"
                    >
                      <h3 className="font-vintage font-medium text-[11px] sm:text-[13px] leading-tight text-white tracking-normal break-words drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                        {gameCard.title}
                      </h3>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          2. Hero Section: Compact Narrow Width Below Popular Games
         ========================================================================= */}
      <section className="relative w-full overflow-x-clip">
        <div className="max-w-lg sm:max-w-xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10 pb-5 sm:pb-6 text-center">
          <div className="min-w-0">
            <h1 className="font-vintage font-semibold text-xl sm:text-2xl md:text-3xl text-white tracking-tight leading-snug drop-shadow-[0_1px_3px_rgba(15,23,42,0.45)]">
              {siteSettings?.heroTitle || 'Next-Gen Digital Gaming Marketplace'}
            </h1>

            <p className="mt-2 font-editorial font-normal text-xs sm:text-sm text-white/90 leading-relaxed drop-shadow-[0_1px_2px_rgba(15,23,42,0.4)]">
              {siteSettings?.heroSubtitle ||
                'Premium currency, high-tier accounts, rare skins, and boosting services across Minecraft, Valorant, GTA V, and top global titles.'}
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================================
          3. Compact 4-in-a-Row Title-Only Cards
         ========================================================================= */}
      <section aria-label="Marketplace Highlights" className="relative z-10 w-full max-w-3xl mx-auto px-4 sm:px-6 mt-1 sm:mt-2">
        <div className="grid grid-cols-4 gap-1.5 sm:gap-3">
          {TRUST_CARDS.map((card) => (
            <div
              key={card.id}
              className="gaming-vibe-card rounded-md px-1.5 py-2.5 sm:px-3.5 sm:py-3.5 flex items-center justify-center text-center"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-3 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-red-500 to-transparent"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-4 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-red-400/70 to-transparent"
              />
              <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 w-1.5 h-1.5 border-t-2 border-l-2 border-red-500" />
              <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 w-1.5 h-1.5 border-t-2 border-r-2 border-red-500" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 w-1.5 h-1.5 border-b-2 border-l-2 border-red-500" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 w-1.5 h-1.5 border-b-2 border-r-2 border-red-500" />
              <h3 className="relative z-10 font-brand font-medium text-[10px] sm:text-sm text-white leading-tight tracking-wide drop-shadow-[0_0_10px_rgba(239,68,68,0.55)]">
                {card.title}
              </h3>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          4. Live Game Search Suggestions (338 Text Catalogue) & Active Marketplace Offers
             (NO game grid dump)
         ========================================================================= */}
      <section className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 mt-12 sm:mt-16 space-y-6 min-w-0">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h2 className="font-vintage font-semibold text-xl sm:text-2xl lg:text-3xl text-on-silk-white text-white tracking-tight">
              Active Marketplace Offers
            </h2>
            <p className="font-editorial text-sm sm:text-base text-white/95 drop-shadow-[0_1px_6px_rgba(15,23,42,0.65)] font-normal mt-1">
              Instant &amp; verified player-to-player offers protected by TradeShield.
            </p>
          </div>

          {/* Hardtekk Command Search Input with Live Game Suggestions */}
          <div ref={searchContainerRef} className="relative w-full lg:w-96 min-w-0">
            <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-red-500 z-20" />
            <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-red-500 z-20" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-red-500 z-20" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-red-500 z-20" />
            <Search className="w-4 h-4 text-red-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none shrink-0 z-10" />
            <input
              type="text"
              value={searchFilter}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setSearchFilter(e.target.value);
                setSearchFocused(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setSearchFocused(false);
                }
              }}
              placeholder="Search any game or offer..."
              aria-label="Search any game or offer"
              aria-expanded={searchFocused && searchSuggestions.length > 0}
              aria-autocomplete="list"
              className="w-full black-input rounded-md pl-10 pr-9 py-2.5 text-xs sm:text-sm text-white font-normal placeholder:text-neutral-400 focus:outline-none transition-all"
            />
            {searchFilter && (
              <button
                type="button"
                onClick={() => {
                  setSearchFilter('');
                  setSearchFocused(false);
                }}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-neutral-400 hover:text-red-400 transition-colors z-10"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Text-Only Suggestions Dropdown for All Catalogue Games */}
            {searchFocused && searchFilter.trim().length > 0 && (
              <div
                role="listbox"
                aria-label="Game search suggestions"
                className="absolute left-0 right-0 top-full mt-2 z-30 black-box-strong rounded-md overflow-hidden divide-y divide-red-950/60"
              >
                {searchSuggestions.length === 0 ? (
                  <div className="px-4 py-3 text-xs font-normal text-neutral-300">
                    No matching games found for &ldquo;{searchFilter.trim()}&rdquo;
                  </div>
                ) : (
                  searchSuggestions.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      role="option"
                      onMouseDown={(ev) => {
                        ev.preventDefault();
                        setSearchFocused(false);
                        setSearchFilter('');
                        navigate(`/game/${g.slug}`);
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs sm:text-sm font-medium text-white hover:bg-red-950/50 transition-colors flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {g.iconUrl && !failedLogoSlugs[g.slug] ? (
                          <img
                            src={g.iconUrl}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedLogoSlugs((prev) => ({ ...prev, [g.slug]: true }))
                            }
                            className="w-7 h-7 rounded-md object-cover bg-neutral-950 border border-red-500/40 shrink-0"
                          />
                        ) : (
                          <div className="w-7 h-7 rounded-md btn-navy text-white text-xs font-medium flex items-center justify-center shrink-0">
                            {g.title.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <span className="truncate">{g.title}</span>
                      </div>
                      <span className="text-[11px] font-normal text-red-400 shrink-0">
                        View Market
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Category Filter Bar */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setSelectedCategoryId('all')}
            className={`px-4 py-2 rounded-md text-xs font-medium transition-all whitespace-nowrap ${
              selectedCategoryId === 'all'
                ? 'btn-navy shadow-xs'
                : 'black-subbox text-neutral-200 hover:text-white shadow-xs'
            }`}
          >
            All Categories
          </button>

          {categories.map((cat) => {
            const active = selectedCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`px-4 py-2 rounded-md text-xs font-medium transition-all whitespace-nowrap ${
                  active
                    ? 'btn-navy shadow-xs'
                    : 'black-subbox text-neutral-200 hover:text-white shadow-xs'
                }`}
              >
                {cat.name}
              </button>
            );
          })}

          {filterGameSlug !== 'all' && (
            <button
              type="button"
              onClick={() => setFilterGameSlug('all')}
              className="px-4 py-2 rounded-md text-xs font-medium black-subbox text-white inline-flex items-center gap-1.5 transition-all"
            >
              <span>Game filter active</span>
              <X className="w-3.5 h-3.5 text-red-400" />
            </button>
          )}
        </div>

        {/* Active Marketplace Offers Grid */}
        {activeListings.length === 0 ? (
          <div className="black-box rounded-md p-8 sm:p-10 text-center max-w-xl mx-auto space-y-3">
            <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-red-500" />
            <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-red-500" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-red-500" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-red-500" />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-red-500 to-transparent"
            />
            <h3 className="font-display font-medium text-base text-white">
              No active marketplace offers match right now
            </h3>
            <p className="text-xs text-neutral-300 font-normal leading-relaxed">
              Search any of our {catalogueGames.length} games above or adjust your category filter.
            </p>
            {(selectedCategoryId !== 'all' || filterGameSlug !== 'all' || searchFilter) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategoryId('all');
                  setFilterGameSlug('all');
                  setSearchFilter('');
                }}
                className="btn-navy px-4 py-2 rounded-md text-white font-medium text-xs shadow-sm"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 w-full">
            {activeListings.slice(0, 9).map((offer) => (
              <Link
                key={offer.id}
                to={`/listing/${offer.id}`}
                className="group black-box rounded-md p-5 flex flex-col justify-between gap-4 hover:border-red-500/75 hover:shadow-[0_18px_40px_rgba(0,0,0,0.75),0_0_24px_rgba(239,68,68,0.28)] transition-all duration-200 hover:-translate-y-1 w-full min-w-0 overflow-hidden"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-red-500/80 to-transparent"
                />
                <div className="space-y-3 min-w-0">
                  <div className="flex items-center justify-between text-xs text-neutral-300 font-normal gap-2 min-w-0">
                    <div className="flex items-center gap-1.5 truncate min-w-0">
                      <span className="font-medium text-white truncate">
                        {offer.gameTitle}
                      </span>
                      <span aria-hidden="true" className="shrink-0 text-neutral-600">·</span>
                      <span className="truncate font-normal text-neutral-300">{offer.categoryName}</span>
                    </div>
                    <div className="flex items-center gap-1 text-emerald-400 font-medium shrink-0">
                      <Clock className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                      <span>{offer.deliverySpeed}</span>
                    </div>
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
                      <h3 className="font-vintage font-medium text-sm sm:text-base text-white group-hover:text-red-300 transition-colors line-clamp-2 break-words">
                        {offer.title}
                      </h3>
                      <p className="text-xs text-neutral-300 font-normal line-clamp-2 mt-1 break-words">
                        {offer.description}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-3.5 border-t border-red-950/70 flex items-center justify-between gap-3 min-w-0">
                  <div className="text-xs text-neutral-300 flex items-center gap-1.5 min-w-0 truncate">
                    <span className="text-white font-medium truncate">
                      {offer.sellerName}
                    </span>
                    <span aria-hidden="true" className="shrink-0 text-neutral-600">·</span>
                    <span className="inline-flex items-center gap-0.5 text-white font-mono font-medium tabular-nums shrink-0">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400 shrink-0" />
                      {Number(offer.sellerRating).toFixed(1)}
                    </span>
                    <span aria-hidden="true" className="shrink-0 text-neutral-600">·</span>
                    <span className="font-mono tabular-nums text-neutral-300 font-normal shrink-0">
                      {offer.stock} left
                    </span>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-mono font-semibold text-base sm:text-lg text-white tabular-nums">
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
