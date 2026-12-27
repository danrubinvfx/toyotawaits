'use client';

import React from 'react';
import { ExternalLink, Layers, MapPin, ShieldCheck } from 'lucide-react';
import { useMarket } from '@/context/MarketContext';
import type { MapleTorqueModelKey, MapleTorqueSlug } from '@/config/affiliates';
import { isAnalyticsOptedOut, trackMapleTorqueGearClick } from '@/lib/analytics';
import { trackAffiliateClick } from '@/lib/gear';
import { buildAmazonAffiliateUrl } from '@/lib/gear/affiliate';
import { cn } from '@/lib/utils';

interface Slot1FitmentLink {
  slug: MapleTorqueSlug;
  label: string;
  href: `/out/${MapleTorqueSlug}`;
}

interface Slot1ModelConfig {
  title: string;
  fitmentPill: string;
  primary: Slot1FitmentLink;
  secondary: Slot1FitmentLink[];
  tuxmatQuery: string;
  tuxmatAsin?: string;
  tuxmatSlug?: string;
}

const SLOT1_CONFIG: Record<MapleTorqueModelKey, Slot1ModelConfig> = {
  rav4: {
    title: 'All-Weather Floor Liners (RAV4 2019–2026)',
    fitmentPill: '2019–2026 RAV4 Hybrid & Gas',
    primary: {
      slug: 'mapletorque-rav4-hybrid-liners',
      label: 'Shop 2026 RAV4 Hybrid Liners (CAD)',
      href: '/out/mapletorque-rav4-hybrid-liners',
    },
    secondary: [
      {
        slug: 'mapletorque-rav4-gas-liners',
        label: '2019–2025 Gas Only',
        href: '/out/mapletorque-rav4-gas-liners',
      },
      {
        slug: 'mapletorque-rav4-cargo',
        label: '2019–2025 Cargo Liner',
        href: '/out/mapletorque-rav4-cargo',
      },
    ],
    tuxmatQuery: 'TuxMat Toyota RAV4 custom all weather floor mats',
    tuxmatSlug: 'high-wall-floor-liners-rav4',
  },
  sienna: {
    title: 'All-Weather Floor Liners (Sienna 2011–2026)',
    fitmentPill: '2021–2026 & 2011–2020 Sienna',
    primary: {
      slug: 'mapletorque-sienna-2021-2026',
      label: 'Shop 2021–2026 2nd-Row Bench (CAD)',
      href: '/out/mapletorque-sienna-2021-2026',
    },
    secondary: [
      {
        slug: 'mapletorque-sienna-2011-2020',
        label: '2011–2020 Passenger Front',
        href: '/out/mapletorque-sienna-2011-2020',
      },
    ],
    tuxmatQuery: 'TuxMat Toyota Sienna 2021-2027 all weather floor mats',
    tuxmatAsin: 'B0CFV5R8QM',
    tuxmatSlug: 'high-wall-floor-liners-sienna',
  },
  'grand-highlander': {
    title: 'All-Weather Floor Liners (Grand Highlander 2024–2026)',
    fitmentPill: '2024–2026 Grand Highlander',
    primary: {
      slug: 'mapletorque-grand-highlander-liners',
      label: 'Shop 2024–2026 Front & 2nd Row (CAD)',
      href: '/out/mapletorque-grand-highlander-liners',
    },
    secondary: [
      {
        slug: 'mapletorque-grand-highlander-cargo',
        label: '2024–2026 Cargo Liner',
        href: '/out/mapletorque-grand-highlander-cargo',
      },
    ],
    tuxmatQuery: 'TuxMat Toyota Grand Highlander custom all weather floor mats',
    tuxmatSlug: 'high-wall-floor-liners-grand-highlander',
  },
};

export interface MapleTorqueSlot1CardProps {
  modelKey: MapleTorqueModelKey;
  variant?: 'grid' | 'list';
  fallback?: React.ReactNode;
  className?: string;
}

