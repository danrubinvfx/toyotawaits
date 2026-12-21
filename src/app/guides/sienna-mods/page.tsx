import React from 'react';
import Link from 'next/link';
import { Metadata } from 'next';
import { GuideHero } from '@/components/guides/guide-hero';
import { ToolChecklist } from '@/components/guides/tool-checklist';
import { GearItemCard, QuickJumpGrid, type QuickJumpItem } from '@/components/guides/GearItemCard';
import { GearCard } from '@/components/gear/GearCard';
import { CupHolderDiagram, type CupHolderDiagramVariant } from '@/components/gear/CupHolderDiagram';
import { MapleTorqueGuideBanner } from '@/components/gear/MapleTorqueGuideBanner';
import { GuideDisclaimer } from '@/components/common/GuideDisclaimer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  AlertTriangle,
  Car,
  ChevronDown,
  Clock,
  ExternalLink,
  ShieldCheck,
  Sliders,
} from 'lucide-react';

export const revalidate = 604800;

interface CupHolderReviewEntry {
  slug: string;
  tableName: string;
  title: string;
  badge: string;
  diagramVariant: CupHolderDiagramVariant;
  diagramAlt: string;
  baseStyle: string;
  bottleFit: string;
  clearance: string;
  mugHandleSlot: 'Yes' | 'No';
  priceTier: string;
  ctaLabel: 'Check Price on Amazon ↗' | 'Browse on Etsy ↗';
  bestFor: string;
  tradeOff: string;
  highlight?: boolean;
}

const CUP_HOLDER_COMPARISON_DATA: CupHolderReviewEntry[] = [
  {
    slug: 'sienna-cup-holder-swigzy',
    tableName: 'Swigzy Offset Expander',
    title: 'Swigzy Offset Car Cup Holder Expander',
    badge: 'Best Overall · Offset Base',
    diagramVariant: 'swigzy-offset',
    diagramAlt: 'Technical diagram of Swigzy Offset Car Cup Holder Expander showing off-center twist-lock base and silicone grip tabs clearing the adjacent Sienna slot',
    baseStyle: 'Offset twist-lock (2.6"–3.8")',
    bottleFit: '32–40 oz (up to 9.8 cm)',
    clearance: 'Yes (clears adjacent slot)',
    mugHandleSlot: 'No',
    priceTier: '$$$ (Premium)',
    ctaLabel: 'Check Price on Amazon ↗',
    bestFor: 'Rattle-free daily highway driving with 32–40 oz Hydro Flask, Yeti, or Nalgene bottles.',
    tradeOff: 'Sits on a higher tier above the console, so extra-tall bottles can near the lower dash overhang in the front-most slot.',
    highlight: true,
  },
  {
    slug: 'sienna-cup-holder-seven-sparta',
    tableName: 'SEVEN SPARTA Offset',
    title: 'SEVEN SPARTA Offset Car Cup Holder Expander',
    badge: 'Best Value · Mug Handle Slot',
    diagramVariant: 'seven-sparta-handle',
    diagramAlt: 'Technical diagram of SEVEN SPARTA Offset Car Cup Holder Expander showing 1-inch sideways offset base and U-shaped mug handle cutout',
    baseStyle: 'Offset twist-lock (2.5"–3.75")',
    bottleFit: '32–40 oz (up to 9.7 cm)',
    clearance: 'Yes (shifts 1" sideways)',
    mugHandleSlot: 'Yes',
    priceTier: '$$ (Mid-Range)',
    ctaLabel: 'Check Price on Amazon ↗',
    bestFor: 'Coffee commuters who alternate between wide insulated bottles and handled travel mugs.',
    tradeOff: 'Two-piece screw-together base must be snugged down firmly before twisting into the Sienna slot to prevent loosening.',
  },
  {
    slug: 'sienna-cup-holder-etsy-3d',
    tableName: '3D-Printed Sienna Insert (Etsy)',
    title: 'Custom 3D-Printed 2021-2026 Sienna Cup Holder Insert (PETG)',
    badge: 'Custom Direct Fit · No Twist Lock',
    diagramVariant: 'etsy-petg-custom',
    diagramAlt: 'Technical diagram of Custom 3D-Printed PETG Sienna Cup Holder Insert sitting flush inside the factory console recess with lower dash clearance',
    baseStyle: 'Custom PETG drop-in',
    bottleFit: 'Exact size (up to 97 mm)',
    clearance: 'Yes (molded per slot)',
    mugHandleSlot: 'No',
    priceTier: '$$ (Custom)',
    ctaLabel: 'Browse on Etsy ↗',
    bestFor: 'Owners who want an OEM-flush drop-in that maximizes vertical clearance under the lower dash.',
    tradeOff: 'Requires matching your exact bottle diameter when ordering and does not expand to fit other bottle sizes.',
  },
  {
    slug: 'sienna-cup-holder-amazon-basics',
    tableName: 'Amazon Basics Expander',
    title: 'Amazon Basics Adjustable Car Cup Holder Expander',
    badge: 'Budget Pick · Single Bottle',
    diagramVariant: 'amazon-basics-centered',
    diagramAlt: 'Technical diagram of Amazon Basics Adjustable Car Cup Holder Expander showing centered twist-lock base and tight side-by-side slot clearance',
    baseStyle: 'Centered twist-lock (2.6"–3.9")',
    bottleFit: '32–40 oz (up to 9.65 cm)',
    clearance: 'Tight (crowds next slot)',
    mugHandleSlot: 'No',
    priceTier: '$ (Budget)',
    ctaLabel: 'Check Price on Amazon ↗',
    bestFor: 'Solo drivers or occasional road-trippers who only need one oversized bottle slot in the front console.',
    tradeOff: 'Centered twist-lock base rises straight up and crowds the neighboring Sienna cup holder when holding a wide bottle.',
  },
];

