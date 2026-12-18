'use client';

import React from 'react';
import { ShieldCheck, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useMarket } from '@/context/MarketContext';
import {
  MAPLETORQUE_FITMENT_ITEMS,
  type MapleTorqueModelKey,
  type MapleTorquePlacementItem,
  type MapleTorqueSlug,
} from '@/config/affiliates';
import {
  trackMapleTorqueGearClick,
  isAnalyticsOptedOut,
} from '@/lib/analytics';
import { trackAffiliateClick } from '@/lib/gear';

const GUIDE_GROUPS: Array<MapleTorquePlacementItem['guideGroup']> = [
  'RAV4 Hybrid',
  'RAV4 Gas',
  'Sienna',
  'Grand Highlander',
];

export function MapleTorqueCallout() {
  const { market, isUs } = useMarket();

  // Strictly gate all MapleTorque placements to Canadian market sessions
  if (market === 'US' || isUs) {
    return null;
  }

  const handleFitmentClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: MapleTorquePlacementItem
  ) => {
    e.stopPropagation();
    trackMapleTorqueGearClick({
      accessoryId: item.slug,
      model: item.modelKey,
      placement: 'guide_floor_mats',
    });

    if (!isAnalyticsOptedOut()) {
      trackAffiliateClick({
        accessory_id: item.slug,
        placement: 'guide_floor_mats',
        model_context: item.modelKey,
        target_url: item.href,
      });
    }
  };

  return (
    <section
      data-testid="mapletorque-guide-callout"
      aria-label="Sponsored Canadian Retailer MapleTorque Husky WeatherBeater Liners"
      className="rounded-2xl border border-amber-500/40 bg-amber-500/5 dark:bg-zinc-900/80 p-5 sm:p-6 space-y-4 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge className="bg-amber-500 text-zinc-950 font-bold text-xs hover:bg-amber-400">
          Sponsored Canadian Retailer · MapleTorque (Cambridge, ON)
        </Badge>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          Priced in CAD · No duties or brokerage · Ships from Cambridge, ON
        </span>
      </div>

      <div className="space-y-1">
        <h3 className="text-lg sm:text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Husky WeatherBeater Custom Floor Liners
        </h3>
        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
          Looking for flexible rubberized DuraGrip floor &amp; cargo liners without cross-border brokerage fees? Order direct from MapleTorque in Cambridge, Ontario with guaranteed Canadian-market fitment.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        {GUIDE_GROUPS.map((groupName) => {
          const items = MAPLETORQUE_FITMENT_ITEMS.filter(
            (item) => item.guideGroup === groupName
          );
          return (
            <div
              key={groupName}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/70 p-3.5 space-y-2.5"
            >
              <div className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-200">
                {groupName}
              </div>
              <div className="flex flex-wrap gap-2">
                {items.map((item) => (
                  <a
                    key={item.slug}
                    href={item.href}
                    target="_blank"
                    rel="sponsored noopener noreferrer nofollow"
                    onClick={(e) => handleFitmentClick(e, item)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 px-3 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 transition-colors"
                  >
                    <span>{item.fitmentLabel}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-80" />
                  </a>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function MapleTorqueSecondaryLink({
  slug,
  model,
  note,
}: {
  slug: MapleTorqueSlug;
  model: MapleTorqueModelKey;
  note?: string;
}) {
  const { market, isUs } = useMarket();

  if (market === 'US' || isUs) {
    return null;
  }

  const href = `/out/${slug}`;

  return (
    <div
      data-testid={`mapletorque-secondary-${model}`}
      className="mt-2 px-1 space-y-1 text-center"
    >
      <a
        href={href}
        target="_blank"
        rel="sponsored noopener noreferrer nofollow"
        onClick={(e) => {
          e.stopPropagation();
          trackMapleTorqueGearClick({
            accessoryId: slug,
            model,
            placement: 'guide',
          });
          if (!isAnalyticsOptedOut()) {
            trackAffiliateClick({
              accessory_id: slug,
              placement: 'guide',
              model_context: model,
              target_url: href,
            });
          }
        }}
        className="inline-flex w-full items-center justify-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 px-3 py-2 text-xs font-semibold text-amber-700 dark:text-amber-300 transition-colors"
      >
        <span>Husky WeatherBeater Alternative (Canada · CAD, No Duties) →</span>
      </a>
      {note && (
        <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
          {note}
        </p>
      )}
    </div>
  );
}
