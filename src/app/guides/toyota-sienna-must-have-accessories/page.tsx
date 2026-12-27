import React, { Suspense } from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { BackButton } from '@/components/common/back-button';
import { ShareButton } from '@/components/ui/ShareButton';
import { GuideDisclaimer } from '@/components/common/GuideDisclaimer';
import { Badge } from '@/components/ui/badge';
import { GearItemCard, QuickJumpGrid, type QuickJumpItem } from '@/components/guides/GearItemCard';
import { MapleTorqueSlot1Card } from '@/components/gear/MapleTorqueSlot1Card';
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
  {
    question: 'How do I stop items from falling under the Toyota Sienna center console?',
    answer:
      'The 4th-gen Sienna’s floating bridge console leaves an open floor tunnel ("the Abyss") where phones, keys, and kids’ snacks easily slide toward the pedals. Installing a custom-molded lower console bridge organizer / gap blocker seals off that under-console cavity, while a 6-section drop-in armrest grid divider keeps small everyday items organized and within reach.',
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

const quickJumpItems: QuickJumpItem[] = [
  { rank: 1, label: 'Floor Liners', icon: 'floor-mat' },
  { rank: 2, label: 'Abyss Blocker', icon: 'console-tray' },
  { rank: 3, label: '6-Grid Divider', icon: 'console-tray' },
  { rank: 4, label: 'Armrest Pad', icon: 'kick-mat' },
  { rank: 5, label: 'Cup Liners', icon: 'console-tray' },
  { rank: 6, label: 'Screen Glass', icon: 'screen-glass' },
  { rank: 7, label: 'Dash Cover', icon: 'screen-glass' },
  { rank: 8, label: '4K Dashcam', icon: 'dashcam' },
  { rank: 9, label: 'Door Sills', icon: 'bumper-guard' },
  { rank: 10, label: 'Bumper Guard', icon: 'bumper-guard' },
  { rank: 11, label: 'Window Shades', icon: 'screen-glass' },
  { rank: 12, label: 'Faraday Pouch', icon: 'faraday-pouch' },
  { rank: 13, label: 'Spare Tire Kit', icon: 'trailer-hitch' },
];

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
            12 Community Essentials
          </Badge>
        </div>

        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-zinc-900 dark:text-zinc-50 leading-tight">
          Top 7 Must-Have Toyota Sienna Accessories (2021–2027) — Delivery Day Gear
        </h1>

        <p className="text-xs text-zinc-400">
          Curated owner picks &middot; Qualifying Amazon &amp; partner links support ToyotaWaits.
        </p>

        <QuickJumpGrid items={quickJumpItems} title="Quick-Jump Sienna Delivery Gear" />
      </div>

      {/* Top 12 Sienna GearItemCard List (High-Contrast Mobile Scannability) */}
      <section aria-label="Top 7 Sienna Delivery Day Essentials" className="space-y-6">
        <MapleTorqueSlot1Card
          modelKey="sienna"
          variant="list"
          fallback={
            <GearItemCard
              rank={1}
              slug="high-wall-floor-liners-sienna"
              badgeText="Day-One Essential"
              title="3W / TuxMat High-Wall 3-Row & Cargo All-Weather Floor Liners"
              fitmentPill="Fits 2021–2027"
              priceEst="$330 – $420 CAD"
              bestFor="Protecting 3-row carpets and deep sunken cargo well from winter salt brine."
              bullets={[
                'Fitment Note: Contours cleanly around 2nd-row Super-Long Slide tracks without blocking hybrid battery intake vents.',
                'Why It’s Worth It: Full-height sidewall coverage catches melted slush and kid spills that factory rubber mats miss.',
              ]}
              imageUrl="/assets/gear/tuxmat-floor-liners.webp"
              illustration="floor-mat"
              asin="B0CFV5R8QM"
              searchQuery="TuxMat Toyota Sienna 2021-2027 all weather floor mats"
              ctaLabel="View TuxMat on Amazon ↗"
            />
          }
        />

        <GearItemCard
          rank={2}
          slug="muslogy-sienna"
          badgeText="Partner Deal · 2% Off (TOYOTAWAITS)"
          title='Center Console "Abyss" Gap Blocker & Lower Bridge Organizer (DINGJIAN / Muslogy)'
          fitmentPill="Fits 2021–2027"
          priceEst="$28 – $45 CAD"
          bestFor='Stopping phones, keys, and kids’ snacks from falling into the deep front floor tunnel gap ("the Abyss").'
          bullets={[
            'Fitment Note: Fits 2021–2027 Toyota Sienna center console bridge—2% Off with code TOYOTAWAITS via Muslogy partner link.',
            'Why It’s Worth It: Friction-locks into the open lower bridge cavity with zero tape so items never roll toward the pedals.',
          ]}
          imageUrl="/assets/gear/muslogy-sienna-organizer.webp"
          illustration="console-tray"
          searchQuery="Toyota Sienna center console lower bridge organizer gap blocker"
          destinationUrl="/out/muslogy-sienna"
          isPartnerDeal={true}
          ctaLabel="Get 2% Off on Muslogy ↗"
        />

        <GearItemCard
          rank={3}
          slug="sienna-6-grid-console-divider"
          badgeText="Cabin Organization"
          title="6-Section Drop-In Center Console Grid Divider (Treesiche / Kattys Style)"
          fitmentPill="Fits 2021–2027"
          priceEst="$22 – $34 CAD"
          bestFor="Dividing the cavernous armrest storage bin into 6 neat compartments so small items stay reachable."
          bullets={[
            'Fitment Note: Custom-molded drop-in fit for 2021–2027 Sienna center armrest storage box.',
            'Why It’s Worth It: Keeps sunglasses, toll transponders, lip balm, and charging cables separated instead of buried.',
          ]}
          imageUrl="/assets/gear/console-tray-organizer.webp"
          illustration="console-tray"
          searchQuery="Toyota Sienna 2021-2027 center console divider organizer 6 grid"
          ctaLabel="View on Amazon ↗"
        />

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

        <GearItemCard
          rank={4}
          slug="sienna-armrest-cover-pad"
          badgeText="Comfort & Pet Defense"
          title="Padded Center Console Armrest Cover & Door Elbow Cushion (EMZ / DINGJIAN)"
          fitmentPill="Fits 2021–2027"
          priceEst="$26 – $38 CAD"
          bestFor="Protecting the center armrest from dog claws, kid elbows, and wear while adding highway comfort."
          bullets={[
            'Fitment Note: Tailored elastic-sleeve fit for 2021–2027 Sienna center console lid.',
            'Why It’s Worth It: Adds plush memory-foam elbow support on long road trips and wipes clean after messy snacks.',
          ]}
          imageUrl="/assets/gear/muslogy-armrest-cover.webp"
          illustration="kick-mat"
          searchQuery="Toyota Sienna center console armrest cover pad cushion"
          ctaLabel="View on Amazon ↗"
        />

        <GearItemCard
          rank={5}
          slug="sienna-cup-holder-door-liners"
          badgeText="Kid-Proof Cabin"
          title="Silicone Cup-Holder & Door-Pocket Liner Set"
          fitmentPill="Fits 2021–2027"
          priceEst="$24 – $36 CAD"
          bestFor="Making sticky juice spills, melted candy, and crumbs in cup holders and door nooks removable and sink-washable."
          bullets={[
            'Fitment Note: Custom-cut 2021–2027 Sienna trim-accented liner set covering front, 2nd-row, and 3rd-row pockets.',
            'Why It’s Worth It: Pull out a single sticky silicone insert and rinse it in the sink instead of scrubbing deep door pockets.',
          ]}
          illustration="console-tray"
          searchQuery="Toyota Sienna 2021-2027 cup holder door pocket liner inserts"
          ctaLabel="View on Amazon ↗"
        />

        <GearItemCard
          rank={6}
          slug="screen-protector-sienna"
          badgeText="Display Defense"
          title="Spigen 9H Tempered Glass Infotainment Screen Protector"
          fitmentPill="Fits 2021–2027"
          priceEst="$24 – $35 CAD"
          bestFor="Eliminating fingerprints, sun glare, and scratches on the center touchscreen."
          bullets={[
            'Fitment Note: Verify your trim screen size—2021–2026 lower trims use 8" displays, while 2025+ & 2027 trims standardize on 12.3".',
            'Why It’s Worth It: Oleophobic 9H glass preserves crisp touch response and cuts harsh highway glare.',
          ]}
          imageUrl="/assets/gear/spigen-screen-protector.webp"
          illustration="screen-glass"
          searchQuery="Spigen tempered glass screen protector Toyota Sienna 12.3"
          ctaLabel="View on Amazon ↗"
        />

        <GearItemCard
          rank={7}
          slug="sienna-suede-dash-cover"
          badgeText="Glare Reduction"
          title="Matte Suede Anti-Glare Dashboard Cover Mat"
          fitmentPill="Fits 2021–2027 (HUD Note)"
          priceEst="$35 – $55 CAD"
          bestFor="Eliminating harsh windshield glare on sunny drives without the shiny reflection or wrinkling of cheap dash mats."
          bullets={[
            'Fitment Note: Custom-cut 2021–2027 Sienna dash contour—confirm Head-Up Display (HUD) cutout compatibility for Platinum trims.',
            'Why It’s Worth It: Cuts eye-straining dashboard bounce on the Sienna’s deep, steeply raked windshield.',
          ]}
          illustration="screen-glass"
          searchQuery="Toyota Sienna 2021-2027 suede dashboard cover mat"
          ctaLabel="View on Amazon ↗"
        />

        <GearItemCard
          rank={8}
          slug="fitcamx-sienna"
          badgeText="OEM Mirror Tap"
          title="FitcamX 4K OEM-Integrated Mirror-Tap Dashcam"
          fitmentPill="Fits 2021–2026 (See 2027 Note)"
          priceEst="$210 – $280 CAD"
          bestFor="Stealth 4K loop recording with zero dangling windshield wires."
          bullets={[
            'Fitment Note: 2027 Sienna trims with TSS 4.0 include a built-in Drive Recorder; 2021–2026 trims benefit most from FitcamX.',
            'Why It’s Worth It: Plug-and-play mirror shroud Y-splitter preserves factory warranty and avoids A-pillar airbag interference.',
          ]}
          imageUrl="/assets/gear/fitcamx-rav4.webp"
          illustration="dashcam"
          asin="B09GFNZK3C"
          searchQuery="Fitcamx 4K dash cam Toyota Sienna OEM"
          ctaLabel="View FitcamX on Amazon ↗"
        />

        <GearItemCard
          rank={9}
          slug="sienna-sliding-door-sill-guards"
          badgeText="Paint & Trim Shield"
          title="Sliding-Door Sill Scuff Protectors (WeatherTech / ABS Threshold Guards)"
          fitmentPill="Fits 2021–2027"
          priceEst="$45 – $75 CAD"
          bestFor="Preventing scratched paint and scuffed plastic where kids step in and out of the 2nd-row sliding doors."
          bullets={[
            'Fitment Note: Contoured for 2021–2027 Sienna front and 2nd-row sliding door thresholds.',
            'Why It’s Worth It: Absorbs gravel, winter cleats, and stroller scrapes before they chew through factory sill paint.',
          ]}
          illustration="bumper-guard"
          searchQuery="Toyota Sienna 2021-2027 door sill protector scuff plate"
          ctaLabel="View on Amazon ↗"
        />

        <GearItemCard
          rank={10}
          slug="sienna-rear-bumper-guard"
          badgeText="Cargo Protection"
          title="Rear Bumper Guard & Sill Scuff Plate Protector"
          fitmentPill="Fits 2021–2027"
          priceEst="$35 – $65 CAD"
          bestFor="Preventing paint gouges on the low load-in sill from strollers, coolers, and dog claws."
          bullets={[
            'Fitment Note: Contoured for the 4th-gen Sienna rear bumper step (2021–2027) with pre-applied 3M automotive tape.',
            'Why It’s Worth It: Textured non-slip surface protects clear-coat paint before your first heavy cargo haul.',
          ]}
          illustration="bumper-guard"
          searchQuery="Toyota Sienna 2021-2027 rear bumper protector scuff plate"
          ctaLabel="View on Amazon ↗"
        />

        <GearItemCard
          rank={11}
          slug="sienna-weathertech-window-shades"
          badgeText="Road-Trip & Camping"
          title="Full-Cabin Privacy & Road-Trip Window Shade Kit (WeatherTech Complete Set)"
          fitmentPill="Fits 2021–2027"
          priceEst="$190 – $250 CAD"
          bestFor="Blocking sun for sleeping kids on road trips or overnight hybrid climate-control car camping."
          bullets={[
            'Fitment Note: Custom-fit 2021–2027 Sienna full vehicle window set with dual-sided reflective/blackout finish.',
            'Why It’s Worth It: Snaps snugly into window frames with zero suction cups—ideal for midday naps and Sienna Ready Mode camping.',
          ]}
          illustration="screen-glass"
          searchQuery="WeatherTech SunShade full vehicle kit Toyota Sienna"
          ctaLabel="View on Amazon ↗"
        />

        <GearItemCard
          rank={12}
          slug="rfid-faraday-key-fob-pouch"
          badgeText="Anti-Theft Essential"
          title="TICONN RFID Faraday Key Fob Signal-Blocker Pouch (2-Pack)"
          fitmentPill="Fits 2021–2027"
          priceEst="$15 – $22 CAD"
          bestFor="Blocking driveway relay-attack key fob cloning overnight."
          bullets={[
            'Fitment Note: Fits all 2021–2027 Toyota Sienna smart key fobs (2-pack covers both primary and spare keys).',
            'Why It’s Worth It: Dual-layer carbon-fiber Faraday shielding blocks 100% of wireless signals at home.',
          ]}
          imageUrl="/assets/gear/faraday-pouch.webp"
          illustration="faraday-pouch"
          asin="B07MDF5TX9"
          searchQuery="TICONN RFID Faraday key fob pouch"
          ctaLabel="View TICONN on Amazon ↗"
        />

        <GearItemCard
          rank={13}
          slug="sienna-compact-spare-tire-kit"
          badgeText="No Factory Spare Fix"
          title="Compact Spare Tire & Jack Kit"
          fitmentPill="Fits 2021–2027"
          priceEst="$600 – $1,150 CAD"
          bestFor="Replacing the factory 12V sealant kit with a real donut wheel and scissor jack on road trips."
          bullets={[
            'Fitment Note: Most 4th-gen Sienna AWD and upper trims ship with only a 12V inflator and sealant kit—no physical spare tire.',
            'Why It’s Worth It: Liquid sealant cannot repair sidewall blowouts or larger tread punctures; a compact spare + jack keeps your family moving.',
          ]}
          illustration="trailer-hitch"
          searchQuery="2021-2027 Toyota Sienna compact spare tire kit"
          ctaLabel="Search Spare Kit ↗"
        />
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
