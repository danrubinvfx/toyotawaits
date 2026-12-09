import React, { Suspense } from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { BackButton } from '@/components/common/back-button';
import { ShareButton } from '@/components/ui/ShareButton';
import { GuideDisclaimer } from '@/components/common/GuideDisclaimer';
import { Badge } from '@/components/ui/badge';
import { QuickJumpGrid, type QuickJumpItem } from '@/components/guides/GearItemCard';
import { SeasonalDealBanner } from '@/components/monetization/SeasonalDealBanner';
import { getRequestMarketMetadata } from '@/lib/seo/host-metadata';
import { buildAmazonAffiliateUrl } from '@/lib/gear/affiliate';
import {
  Car,
  ShieldCheck,
  Package,
  CheckCircle2,
  ArrowRight,
  HelpCircle,
  Wrench,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react';

export const dynamic = 'force-dynamic';
export const { instant } = { instant: false };

const CANONICAL_URL = 'https://www.toyotawaits.ca/guides/toyota-corolla-must-have-accessories';
const PAGE_TITLE =
  'Top 8 Must-Have Toyota Corolla & Corolla Cross Accessories (2019–2027) | ToyotaWaits';
const PAGE_DESCRIPTION =
  'Community-vetted delivery day gear and must-have accessories for 2019–2027 Toyota Corolla Sedan, Hatchback, Hybrid & Corolla Cross owners. Floor liners, TSS dashcams, screen protectors, and console trays.';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    alternates: {
      canonical: CANONICAL_URL,
    },
    openGraph: {
      title: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      url: CANONICAL_URL,
      siteName: 'ToyotaWaits.ca',
      locale: 'en_CA',
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
    },
  };
}

const corollaFaqData = [
  {
    question: 'Do Toyota Corolla Sedan/Hatchback accessories fit the Corolla Cross?',
    answer:
      'No. While they share a nameplate, the Corolla Sedan/Hatchback (E210) and the Corolla Cross SUV have completely different floorpans, cargo dimensions, windshield mirror housings, and console layouts. Always verify whether an accessory is cut for the Sedan/Hatch or the Corolla Cross before ordering.',
  },
  {
    question: 'What are the best all-weather floor mats for a Toyota Corolla or Corolla Cross?',
    answer:
      'Custom high-wall TPE liners like TuxMat or WeatherTech provide full dead-pedal coverage and high sidewalls to trap winter salt and slush—just make sure to select the exact trim variant (Sedan vs. Hatchback, and Corolla Cross FWD vs. AWD/Hybrid due to rear floor height differences).',
  },
  {
    question: 'How do I install a dashcam in a Toyota Corolla or Corolla Cross without dangling wires?',
    answer:
      'Use a plug-and-play OEM-housing dashcam like FitcamX (or a Dongar mirror-tap adapter) that draws power directly from the Toyota Safety Sense (TSS 2.0 / TSS 3.0) rearview mirror harness—verify your mirror cover shape and Sedan/Hatch vs. Corolla Cross fitment first.',
  },
];

const structuredFaqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: corollaFaqData.map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: faq.answer,
    },
  })),
};

const structuredArticleSchema = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: 'Top 8 Must-Have Toyota Corolla & Corolla Cross Accessories (2019–2027)',
  description: PAGE_DESCRIPTION,
  author: {
    '@type': 'Organization',
    name: 'ToyotaWaits Editorial Team',
    url: 'https://www.toyotawaits.ca',
  },
  publisher: {
    '@type': 'Organization',
    name: 'ToyotaWaits.ca',
    logo: {
      '@type': 'ImageObject',
      url: 'https://www.toyotawaits.ca/assets/icons/favicon-512x512.png',
    },
  },
  mainEntityOfPage: CANONICAL_URL,
};

const quickJumpItems: QuickJumpItem[] = [
  { rank: 1, label: 'Floor Liners', icon: 'floor-mat' },
  { rank: 2, label: '4K Dashcam', icon: 'dashcam' },
  { rank: 3, label: 'Screen Glass', icon: 'screen-glass' },
  { rank: 4, label: 'Console Tray', icon: 'console-tray' },
  { rank: 5, label: 'Cargo Liner', icon: 'bumper-guard' },
  { rank: 6, label: 'Cup Liners', icon: 'console-tray' },
  { rank: 7, label: 'Sunshade', icon: 'screen-glass' },
  { rank: 8, label: 'Faraday Pouch', icon: 'faraday-pouch' },
];

