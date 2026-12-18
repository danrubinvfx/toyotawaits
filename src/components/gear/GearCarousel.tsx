'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { Layers } from 'lucide-react';
import {
  DeliveryPrepChecklist,
  DeliveryPrepChecklistProps,
} from '@/components/dashboard/delivery-prep-checklist';
import {
  injectActiveModelIntoQuery,
  getModelDisplayName,
  buildAmazonAffiliateUrl,
} from '@/lib/gear/affiliate';
import { sortGearByPromotions, getCurrentPromoConfig } from '@/lib/gear/promotions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useMarket } from '@/context/MarketContext';
import {
  MAPLETORQUE_FITMENT_ITEMS,
  resolveMapleTorqueModelKey,
} from '@/config/affiliates';
import {
  trackMapleTorqueGearClick,
  isAnalyticsOptedOut,
} from '@/lib/analytics';
import { trackAffiliateClick } from '@/lib/gear';

export interface GearCarouselProps extends DeliveryPrepChecklistProps {
  activeModel?: string;
  items?: any[];
}

export function GearCarousel({ activeModel, model, items, ...props }: GearCarouselProps) {
  const searchParams = useSearchParams();
  const urlModel = searchParams?.get('model');
  const [currentModel, setCurrentModel] = useState<string>(activeModel || model || urlModel || 'all');
  const { market, isUs } = useMarket();
  const isCanadianMarket = market === 'CA' && !isUs;

  useEffect(() => {
    if (activeModel) {
      setCurrentModel(activeModel);
    } else if (urlModel) {
      setCurrentModel(urlModel);
    }
  }, [activeModel, urlModel]);

  useEffect(() => {
    const handleSync = (e: Event) => {
      const customEvent = e as CustomEvent<{ model: string }>;
      if (customEvent.detail?.model) {
        setCurrentModel(customEvent.detail.model);
      }
    };
    window.addEventListener('toyotawait:model-change', handleSync);
    window.addEventListener('toyotawait:model-sync', handleSync);
    return () => {
      window.removeEventListener('toyotawait:model-change', handleSync);
      window.removeEventListener('toyotawait:model-sync', handleSync);
    };
  }, []);

  const sanitizedItems = useMemo(() => {
    if (!items) return undefined;
    return items.map((item) => {
      if (!item || typeof item !== 'object') return item;
      const isAmazonItem =
        item.destinationType === 'amazon' ||
        (typeof item.url === 'string' && item.url.includes('amazon.'));
      if (!isAmazonItem) return item;
      const query =
        item.searchQuery ||
        item.title ||
        'Fitcamx 4K dash cam Toyota RAV4';
      const fallbackUrl = buildAmazonAffiliateUrl({
        query,
        market: isUs ? 'US' : 'CA',
      });
      const cleanItem = { ...item };
      delete cleanItem.asin;
      delete cleanItem.asin_ca;
      delete cleanItem.asin_us;
      if (typeof cleanItem.url === 'string' && cleanItem.url.includes('/dp/')) {
        cleanItem.url = fallbackUrl;
      }
      if (
        typeof cleanItem.destinationUrl === 'string' &&
        cleanItem.destinationUrl.includes('/dp/')
      ) {
        cleanItem.destinationUrl = fallbackUrl;
      }
      return cleanItem;
    });
  }, [items, isUs]);

  const sortedItems = sanitizedItems ? sortGearByPromotions(sanitizedItems) : undefined;

  const resolvedModelKey =
    !currentModel || currentModel === 'all'
      ? 'rav4'
      : resolveMapleTorqueModelKey(currentModel);
  const mapleTorqueOption =
    isCanadianMarket && resolvedModelKey
      ? MAPLETORQUE_FITMENT_ITEMS.find(
          (entry) => entry.modelKey === resolvedModelKey && entry.isPrimary
        ) ||
        MAPLETORQUE_FITMENT_ITEMS.find(
          (entry) => entry.modelKey === resolvedModelKey
        ) ||
        null
      : null;

  return (
    <div className="space-y-4">
      {mapleTorqueOption && (
        <div
          data-testid="mapletorque-top-carousel-card"
          className="rounded-xl border border-amber-500/40 bg-zinc-950/90 p-4 text-zinc-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className="text-[10px] font-bold py-0.5 px-2 border-amber-500/50 text-amber-300 bg-amber-950/60"
              >
                Sponsored · Canadian Retailer (ON)
              </Badge>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-700/50 text-emerald-300">
                <Layers className="h-3 w-3 shrink-0" />
                Priced in CAD · No Duties
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-bold text-white">
              Husky WeatherBeater Liners
            </h3>
            <p className="text-xs text-zinc-300">
              Exact-fit front, 2nd-row &amp; cargo liners shipped from Cambridge, ON.
            </p>
          </div>

          <Button
            asChild
            size="sm"
            variant="outline"
            className="h-9 px-4 text-xs font-bold border-amber-500/50 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 hover:text-amber-200 shrink-0 cursor-pointer"
          >
            <a
              href={mapleTorqueOption.href}
              target="_blank"
              rel="sponsored noopener noreferrer nofollow"
              onClick={(e) => {
                e.stopPropagation();
                const effectiveModel = currentModel === 'all' ? 'rav4' : currentModel;
                trackMapleTorqueGearClick({
                  accessoryId: mapleTorqueOption.slug,
                  model: effectiveModel,
                  placement: 'top_carousel',
                });
                if (!isAnalyticsOptedOut()) {
                  trackAffiliateClick({
                    accessory_id: mapleTorqueOption.slug,
                    placement: 'top_carousel',
                    model_context: effectiveModel || null,
                    target_url: mapleTorqueOption.href,
                  });
                }
              }}
            >
              <span>Check CAD Price &amp; Fitment →</span>
            </a>
          </Button>
        </div>
      )}

      <DeliveryPrepChecklist model={currentModel} items={sortedItems} {...props} />
    </div>
  );
}

export const GearSection = GearCarousel;
export const DayOneGearShelf = GearCarousel;
export {
  DeliveryPrepChecklist,
  injectActiveModelIntoQuery,
  getModelDisplayName,
  sortGearByPromotions,
  getCurrentPromoConfig,
};
export default GearCarousel;