export function generateMetadata(): Metadata {
  const currentDate = new Date();
  const currentMonthYear = currentDate.toLocaleString('en-US', { month: 'long', year: 'numeric' });

  return {
    title: `The Road Dog Cruiser: Essential Toyota Sienna Mods & Upgrades (Updated ${currentMonthYear}) | ToyotaWaits.ca`,
    description:
      `Essential DIY upgrades for Canadian Toyota Sienna owners: Air Lift 1000 rear suspension helpers, console bridge trays, FitcamX OEM dashcam, and cargo hatch LED lighting (Updated ${currentMonthYear}).`,
    alternates: {
      canonical: 'https://www.toyotawaits.ca/guides/sienna-mods',
    },
    openGraph: {
      title: `The Road Dog Cruiser: Essential Toyota Sienna Mods (Updated ${currentMonthYear})`,
      description:
        'Community-proven DIY upgrades to fix factory minivan annoyances: suspension sag, dark trunks, and flying bridge clutter.',
      url: 'https://www.toyotawaits.ca/guides/sienna-mods',
      siteName: 'ToyotaWaits.ca',
      locale: 'en_CA',
      type: 'article',
    },
    twitter: {
      card: 'summary',
      title: `Essential Toyota Sienna Mods & Road-Trip Prep (Updated ${currentMonthYear})`,
      description:
        'Air Lift 1000 helper springs, FitcamX OEM-look dashcam, and hatch LED lighting for Canadian Sienna families.',
    },
  };
}

