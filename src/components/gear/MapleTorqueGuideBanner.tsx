'use client';

import React, { useState } from 'react';
import { ExternalLink, MapPin } from 'lucide-react';
import { useMarket } from '@/context/MarketContext';
import type { MapleTorqueModelKey, MapleTorqueSlug } from '@/config/affiliates';
import { trackMapleTorqueGearClick, isAnalyticsOptedOut } from '@/lib/analytics';
import { trackAffiliateClick } from '@/lib/gear';

interface BannerLinkItem {
  slug: MapleTorqueSlug;
  label: string;
  href: `/out/${MapleTorqueSlug}`;
}

interface ModelTabConfig {
  key: MapleTorqueModelKey;
  tabLabel: string;
  primary: BannerLinkItem;
  secondary: BannerLinkItem[];
}

const MODEL_TABS: ModelTabConfig[] = [
  {
    key: 'rav4',
    tabLabel: 'RAV4',
    primary: {
      slug: 'mapletorque-rav4-hybrid-liners',
      label: 'Shop 2026 RAV4 Hybrid Liners (CAD) →',
      href: '/out/mapletorque-rav4-hybrid-liners',
    },
    secondary: [
      {
        slug: 'mapletorque-rav4-gas-liners',
        label: '2019–2025 RAV4 Gas Front & 2nd Row',
        href: '/out/mapletorque-rav4-gas-liners',
      },
      {
        slug: 'mapletorque-rav4-cargo',
        label: '2019–2025 Cargo Liner',
        href: '/out/mapletorque-rav4-cargo',
      },
    ],
  },
  {
    key: 'sienna',
    tabLabel: 'Sienna',
    primary: {
      slug: 'mapletorque-sienna-2021-2026',
      label: 'Shop 2021–2026 Sienna Front Liners (2nd-Row Bench) →',
      href: '/out/mapletorque-sienna-2021-2026',
    },
    secondary: [
      {
        slug: 'mapletorque-sienna-2011-2020',
        label: '2011–2020 Sienna Passenger Front',
        href: '/out/mapletorque-sienna-2011-2020',
      },
    ],
  },
  {
    key: 'grand-highlander',
    tabLabel: 'Grand Highlander',
    primary: {
      slug: 'mapletorque-grand-highlander-liners',
      label: 'Shop 2024–2026 Grand Highlander Front & 2nd Row →',
      href: '/out/mapletorque-grand-highlander-liners',
    },
    secondary: [
      {
        slug: 'mapletorque-grand-highlander-cargo',
        label: '2024–2026 Cargo Liner',
        href: '/out/mapletorque-grand-highlander-cargo',
      },
    ],
  },
];

export interface MapleTorqueGuideBannerProps {
  defaultModel?: MapleTorqueModelKey;
  lockedModel?: MapleTorqueModelKey;
  placement?: string;
}

