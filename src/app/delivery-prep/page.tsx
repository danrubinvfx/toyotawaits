import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { BackButton } from '@/components/common/back-button';
import { ShareButton } from '@/components/ui/ShareButton';
import { GuideDisclaimer } from '@/components/common/GuideDisclaimer';
import { PickupChecklist } from '@/components/delivery-prep/pickup-checklist';
import { PrintButton } from '@/components/delivery-prep/print-button';
import { FactoryStatusTracker } from '@/components/delivery-prep/factory-status-tracker';
import { DealerTrackingTips } from '@/components/delivery-prep/dealer-tracking-tips';
import { DealerFeeAudit } from '@/components/delivery-prep/dealer-fee-audit';
import { DealerFeeAuditor } from '@/components/compliance/DealerFeeAuditor';
import { FeeRefusalWorksheet } from '@/components/delivery-prep/fee-refusal-worksheet';
import { TradeInValuationCard } from '@/components/discovery/TradeInValuationCard';
import { OntarioInsuranceCard } from '@/components/discovery/OntarioInsuranceCard';
import { ShieldCheck, Car, KeyRound, Wrench, Luggage, HelpCircle, Loader2 } from 'lucide-react';
import { GearCard, type GearCardItem } from '@/components/gear/GearCard';
import { MapleTorqueGuideBanner } from '@/components/gear/MapleTorqueGuideBanner';
import {
  DeliveryPrepModelProvider,
  DeliveryPrepDayOneKit,
} from '@/components/delivery-prep/delivery-prep-model-context';
import { normalizeDeliveryPrepModel } from '@/components/delivery-prep/delivery-prep-models';
import { SeasonalDealBanner } from '@/components/monetization/SeasonalDealBanner';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import {
  buildHostAwarePageMetadata,
  getRequestMarketMetadata,
} from '@/lib/seo/host-metadata';
import { getPopularAccessoryWeights } from '@/lib/data/accessories-popularity';
import { GEAR_MARKET_CATALOG } from '@/data/gear/catalog';
import { sortAccessoriesByPopularity } from '@/data/accessories';
import { getUsInsuranceAffiliateUrl } from '@/config/affiliates';
import Link from 'next/link';

export const dynamic = 'force-dynamic';
export const { instant } = { instant: false };

export async function generateMetadata(): Promise<Metadata> {
  return buildHostAwarePageMetadata({
    path: '/delivery-prep',
    caTitle: 'Toyota Canada Delivery Tracking & Status Codes (2026 Guide) | ToyotaWaits',
    caDescription:
      'Track your Canadian Toyota order from factory allocation to dealership delivery. Demystify Status A, Freight Status F, rail tracking, and dealer PDI checks.',
    usTitle: 'Toyota US Delivery Tracking & Pickup Day Checklist | ToyotaWaits',
    usDescription:
      'Track your US Toyota allocation from factory build to dealership delivery. Demystify Status A, Freight Status F, transit timelines, USD MSRP audits, and PDI checks.',
    keywords: [
      'toyota delivery tracking',
      'toyota order status codes',
      'toyota status a freight status f',
      'toyota status g ground delivery',
      'dealer daily logistics tracking',
      'toyota pickup day inspection pdi',
    ],
    type: 'article',
  });
}

const DELIVERY_FAQ_ITEMS = [
  {
    question: 'What does Toyota Status F mean?',
    answer:
      'Toyota Status F stands for Freight / In-Transit. It means your vehicle has officially completed factory assembly, passed final quality assurance inspection, and is loaded onto a freight railcar (CN or CPKC) or ocean carrier bound for regional distribution hubs or the Port of Vancouver (Annacis Island auto terminal). At this stage, a permanent 17-digit VIN is assigned.',
  },
  {
    question: 'How long does a Toyota take to arrive once in transit?',
    answer:
      'Once reaching Status F (Freight), rail and road transit typically takes 5 to 14 days for vehicles manufactured in Ontario (Cambridge/Woodstock) delivering within Ontario or Quebec. For shipments traveling to Western Canada (British Columbia and Alberta) or coming from US plants (Princeton, Indiana for Sienna/Grand Highlander), rail transit typically requires 12 to 21 days.',
  },
  {
    question: 'Can my dealer track the train carrying my Toyota?',
    answer:
      'Toyota dealership Sales Managers and inventory controllers have access to Toyota’s internal Dealer Daily logistics portal. The system provides real-time tracking with the exact CN or CPKC railcar number, current railway interchange checkpoint, and projected ETA arrival window for dealership compound delivery (Status G).',
  },
  {
    question: 'When do I get a VIN for my Toyota order in Canada?',
    answer:
      'Your dealership will provide a temporary spec/allocation code while your order is in Status A. A permanent 17-character vehicle identification number (VIN) is usually generated approximately 7 to 14 days before scheduled physical assembly at the plant. Once Status F is reached, your dealer can print the full factory VIN build sheet.',
  },
  {
    question: 'What should I inspect during Toyota delivery day PDI?',
    answer:
      'Before handing over final certified funds or signing delivery acceptance: (1) Ensure front suspension shipping spacer blocks were removed by the PDI technician; (2) Check for paint chips, rock dings, and panel gaps under bright daylight; (3) Verify the number of smart keys provided (obtain an official Toyota 2nd key IOU voucher if affected by chip shortages); and (4) Audit your final bill of sale to verify no unrequested dealer add-ons (nitrogen, security etching, paint protection packs) were added.',
  },
];

