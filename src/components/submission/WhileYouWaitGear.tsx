'use client';

import React from 'react';
import Image from 'next/image';
import { ExternalLink, Shield, Cpu, Sparkles, ShieldCheck, Copy, Check } from 'lucide-react';
import { getAccessoriesForModel, AccessoryItem } from '@/data/accessories';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { trackAffiliateClick } from '@/lib/gear';
import {
  trackUserEvent,
  trackMuslogyGearClick,
  trackMapleTorqueGearClick,
  isAnalyticsOptedOut,
} from '@/lib/analytics';
import {
  MAPLETORQUE_FITMENT_ITEMS,
  resolveMapleTorqueModelKey,
  type MapleTorquePlacementItem,
} from '@/config/affiliates';
import { useMarket } from '@/context/MarketContext';
import { buildAmazonAffiliateUrl } from '@/lib/gear/affiliate';

export interface WhileYouWaitGearProps {
  modelName?: string | null;
  className?: string;
  popularityCounts?: Record<string, number>;
  placement?: string;
  isDeliveryDay?: boolean;
}

const CATEGORY_META: Record<
  AccessoryItem['category'],
  { label: string; icon: React.ComponentType<{ className?: string }>; colorClass: string }
> = {
  protection: {
    label: 'Protection',
    icon: Shield,
    colorClass: 'text-emerald-400 bg-emerald-950/60 border-emerald-800/50',
  },
  tech: {
    label: 'Tech',
    icon: Cpu,
    colorClass: 'text-sky-400 bg-sky-950/60 border-sky-800/50',
  },
  comfort: {
    label: 'Comfort',
    icon: Sparkles,
    colorClass: 'text-amber-400 bg-amber-950/60 border-amber-800/50',
  },
  care: {
    label: 'Care',
    icon: ShieldCheck,
    colorClass: 'text-purple-400 bg-purple-950/60 border-purple-800/50',
  },
};

export function getDayOneProtectionGear(modelName?: string | null): AccessoryItem[] {
  const cleanModel = modelName ? modelName.trim() : 'Toyota';
  const lower = cleanModel.toLowerCase();
  const isLexus = lower.includes('lexus') || lower.includes('gx') || lower.includes('tx') || lower.includes('nx') || lower.includes('rx');
  const brandPrefix = isLexus ? 'Lexus' : 'Toyota';
  const displayModel = cleanModel.replace(/^(Toyota|Lexus)\s+/i, '');

  const consoleTrayImg = lower.includes('sienna')
    ? '/assets/gear/muslogy-sienna-organizer.webp'
    : lower.includes('grand highlander') || lower.includes('grand-highlander')
    ? '/assets/gear/muslogy-grand-highlander-organizer.webp'
    : '/assets/gear/muslogy-rav4-organizer.webp';

  return [
    {
      id: 'tuxmat-floor-liners',
      title: `TuxMat Custom All-Weather Floor Liners (${cleanModel})`,
      category: 'protection',
      brand: 'TuxMat',
      description: 'Laser-measured maximum-coverage all-weather floor liners engineered for Canadian winter snow and slush.',
      estimatedPriceCad: isLexus ? '$280 – $340 CAD' : '$240 – $310 CAD',
      searchQuery: `TuxMat ${brandPrefix} ${displayModel} custom all weather floor mats liners`,
      url: buildAmazonAffiliateUrl({
        query: `TuxMat ${brandPrefix} ${displayModel} custom all weather floor mats liners`,
        market: 'CA',
      }),
      badge: 'Day-One Essential',
      imageUrl: '/assets/gear/tuxmat-floor-liners.webp',
      applicableModels: [cleanModel, 'universal'],
      destinationType: 'amazon',
    },
    {
      id: 'spigen-screen-protector',
      title: `Spigen GlasTR Tempered Glass Screen Protector (${cleanModel})`,
      category: 'protection',
      brand: 'Spigen',
      description: '9H tempered glass screen protector with oleophobic coating to prevent fingerprints and scratches.',
      estimatedPriceCad: isLexus ? '$32 – $38 CAD' : '$240 – $35 CAD',
      searchQuery: `Spigen tempered glass screen protector ${brandPrefix} ${displayModel}`,
      url: buildAmazonAffiliateUrl({
        query: `Spigen tempered glass screen protector ${brandPrefix} ${displayModel}`,
        market: 'CA',
      }),
      badge: 'Screen Glass',
      imageUrl: '/assets/gear/spigen-screen-protector.webp',
      applicableModels: [cleanModel, 'universal'],
      destinationType: 'amazon',
    },
    {
      id: 'muslogy-console-tray',
      title: `${isLexus ? 'Custom Fit' : 'Muslogy'} Center Console Organizer Tray (${cleanModel})`,
      category: 'comfort',
      brand: isLexus ? 'Lexus Gear' : 'Muslogy',
      description: 'Precision drop-in dual-tier console divider tray with textured non-slip silicone pads.',
      estimatedPriceCad: '$22 – $32 CAD',
      searchQuery: `Center console organizer tray ${brandPrefix} ${displayModel}`,
      url: buildAmazonAffiliateUrl({
        query: `Center console organizer tray ${brandPrefix} ${displayModel}`,
        market: 'CA',
      }),
      badge: 'Console Tray',
      imageUrl: consoleTrayImg,
      applicableModels: [cleanModel, 'universal'],
      destinationType: 'amazon',
    },
    {
      id: 'fitcamx-4k-dashcam',
      title: `FitcamX OEM-Integrated 4K Dashcam (${cleanModel})`,
      category: 'tech',
      brand: 'FitcamX',
      description: 'Stealth OEM-look 4K dashcam drawing power directly from the TSS mirror plug with zero exposed wires.',
      estimatedPriceCad: '$189 – $289 CAD',
      searchQuery: `Fitcamx dash cam Toyota ${cleanModel} OEM 4K`,
      url: buildAmazonAffiliateUrl({
        query: `Fitcamx dash cam Toyota ${cleanModel} OEM 4K`,
        market: 'CA',
      }),
      badge: 'Plug & Play 4K',
      imageUrl: '/assets/gear/fitcamx-rav4.webp',
      applicableModels: [cleanModel, 'universal'],
      destinationType: 'amazon',
    },
  ];
}

