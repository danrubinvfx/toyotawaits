import React, { Suspense } from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { BackButton } from '@/components/common/back-button';
import { ShareButton } from '@/components/ui/ShareButton';
import { GuideDisclaimer } from '@/components/common/GuideDisclaimer';
import { Badge } from '@/components/ui/badge';
import { GearItemCard, QuickJumpGrid, type QuickJumpItem } from '@/components/guides/GearItemCard';
import { SeasonalDealBanner } from '@/components/monetization/SeasonalDealBanner';
import {
  Car,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  HelpCircle,
  Wrench,
} from 'lucide-react';

export const dynamic = 'force-dynamic';
export const { instant } = { instant: false };

export function generateMetadata(): Metadata {
  const title = 'Top 7 Must-Have Toyota Highlander Accessories (2020–2027) — Delivery Day Gear | ToyotaWaits';
  const description =
    'Community-vetted delivery day gear and must-have accessories for 2020–2027 Toyota Highlander Gas & Hybrid owners. 3-row floor liners, TSS dashcams, screen protectors, and console trays.';
  const canonical = 'https://www.toyotawaits.ca/guides/toyota-highlander-must-have-accessories';

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: 'ToyotaWaits.ca',
      locale: 'en_CA',
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

const highlanderFaqData = [
  {
    question: 'Do Grand Highlander accessories fit the standard Toyota Highlander?',
    answer:
      'No. The standard Toyota Highlander (XU70, 2020–2027) has a different cabin floorpan, 2nd/3rd-row seat track geometry, and center console layout than the larger Grand Highlander. Always verify XU70 fitment before ordering floor mats or console organizers.',
  },
  {
    question: 'What are the best all-weather floor mats for a 3-row Toyota Highlander?',
    answer:
      "Custom high-wall TPE liners like TuxMat or WeatherTech HP provide full dead-pedal coverage in the front row and protect the 2nd-row captain's chairs or bench pass-through and 3rd-row footwell from winter salt and slush.",
  },
  {
    question: 'How do I install a dashcam in a 2020–2027 Toyota Highlander without hanging wires?',
    answer:
      'Use a mirror-tap adapter or OEM-housing dashcam like FitcamX that plugs directly into the Toyota Safety Sense (TSS 2.5+ / TSS 3.0) rearview mirror harness—verify whether your trim uses the 10-pin Type A or 12/16-pin connector before ordering.',
  },
];

const structuredFaqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: highlanderFaqData.map((faq) => ({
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
  headline: 'Top 7 Must-Have Toyota Highlander Accessories (2020–2027) — Delivery Day Gear',
  description:
    'Community-vetted delivery day gear and must-have accessories for 2020–2027 Toyota Highlander Gas & Hybrid owners. 3-row floor liners, TSS dashcams, screen protectors, and console trays.',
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
  mainEntityOfPage: 'https://www.toyotawaits.ca/guides/toyota-highlander-must-have-accessories',
};

const quickJumpItems: QuickJumpItem[] = [
  { rank: 1, label: 'Floor Liners', icon: 'floor-mat' },
  { rank: 2, label: '4K Dashcam', icon: 'dashcam' },
  { rank: 3, label: 'Screen Glass', icon: 'screen-glass' },
  { rank: 4, label: 'Console Tray', icon: 'console-tray' },
  { rank: 5, label: 'Cargo Liner', icon: 'bumper-guard' },
  { rank: 6, label: 'Trailer Hitch', icon: 'trailer-hitch' },
  { rank: 7, label: 'Faraday Pouch', icon: 'faraday-pouch' },
];

export default function HighlanderMustHaveAccessoriesPage() {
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

      {/* Top FTC & Canadian Ad Standards Affiliate Disclosure Banner */}
      <div
        role="region"
        aria-label="Affiliate Disclosure"
        data-testid="top-affiliate-disclosure"
        className="rounded-xl border border-amber-500/30 bg-amber-500/10 dark:bg-amber-500/5 px-4 py-3 text-xs text-zinc-700 dark:text-zinc-300 flex items-start gap-2.5"
      >
        <ShieldCheck className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>FTC &amp; Ad Standards Canada Disclosure:</strong> As an Amazon Associate, ToyotaWaits earns from qualifying purchases. All links below route automatically to Amazon.ca or Amazon.com for your region at zero extra cost to you.
        </p>
      </div>

      {/* Header & Navigation */}
      <Suspense fallback={null}>
        <SeasonalDealBanner modelSlug="highlander" modelName="Toyota Highlander" />
      </Suspense>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <BackButton label="← Back to Guides Almanac" fallbackHref="/guides" />
          <ShareButton
            variant="header"
            title="Top 7 Must-Have Toyota Highlander Accessories (2020–2027)"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge className="bg-amber-500 text-zinc-950 font-bold gap-1 text-xs hover:bg-amber-400">
            <Car className="h-3.5 w-3.5" />
            Highlander Delivery Gear
          </Badge>
          <Badge
            variant="outline"
            className="border-amber-500/30 text-amber-600 dark:text-amber-300 text-xs font-semibold"
          >
            4th-Gen XU70 (2020–2027) Gas &amp; Hybrid
          </Badge>
          <Badge variant="secondary" className="text-xs">
            7 Community Essentials
          </Badge>
        </div>

        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-zinc-900 dark:text-zinc-50 leading-tight">
          Top 7 Must-Have Toyota Highlander Accessories (2020–2027) — Delivery Day Gear
        </h1>

        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
          Community-vetted Day 1 protection, cabin organization, and security upgrades engineered specifically for the 4th-generation standard 3-row Toyota Highlander (XU70).
        </p>

        {/* Fitment Callout Box */}
        <div
          role="note"
          data-testid="xu70-fitment-callout"
          className="rounded-2xl border border-sky-500/30 bg-sky-500/10 dark:bg-sky-950/30 p-4 sm:p-5 space-y-2"
        >
          <div className="flex items-center gap-2 text-sky-700 dark:text-sky-300 font-bold text-xs sm:text-sm">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Important XU70 Fitment Check: Standard Highlander vs. Grand Highlander</span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
            This guide covers the 4th-Gen <strong>Toyota Highlander (2020–2027, Gas &amp; Hybrid)</strong>. The larger Grand Highlander uses a different floorpan, 2nd/3rd-row seat geometry, and center console layout—accessories are <strong>not interchangeable</strong>.
          </p>
          <Link
            href="/guides/grand-highlander-mods"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 dark:text-sky-300 hover:underline"
          >
            <span>Ordered a Grand Highlander instead? View our Grand Highlander Utility Mods Guide</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <QuickJumpGrid items={quickJumpItems} title="Quick-Jump Highlander Delivery Gear" />
      </div>

      {/* Top 7 Highlander GearItemCard List */}
      <section aria-label="Top 7 Highlander Delivery Day Essentials" className="space-y-6">
        <GearItemCard
          rank={1}
          slug="tuxmat-highlander-floor-liners"
          badgeText="Floor Protection · Direct Fit (XU70)"
          title="TuxMat Custom 3-Row All-Weather Floor Liners (2020–2027 Highlander — 7 or 8 Passenger)"
          fitmentPill="Fits 2020–2027 XU70"
          priceEst="$290 – $360 CAD"
          bestFor="Sealing 1st, 2nd, and 3rd-row carpets plus the driver dead pedal against winter salt and slush."
          bullets={[
            'Fitment Note: Select 7-passenger (2nd-row captain’s chairs) or 8-passenger (2nd-row bench) to match your XU70 seating layout.',
            'Why It’s Worth It: High-wall coverage extends up the center tunnel and door sills while keeping the Hybrid battery intake vent under the rear seat unobstructed.',
          ]}
          imageUrl="/assets/gear/tuxmat-floor-liners.webp"
          illustration="floor-mat"
          searchQuery="TuxMat Toyota Highlander 2020-2027 all weather floor mats"
          ctaLabel="Search Amazon ↗"
        />

        <GearItemCard
          rank={2}
          slug="fitcamx-highlander-dashcam"
          badgeText="Tech & Security · Zero Wire Splicing"
          title="FitcamX 4K OEM-Look Integrated Dashcam (TSS Mirror Plug & Play)"
          fitmentPill="Fits 2020–2026 TSS"
          priceEst="$230 – $280 CAD"
          bestFor="Factory-clean 4K front (or front + rear) dashcam recording with zero hanging cables or fuse-box tapping."
          bullets={[
            'Fitment Note: Pluggable Y-splitter taps into the Toyota Safety Sense rearview mirror housing—check if your trim uses the 10-pin Type A or 12/16-pin connector.',
            'Why It’s Worth It: Replaces the plastic mirror shroud so it looks 100% OEM from outside while preserving factory warranty.',
          ]}
          imageUrl="/assets/gear/fitcamx-dashcam.webp"
          illustration="dashcam"
          searchQuery="Fitcamx 4K dash cam Toyota Highlander 2020-2026"
          ctaLabel="Search Amazon ↗"
        />

        <GearItemCard
          rank={3}
          slug="spigen-highlander-screen-protector"
          badgeText="Display Care · Anti-Fingerprint"
          title='Spigen 9H Tempered Glass Infotainment Screen Protector (12.3" / 8" Multimedia)'
          fitmentPill="Fits 2020–2027"
          priceEst="$35 – $50 CAD"
          bestFor="Preventing micro-scratches, glare, and smudging on the Highlander’s central touchscreen from Day 1."
          bullets={[
            'Fitment Note: Verify whether your trim has the 12.3-inch widescreen (Limited/Platinum/2023+ XLE) or the 8-inch display (LE/early XLE) before ordering.',
            'Why It’s Worth It: Oleophobic matte/clear 9H glass preserves touch responsiveness and includes an auto-alignment frame for bubble-free install.',
          ]}
          imageUrl="/assets/gear/screen-protector.webp"
          illustration="screen-glass"
          searchQuery="Spigen tempered glass screen protector Toyota Highlander 12.3"
          ctaLabel="Search Amazon ↗"
        />

        <GearItemCard
          rank={4}
          slug="highlander-center-console-tray"
          badgeText="Interior Organization · Delivery Day 1"
          title="Custom-Fit Center Console Drop-In Organizer Tray & Armrest Divider"
          fitmentPill="Fits 2020–2027 XU70"
          priceEst="$24 – $35 CAD"
          bestFor="Turning the deep XU70 roll-top center console bin into a clean two-tier organizer."
          bullets={[
            'Fitment Note: Built specifically for the 2020–2027 standard Highlander sliding/roll-top console (does not fit Grand Highlander).',
            'Why It’s Worth It: Includes non-slip rubberized inserts so toll transponders, sunglasses, and charging cables never rattle.',
          ]}
          imageUrl="/assets/gear/console-tray-organizer.webp"
          illustration="console-tray"
          searchQuery="Toyota Highlander 2020-2027 center console organizer tray"
          ctaLabel="Search Amazon ↗"
        />

        <GearItemCard
          rank={5}
          slug="highlander-cargo-liner-seatback"
          badgeText="Cargo & Utility · Pet & Stroller Shield"
          title="3-Row Cargo Liner with Split Rear Seatback Protectors (50/50 or 60/40 Fold)"
          fitmentPill="Fits 2020–2027 XU70"
          priceEst="$110 – $170 CAD"
          bestFor="Protecting the carpeted 3rd-row seatbacks from strollers, hockey bags, dog claws, and winter salt."
          bullets={[
            'Fitment Note: Split-design velcro/tether backrest mats let you fold either side of the 3rd row flat without removing the liner.',
            'Why It’s Worth It: Textured TPE surface stops cargo from sliding while keeping the lower storage compartment handle accessible.',
          ]}
          imageUrl="/assets/gear/cargo-liner.webp"
          illustration="bumper-guard"
          searchQuery="Toyota Highlander 2020-2027 cargo mat backrest protector"
          ctaLabel="Search Amazon ↗"
        />

        <GearItemCard
          rank={6}
          slug="curt-highlander-trailer-hitch"
          badgeText="Towing & Cargo · Bike Rack Ready"
          title="CURT Class 3 2-Inch Trailer Hitch Receiver (5,000 lbs Gas / 3,500 lbs Hybrid)"
          fitmentPill="Fits 2020–2026 XU70"
          priceEst="$260 – $340 CAD"
          bestFor="Adding a 2-inch receiver for hitch-mounted bike racks, ski carriers, or utility trailers at half the dealer install price."
          bullets={[
            'Fitment Note: Rated to 5,000 lbs GTW (Gas V6/Turbo) and 3,500 lbs GTW (Highlander Hybrid)—check your trim’s kick-sensor clearance if equipped.',
            'Why It’s Worth It: Concealed cross-tube bolts directly to factory frame weld nuts with no drilling required.',
          ]}
          imageUrl="/assets/gear/curt-trailer-hitch.webp"
          illustration="trailer-hitch"
          searchQuery="Curt Class 3 trailer hitch Toyota Highlander 2020-2026"
          ctaLabel="Search Amazon ↗"
        />

        <GearItemCard
          rank={7}
          slug="ticonn-faraday-key-fob-pouch"
          badgeText="Anti-Theft Security · Relay Theft Protection"
          title="TICONN RFID Faraday Key Fob Signal-Blocker Pouches (2-Pack)"
          fitmentPill="Universal Smart Key"
          priceEst="$16 – $22 CAD"
          bestFor="Blocking keyless-entry relay theft attacks on Toyota smart keys parked in driveways overnight."
          bullets={[
            'Fitment Note: Fits both primary and spare Toyota Highlander smart key fobs with room for a house key in the outer non-shielded pocket.',
            'Why It’s Worth It: Dual-layer carbon-fiber RF shielding blocks fob signal amplification—essential for high-theft metro areas in ON & QC.',
          ]}
          imageUrl="/assets/gear/faraday-pouch.webp"
          illustration="faraday-pouch"
          asin="B07MDF5TX9"
          searchQuery="TICONN Faraday bag for key fob"
          ctaLabel="View Product on Amazon ↗"
        />
      </section>

      {/* Frequently Asked Questions */}
      <section className="space-y-4 pt-2">
        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-amber-500" />
          Frequently Asked Questions
        </h2>

        <div className="space-y-3">
          {highlanderFaqData.map((faq, index) => (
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

      {/* Cross-Link CTAs */}
      <section aria-label="Related Highlander Resources" className="space-y-3 pt-2">
        <h2 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
          <Wrench className="h-4 w-4 text-amber-500" />
          Next Steps for Highlander Buyers
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link
            href="/wait-times/highlander"
            className="group rounded-xl border border-amber-500/30 bg-amber-500/5 hover:bg-amber-500/10 p-4 transition-colors flex items-center justify-between gap-3"
          >
            <span className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Check Live Toyota Highlander Wait Times &amp; Trim Allocations &rarr;
            </span>
            <ArrowRight className="h-4 w-4 text-amber-500 shrink-0 group-hover:translate-x-0.5 transition-transform" />
          </Link>

          <Link
            href="/guides/best-toyota-all-weather-floor-mats"
            className="group rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-amber-500/40 p-4 transition-colors flex items-center justify-between gap-3"
          >
            <span className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Compare TuxMat vs. WeatherTech HP in Our Floor Mat Shootout &rarr;
            </span>
            <ArrowRight className="h-4 w-4 text-amber-500 shrink-0 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </section>

      {/* Legal & Editorial Disclaimer */}
      <GuideDisclaimer />
    </div>
  );
}