const US_DELIVERY_FAQ_ITEMS = [
  {
    question: 'What does Toyota Status F mean?',
    answer:
      'Toyota Status F stands for Freight / In-Transit. It means your vehicle has officially completed factory assembly, passed final quality assurance inspection, and is loaded onto a US Class I freight railcar (BNSF, Union Pacific, CSX, Norfolk Southern) or ocean carrier bound for regional distribution hubs or US auto ports (Long Beach, Portland, Jacksonville, Newark). At this stage, a permanent 17-digit VIN is assigned.',
  },
  {
    question: 'How long does a Toyota take to arrive once in transit?',
    answer:
      'Once reaching Status F (Freight), rail and auto-hauler transit typically takes 5 to 14 days for vehicles manufactured in US plants (Georgetown KY, Princeton IN, San Antonio TX) delivering within the Midwest or South. For coastal or port-allocated shipments (e.g., from Japan or Mexico), transit typically requires 12 to 21 days.',
  },
  {
    question: 'Can my dealer track the train carrying my Toyota?',
    answer:
      'Toyota dealership Sales Managers and inventory controllers have access to Toyota’s internal Dealer Daily logistics portal. The system provides real-time tracking with the railcar ID, port processing status for PIOs, and projected ETA arrival window for dealership lot delivery (Status G).',
  },
  {
    question: 'When do I get a VIN for my US Toyota allocation?',
    answer:
      'Your dealership will provide a temporary allocation spec code while your vehicle is in Status A. A permanent 17-character vehicle identification number (VIN) is usually generated approximately 7 to 14 days before scheduled physical assembly at the plant. Once Status F is reached, your dealer can print the full factory Monroney spec sheet.',
  },
  {
    question: 'What should I inspect during Toyota delivery day PDI?',
    answer:
      'Before signing your final out-the-door Bill of Sale: (1) Ensure front suspension shipping spacer blocks were removed by the PDI technician; (2) Check for paint chips, rock dings, and panel gaps under bright daylight; (3) Verify the number of smart keys provided (obtain an official Toyota 2nd key IOU voucher if applicable); and (4) Audit your Monroney window sticker, PIO/DIO items, and Additional Dealer Markup (ADM) against your agreed quote.',
  },
];

function getDeliveryFaqSchema(items: typeof DELIVERY_FAQ_ITEMS) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

const deliveryFaqPageSchema = getDeliveryFaqSchema(DELIVERY_FAQ_ITEMS);

function ChecklistLoadingFallback() {
  return (
    <div className="p-8 rounded-2xl border border-zinc-800 bg-zinc-950/50 flex flex-col items-center justify-center space-y-3">
      <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
      <p className="text-sm text-zinc-400">Loading delivery day inspection checkpoints...</p>
    </div>
  );
}

const MODEL_SPECIFIC_TOKENS = [
  'rav4',
  'sienna',
  'grand-highlander',
  'highlander',
  'tacoma',
  'tundra',
  'corolla',
  'camry',
  'prius',
  '4runner',
  'sequoia',
  'land-cruiser',
  'crown',
];

