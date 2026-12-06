import React, { Suspense } from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { BackButton } from '@/components/common/back-button';
import { ShareButton } from '@/components/ui/ShareButton';
import { GuideDisclaimer } from '@/components/common/GuideDisclaimer';
import { Badge } from '@/components/ui/badge';
import { GearCard } from '@/components/gear/GearCard';
import { SeasonalDealBanner } from '@/components/monetization/SeasonalDealBanner';
import {
  Car,
  ShieldCheck,
  Package,
  CheckCircle2,
  ArrowRight,
  HelpCircle,
  Wrench,
} from 'lucide-react';

export const dynamic = 'force-dynamic';
export const { instant } = { instant: false };

export const metadata: Metadata = {
  title: 'Top 7 Must-Have Toyota Sienna Accessories (2021–2027) — Delivery Day Gear | ToyotaWaits',
  description:
    'Community-vetted delivery day gear and must-have accessories for 2021–2027 Toyota Sienna Hybrid owners. 3-row floor liners, bridge console trays, dashcams, screen protectors, and kid-proof cabin gear.',
  alternates: {
    canonical: 'https://www.toyotawaits.ca/guides/toyota-sienna-must-have-accessories',
  },
  openGraph: {
    title: 'Top 7 Must-Have Toyota Sienna Accessories (2021–2027) — Delivery Day Gear | ToyotaWaits',
    description:
      'Community-vetted delivery day gear and must-have accessories for 2021–2027 Toyota Sienna Hybrid owners. 3-row floor liners, bridge console trays, dashcams, screen protectors, and kid-proof cabin gear.',
    url: 'https://www.toyotawaits.ca/guides/toyota-sienna-must-have-accessories',
    siteName: 'ToyotaWaits.ca',
    locale: 'en_CA',
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Top 7 Must-Have Toyota Sienna Accessories (2021–2027) — Delivery Day Gear | ToyotaWaits',
    description:
      'Community-vetted delivery day gear and must-have accessories for 2021–2027 Toyota Sienna Hybrid owners.',
  },
};

const siennaFaqData = [
  {
    question: 'Do 2021–2026 Toyota Sienna accessories fit the 2027 Sienna?',
    answer:
      'Yes, for almost all interior cabin and chassis gear. The 4th-generation Sienna interior floor tub, 2nd-row Super-Long Slide seat tracks, floating bridge center console, rear cargo well, and bumper sill carry over across 2021–2027. The two key exceptions to verify before ordering are infotainment screen size (2025+ and 2027 models standardize on the 12.3-inch display, whereas earlier 2021–2024 LE/XLE trims used an 8-inch screen) and dashcams (2027 models with Toyota Safety Sense 4.0 include a factory Drive Recorder).',
  },
  {
    question: 'Which floor mats fit the Toyota Sienna 2nd-row Super-Long Slide seats?',
    answer:
      'Laser-measured high-wall custom TPE/multi-layer liners such as TuxMat (ASIN B0CFV5R8QM) and 3W are engineered specifically for the 7-passenger and 8-passenger Sienna floor tubs. They contour cleanly around the 2nd-row Super-Long Slide seat rails so the captain’s chairs glide without binding, while leaving the hybrid traction battery cooling intake vents beneath the front/2nd-row seat bases completely unobstructed.',
  },
  {
    question: 'Do I need an aftermarket dashcam on a 2027 Toyota Sienna?',
    answer:
      '2027 Toyota Sienna models equipped with Toyota Safety Sense 4.0 (TSS 4.0) include a built-in factory Drive Recorder that captures incident clips using the vehicle’s exterior cameras. However, owners of 2021–2026 Sienna trims—or 2027 buyers who want continuous 4K parking-mode loop recording to a local microSD card—still benefit from a plug-and-play FitcamX OEM mirror-tap dashcam.',
  },
];

const structuredFaqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: siennaFaqData.map((faq) => ({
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
  headline: 'Top 7 Must-Have Toyota Sienna Accessories (2021–2027) — Delivery Day Gear',
  description:
    'Community-vetted delivery day gear and must-have accessories for 2021–2027 Toyota Sienna Hybrid owners. 3-row floor liners, bridge console trays, dashcams, screen protectors, and kid-proof cabin gear.',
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
  mainEntityOfPage: 'https://www.toyotawaits.ca/guides/toyota-sienna-must-have-accessories',
};

export default function SiennaMustHaveAccessoriesPage() {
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

      {/* Header & Navigation */}
      <Suspense fallback={null}>
        <SeasonalDealBanner modelSlug="sienna" modelName="Toyota Sienna" />
      </Suspense>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <BackButton label="← Back to Guides Almanac" fallbackHref="/guides" />
          <ShareButton variant="header" title="Top 7 Must-Have Toyota Sienna Accessories (2021–2027)" />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge className="bg-amber-500 text-zinc-950 font-bold gap-1 text-xs hover:bg-amber-400">
            <Car className="h-3.5 w-3.5" />
            Sienna Delivery Gear
          </Badge>
          <Badge variant="outline" className="border-amber-500/30 text-amber-500 dark:text-amber-300 text-xs font-semibold">
            2021–2027 Hybrid AWD &amp; FWD
          </Badge>
          <Badge variant="secondary" className="text-xs">
            7 Community Essentials
          </Badge>
        </div>

        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-zinc-900 dark:text-zinc-50 leading-tight">
          Top 7 Must-Have Toyota Sienna Accessories (2021–2027) — Delivery Day Gear
        </h1>

        <p className="text-xs text-zinc-400">
          Curated owner picks &middot; Qualifying Amazon &amp; partner links support ToyotaWaits.
        </p>
      </div>

      {/* Top 7 Sienna GearCard Grid (Above the Fold) */}
      <section aria-label="Top 7 Sienna Delivery Day Essentials" className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <GearCard
            item={{
              id: 'tuxmat-sienna-delivery',
              slug: 'high-wall-floor-liners-sienna',
              title: 'TuxMat / 3D High-Wall 3-Row All-Weather Floor Liners (Sienna)',
              brand: 'TuxMat',
              category: 'Floor Protection',
              badge: 'Hero Pick · 3-Row Coverage',
              priceEstCad: '$330 – $420 CAD',
              description:
                'Laser-measured high-wall 3-row liners engineered for the 2nd-row Super-Long Slide tracks and deep sunken rear cargo well without blocking hybrid battery cooling vents.',
              whyBuy:
                'Contours cleanly around the 2nd-row Super-Long Slide rails and shields the deep rear cargo well from melted winter slush, road salt, and spilled snacks.',
              asin: 'B0CFV5R8QM',
              asin_ca: 'B0CFV5R8QM',
              asin_us: 'B0CFV5R8QM',
              searchQuery: 'TuxMat Toyota Sienna 2021-2027 all weather floor mats',
              searchKeywordsCA: 'TuxMat Toyota Sienna 2021-2027 all weather floor mats',
              searchKeywordsUS: 'TuxMat Toyota Sienna 2021-2027 all weather floor mats',
              compatibility: 'Sienna 7-Pass & 8-Pass (2021–2027)',
              fitment: 'Super-Long Slide Track Fit',
              buttonLabel: 'Check TuxMat on Amazon ↗',
              imageUrl: '/assets/gear/tuxmat-floor-liners.webp',
              fallbackIcon: 'layers',
              models: ['sienna', 'sienna-hybrid'],
              activeModel: 'sienna',
            }}
            placement="guide_sienna_accessories"
            showCheckbox={false}
            className="w-full"
          />

          <GearCard
            item={{
              id: 'muslogy-sienna-delivery',
              slug: 'muslogy-sienna',
              title: 'Muslogy Center Console Sliding Organizer & Lower Bridge Box',
              brand: 'Muslogy',
              category: 'Cabin Organization',
              destinationType: 'direct_partner',
              discountCode: 'TOYOTAWAITS',
              discountText: '2% off',
              badge: 'Partner Deal · 2% Off (TOYOTAWAITS)',
              destinationUrl: '/out/muslogy-sienna',
              priceEstCad: '$28 – $45 CAD',
              description:
                'Dual-tier armrest organizer and lower bridge tray that tames the Sienna’s cavernous floating center console so phones, sunglasses, and coins stay put.',
              whyBuy:
                'Official Muslogy partner fitment for 2021–2027 Sienna bridge consoles—use code TOYOTAWAITS at checkout for 2% off.',
              searchQuery: 'Muslogy Toyota Sienna center console bridge organizer',
              searchKeywordsCA: 'Muslogy Toyota Sienna center console bridge organizer',
              searchKeywordsUS: 'Muslogy Toyota Sienna center console bridge organizer',
              compatibility: 'Sienna Bridge Console (2021–2027)',
              fitment: 'Drop-In Bridge & Armrest Fit',
              buttonLabel: 'Get 2% Off on Muslogy ↗',
              imageUrl: '/assets/gear/muslogy-sienna-organizer.webp',
              fallbackIcon: 'layout-grid',
              models: ['sienna', 'sienna-hybrid'],
              activeModel: 'sienna',
            }}
            placement="guide_sienna_accessories"
            showCheckbox={false}
            className="w-full"
          />

          <GearCard
            item={{
              id: 'spigen-screen-protector-sienna',
              slug: 'screen-protector-sienna',
              title: 'Spigen 9H Tempered Glass Infotainment Screen Protector (Sienna)',
              brand: 'Spigen',
              category: 'Interior Protection',
              badge: 'Anti-Glare 9H',
              priceEstCad: '$24 – $35 CAD',
              description:
                'Oleophobic 9H tempered glass shield for Toyota multimedia touchscreens. Verify size: 2021–2024 LE/XLE use 8" screens, while 2025+ & 2027 trims standardize on 12.3" displays.',
              whyBuy:
                'Stops fingernail scratches, kid smudges, and harsh highway sun glare on the wide center display.',
              searchQuery: 'Spigen tempered glass screen protector Toyota Sienna 12.3',
              searchKeywordsCA: 'Spigen tempered glass screen protector Toyota Sienna 12.3',
              searchKeywordsUS: 'Spigen tempered glass screen protector Toyota Sienna 12.3',
              compatibility: '8" (2021–2026) vs. 12.3" (2025+/2027 Standard)',
              fitment: 'Verify 8" vs. 12.3" Display',
              buttonLabel: 'Search Live Stock on Amazon ↗',
              imageUrl: '/assets/gear/spigen-screen-protector.webp',
              fallbackIcon: 'layout-grid',
              models: ['sienna', 'sienna-hybrid'],
              activeModel: 'sienna',
            }}
            placement="guide_sienna_accessories"
            showCheckbox={false}
            className="w-full"
          />
        </div>

        {/* High-Contrast Sienna Wait-Time & 2026 vs 2027 Cross-Link Banner */}
        <div
          data-testid="sienna-wait-time-rollover-banner"
          className="rounded-2xl border border-amber-500/40 bg-gradient-to-r from-amber-500/15 via-zinc-900 to-zinc-950 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md"
        >
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-base sm:text-lg font-black tracking-tight text-white">
              Waiting on a 2026 or 2027 Sienna Allocation?
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              Check live Canadian dealer wait times and compare 2026 vs. 2027 TSS 4.0, Drive Recorder, and 12.3&quot; display updates before pickup.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/wait-times/sienna"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs shadow-sm transition-colors"
            >
              Check Sienna Wait Times &rarr;
            </Link>
            <Link
              href="/guides/toyota-sienna-2026-vs-2027"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-amber-300 font-semibold text-xs transition-colors"
            >
              2026 vs 2027 Sienna Guide &rarr;
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <GearCard
            item={{
              id: 'sienna-seat-back-kick-mats',
              slug: 'sienna-seat-back-kick-mats',
              title: 'Seat-Back Kick Mats & Rear Organizer Protectors (2-Pack)',
              brand: 'Family Cabin Gear',
              category: 'Kid-Proof Cabin',
              badge: '2nd-Row Essential',
              priceEstCad: '$25 – $38 CAD',
              description:
                'Wipe-clean waterproof kick mats with tablet/snack pockets that shield front seatbacks from muddy winter boots and 2nd-row captain’s chair passengers.',
              whyBuy:
                'Saves soft-touch front seatbacks from salt scuffs, cleats, and stroller wheels on day-one family road trips.',
              searchQuery: 'car seat back protector kick mat organizer Toyota Sienna',
              searchKeywordsCA: 'car seat back protector kick mat organizer Toyota Sienna',
              searchKeywordsUS: 'car seat back protector kick mat organizer Toyota Sienna',
              compatibility: 'Sienna 7-Pass & 8-Pass (2021–2027)',
              fitment: 'Universal Front Seatback Fit',
              buttonLabel: 'Search Live Stock on Amazon ↗',
              fallbackIcon: 'armchair',
              models: ['sienna', 'sienna-hybrid'],
              activeModel: 'sienna',
            }}
            placement="guide_sienna_accessories"
            showCheckbox={false}
            className="w-full"
          />

          <GearCard
            item={{
              id: 'fitcamx-sienna-delivery',
              slug: 'fitcamx-sienna',
              title: 'FitcamX 4K OEM-Integrated Mirror-Tap Dashcam (Sienna)',
              brand: 'FitcamX',
              category: 'Tech & Security',
              badge: 'OEM Mirror Tap',
              priceEstCad: '$210 – $280 CAD',
              description:
                'Snaps into the Sienna rearview mirror shroud with zero exposed wires. Note: 2027 TSS 4.0 trims add a factory Drive Recorder, while 2021–2026 trims need aftermarket 4K capture.',
              whyBuy:
                'Plug-and-play Y-splitter mirror power tap preserves factory warranty and delivers crisp 4K loop recording.',
              asin: 'B09GFNZK3C',
              asin_ca: 'B09GFNZK3C',
              asin_us: 'B09GFNZK3C',
              searchQuery: 'Fitcamx 4K dash cam Toyota Sienna OEM',
              searchKeywordsCA: 'Fitcamx 4K dash cam Toyota Sienna OEM',
              searchKeywordsUS: 'Fitcamx 4K dash cam Toyota Sienna OEM',
              compatibility: '2021–2026 Sienna (2027 TSS 4.0 includes Drive Recorder)',
              fitment: 'OEM Mirror Shroud Tap',
              buttonLabel: 'Check FitcamX on Amazon ↗',
              imageUrl: '/assets/gear/fitcamx-rav4.webp',
              fallbackIcon: 'camera',
              models: ['sienna', 'sienna-hybrid'],
              activeModel: 'sienna',
            }}
            placement="guide_sienna_accessories"
            showCheckbox={false}
            className="w-full"
          />

          <GearCard
            item={{
              id: 'sienna-rear-bumper-guard',
              slug: 'sienna-rear-bumper-guard',
              title: 'Rear Bumper Guard & Sill Scuff Plate Protector (Sienna)',
              brand: 'Cargo Protection',
              category: 'Exterior & Cargo',
              badge: 'Stroller & Dog Shield',
              priceEstCad: '$35 – $65 CAD',
              description:
                'Textured TPE or brushed-metal rear bumper lip guard that shields the Sienna’s low load-in sill from strollers, coolers, hockey bags, and dog claws.',
              whyBuy:
                'Prevents deep paint gouges along the painted rear bumper step before your first Costco run or family camping trip.',
              searchQuery: 'Toyota Sienna 2021-2027 rear bumper protector scuff plate',
              searchKeywordsCA: 'Toyota Sienna 2021-2027 rear bumper protector scuff plate',
              searchKeywordsUS: 'Toyota Sienna 2021-2027 rear bumper protector scuff plate',
              compatibility: 'Sienna All Trims (2021–2027)',
              fitment: '3M Adhesive Sill Fit',
              buttonLabel: 'Search Live Stock on Amazon ↗',
              fallbackIcon: 'shield',
              models: ['sienna', 'sienna-hybrid'],
              activeModel: 'sienna',
            }}
            placement="guide_sienna_accessories"
            showCheckbox={false}
            className="w-full"
          />

          <GearCard
            item={{
              id: 'ticonn-faraday-pouch-sienna',
              slug: 'rfid-faraday-key-fob-pouch',
              title: 'TICONN RFID Faraday Key Fob Signal-Blocker Pouch (2-Pack)',
              brand: 'TICONN',
              category: 'Tech & Security',
              badge: 'Anti-Theft Essential',
              priceEstCad: '$15 – $22 CAD',
              description:
                'Dual-layer carbon-fiber Faraday pouch that blocks smart key wireless signals to prevent driveway relay theft attacks across Ontario, Quebec, and BC.',
              whyBuy:
                'Blocks 100% of RFID/keyless-entry signals when stored at home—essential overnight protection for high-demand Toyota hybrids.',
              asin: 'B07MDF5TX9',
              asin_ca: 'B07MDF5TX9',
              asin_us: 'B07MDF5TX9',
              searchQuery: 'TICONN RFID Faraday key fob pouch',
              searchKeywordsCA: 'TICONN RFID Faraday key fob pouch',
              searchKeywordsUS: 'TICONN RFID Faraday key fob pouch',
              compatibility: 'All Toyota Smart Key Fobs (2021–2027)',
              fitment: 'Universal Smart Key Fit',
              buttonLabel: 'Check TICONN on Amazon ↗',
              imageUrl: '/assets/gear/faraday-pouch.webp',
              fallbackIcon: 'shield',
              models: ['sienna', 'sienna-hybrid'],
              activeModel: 'sienna',
            }}
            placement="guide_sienna_accessories"
            showCheckbox={false}
            className="w-full"
          />
        </div>
      </section>

      {/* Delivery Day Inspection Checklist */}
      <section className="space-y-4 pt-4">
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-500 uppercase tracking-wider">
              <Package className="h-4 w-4" />
              <span>Dealership Delivery Day Protocol</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              Sienna Delivery Day: What to Inspect Before Signing
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Before driving your new Sienna off the dealer lot, run through this quick 4-point delivery check:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 space-y-2">
              <div className="flex items-center gap-2 font-bold text-zinc-900 dark:text-zinc-100">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>1. Verify 2 Working Smart Keys</span>
              </div>
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Confirm both smart fobs and cut mechanical emergency keys are handed over at delivery, and test the power sliding door &amp; liftgate buttons on both fobs.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 space-y-2">
              <div className="flex items-center gap-2 font-bold text-zinc-900 dark:text-zinc-100">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>2. Check Hybrid Battery Intake Vents</span>
              </div>
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Inspect the hybrid traction battery cooling vents beneath the front seats so no dealer shipping plastic or ill-fitting mat obstructs airflow.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 space-y-2">
              <div className="flex items-center gap-2 font-bold text-zinc-900 dark:text-zinc-100">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>3. Test Super-Long Slide &amp; Kick Sensors</span>
              </div>
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Slide both 2nd-row captain&apos;s chairs full travel forward and back, and test the hands-free kick sensors on both sliding doors and the rear liftgate.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 space-y-2">
              <div className="flex items-center gap-2 font-bold text-zinc-900 dark:text-zinc-100">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>4. Reject Mandatory Dealer Add-Ons</span>
              </div>
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Audit the bill of sale for inflated nitrogen tire fills, VIN etching, or dealer protection packages before signing final finance paperwork.
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-zinc-200 dark:border-zinc-800">
            <span className="text-xs text-zinc-500">
              Need a full printable delivery checklist?
            </span>
            <Link
              href="/delivery-prep"
              className="text-xs font-bold text-amber-500 hover:text-amber-400 inline-flex items-center gap-1"
            >
              Access Complete 25-Point Delivery Checklist &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="space-y-4 pt-2">
        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-amber-500" />
          Frequently Asked Questions
        </h2>

        <div className="space-y-3">
          {siennaFaqData.map((faq, index) => (
            <div
              key={index}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 sm:p-5 space-y-2 shadow-2xs"
            >
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                {faq.question}
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Cross-Link Bridges */}
      <section aria-label="Related Sienna Resources" className="space-y-3 pt-2">
        <h2 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
          <Wrench className="h-4 w-4 text-amber-500" />
          More Sienna Guides &amp; Live Tracking
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link
            href="/guides/sienna-mods"
            className="group rounded-xl border border-amber-500/30 bg-amber-500/5 hover:bg-amber-500/10 p-4 transition-colors flex items-center justify-between gap-3"
          >
            <span className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Looking for Air Lift 1000 helper springs, CURT/Torklift hitches, or liftgate LED pods? View Sienna Mechanical &amp; Towing Mods &rarr;
            </span>
            <ArrowRight className="h-4 w-4 text-amber-500 shrink-0 group-hover:translate-x-0.5 transition-transform" />
          </Link>

          <Link
            href="/guides/toyota-sienna-trailer-hitch-guide"
            className="group rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-amber-500/40 p-4 transition-colors flex items-center justify-between gap-3"
          >
            <span className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Planning Bike Racks or Towing? Read Sienna Hitch &amp; Kick-Sensor Guide &rarr;
            </span>
            <ArrowRight className="h-4 w-4 text-amber-500 shrink-0 group-hover:translate-x-0.5 transition-transform" />
          </Link>

          <Link
            href="/wait-times/sienna"
            className="group rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-amber-500/40 p-4 transition-colors flex items-center justify-between gap-3"
          >
            <span className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Check Live Canadian Sienna Wait Times &rarr;
            </span>
            <ArrowRight className="h-4 w-4 text-amber-500 shrink-0 group-hover:translate-x-0.5 transition-transform" />
          </Link>

          <Link
            href="/inventory?model=Toyota%20Sienna"
            className="group rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-amber-500/40 p-4 transition-colors flex items-center justify-between gap-3"
          >
            <span className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Explore In-Transit Sienna Stock &rarr;
            </span>
            <ArrowRight className="h-4 w-4 text-amber-500 shrink-0 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </section>

      {/* Full FTC & Canadian Ad Standards Affiliate Disclosure Banner */}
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
          <strong>FTC &amp; Ad Standards Canada Notice:</strong> toyotawaits.ca is an independent, enthusiast-run tracking platform and community resource. We participate in verified affiliate partner programs, including the Amazon Associates Program. If you purchase through curated gear links on this guide, we may earn an affiliate commission at zero additional cost to you. We only recommend products thoroughly field-tested and vetted by our Canadian Sienna community members.
        </p>
      </div>

      {/* Legal & Editorial Disclaimer */}
      <GuideDisclaimer />
    </div>
  );
}
