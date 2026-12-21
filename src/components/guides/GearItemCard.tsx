'use client';

import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, ExternalLink, Layers, LayoutGrid, Shield, Camera, Armchair, Package, Sliders, Lightbulb, Wrench } from 'lucide-react';
import { useMarket } from '@/context/MarketContext';
import { buildAmazonAffiliateUrl } from '@/lib/gear/affiliate';

export type GearIllustrationType =
  | 'floor-mat'
  | 'console-tray'
  | 'screen-glass'
  | 'kick-mat'
  | 'dashcam'
  | 'bumper-guard'
  | 'faraday-pouch'
  | 'air-spring'
  | 'led-pods'
  | 'trailer-hitch';

export interface GearItemCardProps {
  rank: number;
  slug: string;
  badgeText: string;
  title: string;
  fitmentPill: string;
  priceEst?: string;
  bestFor: string;
  bullets: string[];
  imageUrl?: string;
  illustration: GearIllustrationType;
  asin?: string;
  searchQuery: string;
  destinationUrl?: string;
  isPartnerDeal?: boolean;
  ctaLabel?: string;
}

export interface QuickJumpItem {
  rank: number;
  label: string;
  icon: GearIllustrationType;
}

function getQuickJumpIcon(icon: GearIllustrationType) {
  const cls = 'h-3.5 w-3.5 text-amber-500 shrink-0';
  switch (icon) {
    case 'floor-mat':
      return <Layers className={cls} />;
    case 'console-tray':
      return <LayoutGrid className={cls} />;
    case 'screen-glass':
      return <Shield className={cls} />;
    case 'kick-mat':
      return <Armchair className={cls} />;
    case 'dashcam':
      return <Camera className={cls} />;
    case 'bumper-guard':
      return <Package className={cls} />;
    case 'faraday-pouch':
      return <Shield className={cls} />;
    case 'air-spring':
      return <Sliders className={cls} />;
    case 'led-pods':
      return <Lightbulb className={cls} />;
    case 'trailer-hitch':
      return <Wrench className={cls} />;
  }
}

function GearSvgIllustration({ type }: { type: GearIllustrationType }) {
  const stroke = 'currentColor';
  switch (type) {
    case 'floor-mat':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12 text-amber-500" aria-hidden="true">
          <path d="M14 10h24l12 10v34H14V10z" stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M22 20h16M22 28h20M22 36h20M22 44h16" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <rect x="18" y="14" width="6" height="4" rx="1" fill="currentColor" opacity="0.35" />
        </svg>
      );
    case 'console-tray':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12 text-amber-500" aria-hidden="true">
          <rect x="10" y="16" width="44" height="32" rx="4" stroke={stroke} strokeWidth="2.5" />
          <path d="M28 16v32M10 32h18" stroke={stroke} strokeWidth="2.2" />
          <circle cx="41" cy="25" r="4" stroke={stroke} strokeWidth="2" />
          <circle cx="41" cy="39" r="4" stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case 'screen-glass':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12 text-amber-500" aria-hidden="true">
          <rect x="8" y="16" width="48" height="32" rx="4" stroke={stroke} strokeWidth="2.5" />
          <path d="M16 40L28 24M24 40l10-13" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
          <path d="M46 21l3 3-3 3" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'kick-mat':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12 text-amber-500" aria-hidden="true">
          <path d="M20 10h24l4 40H16l4-40z" stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="22" y="18" width="20" height="10" rx="2" stroke={stroke} strokeWidth="2" />
          <path d="M21 35h22v10H21z" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'dashcam':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12 text-amber-500" aria-hidden="true">
          <path d="M12 20h40l-4 22H16L12 20z" stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="32" cy="31" r="7" stroke={stroke} strokeWidth="2.5" />
          <circle cx="32" cy="31" r="2.5" fill="currentColor" />
          <path d="M26 14h12v6H26z" stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case 'bumper-guard':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12 text-amber-500" aria-hidden="true">
          <path d="M8 26h48v12c0 3-3 6-6 6H14c-3 0-6-3-6-6V26z" stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M16 32h32M16 37h32" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
    case 'faraday-pouch':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12 text-amber-500" aria-hidden="true">
          <rect x="18" y="14" width="28" height="38" rx="4" stroke={stroke} strokeWidth="2.5" />
          <path d="M18 24l14 8 14-8" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M32 34l6 3v5c0 4-6 6-6 6s-6-2-6-6v-5l6-3z" stroke={stroke} strokeWidth="2" fill="currentColor" fillOpacity="0.15" />
        </svg>
      );
    case 'air-spring':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12 text-amber-500" aria-hidden="true">
          <rect x="20" y="12" width="24" height="40" rx="10" stroke={stroke} strokeWidth="2.5" />
          <path d="M16 22h32M16 32h32M16 42h32" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M32 6v6" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'led-pods':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12 text-amber-500" aria-hidden="true">
          <rect x="10" y="18" width="18" height="12" rx="3" stroke={stroke} strokeWidth="2.5" />
          <rect x="36" y="18" width="18" height="12" rx="3" stroke={stroke} strokeWidth="2.5" />
          <path d="M14 36l-4 10M19 36v11M24 36l4 10M40 36l-4 10M45 36v11M50 36l4 10" stroke={stroke} strokeWidth="2" strokeLinecap="round" opacity="0.75" />
        </svg>
      );
    case 'trailer-hitch':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12 text-amber-500" aria-hidden="true">
          <path d="M10 22h44v8H10z" stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="24" y="30" width="16" height="16" rx="2" stroke={stroke} strokeWidth="2.5" />
          <circle cx="32" cy="38" r="3" fill="currentColor" />
        </svg>
      );
  }
}