function getUniversalDayOneEssentials(weights: Record<string, number>): GearCardItem[] {
  const seenSlugs = new Set<string>();
  const rawItems: Array<GearCardItem & { defaultPriorityWeight?: number }> = [];

  for (const [key, config] of Object.entries(GEAR_MARKET_CATALOG)) {
    if (!config.isDeliveryDayEssential) continue;
    if (seenSlugs.has(config.slug)) continue;
    seenSlugs.add(config.slug);

    const identityText = `${key} ${config.slug} ${config.compatibility || ''}`.toLowerCase();
    if (MODEL_SPECIFIC_TOKENS.some((token) => identityText.includes(token))) {
      continue;
    }

    rawItems.push({
      id: config.slug || key,
      slug: config.slug || key,
      title: config.title,
      brand: config.brand,
      category: config.category || 'Day-1 Essential',
      destinationType: config.destinationType || 'amazon',
      destinationUrl: config.destinationUrl,
      asin: config.asin,
      asin_ca: config.asin_ca,
      asin_us: config.asin_us,
      searchQuery: config.searchQuery,
      searchKeywordsCA: config.searchKeywordsCA,
      searchKeywordsUS: config.searchKeywordsUS,
      description: config.description,
      whyBuy: config.whyBuy,
      badge: config.badge,
      imageUrl: config.imageUrl,
      fallbackIcon: config.fallbackIcon,
      buttonLabel: config.buttonLabel,
      compatibility: config.compatibility,
      fitment: config.fitment,
      defaultPriorityWeight: config.defaultPriorityWeight ?? 0,
    });
  }

  rawItems.sort((a, b) => (b.defaultPriorityWeight ?? 0) - (a.defaultPriorityWeight ?? 0));

  const sorted = sortAccessoriesByPopularity(rawItems as any, weights) as unknown as GearCardItem[];

  const seenTitles = new Set<string>();
  const uniqueByTitle: GearCardItem[] = [];
  for (const item of sorted) {
    const normTitle = item.title.trim().toLowerCase();
    if (seenTitles.has(normTitle)) continue;
    seenTitles.add(normTitle);
    uniqueByTitle.push(item);
    if (uniqueByTitle.length >= 3) break;
  }

  return uniqueByTitle;
}