export function MapleTorqueSlot1Card({
  modelKey,
  variant = 'list',
  fallback = null,
  className,
}: MapleTorqueSlot1CardProps) {
  const { market, isUs } = useMarket();

  // Strictly gate to Canadian market sessions; US sessions retain existing Slot #1 cards
  if (market === 'US' || isUs) {
    return <>{fallback}</>;
  }

  const config = SLOT1_CONFIG[modelKey];
  const tuxmatUrl = buildAmazonAffiliateUrl({
    asin: config.tuxmatAsin,
    searchQuery: config.tuxmatQuery,
    market: 'CA',
    slug: config.tuxmatSlug,
  });

  const handleMapleTorqueClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: Slot1FitmentLink
  ) => {
    e.stopPropagation();
    trackMapleTorqueGearClick({
      accessoryId: item.slug,
      model: modelKey,
      placement: 'accessory_guide_slot1',
    });

    if (!isAnalyticsOptedOut()) {
      trackAffiliateClick({
        accessory_id: item.slug,
        placement: 'accessory_guide_slot1',
        model_context: modelKey,
        target_url: item.href,
      });
    }
  };

  return (
    <div data-testid="checklist-item-mapletorque-slot1" className="contents">
      <article
        id="item-1"
        data-testid="mapletorque-slot1-card"
        aria-label={`Slot 1 ${config.title}`}
        className={cn(
          'scroll-mt-24 rounded-2xl border border-amber-500/40 bg-zinc-900/90 p-4 shadow-lg flex flex-col justify-between gap-3',
          variant === 'grid' ? 'w-full' : '',
          className
        )}
      >
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
            #1 &middot; Sponsored · Canadian Partner (ON)
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
            <MapPin className="h-3 w-3 shrink-0" />
            Ontario, CA
          </span>
        </div>

        <div className="flex items-start gap-2.5">
          <div className="h-10 w-10 shrink-0 rounded-xl border border-amber-500/30 bg-zinc-950 flex items-center justify-center text-amber-400">
            <Layers className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 space-y-1">
            <h3 className="text-base sm:text-lg font-black tracking-tight text-zinc-50 leading-snug">
              {config.title}
            </h3>
            <p className="text-xs font-semibold text-amber-300 leading-snug">
              Husky WeatherBeater · Priced in CAD, Ships from Ontario (No Duties)
            </p>
          </div>
        </div>

        <p className="text-xs text-zinc-300 leading-relaxed">
          Laser-measured high-wall floor protection in stock in Cambridge, ON with guaranteed Canadian-market fitment and zero cross-border brokerage fees.
        </p>
      </div>

      <div className="space-y-2.5 pt-1">
        <a
          href={config.primary.href}
          target="_blank"
          rel="sponsored noopener noreferrer nofollow"
          onClick={(e) => handleMapleTorqueClick(e, config.primary)}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 px-3.5 py-2 text-xs sm:text-sm font-bold text-zinc-950 transition-colors shadow-sm"
        >
          <span>{config.primary.label}</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </a>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-300">
          <span className="text-[11px] font-semibold text-zinc-400">Other fitments:</span>
          {config.secondary.map((sec, idx) => (
            <React.Fragment key={sec.slug}>
              {idx > 0 && (
                <span aria-hidden="true" className="text-zinc-600">
                  &middot;
                </span>
              )}
              <a
                href={sec.href}
                target="_blank"
                rel="sponsored noopener noreferrer nofollow"
                onClick={(e) => handleMapleTorqueClick(e, sec)}
                className="underline decoration-zinc-500 underline-offset-2 hover:text-amber-300 hover:decoration-amber-400 transition-colors"
              >
                {sec.label}
              </a>
            </React.Fragment>
          ))}
        </div>

        <div className="border-t border-zinc-800 pt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400">
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
            Alternative: TuxMat / Amazon.ca
          </span>
          <a
            href={tuxmatUrl}
            target="_blank"
            rel="sponsored noopener noreferrer nofollow"
            className="font-semibold text-zinc-300 hover:text-amber-300 underline underline-offset-2 transition-colors"
          >
            Compare TuxMat on Amazon.ca ↗
          </a>
        </div>
      </div>
      </article>
    </div>
  );
}