export function WhileYouWaitGear({
  modelName,
  className = '',
  popularityCounts,
  placement = 'while_you_wait',
  isDeliveryDay = false,
}: WhileYouWaitGearProps) {
  const [fetchedCounts, setFetchedCounts] = React.useState<Record<string, number>>({});
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const { market, isUs } = useMarket();
  const isCanadianMarket = market === 'CA' && !isUs;
  const mapleTorqueModelKey = React.useMemo(
    () => (!isDeliveryDay && isCanadianMarket ? resolveMapleTorqueModelKey(modelName) : null),
    [isDeliveryDay, isCanadianMarket, modelName]
  );
  const mapleTorqueOptions = React.useMemo(
    () =>
      mapleTorqueModelKey
        ? MAPLETORQUE_FITMENT_ITEMS.filter((item) => item.modelKey === mapleTorqueModelKey)
        : [],
    [mapleTorqueModelKey]
  );

  const handleMapleTorqueClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    option: MapleTorquePlacementItem
  ) => {
    e.stopPropagation();
    const effectivePlacement =
      placement || (isDeliveryDay ? 'delivery_congratulations' : 'while_you_wait');
    trackMapleTorqueGearClick({
      accessoryId: option.slug,
      model: modelName || option.modelKey,
      placement: effectivePlacement,
    });
    if (!isAnalyticsOptedOut()) {
      trackAffiliateClick({
        accessory_id: option.slug,
        placement: effectivePlacement,
        model_context: modelName || null,
        target_url: option.href,
      });
    }
  };

  const handleCopyCode = (code: string, id: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  React.useEffect(() => {
    if (popularityCounts || isDeliveryDay) return;
    let isMounted = true;
    fetch('/api/accessories/popular')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isMounted && data?.counts && typeof data.counts === 'object') {
          setFetchedCounts(data.counts);
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, [popularityCounts, isDeliveryDay]);

  const effectiveCounts = popularityCounts || fetchedCounts;
  const rawAccessories = React.useMemo(() => {
    if (isDeliveryDay) return [];
    return getAccessoriesForModel(modelName, effectiveCounts);
  }, [modelName, effectiveCounts, isDeliveryDay]);

  const accessories = React.useMemo(() => {
    if (isDeliveryDay) {
      return getDayOneProtectionGear(modelName);
    }

    const filtered = (rawAccessories || []).filter(
      (item) =>
        !/speaker|audio|amplifier|subwoofer|beat-sonic|tweeter/i.test(
          `${item.id} ${item.title} ${item.category}`
        )
    );

    if (!modelName) return filtered;

    const lower = modelName.toLowerCase();
    let priorityIds: string[] = [];

    if (lower.includes('rav4')) {
      priorityIds = [
        'all-weather-floor-liners',
        'muslogy-rav4-organizer',
        'muslogy-armrest-cover',
        '4k-front-rear-dash-cam',
      ];
    } else if (lower.includes('sienna')) {
      priorityIds = [
        'muslogy-sienna-organizer',
        'all-weather-floor-liners',
        '4k-front-rear-dash-cam',
      ];
    } else if (lower.includes('grand highlander') || lower.includes('grand-highlander')) {
      priorityIds = [
        'muslogy-grand-highlander-organizer',
        'all-weather-floor-liners',
        '4k-front-rear-dash-cam',
      ];
    }

    if (priorityIds.length === 0) return filtered;

    return [...filtered].sort((a, b) => {
      const idxA = priorityIds.indexOf(a.id);
      const idxB = priorityIds.indexOf(b.id);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return 0;
    });
  }, [rawAccessories, modelName]);

  if (!accessories || accessories.length === 0) {
    return null;
  }

  return (
    <div
      data-testid="while-you-wait-gear"
      className={
        isDeliveryDay
          ? `text-zinc-100 space-y-3 ${className}`
          : `rounded-xl bg-zinc-900/90 border border-zinc-800 p-3.5 sm:p-4 text-zinc-100 space-y-3 ${className}`
      }
    >
      {/* Module Header */}
      {!isDeliveryDay && (
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <h4 className="text-xs sm:text-sm font-semibold tracking-tight text-white flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-amber-400 shrink-0" />
              <span>While You Wait: Essential Delivery Day Gear</span>
            </h4>
            {modelName && (
              <span className="text-[10px] font-medium text-zinc-400 bg-zinc-800/80 px-2 py-0.5 rounded border border-zinc-700/60 shrink-0 hidden sm:inline">
                For {modelName}
              </span>
            )}
          </div>
          <p className="text-[11px] text-zinc-400 leading-relaxed">
            Recommended by fellow Canadian Toyota owners to protect and set up your new vehicle from day one.
          </p>
        </div>
      )}

      {/* Grid of Accessories */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {mapleTorqueOptions.length > 0 && (() => {
          const primaryOption =
            mapleTorqueOptions.find((option) => option.isPrimary) || mapleTorqueOptions[0];
          const secondaryOptions = mapleTorqueOptions.filter(
            (option) => option.slug !== primaryOption.slug
          );

          return (
            <div
              data-testid="mapletorque-sponsored-card"
              className="sm:col-span-2 flex flex-col justify-between bg-zinc-950/90 border border-amber-500/40 rounded-lg p-3 sm:p-3.5 hover:border-amber-400/60 transition-colors"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded border text-emerald-400 bg-emerald-950/60 border-emerald-800/50">
                    <Shield className="h-2.5 w-2.5" />
                    <span>Protection</span>
                  </span>
                  <Badge
                    variant="outline"
                    className="text-[9px] font-bold py-0 px-1.5 border-amber-500/50 text-amber-300 bg-amber-950/60"
                  >
                    Sponsored · Canadian Retailer (ON)
                  </Badge>
                </div>

                <div className="space-y-1">
                  <h5 className="text-xs sm:text-sm font-semibold text-zinc-100">
                    Husky WeatherBeater Custom Floor Liners
                  </h5>
                  <p className="text-[11px] text-emerald-300/90 font-medium">
                    Priced in CAD · No duties or brokerage · Ships from Cambridge, ON
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-800/80">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-zinc-200">
                      {primaryOption.fitmentLabel}
                    </span>
                    {secondaryOptions.map((option) => (
                      <a
                        key={option.slug}
                        href={option.href}
                        target="_blank"
                        rel="sponsored noopener noreferrer nofollow"
                        onClick={(e) => handleMapleTorqueClick(e, option)}
                        className="text-[10px] font-medium px-2 py-0.5 rounded bg-zinc-900/70 border border-zinc-800 text-amber-300 hover:border-amber-500/50 hover:text-amber-200 transition-colors"
                      >
                        {option.fitmentLabel} ↗
                      </a>
                    ))}
                  </div>

                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="h-7 px-2.5 text-[11px] gap-1 shrink-0 font-bold border-amber-500/50 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 hover:text-amber-200 cursor-pointer"
                  >
                    <a
                      href={primaryOption.href}
                      target="_blank"
                      rel="sponsored noopener noreferrer nofollow"
                      aria-label={`Check CAD Price & Fitment for ${primaryOption.fitmentLabel} on MapleTorque`}
                      onClick={(e) => handleMapleTorqueClick(e, primaryOption)}
                    >
                      <span>Check CAD Price &amp; Fitment →</span>
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          );
        })()}
        {accessories.map((item) => {
          const categoryMeta = CATEGORY_META[item.category] || CATEGORY_META.protection;
          const CategoryIcon = categoryMeta.icon;

          return (
            <div
              key={item.id}
              className="group flex flex-col justify-between bg-zinc-950/80 border border-zinc-800/90 rounded-lg p-2.5 sm:p-3 hover:border-zinc-700 transition-colors"
            >
              <div className="space-y-1.5">
                {/* Meta row: Category + Badge */}
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded border ${categoryMeta.colorClass}`}
                  >
                    <CategoryIcon className="h-2.5 w-2.5" />
                    <span>{categoryMeta.label}</span>
                  </span>

                  {item.badge && (
                    <Badge
                      variant="outline"
                      className={`text-[9px] font-medium py-0 px-1.5 ${
                        item.badge.includes('Partner') || item.badge.includes('2%')
                          ? 'border-amber-500/50 text-amber-300 bg-amber-950/60 font-bold'
                          : item.badge.includes('🔥')
                          ? 'border-amber-500/50 text-amber-300 bg-amber-950/60 font-semibold'
                          : item.badge === 'Community Top Pick'
                          ? 'border-emerald-500/50 text-emerald-300 bg-emerald-950/60 font-semibold'
                          : 'border-zinc-700 text-zinc-300 bg-zinc-900/80'
                      }`}
                    >
                      {item.badge}
                    </Badge>
                  )}
                </div>

                {/* Direct Partner 2% Discount Pill & Interactive Copy */}
                {item.destinationType === 'direct_partner' && (
                  <div className="flex items-center justify-between gap-1.5 px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-400 text-[10px] font-bold">
                    <span className="tracking-tight">
                      CODE: <span className="underline font-mono">{item.discountCode || 'Toyotawaits'}</span> (2% OFF)
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleCopyCode(item.discountCode || 'Toyotawaits', item.id);
                      }}
                      className="inline-flex items-center gap-1 uppercase text-[9px] font-bold text-amber-300 hover:text-amber-200 bg-amber-500/20 px-1.5 py-0.5 rounded cursor-pointer shrink-0"
                      title="Copy discount code"
                      aria-label={`Copy discount code ${item.discountCode || 'Toyotawaits'}`}
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="h-2.5 w-2.5 text-emerald-400 shrink-0" />
                          <span className="text-emerald-400">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-2.5 w-2.5 shrink-0" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* Visual Thumbnail + Title & Description */}
                <div className="flex items-start gap-2.5">
                  {item.imageUrl && (
                    <div className="relative w-14 h-14 sm:w-16 sm:h-16 shrink-0 rounded-md overflow-hidden bg-zinc-950/80 border border-zinc-800">
                      <Image
                        src={item.imageUrl}
                        alt={item.title}
                        fill
                        unoptimized
                        sizes="64px"
                        className="object-contain p-1"
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h5 className="text-xs font-semibold text-zinc-200 line-clamp-1 group-hover:text-white transition-colors">
                      {item.title}
                    </h5>
                    <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed mt-0.5">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Price & External Link Action */}
              <div className="flex items-center justify-between gap-2 pt-2.5 mt-2 border-t border-zinc-800/80">
                <span className="text-xs font-semibold text-emerald-400 truncate">
                  {item.estimatedPriceCad}
                </span>

                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className={
                    item.destinationType === 'direct_partner'
                      ? "h-6 px-2 text-[11px] gap-1 shrink-0 font-bold border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 cursor-pointer"
                      : "h-6 px-2 text-[11px] gap-1 shrink-0 font-medium border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-white cursor-pointer"
                  }
                >
                  <a
                    href={item.url}
                    target="_blank"
                    rel={isDeliveryDay || item.destinationType === 'direct_partner' ? "sponsored noopener noreferrer" : "noopener noreferrer"}
                    aria-label={`View ${item.title} on ${item.destinationType === 'direct_partner' ? 'Muslogy' : 'Amazon'}`}
                    onClick={() => {
                      trackUserEvent('affiliate_gear_clicked', {
                        accessoryId: item.id,
                        model: modelName || 'universal',
                        placement: placement || (isDeliveryDay ? 'delivery_congratulations' : 'while_you_wait'),
                      });
                      trackAffiliateClick({
                        accessory_id: item.id,
                        placement: (placement || (isDeliveryDay ? 'delivery_congratulations' : 'while_you_wait')) as any,
                        model_context: modelName || null,
                        target_url: item.url,
                      });
                      if (item.destinationType === 'direct_partner') {
                        trackMuslogyGearClick({
                          accessoryId: item.id,
                          channel: 'muslogy_direct',
                          placement: placement || (isDeliveryDay ? 'delivery_congratulations' : 'while_you_wait'),
                          model: modelName || 'universal',
                        });
                        handleCopyCode(item.discountCode || 'Toyotawaits', item.id);
                      }
                    }}
                  >
                    <span>{item.destinationType === 'direct_partner' ? 'Get 2% Off on Muslogy ↗' : 'View on Amazon'}</span>
                    {item.destinationType !== 'direct_partner' && <ExternalLink className="h-3 w-3 opacity-70" />}
                  </a>
                </Button>
              </div>
              {item.destinationType === 'direct_partner' && item.amazonFallbackQuery && (() => {
                const amazonFallbackUrl = buildAmazonAffiliateUrl({
                  query: item.amazonFallbackQuery,
                  market,
                });
                const effectivePlacement = placement || (isDeliveryDay ? 'delivery_congratulations' : 'while_you_wait');
                return (
                  <div className="flex justify-end mt-1">
                    <a
                      href={amazonFallbackUrl}
                      target="_blank"
                      rel="sponsored noopener noreferrer nofollow"
                      onClick={(e) => {
                        e.stopPropagation();
                        const amazonId = `${item.id}-amazon`;
                        trackMuslogyGearClick({
                          accessoryId: amazonId,
                          channel: 'amazon_prime_alt',
                          placement: effectivePlacement,
                          model: modelName || 'universal',
                        });
                        trackAffiliateClick({
                          accessory_id: amazonId,
                          placement: effectivePlacement as any,
                          model_context: modelName || null,
                          target_url: amazonFallbackUrl,
                        });
                      }}
                      className="text-[11px] text-neutral-400 hover:text-amber-400 underline-offset-2 hover:underline inline-flex items-center justify-center gap-1 transition-colors"
                    >
                      <span>or Check Prime Price on Amazon ↗</span>
                    </a>
                  </div>
                );
              })()}
            </div>
          );
        })}
      </div>

      {/* Compliance / Affiliate Note */}
      <div className="pt-1 text-center">
        <p className="text-[10px] text-zinc-500">
          Estimated prices in CAD. As an Amazon Associate, ToyotaWaits earns from qualifying purchases.
        </p>
      </div>
    </div>
  );
}

export default WhileYouWaitGear;