export default async function DeliveryPrepPage(props?: {
  searchParams?: Promise<{ model?: string | string[] }> | { model?: string | string[] };
}) {
  const resolvedParams = props?.searchParams ? await props.searchParams : undefined;
  const initialModel = normalizeDeliveryPrepModel(resolvedParams?.model);

  const [weights, { isUS }] = await Promise.all([
    getPopularAccessoryWeights(),
    getRequestMarketMetadata('/delivery-prep'),
  ]);
  const topDayOneItems = getUniversalDayOneEssentials(weights);
  const market: 'CA' | 'US' = isUS ? 'US' : 'CA';
  const heroTitle = isUS
    ? 'Toyota US Delivery Tracking & Pickup Day Checklist'
    : 'Toyota Canada Delivery Tracking & Pickup Day Checklist';
  const faqItems = isUS ? US_DELIVERY_FAQ_ITEMS : DELIVERY_FAQ_ITEMS;
  const faqSchema = isUS ? getDeliveryFaqSchema(US_DELIVERY_FAQ_ITEMS) : deliveryFaqPageSchema;

  return (
    <main className="min-h-screen pt-3 sm:pt-4 pb-16">
      {/* FAQPage JSON-LD Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="container mx-auto max-w-5xl px-4 sm:px-6 space-y-6">
        <BackButton className="mb-1" />

        {/* Page Hero */}
        <div className="border border-zinc-800 rounded-2xl bg-gradient-to-br from-zinc-900/90 to-zinc-950/80 p-4 sm:p-5 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-0.5 text-xs font-semibold text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Pickup Day Inspection</span>
                <span className="text-zinc-600">•</span>
                <span>Pre-Delivery Audit &amp; Status Tracking</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                {heroTitle}
              </h1>
              {isUS && (
                <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed">
                  Track your US dealer allocation (Status A / F / G), verify your Monroney window sticker and port/dealer-installed options (PIO/DIO), and audit MSRP vs. Additional Dealer Markup (ADM) on your out-the-door bill of sale.
                </p>
              )}
              <p className="text-xs text-zinc-400">
                Curated owner picks · Qualifying Amazon &amp; partner links support ToyotaWaits.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0 print:hidden">
              <ShareButton variant="header" title={heroTitle} />
              <PrintButton />
            </div>
          </div>
        </div>

        <DeliveryPrepModelProvider initialModel={initialModel}>
          {/* Top-Picked Day-One Pickup Kit (Above the Fold) */}
          <Suspense fallback={null}>
            <DeliveryPrepDayOneKit
              universalItems={topDayOneItems}
              market={isUS ? 'US' : 'CA'}
            />
          </Suspense>

          {!isUS && (
            <div className="print:hidden">
              <MapleTorqueGuideBanner placement="delivery_prep_banner" />
            </div>
          )}

          {/* Quick Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-zinc-950/50 border border-zinc-800/60">
              <Car className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-zinc-200">Inspect In Bright Daylight</p>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Always inspect paint, rocker panels, and glass outdoors—never under dim delivery-bay lights.{' '}
                  <Link
                    href="/guides/toyota-first-wash-paint-care"
                    className="text-emerald-400 hover:text-emerald-300 underline font-semibold"
                  >
                    Tell dealer &ldquo;Do Not Wash&rdquo; →
                  </Link>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-zinc-950/50 border border-zinc-800/60">
              <Wrench className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-zinc-200">Audit PDI Transport Spacers</p>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Check front and rear coil struts to ensure plastic shipping blocks were removed by dealer tech.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-zinc-950/50 border border-zinc-800/60">
              <KeyRound className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-zinc-200">Secure Key Allocation IOU</p>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  If delivering with 1 smart key due to microchip shortages, demand an official Toyota 2nd key IOU voucher in writing.
                </p>
              </div>
            </div>
          </div>

          {/* Winter Tire Seasonal Callout Banner */}
          <div
            data-testid="winter-tire-callout-banner"
            className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm print:hidden"
          >
            <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
              {isUS
                ? 'Taking winter delivery? Check factory OEM tire sizing, 17-inch downsizing wheels, and state/regional winter traction rules.'
                : 'Taking winter delivery? Check factory OEM tire sizing, 17-inch downsizing wheels, and provincial winter compliance.'}
            </p>
            <Link
              href="/tires"
              className="shrink-0 inline-flex items-center justify-center rounded-lg border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 px-4 py-2 text-xs font-bold text-white transition-colors"
            >
              View Toyota Winter Tire Guide →
            </Link>
          </div>

          {/* 1. Toyota Canada Order Status Codes (Status A, F, G) */}
          <FactoryStatusTracker market={market} />

          <SeasonalDealBanner className="print:hidden" />

          {/* 2. Dealer Tracking FAQ & Pro-Tips + Cross-Link Hub */}
          <DealerTrackingTips market={market} />

          {/* 3. Interactive Checklist Component wrapped in Suspense */}
          <section className="space-y-4 pt-2">
            <Suspense fallback={<ChecklistLoadingFallback />}>
              <PickupChecklist defaultOpen={true} market={market} />
            </Suspense>
          </section>
        </DeliveryPrepModelProvider>

        {/* 4. Cargo & Trunk Organization Section */}
        <section className="space-y-4 pt-2" id="cargo-trunk-organization">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-800/50 bg-amber-950/40 px-3 py-0.5 text-xs font-semibold text-amber-300">
              <Luggage className="h-3.5 w-3.5" />
              <span>Day-One Utility</span>
              <span className="text-zinc-600">•</span>
              <span>2% Off with Code: Toyotawaits</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <Luggage className="h-5 w-5 text-amber-500 shrink-0" />
              <span>Cargo &amp; Trunk Organization</span>
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-2xl">
              High-utility day-one essentials to secure groceries, sports gear, and tools upright against factory tie-down D-rings from day one.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <GearCard
              item={{
                id: 'muslogy-rav4-cargo-net',
                slug: 'muslogy-rav4-cargo-net',
                title: 'Muslogy Heavy-Duty Trunk Cargo Net (RAV4)',
                category: 'cargo',
                brand: 'Muslogy',
                destinationType: 'direct_partner',
                discountCode: 'Toyotawaits',
                discountText: '2% off',
                badge: 'Partner Deal · 2% Off',
                priceEst: isUS ? '$18 – $24 USD' : '$24 – $30 CAD',
                description: 'Heavy-duty elastic envelope mesh securing grocery bags and gear upright against factory tie-down D-rings.',
                whyBuy: 'Official Muslogy direct-fit trunk cargo net with exclusive 2% discount with code Toyotawaits.',
                buttonLabel: 'Get 2% Off on Muslogy ↗',
                destinationUrl: '/out/muslogy-rav4-cargo-net',
                imageUrl: '/assets/gear/muslogy-rav4-cargo-net.webp',
                models: ['rav4', 'rav4-hybrid', 'rav4-prime'],
                activeModel: 'rav4',
              }}
              placement="delivery_prep_cargo"
              showCheckbox={false}
              market={market}
              className="w-full max-w-none"
            />
            <GearCard
              item={{
                id: 'muslogy-sienna-cargo-net',
                slug: 'muslogy-sienna-cargo-net',
                title: 'Muslogy Heavy-Duty Trunk Cargo Net (Sienna)',
                category: 'cargo',
                brand: 'Muslogy',
                destinationType: 'direct_partner',
                discountCode: 'Toyotawaits',
                discountText: '2% off',
                badge: 'Partner Deal · 2% Off',
                priceEst: isUS ? '$20 – $26 USD' : '$26 – $34 CAD',
                description: 'Custom-fit elastic envelope trunk cargo net securing groceries and luggage in the deep Sienna rear cargo well.',
                whyBuy: 'Official Muslogy direct-fit cargo organizer with exclusive 2% discount with code Toyotawaits.',
                buttonLabel: 'Get 2% Off on Muslogy ↗',
                destinationUrl: '/out/muslogy-sienna-cargo-net',
                imageUrl: '/assets/gear/muslogy-sienna-cargo-net.webp',
                models: ['sienna', 'sienna-hybrid'],
                activeModel: 'sienna',
              }}
              placement="delivery_prep_cargo"
              showCheckbox={false}
              market={market}
              className="w-full max-w-none"
            />
            <GearCard
              item={{
                id: 'muslogy-grand-highlander-cargo-net',
                slug: 'muslogy-grand-highlander-cargo-net',
                title: 'Muslogy Heavy-Duty Trunk Cargo Net (Grand Highlander)',
                category: 'cargo',
                brand: 'Muslogy',
                destinationType: 'direct_partner',
                discountCode: 'Toyotawaits',
                discountText: '2% off',
                badge: 'Partner Deal · 2% Off',
                priceEst: isUS ? '$20 – $26 USD' : '$26 – $34 CAD',
                description: 'Custom-fit envelope trunk cargo net securing groceries and camping equipment upright behind the 3rd row.',
                whyBuy: 'Official Muslogy direct-fit trunk cargo net with exclusive 2% discount with code Toyotawaits.',
                buttonLabel: 'Get 2% Off on Muslogy ↗',
                destinationUrl: '/out/muslogy-grand-highlander-cargo-net',
                imageUrl: '/assets/gear/muslogy-grand-highlander-cargo-net.webp',
                models: ['grand-highlander'],
                activeModel: 'grand-highlander',
              }}
              placement="delivery_prep_cargo"
              showCheckbox={false}
              market={market}
              className="w-full max-w-none"
            />
          </div>
        </section>

        {/* Surviving the Finance Office: ECP Extended Warranty Defense Callout */}
        <section
          aria-label="Surviving the Finance Office: ECP Extended Warranty Defense"
          data-testid="ecp-warranty-defense-callout"
          className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-950/30 via-zinc-900/90 to-zinc-950 p-5 sm:p-6 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden"
        >
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-0.5 text-xs font-bold text-amber-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Finance Office Defense</span>
            </div>
            <h2 className="text-lg sm:text-xl font-black tracking-tight text-white">
              {isUS
                ? 'Surviving the Finance Office: Toyota VSA Extended Warranty Defense'
                : 'Surviving the Finance Office: ECP Extended Warranty Defense'}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              {isUS
                ? 'Facing a $2,400–$3,200 USD quote for a Toyota Vehicle Service Agreement (VSA)? Compare Platinum vs. Gold coverage, factory 10-yr/150,000-mile hybrid battery overlap, wholesale dealer target pricing ($1,300–$1,800 USD), and the 3-yr/36,000-mile grace window.'
                : 'Facing a $2,800–$3,200 CAD quote for Toyota Extra Care Protection? Compare ECP Platinum vs. Gold, factory 8-yr/160k hybrid overlap, wholesale dealer target pricing ($1,900–$2,100 CAD), and the 31-day post-delivery grace period.'}
            </p>
          </div>
          <Link
            href="/guides/toyota-ecp-warranty-guide"
            className="shrink-0 inline-flex items-center justify-center rounded-xl bg-amber-500 hover:bg-amber-400 px-4 py-2.5 text-xs font-bold text-zinc-950 shadow-md transition-colors"
          >
            Read Toyota ECP Warranty Guide →
          </Link>
        </section>

        {/* Exterior Paint Inspection & Dealer Add-On Skip Callout */}
        <section
          aria-label="Delivery Day Paint Care & Dealer Wash Defense"
          data-testid="first-wash-paint-care-callout"
          className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/30 via-zinc-900/90 to-zinc-950 p-5 sm:p-6 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden"
        >
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-0.5 text-xs font-bold text-emerald-400">
              <Car className="h-3.5 w-3.5" />
              <span>Exterior Paint &amp; Add-On Defense</span>
            </div>
            <h2 className="text-lg sm:text-xl font-black tracking-tight text-white">
              Tell Your Dealer &ldquo;Do Not Wash&rdquo; &amp; Skip $899 Paint Sealants
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              Dealership brush tunnels swirl soft Toyota clear coats before pickup. Protect your paint with our zero-swirl ONR &amp; two-bucket wash playbook and $30 DIY ceramic spray guide.
            </p>
          </div>
          <Link
            href="/guides/toyota-first-wash-paint-care"
            className="shrink-0 inline-flex items-center justify-center rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2.5 text-xs font-bold text-zinc-950 shadow-md transition-colors"
          >
            Read First-Wash &amp; Paint Care Guide →
          </Link>
        </section>

        {/* Post-Delivery Next Step: DIY Maintenance & Fluid Kit */}
        <section
          aria-label="Post-Delivery DIY Maintenance Next Step"
          data-testid="diy-maintenance-callout"
          className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-950/25 via-zinc-900/90 to-zinc-950 p-5 sm:p-6 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden"
        >
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-0.5 text-xs font-bold text-amber-300">
              <span>Post-Delivery Ownership</span>
            </div>
            <h2 className="text-lg sm:text-xl font-black tracking-tight text-white">
              {isUS
                ? 'Plan Your First 5,000-Mile DIY Maintenance & Fluid Kit'
                : 'Plan Your First 8,000 km DIY Maintenance & Fluid Kit'}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              Verify your exact 0W-8 / 0W-16 / 0W-20 oil spec, OEM 90915-YZZN1 filter, hybrid battery cooling fan intake cleaning, and 76 ft-lbs lug torque tools.
            </p>
          </div>
          <Link
            href="/guides/toyota-diy-maintenance-guide"
            className="shrink-0 inline-flex items-center justify-center rounded-xl bg-amber-500 hover:bg-amber-400 px-4 py-2.5 text-xs font-bold text-zinc-950 shadow-md transition-colors"
          >
            {isUS
              ? 'After Delivery: Set Up Your 5,000-Mile DIY Maintenance & Fluid Kit →'
              : 'After Delivery: Set Up Your 8,000 km DIY Maintenance & Fluid Kit →'}
          </Link>
        </section>

        {/* Pre-Delivery Financial Prep: Trade-In Equity & Insurance Rate Check */}
        <section
          aria-label="Pre-Delivery Financial Preparation"
          data-testid="delivery-prep-financial-cpa"
          className="space-y-4 print:hidden"
        >
          <TradeInValuationCard modelContext="Delivery Prep" placement="delivery_prep" />
          {isUS ? (
            getUsInsuranceAffiliateUrl() ? (
              <article
                data-testid="us-insurance-card"
                aria-label="Compare New-Vehicle Auto Insurance Quotes Before Pickup"
                className="col-span-full w-full rounded-xl border border-sky-500/30 bg-gradient-to-r from-zinc-900 via-zinc-900/95 to-sky-950/30 p-3.5 sm:p-4 shadow-sm transition-all hover:border-sky-500/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/20 shrink-0">
                      US DELIVERY PREP
                    </span>
                    <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-400 truncate">
                      Delivery Prep
                    </span>
                  </div>
                  <h4 className="text-sm sm:text-base font-bold text-white tracking-tight">
                    Compare New-Vehicle Auto Insurance Quotes Before Pickup
                  </h4>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Hybrid and SUV insurance premiums vary widely across U.S. carriers. Compare rates and lock in your policy before dealership delivery.
                  </p>
                </div>

                <div className="shrink-0 flex flex-col items-start sm:items-end gap-1">
                  <a
                    href="/out/insurance"
                    target="_blank"
                    rel="nofollow sponsored noopener"
                    data-testid="us-insurance-cta"
                    className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 active:scale-95 text-zinc-950 font-bold text-xs shadow inline-flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer"
                  >
                    <span>Compare Auto Rates ↗</span>
                  </a>
                  <span className="text-[10px] text-zinc-400 tracking-tight">
                    Sponsored referral · Free 3-minute rate check
                  </span>
                </div>
              </article>
            ) : null
          ) : (
            <OntarioInsuranceCard region="ON" modelContext="Delivery Prep" />
          )}
        </section>

        {/* Surviving the Business Office: Dealer Fee Audit & ECP Warranty Defense */}
        <DealerFeeAudit market={market} />

        {/* Interactive Dealer Fee Auditor */}
        <DealerFeeAuditor market={market} />

        {/* Printable Inspection Checklist & Fee Refusal Worksheet */}
        <FeeRefusalWorksheet market={market} />

        {/* 5. Frequently Asked Questions Section */}
        <section
          aria-label={
            isUS
              ? 'Frequently Asked Questions: Toyota US Delivery Tracking'
              : 'Frequently Asked Questions: Toyota Canada Delivery Tracking'
          }
          className="py-4"
        >
          <Card className="border-zinc-800 bg-zinc-900/60 shadow-xl overflow-hidden">
            <CardHeader className="p-5 sm:p-6 pb-3 border-b border-zinc-800">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                <HelpCircle className="w-4 h-4" />
                <span>Tracking &amp; Logistics FAQs • 2026 Guide</span>
              </div>
              <CardTitle as="h2" className="text-xl sm:text-2xl font-black text-white tracking-tight mt-1">
                {isUS ? 'Toyota US Order Tracking & PDI FAQs' : 'Toyota Canada Order Tracking & PDI FAQs'}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 sm:p-6 space-y-4">
              {faqItems.map((faq, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl border border-zinc-800 bg-zinc-950/60 space-y-2"
                >
                  <h3 className="text-sm sm:text-base font-bold text-white flex items-start gap-2">
                    <span className="text-emerald-400 font-mono text-sm shrink-0">Q:</span>
                    <span>{faq.question}</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed pl-5">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        {/* Additional Guides Link */}
        <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/40 p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-400 print:hidden">
          <div>
            <p className="font-semibold text-zinc-200">Preparing for cold-weather delivery or drop-in upgrades?</p>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              Explore our model-by-model winter survival guides and drop-in accessories.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/winter-prep"
              className="px-3 py-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 font-semibold transition-colors"
            >
              Winter Prep Guide ❄️
            </Link>
            <Link
              href="/#gear"
              className="px-3 py-1.5 rounded-lg border border-amber-800/50 bg-amber-950/40 hover:bg-amber-900/40 text-amber-300 font-semibold transition-colors"
            >
              Essential Gear 🛡️
            </Link>
          </div>
        </div>

        {/* Full FTC & Canadian Ad Standards Affiliate Disclosure */}
        <div
          role="region"
          aria-label="Affiliate and Editorial Transparency Notice"
          data-testid="bottom-affiliate-disclosure"
          className="rounded-2xl border border-amber-500/30 bg-amber-500/10 dark:bg-amber-500/5 p-4 sm:p-5 text-xs text-zinc-700 dark:text-zinc-300 space-y-2 shadow-xs"
        >
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-300 font-bold text-xs uppercase tracking-wider">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>Affiliate &amp; Community Transparency Disclosure</span>
          </div>
          <p className="leading-relaxed text-[11px] sm:text-xs">
            {isUS ? (
              <>
                <strong>FTC Affiliate Disclosure:</strong> toyotawaits.com is an independent, enthusiast-run tracking platform and community resource. We participate in verified affiliate partner programs, including the Amazon Associates Program. As an Amazon Associate, toyotawaits.com earns from qualifying purchases at no extra cost to you.
              </>
            ) : (
              <>
                <strong>FTC &amp; Ad Standards Canada Notice:</strong> toyotawaits.ca is an independent, enthusiast-run tracking platform and community resource. We participate in verified affiliate partner programs, including the Amazon Associates Program. As an Amazon Associate, toyotawaits.ca earns from qualifying purchases at no extra cost to you.
              </>
            )}
          </p>
        </div>

        {/* Legal & Safety Disclaimer */}
        <GuideDisclaimer market={market} />
      </div>
    </main>
  );
}
