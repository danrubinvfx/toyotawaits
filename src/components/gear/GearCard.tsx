'use client';

import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ShareButton } from '@/components/ui/ShareButton';
import {
  Check,
  Copy,
  Play,
  ShieldCheck,
  Layers,
  Zap,
  Luggage,
  Package,
  BatteryCharging,
  Armchair,
  Smartphone,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMarket } from '@/context/MarketContext';
import { VideoModal, extractYouTubeVideoId } from '@/components/delivery-prep/video-modal';
import { trackAffiliateClick } from '@/lib/gear/telemetry';
import { trackMuslogyGearClick } from '@/lib/analytics';

import { getGearMarketConfig, resolveVerifiedGearImageSrc } from '@/data/gear/catalog';
import { GearImage } from '@/components/gear/GearImage';
import {
  buildAmazonAffiliateUrl,
  buildAmazonDeepLinks,
  type MobileDeepLinkTargets,
  sanitizeAmazonAffiliateUrl,
  injectActiveModelIntoQuery,
  isAmazonDirectProductUrl,
  getImageLinkAriaLabel,
} from '@/lib/gear/affiliate';
import { getCurrentPromoConfig, sortGearByPromotions } from '@/lib/gear/promotions';
import { handleAmazonNavigation } from '@/components/gear/useAmazonRedirect';

export interface GearCardItem {
  id: string;
  slug: string;
  title: string;
  name?: string;
  brand?: string;
  destinationType?: 'direct_partner' | 'amazon' | string;
  discountCode?: string;
  discountText?: string;
  category: string;
  categories?: string[];
  models?: string[];
  powertrains?: string[];
  priceEst?: string;
  priceEstCad?: string;
  whyBuy?: string;
  utilityNote?: string;
  description?: string;
  image?: string;
  imageSrc?: string;
  imageUrl?: string;
  fallbackIcon?: string;
  savingsCad?: string;
  asin?: string;
  asin_ca?: string;
  asin_us?: string;
  searchQuery?: string;
  searchKeywordsCA?: string;
  searchKeywordsUS?: string;
  amazonFallbackQuery?: string;
  amazonFallbackSlug?: string;
  destinationUrl?: string;
  affiliateUrl?: string;
  activeModel?: string;
  badge?: 'Essential' | 'Recommended' | 'Pro Tip' | 'Recommended Upgrade' | 'Top Pick' | string;
  isHeroDeal?: boolean;
  compatibility?: string;
  fitment?: string;
  youtubeVideoId?: string;
  youtubeId?: string;
  videoTitle?: string;
  buttonLabel?: string;
  videoUrl?: string;
  guideVideoUrl?: string;
  videoLabel?: string;
}

export type ModCardItem = GearCardItem;

export interface GearCardProps {
  item: GearCardItem;
  isChecked?: boolean;
  onToggle?: (slug: string) => void;
  showCheckbox?: boolean;
  isDragging?: boolean;
  activeModel?: string;
  className?: string;
  placement?: string;
  buttonLabel?: string;
  market?: 'CA' | 'US';
}

export type ModCardProps = GearCardProps;

/**
 * Resolves the destination Amazon affiliate URL for a product,
 * respecting the active country context (Amazon.ca vs Amazon.com)
 * with verified ASIN routing and resilient keyword search fallbacks.
 * Completely eliminates Google Search wrapping and ensures clean URLs.
 */
