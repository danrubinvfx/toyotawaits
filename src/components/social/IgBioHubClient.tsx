'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calculator,
  Car,
  CheckSquare,
  Clock,
  Flame,
  GitCompare,
  MapPin,
  PlusCircle,
  Snowflake,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useMarket, type Market } from '@/context/MarketContext';
import {
  ESSENTIAL_ACCESSORIES,
  getAccessoriesForModel,
  isAudioEquipmentItem,
  sortAccessoriesByPopularity,
  type AccessoryItem,
} from '@/data/accessories';
import { getGearMarketConfig, type GearMarketConfig } from '@/data/gear/catalog';
import type { PopularityWeights } from '@/lib/data/accessories-popularity';
import { buildAmazonAffiliateUrl, injectActiveModelIntoQuery } from '@/lib/gear/affiliate';
import { cn } from '@/lib/utils';

export interface IgGuideSpotlight {
  slug: string;
  title: string;
  href: string;
  badge: string;
}

export interface IgModelConfig {
  slug: string;
  label: string;
  fullName: string;
  waitTimesHref: string;
  rolloverHref?: string;
  gearHref: string;
  inventoryModelQuery: string;
}

const REEL_FEATURED_GEAR_SLUGS = [
  'rfid-faraday-key-fob-pouch',
  'fitcamx-rav4',
  'high-wall-floor-liners-rav4',
  'spigen-toyota-screen-protector',
  'center-console-organizer-tray',
  'noco-12v-battery-maintainer',
  'torque-wrench-lug-socket',
] as const;

const UNIVERSAL_TOOLS = [
  {
    title: 'Delivery-Day Fee & Quote Auditor',
    href: '/delivery-prep',
    icon: CheckSquare,
  },
  {
    title: 'Hybrid Fuel & Wait-vs-Switch Calculator',
    href: '/calculator',
    icon: Calculator,
  },
  {
    title: 'Winter Tire Sizing Finder',
    href: '/tires',
    icon: Snowflake,
  },
  {
    title: 'Log Your Order Wait Time',
    href: '/submit',
    icon: PlusCircle,
  },
];

function extractAccessorySearchQuery(item: AccessoryItem, modelSlug?: string): string {
  if (item.searchQuery) {
    return injectActiveModelIntoQuery(item.searchQuery, modelSlug, item.id);
  }
  if (item.amazonFallbackQuery) {
    return injectActiveModelIntoQuery(item.amazonFallbackQuery, modelSlug, item.id);
  }
  if (item.url.includes('/s?') || item.url.includes('k=')) {
    try {
      const parsed = new URL(item.url);
      const q = parsed.searchParams.get('k');
      if (q) return q;
    } catch {
      // fall back to item title
    }
  }
  return modelSlug && modelSlug !== 'all'
    ? `Toyota ${modelSlug.replace(/-/g, ' ')} ${item.title}`
    : `Toyota ${item.title}`;
}

function getTopTrendingGear(
  popularityWeights: PopularityWeights,
  selectedModel?: IgModelConfig
): AccessoryItem[] {
  const pool = selectedModel
    ? getAccessoriesForModel(selectedModel.fullName, popularityWeights)
    : sortAccessoriesByPopularity(
        ESSENTIAL_ACCESSORIES.filter((item) => !isAudioEquipmentItem(item)),
        popularityWeights
      );

  const seenTitles = new Set<string>();
  const topItems: AccessoryItem[] = [];
  for (const item of pool) {
    const normTitle = item.title.trim().toLowerCase();
    if (seenTitles.has(normTitle)) continue;
    seenTitles.add(normTitle);
    topItems.push(item);
    if (topItems.length >= 3) break;
  }
  return topItems;
}

interface IgBioHubClientProps {
  initialMarket: Market;
  latestGuides: IgGuideSpotlight[];
  models: IgModelConfig[];
  popularityWeights: PopularityWeights;
}