interface CorollaChecklistItem {
  rank: number;
  slug: string;
  category: string;
  badgeText: string;
  title: string;
  fitmentNote: string;
  bestFor: string;
  bullets: string[];
  imageUrl?: string;
  svgKind?: 'cargo-liner' | 'cup-liner' | 'sunshade';
  searchQuery: string;
  secondarySearchQuery?: string;
  secondaryLabel?: string;
}

const COROLLA_ESSENTIALS: CorollaChecklistItem[] = [
  {
    rank: 1,
    slug: 'tuxmat-corolla-floor-liners',
    category: 'Floor Protection',
    badgeText: 'Direct Fit (2019–2027)',
    title: 'TuxMat / Custom High-Wall All-Weather Floor Liners (Corolla E210 & Corolla Cross)',
    fitmentNote:
      'Specify Sedan vs. Hatchback vs. Corolla Cross (note AWD/Hybrid raised rear cargo floor).',
    bestFor: 'Full dead-pedal & high-sidewall salt, slush, and gravel defense from day one.',
    bullets: [
      'Covers the left-foot dead pedal and carpeted sill walls that OEM rubber mats leave exposed.',
      'Select exact body style: Corolla Sedan, Corolla Hatchback, or Corolla Cross (FWD vs. AWD/Hybrid).',
    ],
    imageUrl: '/assets/gear/tuxmat-floor-liners.webp',
    searchQuery: 'TuxMat Toyota Corolla all weather floor mats',
    secondarySearchQuery: 'TuxMat Toyota Corolla Cross all weather floor mats',
    secondaryLabel: 'Shop Corolla Cross TuxMat',
  },
  {
    rank: 2,
    slug: 'fitcamx-corolla-dashcam',
    category: 'Tech & Security',
    badgeText: 'Zero Wire Splicing',
    title: 'FitcamX 4K OEM-Look Integrated Dashcam (TSS Mirror Plug & Play)',
    fitmentNote:
      'Integrates cleanly into the factory TSS rearview mirror housing; select E210 Corolla vs. Corolla Cross housing variant.',
    bestFor: 'Stealth 4K collision & parking evidence with zero dangling USB cords.',
    bullets: [
      'Taps power directly from the Toyota Safety Sense (TSS 2.0 / TSS 3.0) mirror harness.',
      'Preserves factory warranty with zero fuse-box tapping or permanent wiring changes.',
    ],
    imageUrl: '/assets/gear/fitcamx-rav4.webp',
    searchQuery: 'Fitcamx 4K dash cam Toyota Corolla',
  },
  {
    rank: 3,
    slug: 'spigen-corolla-screen-protector',
    category: 'Display Care',
    badgeText: 'Anti-Fingerprint',
    title: 'Spigen 9H Tempered Glass Infotainment Screen Protector (8" & 10.5" Multimedia)',
    fitmentNote:
      'Covers both the standard 8.0" and upgraded 10.5" Toyota Audio Multimedia touchscreens across 2023–2027 Corolla and Corolla Cross trims.',
    bestFor: 'Preventing micro-scratches, glare, and oil smudges on the matte/glossy center screen.',
    bullets: [
      'Includes an alignment frame for bubble-free installation right in the dealer delivery bay.',
      'Confirm whether your trim carries the 8.0" display or the 10.5" Toyota Audio Multimedia screen.',
    ],
    imageUrl: '/assets/gear/spigen-screen-protector.webp',
    searchQuery: 'Spigen tempered glass screen protector Toyota Corolla 8 inch 10.5',
  },
  {
    rank: 4,
    slug: 'corolla-console-organizer-tray',
    category: 'Interior Organization',
    badgeText: 'Delivery Day 1',
    title: 'Custom-Fit Center Console Drop-In Organizer Tray',
    fitmentNote:
      'Turns the deep, open armrest bin into a two-tier tray for sunglasses, coins, and charging cables (verify Corolla E210 vs. Corolla Cross console).',
    bestFor: 'Stopping small daily items from burying themselves at the bottom of the armrest bin.',
    bullets: [
      'Includes removable non-slip silicone pads to eliminate coin and key rattle on rough pavement.',
      'Leaves a clean pass-through cutout for 12V / USB-C charging cables.',
    ],
    imageUrl: '/assets/gear/console-tray-organizer.webp',
    searchQuery: 'Toyota Corolla center console organizer tray',
  },
  {
    rank: 5,
    slug: 'corolla-cargo-liner-seatback',
    category: 'Cargo & Utility',
    badgeText: 'Spill & Pet Shield',
    title: 'Heavy-Duty Trunk / Cargo Liner & Rear Seatback Protector',
    fitmentNote:
      'Essential for Corolla Hatchback and Corolla Cross owners hauling strollers, sports gear, or groceries.',
    bestFor: 'Protecting carpeted seatbacks and cargo floors from wet boots, mud, and pet hair.',
    bullets: [
      'Raised perimeter lip contains melted snow, coffee spills, and muddy sports gear.',
      'Split rear seatback mats fold independently with the 60/40 rear bench.',
    ],
    svgKind: 'cargo-liner',
    searchQuery: 'Toyota Corolla Cross cargo liner backrest protector',
  },
  {
    rank: 6,
    slug: 'corolla-cup-holder-liners',
    category: 'Cabin Preservation',
    badgeText: 'Easy-Rinse',
    title: 'Silicone Cup-Holder & Door-Pocket Liner Set',
    fitmentNote:
      'Stops keys and bottles from rattling in hard door pockets and lifts out for sink rinsing after coffee spills.',
    bestFor: 'Keeping hard plastic door bins and cup wells quiet, scratch-free, and easy to wash.',
    bullets: [
      'Pull-tab design lifts out in seconds for warm-water sink rinsing.',
      'Verify Sedan/Hatchback vs. Corolla Cross pocket shapes before checkout.',
    ],
    svgKind: 'cup-liner',
    searchQuery: 'Toyota Corolla custom fit cup holder door pocket liner inserts',
  },
  {
    rank: 7,
    slug: 'corolla-foldable-sunshade',
    category: 'Interior Protection',
    badgeText: 'UV & Heat Shield',
    title: 'Custom-Fit Foldable Windshield Sunshade',
    fitmentNote:
      'Precision-cut around the TSS camera housing to keep the dash and touchscreen cool in summer.',
    bestFor: 'Preventing dash UV fade and extreme cabin heat buildup during outdoor parking.',
    bullets: [
      'Contoured cutout wraps cleanly around the Toyota Safety Sense forward camera shroud.',
      'Folds flat into a compact storage pouch that tucks beside the front seat or in the door pocket.',
    ],
    svgKind: 'sunshade',
    searchQuery: 'Toyota Corolla custom fit foldable windshield sun shade',
  },
  {
    rank: 8,
    slug: 'ticonn-faraday-pouch',
    category: 'Anti-Theft Security',
    badgeText: 'Relay Theft Protection',
    title: 'TICONN RFID Faraday Key Fob Signal-Blocker Pouches (2-Pack)',
    fitmentNote:
      'Blocks smart-key relay amplification on push-to-start Corolla and Corolla Cross trims at home and in public.',
    bestFor: 'Overnight relay-attack defense for Smart Key fobs parked in driveways or condos.',
    bullets: [
      'Dual-layer shielding blocks 100% of key fob RF signals when stored inside the inner pocket.',
      '2-pack covers both your primary and spare Toyota smart keys from delivery day.',
    ],
    imageUrl: '/assets/gear/faraday-pouch.webp',
    searchQuery: 'TICONN Faraday bag for key fob',
  },
];