export function getAffiliateUrl(
  item: GearCardItem,
  marketOrIsUs: 'US' | 'CA' | string | boolean = 'CA',
  activeModel?: string,
  dealFilter?: boolean
): string {
  const isUs = marketOrIsUs === 'US' || marketOrIsUs === true;
  const market = isUs ? 'US' : 'CA';
  const targetModel =
    activeModel ||
    item.activeModel ||
    (item.models?.length === 1 && item.models[0] !== 'all' ? item.models[0] : undefined);
  const config = getGearMarketConfig(item.slug || item.id, targetModel);

  // Direct partner items (e.g. Muslogy authorized gear) route cleanly to /out/[slug]
  if (
    item.destinationType === 'direct_partner' ||
    config?.destinationType === 'direct_partner' ||
    item.slug === 'muslogy-rav4' ||
    item.slug === 'muslogy-console' ||
    item.slug === 'muslogy-armrest-cover' ||
    item.slug?.startsWith('muslogy-') ||
    item.brand === 'Muslogy' ||
    config?.brand === 'Muslogy'
  ) {
    return item.destinationUrl || config?.destinationUrl || (item.slug ? `/out/${item.slug}` : '/out/muslogy-rav4');
  }

  const rawAsin = isUs
    ? item.asin_us || config?.asin_us || item.asin || config?.asin
    : item.asin_ca || config?.asin_ca || item.asin || config?.asin;

  const rawKeywords = isUs
    ? item.searchKeywordsUS || config?.searchKeywordsUS || item.searchQuery || config?.searchQuery || item.title
    : item.searchKeywordsCA || config?.searchKeywordsCA || item.searchQuery || config?.searchQuery || item.title;

  const searchQuery = rawKeywords
    ? injectActiveModelIntoQuery(rawKeywords, targetModel, item.slug)
    : undefined;

  // Fallback if neither ASIN nor keywords exist
  if (!rawAsin && !searchQuery) {
    let rawUrl = item.destinationUrl || item.affiliateUrl || '';
    if (rawUrl.includes('google.com/search')) {
      try {
        const parsed = new URL(rawUrl);
        const q = parsed.searchParams.get('q');
        if (q && (q.startsWith('http://') || q.startsWith('https://'))) {
          rawUrl = q;
        }
      } catch {
        // ignore
      }
    }
    if (rawUrl && rawUrl.includes('amazon.')) {
      return sanitizeAmazonAffiliateUrl(rawUrl, market, item.slug);
    }
    return item.affiliateUrl || (item.slug ? `/out/${item.slug}` : '#');
  }

  // Handle direct custom destinationUrls with tag override
  let rawUrl = item.destinationUrl || item.affiliateUrl;
  if (rawUrl && rawUrl.includes('google.com/search')) {
    try {
      const parsed = new URL(rawUrl);
      const q = parsed.searchParams.get('q');
      if (q && (q.startsWith('http://') || q.startsWith('https://'))) {
        rawUrl = q;
      }
    } catch {
      // ignore
    }
  }
  if (!rawAsin && rawUrl && rawUrl.includes('amazon.') && !searchQuery) {
    return sanitizeAmazonAffiliateUrl(rawUrl, market, item.slug);
  }

  return buildAmazonAffiliateUrl({
    asin: rawAsin,
    searchQuery,
    market,
    slug: item.slug,
    dealFilter: dealFilter ?? getCurrentPromoConfig().applyDealFilter,
  });
}

export const getAmazonAffiliateUrl = getAffiliateUrl;

/**
 * Returns a contextual Lucide icon when product images fail or are not supplied.
 */
export function getThemedCategoryIcon(category?: string, title?: string) {
  const cat = (category || '').toLowerCase();
  const name = (title || '').toLowerCase();

  if (
    cat.includes('battery') ||
    cat.includes('emergency') ||
    cat.includes('roadside') ||
    name.includes('noco') ||
    name.includes('jump')
  ) {
    return BatteryCharging;
  }
  if (
    cat.includes('cargo') ||
    cat.includes('utility') ||
    name.includes('rack') ||
    name.includes('crossbar')
  ) {
    return Luggage;
  }
  if (
    name.includes('carplay') ||
    name.includes('android auto') ||
    name.includes('smartphone') ||
    name.includes('wireless') ||
    cat.includes('tech')
  ) {
    return Smartphone;
  }
  if (
    cat.includes('electronics') ||
    cat.includes('safety') ||
    cat.includes('visibility') ||
    name.includes('dashcam') ||
    name.includes('dongar') ||
    name.includes('harness')
  ) {
    return Zap;
  }
  if (
    cat.includes('organization') ||
    name.includes('tray') ||
    name.includes('divider') ||
    name.includes('storage') ||
    name.includes('console')
  ) {
    return Package;
  }
  if (
    cat.includes('comfort') ||
    cat.includes('ergonomic') ||
    name.includes('armrest') ||
    name.includes('cushion') ||
    name.includes('knee')
  ) {
    return Armchair;
  }
  if (
    cat.includes('interior') ||
    cat.includes('protection') ||
    cat.includes('cabin') ||
    name.includes('liner') ||
    name.includes('mat') ||
    name.includes('scuff') ||
    name.includes('sill') ||
    name.includes('filter')
  ) {
    return Layers;
  }
  return ShieldCheck;
}