export function QuickJumpGrid({
  items,
  title = 'Quick-Jump Gear Index',
}: {
  items: QuickJumpItem[];
  title?: string;
}) {
  return (
    <nav
      aria-label={title}
      data-testid="quick-jump-grid"
      className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 p-4 space-y-2.5"
    >
      <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        {title}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
        {items.map((item) => (
          <a
            key={item.rank}
            href={`#item-${item.rank}`}
            className="flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/80 hover:border-amber-500/60 hover:bg-amber-500/5 px-3 py-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100 transition-colors"
          >
            {getQuickJumpIcon(item.icon)}
            <span className="truncate">
              {item.rank}. {item.label}
            </span>
          </a>
        ))}
      </div>
    </nav>
  );
}

export function GearItemCard({
  rank,
  slug,
  badgeText,
  title,
  fitmentPill,
  priceEst,
  bestFor,
  bullets,
  imageUrl,
  illustration,
  asin,
  searchQuery,
  destinationUrl,
  isPartnerDeal = false,
  ctaLabel,
}: GearItemCardProps) {
  const { market } = useMarket();
  const [imgFailed, setImgFailed] = useState(false);

  const href =
    isPartnerDeal && destinationUrl
      ? destinationUrl
      : buildAmazonAffiliateUrl({
          asin,
          searchQuery,
          market: market === 'US' ? 'US' : 'CA',
        });

  const rel = isPartnerDeal
    ? 'sponsored noopener noreferrer'
    : 'sponsored noopener noreferrer nofollow';

  const resolvedCta = ctaLabel || (isPartnerDeal ? 'Claim Partner Deal ↗' : 'View on Amazon ↗');

  return (
    <article
      id={`item-${rank}`}
      data-testid={`checklist-item-${slug}`}
      className="scroll-mt-24 rounded-2xl border border-border/80 bg-card p-3.5 sm:p-4 shadow-sm space-y-2.5"
    >
      {/* Card Header Row */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge className="bg-amber-500 text-zinc-950 font-bold text-[11px] hover:bg-amber-400">
            #{rank} &middot; {badgeText}
          </Badge>
          {priceEst && (
            <Badge variant="secondary" className="text-[11px] font-semibold">
              {priceEst}
            </Badge>
          )}
        </div>
        <h3 className="text-base sm:text-lg font-black tracking-tight text-zinc-950 dark:text-zinc-50 leading-snug">
          {title}
        </h3>
      </div>

      {/* Visual Thumbnail + Scannable Body */}
      <div className="flex flex-row gap-3 items-start">
        <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 overflow-hidden flex items-center justify-center">
          {imageUrl && !imgFailed ? (
            <img
              src={imageUrl}
              alt={title}
              className="w-full h-full object-contain p-1"
              loading="lazy"
              onError={() => setImgFailed(true)}
            />
          ) : (
            <GearSvgIllustration type={illustration} />
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-2 w-full">
          {/* 1. 1-line bold "Best For:" takeaway */}
          <p className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 leading-snug">
            <span className="text-amber-600 dark:text-amber-400">Best For:</span> {bestFor}
          </p>

          {/* 2. Max 2 concise bullet points */}
          <ul className="space-y-1 text-xs leading-snug text-zinc-600 dark:text-zinc-300">
            {bullets.slice(0, 2).map((bullet, idx) => (
              <li key={idx} className="flex items-start gap-1.5 leading-snug">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>

          {/* 3. Inline Footer Row: Fitment Pill + Compact CTA Button */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <Badge
              variant="outline"
              className="border-amber-500/30 text-amber-600 dark:text-amber-300 text-[11px] font-semibold"
            >
              {fitmentPill}
            </Badge>
            <a
              href={href}
              target="_blank"
              rel={rel}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs py-1.5 px-3 shadow-sm transition-colors"
            >
              <span>{resolvedCta}</span>
              <ExternalLink className="h-3 w-3 shrink-0" />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