export default function SiennaModsGuidePage() {
  const currentDate = new Date();
  const currentMonthYear = currentDate.toLocaleString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="container mx-auto max-w-4xl px-4 sm:px-6 pt-4 pb-10 sm:pt-6 sm:pb-14 space-y-6">
      {/* Hero Header */}
      <GuideHero
        badgeText="Sienna Mod Playbook"
        badgeIcon={Car}
        subBadgeText="4th Gen (2021–2026)"
        title={`The Road Dog Cruiser: Essential Sienna Family & Road-Trip Mods (Updated ${currentMonthYear})`}
        tagline="The kids are asleep, the coffee is lukewarm, and the highway stretches past Thunder Bay."
        description="The 4th-generation Toyota Sienna hybrid is Canada's definitive road-trip machine, but Toyota left a few glaring gaps: a rear suspension that squats under heavy cargo, a cavernous center console bridge that swallows phones, and a single dim cargo bulb. Here is how Canadian owners dial it in before the cross-country trek."
      />

      <p className="text-xs text-zinc-400">
        Curated owner picks &middot; Qualifying Amazon &amp; partner links support ToyotaWaits.
      </p>

      {/* Featured Canadian Retailer Hero Banner (CA-Only) */}
      <MapleTorqueGuideBanner lockedModel="sienna" placement="guide_hero_banner" />

      <QuickJumpGrid
        title="Quick-Jump Sienna Mechanical & Cabin Mods"
        items={[
          { rank: 1, label: 'Bridge Tray', icon: 'console-tray' },
          { rank: 2, label: 'Air Lift 1000', icon: 'air-spring' },
          { rank: 3, label: '4K Dashcam', icon: 'dashcam' },
          { rank: 4, label: 'Liftgate LEDs', icon: 'led-pods' },
          { rank: 5, label: 'Spare Tire Kit', icon: 'trailer-hitch' },
        ] satisfies QuickJumpItem[]}
      />

      {/* Everyday Cabin & Delivery Gear Cross-Link Banner */}
      <div
        data-testid="sienna-accessories-callout-banner"
        className="rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-zinc-900/60 to-zinc-950 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
      >
        <div className="space-y-1.5 max-w-2xl">
          <h2 className="text-lg sm:text-xl font-black tracking-tight text-zinc-950 dark:text-zinc-50">
            Just Looking for Day-One Family &amp; Cabin Gear?
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
            Check out our curated Must-Have Toyota Sienna Accessories guide for 3-row floor liners, console bridge organizers, screen protectors, and dashcams—while keeping this page focused on hitches, suspension, and wiring upgrades.
          </p>
        </div>
        <Button asChild className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold shrink-0 shadow-sm">
          <Link href="/guides/toyota-sienna-must-have-accessories" className="gap-2">
            View Must-Have Sienna Accessories &rarr;
          </Link>
        </Button>
      </div>

      {/* Day-One Fix: Cup Holder Expander Head-to-Head Comparison */}
      <section
        id="cup-holder-expanders"
        data-testid="sienna-cup-holder-comparison"
        className="space-y-3"
      >
        <div className="space-y-2">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <Sliders className="h-5 w-5 text-amber-500 shrink-0" />
            Day-One Fix: Best Toyota Sienna Cup Holder Expanders (Head-to-Head Comparison)
          </h2>

          {/* Compact 2-Line Problem Callout */}
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 dark:bg-amber-500/10 p-3 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-snug">
            <span className="font-bold text-amber-700 dark:text-amber-300 inline-flex items-center gap-1 mr-1.5">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 inline" />
              Why the Sienna&apos;s 18 Cup Holders Still Need a Fix:
            </span>
            4th-gen (2021–2027) rear console slots taper sharply so cans wobble, 32–40 oz bottles (Hydro Flask, Yeti, Owala) don&apos;t fit upright, and tall bottles in the front-most slot hit the dash overhang.
          </div>
        </div>

        {/* 4 Reviewed Picks: Mobile Horizontal Snap Carousel / Desktop 2x2 Grid */}
        <div
          data-testid="sienna-cup-holder-cards"
          className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 -mx-4 px-4 sm:grid sm:grid-cols-2 sm:gap-3 sm:mx-0 sm:px-0 sm:pb-0 sm:overflow-visible"
        >
          {CUP_HOLDER_COMPARISON_DATA.map((item) => (
            <div
              key={item.slug}
              className="w-[275px] shrink-0 snap-start sm:w-auto rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-3 shadow-2xs flex flex-col justify-between gap-2.5"
            >
              {/* Top Row: 64x64 CupHolderDiagram + Badge, Short Title, Price Tier */}
              <div className="flex items-start gap-2.5">
                <CupHolderDiagram
                  variant={item.diagramVariant}
                  alt={item.diagramAlt}
                  size="sm"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <Badge
                      className={`text-[10px] font-bold px-1.5 py-0 ${
                        item.highlight
                          ? 'bg-amber-500 text-zinc-950 hover:bg-amber-400'
                          : 'bg-zinc-800 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {item.badge}
                    </Badge>
                    <span className="text-[10px] font-mono font-semibold text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded">
                      {item.priceTier}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 leading-tight truncate">
                    {item.tableName}
                  </h3>
                </div>
              </div>

              {/* Middle: Max 2 Short Lines */}
              <div className="space-y-0.5 text-xs leading-snug">
                <p className="text-zinc-700 dark:text-zinc-200 line-clamp-1">
                  <span className="font-bold text-amber-600 dark:text-amber-400">Best For: </span>
                  {item.bestFor}
                </p>
                <p className="text-zinc-500 dark:text-zinc-400 line-clamp-1">
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300">Note: </span>
                  {item.tradeOff}
                </p>
              </div>

              {/* Bottom: Compact Full-Width CTA */}
              <Button
                asChild
                className="w-full h-8 text-xs bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold shadow-sm"
              >
                <a
                  href={`/out/${item.slug}?placement=guide_sienna_mods&model=sienna`}
                  target="_blank"
                  rel="sponsored noopener noreferrer nofollow"
                  className="inline-flex items-center justify-center gap-1"
                >
                  <span>{item.ctaLabel}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </Button>
            </div>
          ))}
        </div>

        {/* Collapsible Comparison Matrix (Closed by Default, SSR-rendered for SEO) */}
        <details className="group rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-2xs bg-white dark:bg-zinc-950">
          <summary className="cursor-pointer list-none px-4 py-2.5 bg-zinc-100/80 dark:bg-zinc-900/80 text-xs font-bold text-zinc-800 dark:text-zinc-200 flex items-center justify-between gap-2 select-none hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors">
            <span>Compare All 4 Specs Side-by-Side (Base, Clearance, Handle Slot)</span>
            <ChevronDown className="h-4 w-4 text-zinc-500 transition-transform group-open:rotate-180 shrink-0" />
          </summary>
          <div className="overflow-x-auto border-t border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-xs text-left border-collapse min-w-[720px]">
              <thead className="bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 font-bold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">Model</th>
                  <th className="py-3 px-3">Base Style</th>
                  <th className="py-3 px-3">Bottle Fit</th>
                  <th className="py-3 px-3">Side-by-Side Clearance</th>
                  <th className="py-3 px-3">Mug Handle Slot</th>
                  <th className="py-3 px-3">Price Tier</th>
                  <th className="py-3 px-4 text-right">Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {CUP_HOLDER_COMPARISON_DATA.map((row) => (
                  <tr
                    key={row.slug}
                    className={
                      row.highlight
                        ? 'bg-amber-500/5 dark:bg-amber-500/10 font-medium'
                        : 'hover:bg-zinc-50/70 dark:hover:bg-zinc-900/40 transition-colors'
                    }
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="hidden sm:block shrink-0">
                          <CupHolderDiagram
                            variant={row.diagramVariant}
                            alt={row.diagramAlt}
                            compact
                          />
                        </div>
                        <div>
                          <div className="font-bold text-zinc-900 dark:text-zinc-100">
                            {row.tableName}
                          </div>
                          <Badge
                            variant={row.highlight ? 'default' : 'outline'}
                            className={`text-[10px] mt-0.5 ${
                              row.highlight
                                ? 'bg-amber-500 text-zinc-950 font-bold hover:bg-amber-400'
                                : 'text-zinc-500'
                            }`}
                          >
                            {row.badge}
                          </Badge>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-zinc-700 dark:text-zinc-300">
                      {row.baseStyle}
                    </td>
                    <td className="py-3 px-3 text-zinc-700 dark:text-zinc-300">
                      {row.bottleFit}
                    </td>
                    <td className="py-3 px-3 text-zinc-700 dark:text-zinc-300">
                      {row.clearance}
                    </td>
                    <td className="py-3 px-3 text-zinc-700 dark:text-zinc-300">
                      {row.mugHandleSlot}
                    </td>
                    <td className="py-3 px-3 font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                      {row.priceTier}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <a
                        href={`/out/${row.slug}?placement=guide_sienna_mods&model=sienna`}
                        target="_blank"
                        rel="sponsored noopener noreferrer nofollow"
                        className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400 hover:underline whitespace-nowrap"
                      >
                        {row.ctaLabel}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>

        {/* 1-Line No-Adapter Alternative Tip */}
        <p className="text-xs text-zinc-600 dark:text-zinc-400 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 px-3.5 py-2.5">
          <span className="font-bold text-zinc-900 dark:text-zinc-100">No-Adapter Alternative: </span>
          Tapered-base tumblers (2.7&quot; or narrower base, like a 40 oz Stanley or 30 oz Owala FreeSip Sway) fit the two larger front console slots natively.
        </p>
      </section>

      {/* Upgrades Section */}
      <section className="space-y-3">
        {/* Muslogy 2% Off Direct Partner Gear Shelf */}
        <div
          data-testid="sienna-muslogy-partner-shelf"
          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <GearCard
            item={{
              id: 'muslogy-sienna',
              slug: 'muslogy-sienna',
              title: 'Muslogy Center Console Organizer (Sienna)',
              brand: 'Muslogy',
              category: 'Cabin Organization',
              destinationType: 'direct_partner',
              discountCode: 'Toyotawaits',
              discountText: '2% off',
              badge: 'Use code Toyotawaits (2% OFF)',
              destinationUrl: '/out/muslogy-sienna',
              description: 'Custom-fit dual-tier armrest storage divider for 2021–2026 Toyota Sienna.',
              whyBuy: 'Official Muslogy authorized partner organizer with an exclusive 2% discount with code Toyotawaits.',
              buttonLabel: 'Get 2% Off on Muslogy ↗',
              imageUrl: '/assets/gear/muslogy-sienna-organizer.webp',
              fallbackIcon: 'layout-grid',
              models: ['sienna', 'sienna-hybrid'],
              activeModel: 'sienna',
            }}
            placement="guide_sienna_mods"
            showCheckbox={false}
            className="w-full"
          />
          <GearCard
            item={{
              id: 'muslogy-sienna-armrest-cover',
              slug: 'muslogy-sienna-armrest-cover',
              title: 'Muslogy Padded Center Console Armrest Cover (Sienna)',
              brand: 'Muslogy',
              category: 'Comfort & Protection',
              destinationType: 'direct_partner',
              discountCode: 'Toyotawaits',
              discountText: '2% off',
              badge: 'Use code Toyotawaits (2% OFF)',
              destinationUrl: '/out/muslogy-sienna',
              description: 'Memory-foam padded vegan leather armrest cover that relieves highway elbow fatigue and protects against pet claws.',
              whyBuy: 'Official Muslogy authorized padded armrest cover for Sienna with exclusive 2% discount with code Toyotawaits.',
              buttonLabel: 'Get 2% Off on Muslogy ↗',
              imageUrl: '/assets/gear/muslogy-armrest-cover.webp',
              fallbackIcon: 'layers',
              models: ['sienna', 'sienna-hybrid'],
              activeModel: 'sienna',
            }}
            placement="guide_sienna_mods"
            showCheckbox={false}
            className="w-full"
          />
        </div>

        {/* Mod 1: Center Console Bridge */}
        <GearItemCard
          rank={1}
          slug="sienna-console-bridge-tray"
          badgeText="Interior Utility · 5-min Install"
          title="Center Console Bridge & Under-Bridge Organizers"
          fitmentPill="Fits 2021–2027"
          priceEst="~$35 CAD"
          bestFor="Keeping water bottles, phones, and cords from rolling under the pedals."
          bullets={[
            'Fitment Note: Friction-locks into 2021–2027 Sienna bridge console contours with zero tape or drilling.',
            'Why It’s Worth It: Dual-tier molded ABS trays with removable rubber liners wipe clean in seconds.',
          ]}
          imageUrl="/assets/gear/console-tray-organizer.webp"
          illustration="console-tray"
          searchQuery="Toyota Sienna 2021-2027 center console bridge organizer tray"
          ctaLabel="View on Amazon ↗"
        />

        {/* Mod 2: Air Lift 1000 */}
        <GearItemCard
          rank={2}
          slug="sienna-air-lift-1000"
          badgeText="Suspension & Towing · 1-hr Install"
          title="Air Lift 1000 In-Coil Air Helper Springs (#60858)"
          fitmentPill="Fits 2021–2027"
          priceEst="~$165 CAD"
          bestFor="Eliminating rear suspension squat with 7 passengers, bike racks, or hitch loads."
          bullets={[
            'Fitment Note: Fits inside 4th-gen Sienna multi-link rear coil springs; supports up to 1,000 lbs of leveling capacity.',
            'Why It’s Worth It: Prevents bottoming out over frost heaves and keeps LED headlights aimed properly when loaded.',
          ]}
          illustration="air-spring"
          searchQuery="Air Lift 60858 1000 Toyota Sienna air spring kit"
          ctaLabel="View Air Lift 1000 on Amazon ↗"
        />

        {/* Mod 3: FitcamX OEM Dashcam */}
        <GearItemCard
          rank={3}
          slug="sienna-fitcamx-dashcam"
          badgeText="Safety & Electronics · 15-min Install"
          title="FitcamX Integrated OEM-Style 4K Dashcam"
          fitmentPill="Fits 2021–2026 (2027 TSS 4.0 Note)"
          priceEst="~$210 CAD"
          bestFor="Factory-look 4K recording via plug-and-play mirror shroud tap."
          bullets={[
            'Fitment Note: Taps into the 2021–2026 TSS rearview mirror harness; 2027 TSS 4.0 trims add a factory Drive Recorder.',
            'Why It’s Worth It: Zero dangling windshield wires and zero A-pillar airbag interference.',
          ]}
          imageUrl="/assets/gear/fitcamx-rav4.webp"
          illustration="dashcam"
          asin="B09GFNZK3C"
          searchQuery="Fitcamx 4K dash cam Toyota Sienna OEM"
          ctaLabel="View FitcamX on Amazon ↗"
        />

        {/* Mod 4: Powerty Hatch LEDs */}
        <GearItemCard
          rank={4}
          slug="sienna-hatch-led-lights"
          badgeText="Lighting Upgrade · 25-min Install"
          title="Powerty Dual Rear Liftgate Cargo LED Flood Lights"
          fitmentPill="Fits 2021–2027"
          priceEst="~$48 CAD"
          bestFor="Flooding the dark cargo floor and driveway with overhead daylight LEDs."
          bullets={[
            'Fitment Note: Snaps into factory rectangular tailgate knockout panels and taps inline into the trunk light socket.',
            'Why It’s Worth It: Replaces the dim side-mounted factory bulb that gets blocked by a single stroller or hockey bag.',
          ]}
          illustration="led-pods"
          searchQuery="Powerty LED trunk cargo light Toyota Sienna liftgate"
          ctaLabel="View on Amazon ↗"
        />

        {/* Mod 5: Compact Spare Tire & Jack Kit */}
        <GearItemCard
          rank={5}
          slug="sienna-compact-spare-tire-kit"
          badgeText="No Factory Spare Fix · Road-Trip Backup"
          title="Compact Spare Tire & Jack Kit"
          fitmentPill="Fits 2021–2027 AWD & Upper Trims"
          priceEst="$600 – $1,150 CAD"
          bestFor="Avoiding stranded highway waits on trims shipped with only a 12V sealant kit."
          bullets={[
            'Fitment Note: Most 4th-gen Sienna AWD and upper trims ship with a sealant kit only—no physical spare wheel or jack.',
            'Why It’s Worth It: Complete donut wheel, scissor jack, lug wrench, and carrying case handles sidewall blowouts that sealant cannot fix.',
          ]}
          illustration="trailer-hitch"
          searchQuery="2021-2027 Toyota Sienna compact spare tire kit"
          ctaLabel="Search Spare Kit ↗"
        />
      </section>

      {/* Featured Hitch Guide Callout Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-zinc-50 dark:from-amber-950/40 dark:via-zinc-900/60 dark:to-zinc-950 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <Badge className="bg-amber-500 text-zinc-950 font-bold text-xs">
              New Hitch Playbook
            </Badge>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-950 dark:text-zinc-50">
              Planning Bike Racks or Towing?
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Waiting on your delivery? Read our 2021+ Toyota Sienna Trailer Hitch &amp; Kick-Sensor Guide to pick the right receiver and wiring before taking delivery.
            </p>
          </div>
          <Button asChild className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold shrink-0 shadow-sm">
            <Link href="/guides/toyota-sienna-trailer-hitch-guide" className="gap-2">
              View Sienna Hitch Guide -&gt;
            </Link>
          </Button>
        </div>
      </div>

      {/* Pre-Flight Checklist */}
      <ToolChecklist
        timeEst="1.5 Hours Total"
        difficulty="Moderate (Hand Tools)"
        warrantyFriendly={true}
        tools={[
          'Nylon interior trim removal pry tool',
          'T20 Torx driver (for mirror shroud)',
          'Floor jack & jack stands (for rear air springs)',
          'Flathead screwdriver or panel clip remover',
          'Bicycle tire pump or 12V portable tire inflator',
          'Zip ties & silicone spray lubricant',
        ]}
      />

      {/* Disclaimers & Zero-PII Notice */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 text-xs text-zinc-500 space-y-2 bg-zinc-50 dark:bg-zinc-900/40">
        <div className="flex items-center gap-1.5 font-semibold text-zinc-700 dark:text-zinc-300">
          <ShieldCheck className="h-4 w-4 text-amber-500" />
          Transparency &amp; Disclosures (Canadian Competition Act &amp; FTC)
        </div>
        <p>
          ToyotaWaits.ca participates in privacy-safe affiliate programs. When you follow product links via <code>/out/[slug]</code>, we may earn an affiliate commission at no extra cost to you. We route all outbound clicks through our zero-PII serverless proxy to prevent advertising pixels from tracking your browsing activity.
        </p>
        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium">
          As an Amazon Associate, ToyotaWaits earns from qualifying purchases.
        </p>
      </div>

      {/* Legal & Safety Disclaimer */}
      <GuideDisclaimer />

      {/* Cross-Shopping Comparison Guide Card */}
      <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/5 dark:bg-amber-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Buyer Comparison Guide</span>
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Debating between a compact SUV and minivan? Read our Toyota RAV4 vs. Sienna Sizing Guide &rarr;
          </p>
        </div>
        <Link
          href="/guides/toyota-rav4-vs-sienna"
          className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold transition-colors"
        >
          <span>Compare RAV4 vs. Sienna</span>
        </Link>
      </div>

      {/* Navigation CTA */}
      <div className="pt-4 flex items-center justify-between">
        <Button asChild className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold gap-2 cursor-pointer">
          <Link href="/#estimator">
            <Clock className="h-4 w-4" />
            Check Live Sienna Wait Times
          </Link>
        </Button>
        <Link href="/" className="text-xs text-zinc-500 hover:text-zinc-300">
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