function ChecklistSvgThumbnail({ kind }: { kind: 'cargo-liner' | 'cup-liner' | 'sunshade' }) {
  if (kind === 'cargo-liner') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12 text-amber-500" aria-hidden="true">
        <path
          d="M12 16h40l4 32H8l4-32z"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M16 26h32M14 36h36"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (kind === 'cup-liner') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12 text-amber-500" aria-hidden="true">
        <circle cx="23" cy="32" r="10" stroke="currentColor" strokeWidth="2.5" />
        <circle cx="43" cy="32" r="10" stroke="currentColor" strokeWidth="2.5" />
        <path d="M18 32h10M38 32h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12 text-amber-500" aria-hidden="true">
      <path
        d="M10 42L18 18h28l8 24H10z"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M28 18h8v7h-8z" stroke="currentColor" strokeWidth="2" />
      <path d="M22 42l4-14M32 42V25M42 42l-4-14" stroke="currentColor" strokeWidth="1.8" opacity="0.7" />
    </svg>
  );
}

export default async function CorollaMustHaveAccessoriesPage() {
  const { isUS } = await getRequestMarketMetadata();
  const market: 'CA' | 'US' = isUS ? 'US' : 'CA';

  return (
    <div className="container mx-auto max-w-4xl px-4 sm:px-6 pt-4 pb-10 sm:pt-6 sm:pb-14 space-y-8">
      {/* Schema.org JSON-LD Structured Metadata */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredFaqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredArticleSchema) }}
      />

      {/* Seasonal Banner */}
      <Suspense fallback={null}>
        <SeasonalDealBanner modelSlug="corolla" modelName="Toyota Corolla & Corolla Cross" />
      </Suspense>

      {/* Header & Navigation */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <BackButton label="← Back to Guides Almanac" fallbackHref="/guides" />
          <ShareButton
            variant="header"
            title="Top 8 Must-Have Toyota Corolla & Corolla Cross Accessories (2019–2027)"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge className="bg-amber-500 text-zinc-950 font-bold gap-1 text-xs hover:bg-amber-400">
            <Car className="h-3.5 w-3.5" />
            Corolla Family Delivery Gear
          </Badge>
          <Badge
            variant="outline"
            className="border-amber-500/30 text-amber-500 dark:text-amber-300 text-xs font-semibold"
          >
            2019–2027 Sedan, Hatch &amp; Cross
          </Badge>
          <Badge variant="secondary" className="text-xs">
            8 Community Essentials
          </Badge>
        </div>

        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-zinc-900 dark:text-zinc-50 leading-tight">
          Top 8 Must-Have Toyota Corolla &amp; Corolla Cross Accessories (2019–2027)
        </h1>

        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
          The practical delivery-day checklist for Canadian &amp; US Corolla Sedan, Corolla Hatchback,
          Corolla Hybrid, and Corolla Cross owners—focused on winter floor protection, TSS dashcams,
          multimedia screen glass, and everyday cabin organization.
        </p>

        {/* Top FTC & Ad Standards Canada Affiliate Disclosure Banner */}
        <div
          data-testid="top-affiliate-disclosure"
          className="rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-xs text-zinc-600 dark:text-zinc-300 flex items-start gap-2.5"
        >
          <ShieldCheck className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
          <span>
            <strong>FTC &amp; Ad Standards Canada Disclosure:</strong> As an Amazon Associate,
            ToyotaWaits earns from qualifying purchases. Links below route to{' '}
            {isUS ? 'Amazon.com (US)' : 'Amazon.ca (Canada)'} using evergreen search queries so you
            always land on in-stock fitment listings.
          </span>
        </div>
      </div>

      {/* Variant Fitment Callout Box */}
      <div
        data-testid="variant-fitment-callout"
        className="rounded-2xl border border-amber-500/30 bg-amber-500/10 dark:bg-amber-950/30 p-5 space-y-3"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <h2 className="text-sm sm:text-base font-black text-zinc-950 dark:text-zinc-50">
              Important Fitment Split: Corolla E210 vs. Corolla Cross
            </h2>
            <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
              <strong>Corolla Sedan / Hatchback (2019–2027)</strong> and{' '}
              <strong>Corolla Cross (2022–2027)</strong> do not share floorpans, cargo trays,
              mirror housings, or console organizers. Always pick your exact body style (and FWD vs.
              AWD/Hybrid on Corolla Cross) before ordering.
            </p>
          </div>
        </div>
        <div className="pl-8">
          <Link
            href="/guides/corolla-mods"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline"
          >
            <Wrench className="h-3.5 w-3.5" />
            Looking for strut braces, rear sway bars, lowering springs, or dash speaker swaps? Visit
            Corolla Performance &amp; Audio Mods &rarr;
          </Link>
        </div>
      </div>

      {/* Top 2-Column Quick-Jump Visual Anchor Grid */}
      <QuickJumpGrid
        items={quickJumpItems}
        title="Quick Jump — 8 Delivery-Day Corolla Essentials"
      />

      {/* Curated Top 8 Delivery-Day Picks */}
      <section aria-label="Top 8 Corolla and Corolla Cross Delivery Day Essentials" className="space-y-5">
        {COROLLA_ESSENTIALS.map((item) => {
          const primaryHref = buildAmazonAffiliateUrl({
            searchQuery: item.searchQuery,
            market,
          });
          const secondaryHref = item.secondarySearchQuery
            ? buildAmazonAffiliateUrl({
                searchQuery: item.secondarySearchQuery,
                market,
              })
            : null;

          return (
            <article
              key={item.slug}
              id={`item-${item.rank}`}
              data-testid={`checklist-item-${item.slug}`}
              className="scroll-mt-24 rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="bg-amber-500 text-zinc-950 font-bold text-xs hover:bg-amber-400">
                    #{item.rank} &middot; {item.category}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="border-amber-500/30 text-amber-600 dark:text-amber-300 text-xs font-semibold"
                  >
                    {item.badgeText}
                  </Badge>
                </div>
                <h3 className="text-lg sm:text-xl font-black tracking-tight text-zinc-950 dark:text-zinc-50 leading-snug">
                  {item.title}
                </h3>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 items-start">
                <div className="w-[88px] h-[88px] sm:w-[112px] sm:h-[112px] shrink-0 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 overflow-hidden flex items-center justify-center">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    item.svgKind && <ChecklistSvgThumbnail kind={item.svgKind} />
                  )}
                </div>

                <div className="flex-1 space-y-2.5">
                  <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    <strong className="text-zinc-950 dark:text-zinc-100">Best for:</strong>{' '}
                    {item.bestFor}
                  </p>
                  <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-1.5 leading-relaxed">
                    <strong>Fitment Note:</strong> {item.fitmentNote}
                  </p>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                    {item.bullets.map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <a
                  href={primaryHref}
                  target="_blank"
                  rel="sponsored noopener noreferrer nofollow"
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs sm:text-sm px-4 py-2.5 transition-colors shadow-xs"
                >
                  <span>Check Price on {isUS ? 'Amazon.com' : 'Amazon.ca'}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                {secondaryHref && item.secondaryLabel && (
                  <a
                    href={secondaryHref}
                    target="_blank"
                    rel="sponsored noopener noreferrer nofollow"
                    className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 font-bold text-xs sm:text-sm px-4 py-2.5 transition-colors"
                  >
                    <span>{item.secondaryLabel}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </section>

      {/* Bottom Cross-Link Bridges */}
      <section aria-label="Related Corolla Guides and Tools" className="space-y-3">
        <h2 className="text-lg sm:text-xl font-black tracking-tight text-zinc-950 dark:text-zinc-50 flex items-center gap-2">
          <Package className="h-5 w-5 text-amber-500" />
          Next Steps for Corolla &amp; Corolla Cross Owners
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link
            href="/guides/corolla-mods"
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-card hover:border-amber-500/50 p-4 flex items-center justify-between gap-3 transition-colors group"
          >
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-500">
                Performance &amp; Audio
              </div>
              <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Looking for strut tower bars, TRD rear sway bars, lowering springs, or dash speaker
                swaps? View Corolla Performance &amp; Audio Mods &rarr;
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-zinc-400 group-hover:text-amber-500 shrink-0" />
          </Link>

          <Link
            href="/tires"
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-card hover:border-amber-500/50 p-4 flex items-center justify-between gap-3 transition-colors group"
          >
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-500">
                Winter Fitment
              </div>
              <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Check OEM 15&quot;, 16&quot;, 17&quot; &amp; 18&quot; Corolla &amp; Corolla Cross
                Winter Tire Sizes &rarr;
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-zinc-400 group-hover:text-amber-500 shrink-0" />
          </Link>

          <Link
            href="/wait-times/corolla"
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-card hover:border-amber-500/50 p-4 flex items-center justify-between gap-3 transition-colors group"
          >
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-500">
                Live Queue Tracker
              </div>
              <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Check Live Canadian Corolla Sedan &amp; Hatch Wait Times &rarr;
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-zinc-400 group-hover:text-amber-500 shrink-0" />
          </Link>

          <Link
            href="/wait-times/corolla-cross"
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-card hover:border-amber-500/50 p-4 flex items-center justify-between gap-3 transition-colors group"
          >
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-500">
                Live Queue Tracker
              </div>
              <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Check Live Canadian Corolla Cross Wait Times &rarr;
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-zinc-400 group-hover:text-amber-500 shrink-0" />
          </Link>

          <Link
            href="/calculator/corolla-cross-hybrid"
            className="sm:col-span-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-card hover:border-amber-500/50 p-4 flex items-center justify-between gap-3 transition-colors group"
          >
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-500">
                Hybrid Payback Math
              </div>
              <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Run Hybrid Fuel Savings Calculator for Corolla Cross Hybrid &rarr;
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-zinc-400 group-hover:text-emerald-500 shrink-0" />
          </Link>
        </div>
      </section>

      {/* Visible FAQ Section */}
      <section aria-label="Corolla Accessories Frequently Asked Questions" className="space-y-4">
        <h2 className="text-lg sm:text-xl font-black tracking-tight text-zinc-950 dark:text-zinc-50 flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-amber-500" />
          Corolla &amp; Corolla Cross Accessories FAQ
        </h2>
        <div className="space-y-3">
          {corollaFaqData.map((faq, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-card p-4 space-y-1.5"
            >
              <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100">
                {faq.question}
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom Affiliate Disclosure */}
      <div data-testid="bottom-affiliate-disclosure">
        <GuideDisclaimer />
      </div>
    </div>
  );
}