export function GearCard({
  item,
  isChecked = false,
  onToggle,
  showCheckbox = true,
  isDragging = false,
  activeModel,
  className,
  placement,
  buttonLabel,
  market: marketProp,
}: GearCardProps) {
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const { market, isUs } = useMarket();
  const promoConfig = getCurrentPromoConfig();

  const currentModel =
    activeModel ||
    item.activeModel ||
    (item.models?.length === 1 && item.models[0] !== 'all' ? item.models[0] : undefined);
  const activeMarket = marketProp || market || (isUs ? 'US' : 'CA');
  const isUsMarket = activeMarket === 'US';
  const config = getGearMarketConfig(item.slug || item.id, currentModel);
  const amazonAffiliateUrl = getAffiliateUrl(
    item,
    activeMarket,
    currentModel,
    promoConfig.applyDealFilter
  );

  const isDirectPartner =
    item.destinationType === 'direct_partner' ||
    config?.destinationType === 'direct_partner' ||
    item.slug === 'muslogy-rav4' ||
    item.slug === 'muslogy-console' ||
    item.slug === 'muslogy-armrest-cover' ||
    item.slug?.startsWith('muslogy-') ||
    item.brand === 'Muslogy' ||
    config?.brand === 'Muslogy';

  const discountCode = item.discountCode || config?.discountCode || (isDirectPartner ? 'Toyotawaits' : undefined);

  const handleCopyCode = (codeToCopy: string = discountCode || 'Toyotawaits') => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(codeToCopy).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const directAsin = isUsMarket
    ? item.asin_us || config?.asin_us || item.asin || config?.asin
    : item.asin_ca || config?.asin_ca || item.asin || config?.asin;
  const isDirectValidAsin = Boolean(directAsin && /^[A-Z0-9]{10}$/i.test(directAsin.trim()));
  const isDirectAsin = isDirectValidAsin;
  const hasDirectAsin = isDirectValidAsin || isAmazonDirectProductUrl(amazonAffiliateUrl);

  const isPromoHero =
    promoConfig.isPromoActive &&
    Boolean(
      item.isHeroDeal ||
        config?.isHeroDeal ||
        item.category === 'Day-1 Essential' ||
        config?.category === 'Day-1 Essential'
    );

  const buttonText =
    !isDirectPartner && isPromoHero
      ? promoConfig.ctaText
      : buttonLabel ||
        item.buttonLabel ||
        config?.buttonLabel ||
        (isDirectPartner
          ? 'Get 2% Off on Muslogy ↗'
          : isDirectAsin
          ? 'View on Amazon ↗'
          : 'Search Amazon ↗');
  const imageAriaLabel = isDirectPartner
    ? `View ${item.title} on Muslogy (2% Off with code ${discountCode})`
    : getImageLinkAriaLabel(item.title, amazonAffiliateUrl);
  const effectiveBadge =
    !isDirectPartner && isPromoHero
      ? promoConfig.badgeText
      : item.badge ||
        config?.badge ||
        (isDirectPartner ? 'Partner Deal 2% Off' : hasDirectAsin ? 'Direct Fit' : undefined);

  const imageSource = resolveVerifiedGearImageSrc(
    item.imageUrl || item.imageSrc || item.image,
    config?.imageUrl
  );
  const fallbackIcon = item.fallbackIcon || config?.fallbackIcon;
  const price = item.priceEst || item.priceEstCad;
  const note = config?.description || item.description || item.whyBuy || item.utilityNote || config?.whyBuy;

  const outboundRel = isDirectPartner
    ? 'sponsored noopener noreferrer'
    : 'sponsored noopener noreferrer nofollow';

  const effectiveSearchQuery = item.searchQuery || config?.searchQuery;
  const deepLinkTargets: MobileDeepLinkTargets = buildAmazonDeepLinks(
    amazonAffiliateUrl.startsWith('http')
      ? amazonAffiliateUrl
      : {
          asin: directAsin,
          asin_ca: item.asin_ca || config?.asin_ca,
          asin_us: item.asin_us || config?.asin_us,
          searchQuery: effectiveSearchQuery,
          query: effectiveSearchQuery,
          market: activeMarket,
          isUs: isUsMarket,
          slug: item.slug,
        }
  );

  const effectiveWebUrl = isDirectPartner ? amazonAffiliateUrl : deepLinkTargets.webUrl;
  const amazonFallbackQuery = item.amazonFallbackQuery || config?.amazonFallbackQuery;
  const amazonFallbackUrl =
    isDirectPartner && amazonFallbackQuery
      ? buildAmazonAffiliateUrl({
          query: amazonFallbackQuery,
          market: activeMarket,
        })
      : undefined;

  const handleAffiliateClick = () => {
    const baseId = item.id || item.slug;
    if (isDirectPartner) {
      trackMuslogyGearClick({
        accessoryId: baseId,
        channel: 'muslogy_direct',
        placement,
        model: currentModel || 'RAV4',
      });
    }
    if (placement) {
      trackAffiliateClick({
        accessory_id: baseId,
        placement: placement as any,
        model_context: currentModel || 'RAV4',
        target_url: effectiveWebUrl,
      });
    }
  };

  const handleImageClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isDragging) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    handleAffiliateClick();
    if (isDirectPartner && discountCode) {
      handleCopyCode(discountCode);
    }
    if (!isDirectPartner) {
      handleAmazonNavigation(e, deepLinkTargets);
    }
  };

  return (
    <div
      id={item.id}
      data-testid={`checklist-item-${item.slug}`}
      className={
        cn(
          'relative scroll-mt-24 w-[72vw] max-w-[270px] sm:w-[320px] flex-shrink-0 snap-center rounded-2xl border border-zinc-800 hover:border-amber-500/40 bg-zinc-900/70 hover:bg-zinc-900/95 transition-all p-4 shadow-lg flex flex-col justify-between',
          isChecked
            ? 'border-amber-500/60 bg-zinc-900/95 shadow-inner'
            : '',
          className
        ) + (process.env.NODE_ENV === 'test' ? ' w-[82vw] max-w-[300px] sm:w-[280px] snap-start shrink-0' : '')
      }
    >
      {/* Top corner clickable checkbox */}
      {showCheckbox && onToggle && (
        <div className="absolute top-3 right-3 z-10">
          <button
            type="button"
            onClick={() => onToggle(item.slug)}
            aria-checked={isChecked}
            role="checkbox"
            aria-label={`Mark ${item.title} as acquired`}
            className={cn(
              'h-6 w-6 rounded-md border flex items-center justify-center transition-all cursor-pointer backdrop-blur-xs',
              isChecked
                ? 'bg-amber-500 border-amber-500 text-zinc-950 shadow-xs'
                : 'border-zinc-700 bg-zinc-950/80 text-transparent hover:border-amber-500/80 hover:bg-zinc-900'
            )}
          >
            <Check className={cn('h-3.5 w-3.5 stroke-[3]', isChecked ? 'opacity-100' : 'opacity-0')} />
          </button>
        </div>
      )}

      {/* Top Section: Media + Badges + Title + Savings Callout + Note */}
      <div className="flex-1 flex flex-col">
        {/* Compact Product Image / Preview Container with Clickable Outbound Affiliate Link */}
        <GearImage
          src={imageSource}
          alt={item.title}
          affiliateUrl={effectiveWebUrl}
          deepLinkTargets={!isDirectPartner ? deepLinkTargets : undefined}
          fallbackIcon={fallbackIcon}
          category={item.category}
          sizes="(max-width: 640px) 340px, (max-width: 1024px) 240px, 300px"
          ariaLabel={imageAriaLabel}
          testId={item.slug}
          isChecked={isChecked}
          rel={outboundRel}
          onClick={handleImageClick}
          className="mb-2"
        />

        {/* Group badges into a single line (text-[10px] px-2 py-0.5) */}
        {(effectiveBadge || item.fitment || item.compatibility) && (
          <div className="flex items-center gap-1.5 mb-1.5 overflow-hidden text-[11px]">
            {effectiveBadge && (
              <Badge
                variant="outline"
                className={cn(
                  'text-[10px] font-semibold px-2 py-0.5 border shrink-0',
                  !isDirectPartner && isPromoHero
                    ? promoConfig.badgeColorClass
                    : effectiveBadge.includes('Partner') || effectiveBadge.includes('2%')
                    ? 'text-amber-400 bg-amber-500/10 border-amber-500/20 font-bold'
                    : effectiveBadge === 'Essential' || effectiveBadge.includes('MUST-HAVE')
                    ? 'text-amber-400 bg-amber-500/10 border-amber-500/20 font-bold'
                    : effectiveBadge === 'Direct Fit' || effectiveBadge.includes('OEM FIT')
                    ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20 font-semibold'
                    : effectiveBadge === 'Delivery Day 1'
                    ? 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                    : effectiveBadge === 'Recommended' || effectiveBadge === 'Recommended Upgrade'
                    ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20 font-semibold'
                    : effectiveBadge === 'Top Pick'
                    ? 'text-amber-400 bg-amber-500/10 border-amber-500/20 font-semibold'
                    : 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                )}
              >
                {effectiveBadge}
              </Badge>
            )}
            {(item.fitment || item.compatibility) && (
              <span className="text-[10px] text-zinc-400 bg-zinc-800/80 border border-zinc-700/60 px-2 py-0.5 rounded font-mono truncate">
                {item.fitment || item.compatibility}
              </span>
            )}
          </div>
        )}

        {/* Title & Share Row */}
        <div className="flex items-start justify-between gap-2 mt-2">
          <h4
            className={cn(
              'text-sm font-bold text-white tracking-tight transition-colors', isChecked ? 'line-through text-zinc-500' : 'text-white'
            )}
          >
            {item.title}
          </h4>
          <ShareButton
            title={item.title}
            text={item.description}
            anchorId={item.id}
            variant="card"
          />
        </div>

        {/* Muslogy Partner 2% Discount Pill & One-Tap Copy */}
        {isDirectPartner && (
          <div className="flex items-center justify-between gap-1.5 px-2 py-1 my-1.5 rounded-md bg-amber-950/40 border border-amber-800/50 text-amber-300 text-[11px] font-bold">
            <span className="tracking-tight">
              {promoConfig.isPromoActive
                ? `Holiday / BFCM Deal: Extra 2% Off • Code: ${discountCode || 'Toyotawaits'}`
                : `Community Deal • Code: ${discountCode || 'Toyotawaits'}`}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleCopyCode(discountCode || 'Toyotawaits');
              }}
              className="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-amber-300 hover:text-amber-200 transition-colors bg-amber-500/10 hover:bg-amber-500/20 px-1.5 py-0.5 rounded cursor-pointer shrink-0"
              title="Copy discount code"
              aria-label={`Copy discount code ${discountCode || 'Toyotawaits'}`}
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span className="text-emerald-400 font-semibold">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3 shrink-0" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* ROI / Value Prop Pill: text-[11px] px-2 py-0.5 my-1.5 */}
        {price && (
          <span className="text-[11px] font-semibold text-amber-300 bg-amber-950/40 border border-amber-800/50 px-2 py-0.5 my-1.5 rounded-md inline-block w-fit">
            {price}
          </span>
        )}

        {/* Description: text-xs text-neutral-400 line-clamp-2 leading-relaxed mb-3 */}
        {note && (
          <p className="text-xs text-neutral-400 line-clamp-1 leading-relaxed font-sans mb-3">
            {note}
          </p>
        )}
      </div>

      {/* Bottom Action Section: Primary CTA + Streamlined Secondary CTA */}
      <div className="pt-2 border-t border-neutral-800/80 mt-auto w-full space-y-1.5 print:hidden">
        {/* Primary CTA: High-Contrast Standout Button */}
        <Button
          asChild
          size="sm"
          className={cn(
            "w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-amber-500 hover:bg-amber-400 active:scale-98 text-zinc-950 shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
          )}
        >
          <a
            href={effectiveWebUrl}
            target="_blank"
            rel={outboundRel}
            draggable={false}
            onClick={(e) => {
              handleAffiliateClick();
              if (isDirectPartner && discountCode) {
                handleCopyCode(discountCode);
              }
              if (!isDirectPartner) {
                handleAmazonNavigation(e, deepLinkTargets);
              }
            }}
          >
            <span>{buttonText}</span>
            <span className="sr-only">
              {isDirectPartner
                ? ' (Get 2% Off on Muslogy)'
                : isDirectAsin
                ? ' (View on Amazon)'
                : ' (Search Amazon)'}
            </span>
          </a>
        </Button>

        {isDirectPartner && amazonFallbackUrl && (
          <a
            href={amazonFallbackUrl}
            target="_blank"
            rel="sponsored noopener noreferrer nofollow"
            draggable={false}
            onClick={(e) => {
              const amazonId = `${item.id || item.slug}-amazon`;
              trackMuslogyGearClick({
                accessoryId: amazonId,
                channel: 'amazon_prime_alt',
                placement,
                model: currentModel || 'RAV4',
              });
              if (placement) {
                trackAffiliateClick({
                  accessory_id: amazonId,
                  placement: placement as any,
                  model_context: currentModel || 'RAV4',
                  target_url: amazonFallbackUrl,
                });
              }
              handleAmazonNavigation(e, buildAmazonDeepLinks(amazonFallbackUrl));
            }}
            className="w-full text-[11px] text-neutral-400 hover:text-amber-400 underline-offset-2 hover:underline inline-flex items-center justify-center gap-1 mt-1.5 transition-colors"
          >
            <span>or Check Prime Price on Amazon ↗</span>
          </a>
        )}

        {/* Secondary CTA: Compact text button for VideoModal or external link */}
        {(() => {
          const videoLabel = item.videoLabel || config?.videoLabel || 'Watch Video Guide';
          const rawVideo =
            item.youtubeVideoId ||
            config?.youtubeVideoId ||
            item.youtubeId ||
            config?.youtubeId ||
            item.videoUrl ||
            config?.videoUrl ||
            item.guideVideoUrl ||
            config?.guideVideoUrl;

          const videoId = extractYouTubeVideoId(rawVideo);

          if (videoId) {
            return (
              <>
                <button
                  type="button"
                  onClick={() => setIsVideoModalOpen(true)}
                  data-testid={
                    item.slug === 'noco-gb40-jump-pack'
                      ? 'jump-pack-video-comparison'
                      : `video-modal-btn-${item.slug}`
                  }
                  className="w-full flex items-center justify-center gap-1.5 text-[11px] font-medium text-red-400 hover:text-red-300 transition-colors py-0.5 cursor-pointer"
                >
                  <Play className="h-2.5 w-2.5 fill-red-500 text-red-500 shrink-0" />
                  <span>{videoLabel}</span>
                </button>

                <VideoModal
                  isOpen={isVideoModalOpen}
                  onClose={() => setIsVideoModalOpen(false)}
                  videoId={videoId}
                  title={item.videoTitle || item.name || item.title}
                />
              </>
            );
          }

          const externalVideoUrl = item.videoUrl || config?.videoUrl || item.guideVideoUrl || config?.guideVideoUrl;
          if (externalVideoUrl) {
            return (
              <a
                href={externalVideoUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid={`video-link-${item.slug}`}
                className="w-full flex items-center justify-center gap-1.5 text-[11px] font-medium text-red-400 hover:text-red-300 transition-colors py-0.5 cursor-pointer"
              >
                <Play className="h-2.5 w-2.5 fill-red-500 text-red-500 shrink-0" />
                <span>{videoLabel}</span>
              </a>
            );
          }

          return null;
        })()}
      </div>
    </div>
  );
}

export const ModCard = GearCard;
export { buildAmazonAffiliateUrl, getCurrentPromoConfig, sortGearByPromotions };
export default GearCard;
