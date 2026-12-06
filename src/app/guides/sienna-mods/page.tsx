import React from 'react';
import Link from 'next/link';
import { Metadata } from 'next';
import { GuideHero } from '@/components/guides/guide-hero';
import { ToolChecklist } from '@/components/guides/tool-checklist';
import { ModComparisonCard } from '@/components/guides/mod-comparison-card';
import { GearCard } from '@/components/gear/GearCard';
import { GuideDisclaimer } from '@/components/common/GuideDisclaimer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Car,
  Clock,
  Layers,
  ShieldCheck,
  Video,
  Lightbulb,
  Sliders,
} from 'lucide-react';

export const revalidate = 604800;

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

      {/* Upgrades Section */}
      <section className="space-y-6">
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
        <ModComparisonCard
          stepNumber={1}
          title="Center Console Bridge & Under-Bridge Organizers"
          categoryBadge="Interior Utility"
          icon={Layers}
          priceEst="~$35 CAD"
          installEffort="5-min Install"
          integration="OEM Factory Look"
          fitmentBadge="Verified 2021–2026 Sienna"
          whyThisPick="Toyota's 'flying bridge' console leaves a massive open carpeted hollow. This laser-formed ABS tray friction-locks cleanly into the floor contours with zero tape or screws, keeping water bottles, charging cables, and sunglasses from rolling under the pedals during hard braking."
          proTip="Slide both front captain's chairs back completely before inserting the lower bridge tray. The textured rubber mats pop out in seconds for easy soap-and-water washing when kids spill snacks."
          factoryIssue="Toyota's 'bridge console' design creates a huge open floor cavity beneath the shifter. Without dividers, backpacks, drink bottles, and charging cords slide around and wedge themselves behind the gas pedal."
          solution="Dual-tier molded ABS organizer trays with textured anti-slip rubber inserts. The top tray holds phones and sunglasses directly under the shifter, while the lower tray compartmentalizes wipes, tablets, and road snacks."
          steps={[
            'Slide front driver and passenger seats back for clearance.',
            'Drop the lower bridge tray into the base carpeting—it friction-locks into the floor contours with zero tape.',
            'Insert the upper console armrest tray to create dual storage levels inside the main armrest box.',
            'Wipe clean in seconds whenever juice boxes spill.',
          ]}
          affiliateSlug="sienna-console-bridge-tray"
          ctaLabel="Check Fitment on Amazon.ca ↗"
          affiliateSublabel="Custom 4th-Gen Fitment (~$35 CAD)"
        />

        {/* Mod 2: Air Lift 1000 */}
        <ModComparisonCard
          stepNumber={2}
          title="Air Lift 1000 In-Coil Air Helper Springs (#60858)"
          categoryBadge="Suspension & Towing"
          icon={Sliders}
          priceEst="~$165 CAD"
          installEffort="1-hr Install"
          integration="In-Coil Direct Insert"
          fitmentBadge="Verified 2021–2026 Sienna"
          whyThisPick="Eliminates the dangerous rear sag and headlight misalignment that happens when loading 7 passengers, hitch bike racks, and cargo carriers. Polyurethane air cylinders support up to 1,000 lbs of leveling capacity without altering unloaded ride comfort."
          proTip="Soak the red polyurethane cylinders in hot water for 5 minutes prior to installation to make them pliable. Flatten and zip-tie them tight in hot dog style so they slide easily between the rear spring coils."
          factoryIssue="The Sienna's soft multi-link rear suspension rides like a cloud empty, but squats severely when loaded with 7 passengers, hitch-mounted 4-bike racks, and rooftop cargo boxes. This causes bottoming out over Canadian frost heaves and misaligns LED headlight aim into oncoming traffic."
          solution="Durable polyurethane air cylinders that slip directly inside the factory rear coil springs. Inflated between 5–35 PSI via standard Schrader valves, they level the vehicle, eliminate sag, and stabilize heavy crosswinds."
          steps={[
            'Jack up the rear suspension by the center jack point and secure with jack stands to let rear springs droop.',
            'Squish the deflated red Air Lift cylinders into hot water to soften, then squeeze them between the coil spring windings.',
            'Route the included black air lines through the spring perches to the rear bumper or tow hitch bracket.',
            'Install Schrader valves and inflate to 15–20 PSI for heavy road-trip loads (5 PSI when driving unloaded).',
          ]}
          affiliateSlug="sienna-air-lift-1000"
          ctaLabel="Check Fitment on Amazon.ca ↗"
          affiliateSublabel="Sienna In-Coil Helper Kit (~$165 CAD)"
        />

        {/* Mod 3: FitcamX OEM Dashcam */}
        <ModComparisonCard
          stepNumber={3}
          title="FitcamX Integrated OEM-Style 4K Dashcam"
          categoryBadge="Safety & Electronics"
          icon={Video}
          priceEst="~$210 CAD"
          installEffort="15-min Install"
          integration="OEM Mirror Shroud Tap"
          fitmentBadge="Verified 2021–2026 Sienna"
          whyThisPick="Replaces the factory TSS rearview mirror shell with a discrete 4K Sony-sensor camera. It taps into the mirror harness with a plug-and-play Y-splitter, meaning zero dangling cords down the windshield and zero fuse-box cables blocking the A-pillar side curtain airbags."
          proTip="Gently squeeze the sides of the factory mirror shroud with a nylon trim tool rather than pulling downward to prevent snapping the factory plastic retaining clips."
          factoryIssue="Standard suction-cup dashcams clutter the massive Sienna windshield and require running long wires down the A-pillar, potentially interfering with side curtain airbag deployment."
          solution="Custom ABS plastic housing that completely replaces the factory TSS (Toyota Safety Sense) rearview mirror cover. It draws power from an included plug-and-play pass-through Y-harness tapped directly behind the auto-dimming mirror."
          steps={[
            'Pry off the factory two-piece plastic clamshell behind the rearview mirror using a nylon trim tool.',
            'Unplug the factory rain-sensor or auto-dimming mirror harness connector.',
            'Insert the FitcamX plug-and-play Y-splitter harness between the factory plug and mirror socket.',
            'Snap the FitcamX camera housing into the factory mirror base clips and insert the high-endurance MicroSD card.',
          ]}
          affiliateSlug="sienna-fitcamx-dashcam"
          ctaLabel="Check Fitment on Amazon.ca ↗"
          affiliateSublabel="Plug & Play Mirror Tap (~$210 CAD)"
        />

        {/* Mod 4: Powerty Hatch LEDs */}
        <ModComparisonCard
          stepNumber={4}
          title="Powerty Dual Rear Liftgate Cargo LED Flood Lights"
          categoryBadge="Lighting Upgrade"
          icon={Lightbulb}
          priceEst="~$48 CAD"
          installEffort="25-min Install"
          integration="Direct Trunk Tap"
          fitmentBadge="Verified 2021–2026 Sienna"
          whyThisPick="The factory trunk light is a single dim incandescent bulb low on the left panel that gets blocked as soon as you load one stroller. These dual LED modules pop into the factory tailgate knockout panels and connect inline with zero wire splicing."
          proTip="Use a rigid zip-tie as a fish tape to pull the thin jumper harness through the factory rubber wire loom boot between the liftgate and rear ceiling."
          factoryIssue="The factory trunk light is a single, dim incandescent bulb mounted low on the left trim panel. The second you load one hockey bag or stroller, the light is blocked, leaving the entire cargo floor in pitch darkness."
          solution="Dual ultra-bright LED strip lenses that replace the plastic access knockouts on the inside of the rear hatch. When the power liftgate opens, the lamps shine downward from above, flooding the trunk and ground with bright daylight white LED light."
          steps={[
            'Pop out the two rectangular service access panels on the underside of the open rear tailgate.',
            'Fish the plug-and-play wiring harness through the factory liftgate rubber grommet down to the original trunk light socket.',
            'Plug in the inline bulb adapter tap—no splicing, soldering, or wire cutting required.',
            'Snap the LED light pods flush into the tailgate access holes and test with the hatch button.',
          ]}
          affiliateSlug="sienna-hatch-led-lights"
          ctaLabel="Check Fitment on Amazon.ca ↗"
          affiliateSublabel="Dual Liftgate Light Pods (~$48 CAD)"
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
          As an Amazon Associate, toyotawaits.ca earns from qualifying purchases at no extra cost to you.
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