export function IgBioHubClient({
  initialMarket,
  latestGuides,
  models,
  popularityWeights,
}: IgBioHubClientProps) {
  const { market, setMarket } = useMarket();
  const activeMarket = market || initialMarket;
  const isUs = activeMarket === 'US';

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const modelBySlug = useMemo(
    () => new Map<string, IgModelConfig>(models.map((model) => [model.slug, model])),
    [models]
  );

  const rawParam = searchParams.get('m')?.toLowerCase().trim() || 'all';
  const activeSlug = rawParam !== 'all' && modelBySlug.has(rawParam) ? rawParam : 'all';
  const selectedModel = activeSlug !== 'all' ? modelBySlug.get(activeSlug) : undefined;

  const trendingGear = useMemo(
    () => getTopTrendingGear(popularityWeights, selectedModel),
    [popularityWeights, selectedModel]
  );

  const reelGear = useMemo(
    () =>
      REEL_FEATURED_GEAR_SLUGS.map((slug) => getGearMarketConfig(slug, selectedModel?.slug)).filter(
        (item): item is GearMarketConfig => Boolean(item)
      ),
    [selectedModel?.slug]
  );

  const handleSelectModel = (slug: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (slug === 'all') {
      params.delete('m');
    } else {
      params.set('m', slug);
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-zinc-950 text-zinc-50">
      <div className="max-w-md mx-auto px-4 py-6 flex flex-col gap-6">
        {/* Compact Brand Header */}
        <header className="flex flex-col items-center text-center gap-2.5">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-amber-600 text-white shadow-md shadow-amber-950/40 shrink-0">
                <Car className="h-4 w-4" />
              </div>
              <div className="text-left">
                <h1 className="text-lg font-black tracking-tight text-zinc-50 leading-none">
                  ToyotaWaits
                  <span className="text-amber-400">{isUs ? '.com' : '.ca'}</span>
                </h1>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 mt-0.5">
                  Bio Links Hub
                </p>
              </div>
            </div>

            {/* Compact CA / US Market Toggle Pill */}
            <div
              className="inline-flex items-center rounded-full border border-zinc-800 bg-zinc-900/90 p-0.5 text-[11px] font-semibold shrink-0"
              role="group"
              aria-label="Select market region"
            >
              <button
                type="button"
                onClick={() => setMarket('CA')}
                className={cn(
                  'px-2.5 py-1 rounded-full transition-colors cursor-pointer',
                  !isUs
                    ? 'bg-amber-500 text-zinc-950 font-bold shadow-xs'
                    : 'text-zinc-400 hover:text-zinc-100'
                )}
                aria-pressed={!isUs}
              >
                🇨🇦 CA
              </button>
              <button
                type="button"
                onClick={() => setMarket('US')}
                className={cn(
                  'px-2.5 py-1 rounded-full transition-colors cursor-pointer',
                  isUs
                    ? 'bg-amber-500 text-zinc-950 font-bold shadow-xs'
                    : 'text-zinc-400 hover:text-zinc-100'
                )}
                aria-pressed={isUs}
              >
                🇺🇸 US
              </button>
            </div>
          </div>

          <p className="text-xs text-zinc-400 leading-snug w-full text-left">
            Crowd-sourced Toyota wait times, live lot sightings &amp; day-one delivery gear.
          </p>
        </header>

        {/* Zone A — Latest Guides & Rollover Alerts */}
        <section aria-labelledby="latest-guides-heading" className="flex flex-col gap-2">
          <h2
            id="latest-guides-heading"
            className="text-[11px] font-bold uppercase tracking-wider text-amber-400 px-0.5"
          >
            Latest Guides &amp; Rollover Alerts
          </h2>

          <div className="flex flex-col gap-2">
            {latestGuides.map((item, idx) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'group flex items-center justify-between gap-3 min-h-[54px] rounded-xl px-3.5 py-3 transition-all active:scale-[0.99] border',
                  idx === 0
                    ? 'border-amber-500/50 bg-gradient-to-r from-amber-500/15 via-zinc-900 to-zinc-900 hover:border-amber-400'
                    : 'border-zinc-800 bg-zinc-900/80 hover:border-amber-500/50 hover:bg-zinc-900'
                )}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Sparkles
                    className={cn(
                      'h-4 w-4 shrink-0',
                      idx === 0 ? 'text-amber-400' : 'text-zinc-400 group-hover:text-amber-400'
                    )}
                  />
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    <span className="text-sm font-bold text-zinc-50 leading-snug group-hover:text-amber-300 transition-colors">
                      {item.title}
                    </span>
                    <span
                      className={cn(
                        'inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide border',
                        idx === 0
                          ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                          : 'bg-zinc-800 border-zinc-700 text-zinc-300'
                      )}
                    >
                      {item.badge}
                    </span>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-zinc-500 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all" />
              </Link>
            ))}
          </div>
        </section>

        {/* Zone B — Interactive "Browse by Model" Pill Strip + Dynamic Cards */}
        <section aria-labelledby="browse-by-model-heading" className="flex flex-col gap-3">
          <div className="flex items-center justify-between px-0.5">
            <h2
              id="browse-by-model-heading"
              className="text-[11px] font-bold uppercase tracking-wider text-zinc-400"
            >
              Browse by Model
            </h2>
            {selectedModel && (
              <button
                type="button"
                onClick={() => handleSelectModel('all')}
                className="text-[11px] font-semibold text-amber-400 hover:text-amber-300 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          {/* Horizontal Scrollable Pill Bar */}
          <div
            className="overflow-x-auto no-scrollbar flex gap-2 -mx-4 px-4 pb-1"
            role="tablist"
            aria-label="Filter links by vehicle model"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeSlug === 'all'}
              onClick={() => handleSelectModel('all')}
              className={cn(
                'shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap',
                activeSlug === 'all'
                  ? 'bg-amber-500 text-zinc-950 border-amber-400 font-bold'
                  : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-700 hover:text-zinc-100'
              )}
            >
              All
            </button>
            {models.map((model) => {
              const isSelected = activeSlug === model.slug;
              return (
                <button
                  key={model.slug}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectModel(model.slug)}
                  className={cn(
                    'shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap',
                    isSelected
                      ? 'bg-amber-500 text-zinc-950 border-amber-400 font-bold'
                      : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-700 hover:text-zinc-100'
                  )}
                >
                  {model.label}
                </button>
              );
            })}
          </div>

          {/* Dynamic Model Cards */}
          {!selectedModel ? (
            <div className="flex flex-col gap-2">
              <Link
                href="/"
                className="group flex items-center justify-between gap-3 min-h-[54px] rounded-xl border border-zinc-800 bg-zinc-900/75 px-3.5 py-3 hover:border-amber-500/50 hover:bg-zinc-900 active:scale-[0.99] transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Clock className="h-4 w-4 shrink-0 text-amber-400" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-zinc-100 group-hover:text-amber-300 transition-colors">
                      Live Wait-Time Tracker
                    </p>
                    <p className="text-xs text-zinc-400">
                      Compare {models.length} Toyota &amp; Lexus models
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-zinc-500 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all" />
              </Link>

              <Link
                href="/inventory"
                className="group flex items-center justify-between gap-3 min-h-[54px] rounded-xl border border-zinc-800 bg-zinc-900/75 px-3.5 py-3 hover:border-amber-500/50 hover:bg-zinc-900 active:scale-[0.99] transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <MapPin className="h-4 w-4 shrink-0 text-amber-400" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-zinc-100 group-hover:text-amber-300 transition-colors">
                      Live Dealer Inventory
                    </p>
                    <p className="text-xs text-zinc-400">Skip the waitlist with incoming lot units</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-zinc-500 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all" />
              </Link>

              <Link
                href="/guides"
                className="group flex items-center justify-between gap-3 min-h-[54px] rounded-xl border border-zinc-800 bg-zinc-900/75 px-3.5 py-3 hover:border-amber-500/50 hover:bg-zinc-900 active:scale-[0.99] transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <BookOpen className="h-4 w-4 shrink-0 text-amber-400" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-zinc-100 group-hover:text-amber-300 transition-colors">
                      All 2026 vs. 2027 Rollover Guides
                    </p>
                    <p className="text-xs text-zinc-400">Model-year changes, pricing &amp; mod playbooks</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-zinc-500 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all" />
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Link
                href={selectedModel.waitTimesHref}
                className="group flex items-center justify-between gap-3 min-h-[54px] rounded-xl border border-amber-500/40 bg-zinc-900/90 px-3.5 py-3 hover:border-amber-400 active:scale-[0.99] transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Clock className="h-4 w-4 shrink-0 text-amber-400" />
                  <span className="text-sm font-bold text-zinc-100 group-hover:text-amber-300 transition-colors">
                    Live {selectedModel.fullName} Wait Times
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-zinc-500 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all" />
              </Link>

              {selectedModel.rolloverHref && (
                <Link
                  href={selectedModel.rolloverHref}
                  className="group flex items-center justify-between gap-3 min-h-[54px] rounded-xl border border-zinc-800 bg-zinc-900/75 px-3.5 py-3 hover:border-amber-500/50 hover:bg-zinc-900 active:scale-[0.99] transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <GitCompare className="h-4 w-4 shrink-0 text-zinc-400 group-hover:text-amber-400 transition-colors" />
                    <span className="text-sm font-semibold text-zinc-100 group-hover:text-amber-300 transition-colors">
                      2026 vs. 2027 {selectedModel.fullName} Comparison
                    </span>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-zinc-500 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all" />
                </Link>
              )}

              <Link
                href={selectedModel.gearHref}
                className="group flex items-center justify-between gap-3 min-h-[54px] rounded-xl border border-zinc-800 bg-zinc-900/75 px-3.5 py-3 hover:border-amber-500/50 hover:bg-zinc-900 active:scale-[0.99] transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Wrench className="h-4 w-4 shrink-0 text-zinc-400 group-hover:text-amber-400 transition-colors" />
                  <span className="text-sm font-semibold text-zinc-100 group-hover:text-amber-300 transition-colors">
                    {selectedModel.fullName} Day-One Gear &amp; Mods
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-zinc-500 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all" />
              </Link>

              <Link
                href={`/inventory?model=${encodeURIComponent(selectedModel.inventoryModelQuery)}`}
                className="group flex items-center justify-between gap-3 min-h-[54px] rounded-xl border border-zinc-800 bg-zinc-900/75 px-3.5 py-3 hover:border-amber-500/50 hover:bg-zinc-900 active:scale-[0.99] transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <MapPin className="h-4 w-4 shrink-0 text-zinc-400 group-hover:text-amber-400 transition-colors" />
                  <span className="text-sm font-semibold text-zinc-100 group-hover:text-amber-300 transition-colors">
                    In-Stock &amp; Incoming {selectedModel.fullName} Units
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-zinc-500 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all" />
              </Link>
            </div>
          )}
        </section>

        {/* Zone C — Trending Day-One Gear Strip (30-Day Telemetry) */}
        <section aria-labelledby="trending-gear-heading" className="flex flex-col gap-2">
          <div className="flex items-center justify-between px-0.5">
            <h2
              id="trending-gear-heading"
              className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5"
            >
              <Flame className="h-3.5 w-3.5 text-amber-400" />
              <span>Trending Day-One Gear</span>
            </h2>
            <span className="text-[10px] font-medium text-zinc-500">
              {isUs ? 'Amazon.com' : 'Amazon.ca'}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {trendingGear.map((item) => {
              const query = extractAccessorySearchQuery(item, selectedModel?.slug);
              const affiliateHref = buildAmazonAffiliateUrl({
                query,
                market: activeMarket,
              });

              return (
                <a
                  key={item.id}
                  href={affiliateHref}
                  target="_blank"
                  rel="sponsored noopener noreferrer nofollow"
                  className="group flex items-center justify-between gap-3 min-h-[54px] rounded-xl border border-zinc-800 bg-zinc-900/75 px-3.5 py-2.5 hover:border-amber-500/50 hover:bg-zinc-900 active:scale-[0.99] transition-all"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-sm font-bold text-zinc-100 group-hover:text-amber-300 transition-colors truncate">
                        {item.title}
                      </span>
                      {item.badge && (
                        <span className="inline-flex items-center rounded-full bg-zinc-800 border border-zinc-700 px-2 py-0.5 text-[10px] font-semibold text-zinc-300">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-400 truncate mt-0.5">
                      {item.description}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-500 group-hover:text-amber-400 transition-colors" />
                </a>
              );
            })}
          </div>
        </section>

        {/* Zone C2 — Featured in Latest Reel (All 7 Essentials) */}
        <section aria-labelledby="reel-gear-heading" className="flex flex-col gap-2">
          <div className="flex items-center justify-between px-0.5">
            <h2
              id="reel-gear-heading"
              className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span>Featured in Latest Reel</span>
            </h2>
            <span className="text-[10px] font-medium text-zinc-500">
              {isUs ? 'Amazon.com' : 'Amazon.ca'}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {reelGear.map((item) => {
              const query =
                (isUs ? item.searchKeywordsUS : item.searchKeywordsCA) ||
                item.searchQuery ||
                item.amazonFallbackQuery ||
                item.title;
              const affiliateHref = buildAmazonAffiliateUrl({
                asin: item.asin,
                asin_ca: item.asin_ca,
                asin_us: item.asin_us,
                query: injectActiveModelIntoQuery(query, selectedModel?.slug, item.slug),
                market: activeMarket,
              });

              return (
                <a
                  key={item.slug}
                  href={affiliateHref}
                  target="_blank"
                  rel="sponsored noopener noreferrer nofollow"
                  className="group flex items-center justify-between gap-3 min-h-[54px] rounded-xl border border-zinc-800 bg-zinc-900/75 px-3.5 py-2.5 hover:border-amber-500/50 hover:bg-zinc-900 active:scale-[0.99] transition-all"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-sm font-bold text-zinc-100 group-hover:text-amber-300 transition-colors truncate">
                        {item.title}
                      </span>
                      {item.badge && (
                        <span className="inline-flex items-center rounded-full bg-zinc-800 border border-zinc-700 px-2 py-0.5 text-[10px] font-semibold text-zinc-300">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    {item.description && (
                      <p className="text-xs text-zinc-400 truncate mt-0.5">
                        {item.description}
                      </p>
                    )}
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-500 group-hover:text-amber-400 transition-colors" />
                </a>
              );
            })}
          </div>
        </section>

        {/* Zone D — Evergreen Universal Buyer Tools (2x2 Grid) */}
        <section aria-labelledby="universal-tools-heading" className="flex flex-col gap-2">
          <h2
            id="universal-tools-heading"
            className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 px-0.5"
          >
            Universal Buyer Tools
          </h2>

          <div className="grid grid-cols-2 gap-2">
            {UNIVERSAL_TOOLS.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="group flex flex-col justify-between gap-2 min-h-[76px] rounded-xl border border-zinc-800/90 bg-zinc-900/60 p-3 hover:border-amber-500/50 hover:bg-zinc-900 active:scale-[0.99] transition-all"
                >
                  <div className="flex items-center justify-between">
                    <Icon className="h-4 w-4 text-zinc-400 group-hover:text-amber-400 transition-colors" />
                    <ArrowRight className="h-3.5 w-3.5 text-zinc-600 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <span className="text-xs font-semibold text-zinc-100 leading-snug group-hover:text-amber-300 transition-colors">
                    {tool.title}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Minimal Footer Note */}
        <footer className="pt-2 pb-4 border-t border-zinc-800/80 text-center flex flex-col gap-1 text-[11px] text-zinc-500">
          <p>Independent community tracker — not affiliated with Toyota Motor Corporation.</p>
          <p>
            <a
              href="mailto:hello@toyotawaits.ca"
              className="text-zinc-400 hover:text-amber-400 underline underline-offset-2 transition-colors"
            >
              hello@toyotawaits.ca
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