export function MapleTorqueGuideBanner({
  defaultModel = 'rav4',
  lockedModel,
  placement = 'guide_hero_banner',
}: MapleTorqueGuideBannerProps = {}) {
  const { market, isUs } = useMarket();
  const [selectedModel, setSelectedModel] = useState<MapleTorqueModelKey>(
    lockedModel ?? defaultModel
  );

  // Strictly gate to Canadian market sessions
  if (market === 'US' || isUs) {
    return null;
  }

  const activeModel = lockedModel ?? selectedModel;
  const currentTab =
    MODEL_TABS.find((tab) => tab.key === activeModel) ?? MODEL_TABS[0];

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: BannerLinkItem
  ) => {
    e.stopPropagation();
    trackMapleTorqueGearClick({
      accessoryId: item.slug,
      model: activeModel,
      placement,
    });

    if (!isAnalyticsOptedOut()) {
      trackAffiliateClick({
        accessory_id: item.slug,
        placement,
        model_context: activeModel,
        target_url: item.href,
      });
    }
  };

  return (
    <section
      id="mapletorque-ca-banner"
      data-testid="mapletorque-guide-hero-banner"
      aria-label="Featured Canadian Retailer MapleTorque Husky WeatherBeater Liners"
      className="rounded-2xl border border-red-500/40 bg-gradient-to-r from-zinc-900 via-zinc-900 to-red-950/25 p-4 sm:p-5 shadow-lg space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
          🍁 FEATURED CANADIAN RETAILER · SPONSORED
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
          <MapPin className="h-3 w-3 shrink-0" />
          Ships from Cambridge, ON
        </span>
      </div>

      <div className="space-y-1">
        <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-zinc-50 leading-snug">
          Buying Husky WeatherBeater Liners in Canada? Skip US Duties &amp; Brokerage.
        </h2>
        <p className="text-xs text-zinc-300 leading-relaxed">
          In-stock CAD pricing with exact year &amp; seating verification at MapleTorque.
        </p>
      </div>

      {!lockedModel && (
        <div
          role="tablist"
          aria-label="Toyota model quick-switcher"
          className="flex flex-wrap gap-1.5"
        >
          {MODEL_TABS.map((tab) => {
            const isSelected = tab.key === activeModel;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedModel(tab.key)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  isSelected
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700/80 hover:text-white'
                }`}
              >
                {tab.tabLabel}
              </button>
            );
          })}
        </div>
      )}

      <div className="space-y-2 pt-0.5">
        <div>
          <a
            href={currentTab.primary.href}
            target="_blank"
            rel="sponsored noopener noreferrer nofollow"
            onClick={(e) => handleLinkClick(e, currentTab.primary)}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 px-4 py-2 text-xs sm:text-sm font-bold text-zinc-950 transition-colors shadow-xs"
          >
            <span>{currentTab.primary.label}</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-300">
          {currentTab.secondary.map((sec, idx) => (
            <React.Fragment key={sec.slug}>
              {idx > 0 && (
                <span aria-hidden="true" className="text-zinc-500">
                  ·
                </span>
              )}
              <a
                href={sec.href}
                target="_blank"
                rel="sponsored noopener noreferrer nofollow"
                onClick={(e) => handleLinkClick(e, sec)}
                className="underline decoration-zinc-500 underline-offset-2 hover:text-amber-300 hover:decoration-amber-400 transition-colors"
              >
                {sec.label}
              </a>
            </React.Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}

export function MapleTorqueAnchorReminder() {
  const { market, isUs } = useMarket();

  if (market === 'US' || isUs) {
    return null;
  }

  return (
    <div
      data-testid="mapletorque-guide-anchor-reminder"
      className="rounded-xl border border-red-500/30 bg-zinc-900/90 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-200"
    >
      <span>
        🍁 <strong>Husky WeatherBeater (Canada):</strong> In-stock CAD pricing with no US duties or brokerage at MapleTorque.
      </span>
      <a
        href="#mapletorque-ca-banner"
        className="font-bold text-amber-400 hover:text-amber-300 underline underline-offset-2 whitespace-nowrap"
      >
        Jump to Canadian Model Quick-Switcher ↑
      </a>
    </div>
  );
}

const WAIT_TIME_STRIP_CONFIG: Record<
  MapleTorqueModelKey,
  { label: string; slug: MapleTorqueSlug; href: `/out/${MapleTorqueSlug}` }
> = {
  rav4: {
    label: 'RAV4',
    slug: 'mapletorque-rav4-hybrid-liners',
    href: '/out/mapletorque-rav4-hybrid-liners',
  },
  sienna: {
    label: 'Sienna',
    slug: 'mapletorque-sienna-2021-2026',
    href: '/out/mapletorque-sienna-2021-2026',
  },
  'grand-highlander': {
    label: 'Grand Highlander',
    slug: 'mapletorque-grand-highlander-liners',
    href: '/out/mapletorque-grand-highlander-liners',
  },
};

export function MapleTorqueWaitTimeStrip({
  modelKey,
}: {
  modelKey: MapleTorqueModelKey;
}) {
  const { market, isUs } = useMarket();

  if (market === 'US' || isUs) {
    return null;
  }

  const config = WAIT_TIME_STRIP_CONFIG[modelKey];
  if (!config) {
    return null;
  }

  return (
    <div
      data-testid="mapletorque-wait-time-strip"
      className="rounded-xl border border-red-500/30 bg-zinc-900/90 px-4 py-2.5 flex items-center justify-between gap-2 text-xs text-zinc-200"
    >
      <a
        href={config.href}
        target="_blank"
        rel="sponsored noopener noreferrer nofollow"
        onClick={(e) => {
          e.stopPropagation();
          trackMapleTorqueGearClick({
            accessoryId: config.slug,
            model: modelKey,
            placement: 'wait_time_strip',
          });
          if (!isAnalyticsOptedOut()) {
            trackAffiliateClick({
              accessory_id: config.slug,
              placement: 'wait_time_strip',
              model_context: modelKey,
              target_url: config.href,
            });
          }
        }}
        className="inline-flex w-full items-center justify-between gap-2 font-semibold text-zinc-100 hover:text-amber-300 transition-colors"
      >
        <span>
          🍁 Sponsored · Canadian Partner: In-stock {config.label} Husky WeatherBeater Liners in CAD (No Duties) →
        </span>
        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-amber-400" />
      </a>
    </div>
  );
}

