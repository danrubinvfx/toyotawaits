'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Calculator,
  Car,
  CheckSquare,
  Clock,
  Compass,
  GitCompare,
  Layers,
  MapPin,
  Snowflake,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useMarket, type Market } from '@/context/MarketContext';
import { cn } from '@/lib/utils';

interface FeaturedReelItem {
  title: string;
  subtitle: string;
  href: string;
  badge?: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface EvergreenLinkItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const FEATURED_REELS: FeaturedReelItem[] = [
  {
    title: '2026 RAV4 Must-Have Delivery Accessories',
    subtitle: 'Day-one protection & fitment picks',
    href: '/guides/toyota-rav4-must-have-accessories',
    badge: 'Featured Reel',
    icon: Sparkles,
  },
  {
    title: '2026 vs. 2027 Toyota RAV4 Comparison',
    subtitle: 'NACS, 321-hp PHEV & Rollover',
    href: '/guides/toyota-rav4-2026-vs-2027',
    icon: GitCompare,
  },
  {
    title: 'Live Toyota Wait-Time Tracker',
    subtitle: 'Compare 13 Models',
    href: '/',
    icon: Clock,
  },
  {
    title: 'Live Lower Mainland Dealer Stock',
    subtitle: 'Skip the Waitlist',
    href: '/inventory',
    icon: MapPin,
  },
];

const POPULAR_TOOLS_AND_GUIDES: EvergreenLinkItem[] = [
  {
    title: 'Hybrid Fuel Savings & Payback Calculator',
    href: '/calculator',
    icon: Calculator,
  },
  {
    title: 'Delivery-Day Fee & Inspection Checklist',
    href: '/delivery-prep',
    icon: CheckSquare,
  },
  {
    title: '2021–2026 Sienna Trailer Hitch & Kick-Sensor Guide',
    href: '/guides/toyota-sienna-trailer-hitch-guide',
    icon: Wrench,
  },
  {
    title: '2026 vs. 2027 Toyota Sienna Comparison',
    href: '/guides/toyota-sienna-2026-vs-2027',
    icon: Layers,
  },
  {
    title: 'Toyota Winter Tire Sizing & Prep Guide',
    href: '/tires',
    icon: Snowflake,
  },
  {
    title: 'Browse All Buyer & Mod Guides',
    href: '/guides',
    icon: Compass,
  },
];

interface IgBioHubClientProps {
  initialMarket: Market;
}

export function IgBioHubClient({ initialMarket }: IgBioHubClientProps) {
  const { market, setMarket } = useMarket();
  const activeMarket = market || initialMarket;
  const isUs = activeMarket === 'US';

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-zinc-950 text-zinc-50">
      <div className="max-w-md mx-auto px-4 py-8 flex flex-col gap-7">
        {/* Top Brand Header */}
        <header className="flex flex-col items-center text-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-amber-600 text-white shadow-md shadow-amber-950/40 shrink-0">
              <Car className="h-5 w-5" />
            </div>
            <div className="text-left">
              <h1 className="text-xl font-black tracking-tight text-zinc-50 leading-none">
                ToyotaWaits
                <span className="text-amber-400">{isUs ? '.com' : '.ca'}</span>
              </h1>
              <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400 mt-1">
                Instagram Bio Links
              </p>
            </div>
          </div>

          <p className="text-sm text-zinc-300 leading-snug max-w-xs">
            Crowd-sourced Toyota wait times, live lot sightings &amp; day-one delivery gear.
          </p>

          {/* Compact CA / US Market Toggle Pill */}
          <div
            className="inline-flex items-center rounded-full border border-zinc-800 bg-zinc-900/90 p-0.5 text-xs font-semibold"
            role="group"
            aria-label="Select market region"
          >
            <button
              type="button"
              onClick={() => setMarket('CA')}
              className={cn(
                'px-3 py-1 rounded-full transition-colors cursor-pointer',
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
                'px-3 py-1 rounded-full transition-colors cursor-pointer',
                isUs
                  ? 'bg-amber-500 text-zinc-950 font-bold shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-100'
              )}
              aria-pressed={isUs}
            >
              🇺🇸 US
            </button>
          </div>
        </header>

        {/* Section 1: Featured in Recent Reels */}
        <section aria-labelledby="featured-reels-heading" className="flex flex-col gap-2.5">
          <h2
            id="featured-reels-heading"
            className="text-xs font-bold uppercase tracking-wider text-amber-400 px-1"
          >
            Featured in Recent Reels
          </h2>

          <div className="flex flex-col gap-2.5">
            {FEATURED_REELS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'group flex items-center justify-between gap-3 min-h-[56px] rounded-xl px-4 py-3.5 transition-all',
                    'border bg-zinc-900/90 active:scale-[0.99]',
                    item.badge
                      ? 'border-amber-500/50 bg-gradient-to-r from-amber-500/10 via-zinc-900 to-zinc-900 hover:border-amber-400 hover:bg-amber-500/15'
                      : 'border-zinc-800 hover:border-amber-500/60 hover:bg-zinc-900'
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={cn(
                        'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border',
                        item.badge
                          ? 'border-amber-500/40 bg-amber-500/15 text-amber-400'
                          : 'border-zinc-700/80 bg-zinc-800/80 text-zinc-300 group-hover:text-amber-400 group-hover:border-amber-500/40'
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-bold text-zinc-50 leading-snug group-hover:text-amber-300 transition-colors">
                          {item.title}
                        </span>
                        {item.badge && (
                          <span className="inline-flex items-center rounded-full bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-300">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-400 mt-0.5 truncate">{item.subtitle}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-zinc-500 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all" />
                </Link>
              );
            })}
          </div>
        </section>

        {/* Section 2: Popular Tools & Buyer Guides */}
        <section aria-labelledby="evergreen-guides-heading" className="flex flex-col gap-2.5">
          <h2
            id="evergreen-guides-heading"
            className="text-xs font-bold uppercase tracking-wider text-zinc-400 px-1"
          >
            Popular Tools &amp; Buyer Guides
          </h2>

          <div className="flex flex-col gap-2">
            {POPULAR_TOOLS_AND_GUIDES.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center justify-between gap-3 min-h-[52px] rounded-xl border border-zinc-800/90 bg-zinc-900/60 px-4 py-3 hover:border-amber-500/50 hover:bg-zinc-900 active:scale-[0.99] transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className="h-4 w-4 shrink-0 text-zinc-400 group-hover:text-amber-400 transition-colors" />
                    <span className="text-sm font-semibold text-zinc-100 leading-snug group-hover:text-amber-300 transition-colors">
                      {item.title}
                    </span>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-zinc-500 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all" />
                </Link>
              );
            })}
          </div>
        </section>

        {/* Minimal Footer Note */}
        <footer className="pt-2 pb-4 border-t border-zinc-800/80 text-center flex flex-col gap-1.5 text-xs text-zinc-500">
          <p>
            Independent community tracker — not affiliated with Toyota Motor Corporation.
          </p>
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
