import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { BackButton } from '@/components/common/back-button';
import { ShareButton } from '@/components/ui/ShareButton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { GuideDisclaimer } from '@/components/common/GuideDisclaimer';
import { OrderRolloverCalculator } from '@/components/calculators/OrderRolloverCalculator';
import { CalculatorBridgeBanner } from '@/components/wait-times/CalculatorBridgeBanner';
import { FlagValues } from 'flags/react';
import { calculatorBridgeFraming, evaluateFlagSafely } from '@/flags';
import { Rav4DayOneGearShelf } from '@/components/guides/rav4-day-one-gear';
import { UsGuideMarketBrief } from '@/components/guides/UsGuideMarketBrief';
import {
  buildGuideMetadata,
  buildGuideFaqSchema,
  getRequestMarketMetadata,
  US_GUIDE_CONFIGS,
} from '@/lib/seo/host-metadata';
import {
  Car,
  Clock,
  Zap,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  Sparkles,
  Calendar,
  Warehouse,
  Check,
  Fuel,
  Compass,
  Sliders,
  DollarSign,
  Camera,
} from 'lucide-react';

export const dynamic = 'force-dynamic';
export const { instant } = { instant: false };

export async function generateMetadata(): Promise<Metadata> {
  return buildGuideMetadata({
    slug: 'toyota-rav4-2026-vs-2027',
    caTitle: '2026 vs 2027 RAV4 (Canada): Real Price Gap, Wait Times & Which to Buy',
    caDescription:
      'Compare exact 2026 vs. 2027 Toyota RAV4 CAD price gaps, 321-hp PHEV NACS fast charging vs. 229-hp Hybrid updates, live buyer wait-time data, and our OTD calculator.',
    usTitle: '2026 vs 2027 RAV4 (US): Exact MSRP Gap, Specs & Which to Buy',
    usDescription:
      'Compare exact 2026 vs. 2027 Toyota RAV4 USD MSRP gaps, native NACS charging & 321-hp PHEV vs. 229-hp Hybrid specs, real buyer wait times, and our OTD price calculator.',
  });
}

const faqData = [
  {
    question: 'What are the biggest upgrades on the 2027 Toyota RAV4?',
    answer:
      'The 2027 RAV4 introduces a native NACS Tesla charging port, 321-hp 6th-gen PHEV output with Level 3 DC fast charging, an upgraded 11 kW AC onboard charger, 9.1" Woodland ground clearance, and TSS 4.0 with a factory integrated dashcam.',
  },
  {
    question: 'Should I accept a 2026 RAV4 allocation or hold out for a 2027?',
    answer:
      'Hybrid (HEV) buyers should take a 2026 build immediately to dodge annual MSRP inflation. Plug-in Hybrid (PHEV) buyers wanting native NACS Tesla Supercharging may prefer waiting for 2027, as Transport Canada extended the full $2,500 CAD federal EVAP rebate through 2027 (deferring the planned step-down to 2028) for eligible trims under the $50,000 transaction cap.',
  },
  {
    question: 'Will my 2026 RAV4 allocation roll over into a 2027 model year?',
    answer:
      'In Toyota\'s bi-weekly dealer allocation system, 2026 RAV4 build slots clearing Japanese or North American plants between November and January will transition to 2027 VINs under allocation rollover rules without losing queue position.',
  },
  {
    question: 'When is the 2027 Toyota RAV4 release date in Canada?',
    answer:
      'The 2027 Toyota RAV4 begins arriving at Canadian dealerships from late 2026 into early 2027 as unbuilt November–January factory allocations transition to 2027 VINs, with Hybrid and PHEV queues continuing across all provinces.',
  },
];

const faqPageSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqData.map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: faq.answer,
    },
  })),
};

export default async function Rav42026Vs2027GuidePage() {
  const { isUS } = await getRequestMarketMetadata('/guides/toyota-rav4-2026-vs-2027');
  const usConfig = US_GUIDE_CONFIGS['toyota-rav4-2026-vs-2027'];
  const activeFaqs = isUS ? usConfig.faqs : faqData;
  const activeFaqPageSchema = isUS ? buildGuideFaqSchema(activeFaqs) : faqPageSchema;

  const framingVariant = await evaluateFlagSafely(calculatorBridgeFraming, 'control');

  return (
    <div className="container mx-auto max-w-5xl px-4 sm:px-6 py-10 sm:py-16 space-y-12">
      <FlagValues values={{ 'calculator-bridge-framing': framingVariant }} />
      {/* FAQPage Structured Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(activeFaqPageSchema) }}
      />

      {/* Header & Breadcrumbs */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4 mb-2">
          <BackButton label="← Back to Guides Almanac" fallbackHref="/guides" />
          <ShareButton variant="header" title="2026 vs. 2027 Toyota RAV4: NACS Charging, Trims & Wait Times" />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge className="bg-red-600 text-white font-bold gap-1 text-xs hover:bg-red-500">
            <Car className="h-3.5 w-3.5" />
            Model Year Playbook
          </Badge>
          <Badge
            variant="outline"
            className="border-red-500/30 text-red-600 dark:text-red-400 text-xs font-semibold"
          >
            RAV4 Hybrid &amp; Plug-in Hybrid
          </Badge>
          <Badge variant="secondary" className="text-xs">
            2026 vs. 2027 Model Year
          </Badge>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-zinc-900 dark:text-zinc-50 leading-tight">
          2026 vs. 2027 Toyota RAV4: NACS Charging, Trims &amp; Wait Times
        </h1>

        <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-3xl">
          {isUS
            ? 'Should US buyers accept an incoming 2026 allocation or roll over into a 2027 VIN? Here is the complete breakdown of official 2027 RAV4 announcements: native NACS Tesla charging, Level 3 DC fast charging, 11 kW AC charger, 321 hp PHEV, 9.1-inch Woodland lift, TSS 4.0 factory dashcam, and USD MSRP / ADM guidance.'
            : 'Should Canadian and US buyers accept an incoming 2026 allocation or roll over into a 2027 VIN? Here is the complete engineering breakdown of official 2027 RAV4 announcements: native NACS Tesla charging, Level 3 DC fast charging, 11 kW AC charger, 321 hp PHEV, 9.1-inch Woodland lift, TSS 4.0 factory dashcam, and the extended $2,500 CAD federal EVAP rebate through 2027.'}
        </p>
      </div>

      {isUS && <UsGuideMarketBrief {...usConfig} />}

      {!isUS && (
        <div
          role="region"
          data-testid="evap-extension-callout"
          aria-label="Transport Canada EVAP Rebate Extension Update"
          className="rounded-2xl border-2 border-emerald-500/40 bg-emerald-500/10 dark:bg-emerald-950/30 p-4 sm:p-5 text-xs text-zinc-700 dark:text-zinc-300 space-y-1.5 shadow-xs"
        >
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs sm:text-sm">
            <Sparkles className="h-4 w-4 shrink-0" />
            <span>Dec 3 Update: Full $2,500 PHEV / $5,000 BEV Federal EVAP Rebate Extended Through 2027</span>
          </div>
          <p className="leading-relaxed text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
            Transport Canada extended the 2026 EVAP rates through 2027 (deferring the planned Jan 1 step-down to 2028), meaning 2026–2027 RAV4 Plug-in Hybrid (SE/eligible trims under the $50,000 transaction cap) and Prius Plug-in Hybrid buyers still qualify for up to $2,500 CAD at point of sale upon delivery.
          </p>
        </div>
      )}

      {/* Transparency Disclosure */}
      <div
        role="region"
        aria-label="Affiliate and Editorial Transparency Notice"
        className="rounded-2xl border border-red-500/30 bg-red-500/10 dark:bg-red-500/5 p-4 sm:p-5 text-xs text-zinc-700 dark:text-zinc-300 space-y-2 shadow-xs"
      >
        <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-bold text-xs uppercase tracking-wider">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>Independent North American Buyer Intelligence</span>
        </div>
        <p className="leading-relaxed text-[11px] sm:text-xs">
          <strong>Editorial Notice:</strong> ToyotaWaits is an independent crowdsourced community tracker.
          All specifications, allocation cycles, and mechanical benchmarks reflect verified official manufacturer announcements, dealer allocation bulletins, and plant production switchover timelines across Nagakusa, Takaoka, and TMMK.
        </p>
      </div>

      {/* 1. Side-by-Side Comparison Table */}
      <section className="space-y-4" aria-label="Side-by-Side Comparison Table">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
            2026 vs. 2027 RAV4 Specification Matrix
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Direct parameter-by-parameter analysis of charging architecture, powertrain output, suspension clearance, active sensors, and federal incentives.
          </p>
        </div>

        <Card className="border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left border-collapse">
              <thead className="bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3.5 px-4">Specification / Feature</th>
                  <th className="py-3.5 px-4">2026 Toyota RAV4</th>
                  <th className="py-3.5 px-4">2027 Toyota RAV4</th>
                  <th className="py-3.5 px-4">Key Takeaway</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 bg-white dark:bg-zinc-950">
                <tr className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-zinc-900 dark:text-zinc-100">
                    Port Standard
                  </td>
                  <td className="py-3.5 px-4 text-zinc-700 dark:text-zinc-300">
                    J1772 (Type 1)
                  </td>
                  <td className="py-3.5 px-4 text-emerald-600 dark:text-emerald-400 font-semibold">
                    Native NACS (SAE J3400)
                  </td>
                  <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-400 text-xs">
                    Direct access to Tesla Supercharger network without bulky adapters.
                  </td>
                </tr>
                <tr className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-zinc-900 dark:text-zinc-100">
                    DC Fast Charging
                  </td>
                  <td className="py-3.5 px-4 text-zinc-700 dark:text-zinc-300">
                    None (AC only)
                  </td>
                  <td className="py-3.5 px-4 text-emerald-600 dark:text-emerald-400 font-semibold">
                    Standard on PHEV (Level 3 DC)
                  </td>
                  <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-400 text-xs">
                    Rapid 20–80% public top-ups in ~20 minutes on road trips.
                  </td>
                </tr>
                <tr className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-zinc-900 dark:text-zinc-100">
                    AC Level 2 Charger
                  </td>
                  <td className="py-3.5 px-4 text-zinc-700 dark:text-zinc-300">
                    6.6 kW
                  </td>
                  <td className="py-3.5 px-4 text-emerald-600 dark:text-emerald-400 font-semibold">
                    11.0 kW
                  </td>
                  <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-400 text-xs">
                    Home Level 2 recharge speeds boosted by 66% (under 2.5 hrs on a 48A circuit).
                  </td>
                </tr>
                <tr className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-zinc-900 dark:text-zinc-100">
                    PHEV Output
                  </td>
                  <td className="py-3.5 px-4 text-zinc-700 dark:text-zinc-300">
                    302 hp
                  </td>
                  <td className="py-3.5 px-4 text-emerald-600 dark:text-emerald-400 font-semibold">
                    321 hp (6th-Gen)
                  </td>
                  <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-400 text-xs">
                    +19 hp bump via updated rear e-axle transaxle inverter and high-discharge cells.
                  </td>
                </tr>
                <tr className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-zinc-900 dark:text-zinc-100">
                    Woodland Ground Clearance
                  </td>
                  <td className="py-3.5 px-4 text-zinc-700 dark:text-zinc-300">
                    8.1&quot; (206 mm)
                  </td>
                  <td className="py-3.5 px-4 text-emerald-600 dark:text-emerald-400 font-semibold">
                    9.1&quot; (231 mm)
                  </td>
                  <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-400 text-xs">
                    +1.0&quot; taller factory multi-link suspension lift with Falken WILDPEAK A/T Trail tires.
                  </td>
                </tr>
                <tr className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-zinc-900 dark:text-zinc-100">
                    Dashcam &amp; Recording
                  </td>
                  <td className="py-3.5 px-4 text-zinc-700 dark:text-zinc-300">
                    Aftermarket (e.g. FitcamX)
                  </td>
                  <td className="py-3.5 px-4 text-emerald-600 dark:text-emerald-400 font-semibold">
                    TSS 4.0 Factory Integrated Drive Recorder
                  </td>
                  <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-400 text-xs">
                    Built-in optical camera &amp; forward radar event recording without external taps.
                  </td>
                </tr>
                <tr className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-zinc-900 dark:text-zinc-100">
                    Federal EVAP Rebate (Canada)
                  </td>
                  <td className="py-3.5 px-4 text-emerald-600 dark:text-emerald-400 font-semibold">
                    $2,500 CAD (Full)
                  </td>
                  <td className="py-3.5 px-4 text-emerald-600 dark:text-emerald-400 font-semibold">
                    $2,500 CAD (Extended Through 2027)
                  </td>
                  <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-400 text-xs">
                    Transport Canada deferred the planned Jan 1 step-down to 2028; eligible trims under $50,000 still receive $2,500 CAD.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      {/* 1B. Official Dec 3, 2026 Canadian 2027 RAV4 Pricing & Arrival Table */}
      {!isUS && (
        <section
          className="space-y-4"
          aria-label="Official Dec 3, 2026 Canadian 2027 RAV4 Pricing"
          data-testid="rav4-2027-canadian-pricing-table"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
                Official Dec 3, 2026 Canadian 2027 RAV4 Pricing &amp; Arrival Timeline
              </h2>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                2027 RAV4 Hybrids arrive at Canadian dealers end of December 2026; 2027 RAV4 PHEVs land early 2027.
              </p>
            </div>
            <Badge className="bg-emerald-600 text-white text-xs font-bold w-fit">
              Dec 3, 2026 Toyota Canada Release
            </Badge>
          </div>

          <Card className="border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm text-left border-collapse">
                <thead className="bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4">2027 Canadian Trim</th>
                    <th className="py-3 px-4">Starting MSRP (CAD)</th>
                    <th className="py-3 px-4">Est. Vehicle Price (incl. freight/fees)</th>
                    <th className="py-3 px-4">Arrival &amp; Key Highlights</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 bg-white dark:bg-zinc-950">
                  <tr className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-zinc-900 dark:text-zinc-100">RAV4 LE Hybrid</td>
                    <td className="py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">$38,880 CAD</td>
                    <td className="py-3 px-4 text-zinc-700 dark:text-zinc-300">$42,538 est.</td>
                    <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400 text-xs">End of Dec 2026 · Standard TPMS &amp; rear camera washer</td>
                  </tr>
                  <tr className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-zinc-900 dark:text-zinc-100">RAV4 XLE Hybrid</td>
                    <td className="py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">$42,685 CAD</td>
                    <td className="py-3 px-4 text-zinc-700 dark:text-zinc-300">$46,343 est.</td>
                    <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400 text-xs">End of Dec 2026</td>
                  </tr>
                  <tr className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-zinc-900 dark:text-zinc-100">RAV4 XLE Premium Hybrid</td>
                    <td className="py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">$45,184 CAD</td>
                    <td className="py-3 px-4 text-zinc-700 dark:text-zinc-300">$48,842 est.</td>
                    <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400 text-xs">End of Dec 2026</td>
                  </tr>
                  <tr className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-zinc-900 dark:text-zinc-100">RAV4 Woodland Hybrid</td>
                    <td className="py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">$49,865 CAD</td>
                    <td className="py-3 px-4 text-zinc-700 dark:text-zinc-300">$53,523 est.</td>
                    <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400 text-xs">End of Dec 2026 · 9.1&quot; ground clearance</td>
                  </tr>
                  <tr className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-zinc-900 dark:text-zinc-100">RAV4 XSE Hybrid</td>
                    <td className="py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">$51,515 CAD</td>
                    <td className="py-3 px-4 text-zinc-700 dark:text-zinc-300">$55,173 est.</td>
                    <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400 text-xs">End of Dec 2026</td>
                  </tr>
                  <tr className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-zinc-900 dark:text-zinc-100">RAV4 XSE Technology Package Hybrid</td>
                    <td className="py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">$53,065 CAD</td>
                    <td className="py-3 px-4 text-zinc-700 dark:text-zinc-300">$56,723 est.</td>
                    <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400 text-xs">End of Dec 2026</td>
                  </tr>
                  <tr className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-zinc-900 dark:text-zinc-100">RAV4 Limited Hybrid</td>
                    <td className="py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">$53,985 CAD</td>
                    <td className="py-3 px-4 text-zinc-700 dark:text-zinc-300">$57,643 est.</td>
                    <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400 text-xs">End of Dec 2026 · 20-inch alloy wheels</td>
                  </tr>
                  <tr className="bg-emerald-500/5 hover:bg-emerald-500/10 transition-colors">
                    <td className="py-3 px-4 font-bold text-emerald-700 dark:text-emerald-400">RAV4 PHEV SE</td>
                    <td className="py-3 px-4 font-bold text-emerald-700 dark:text-emerald-400">$49,555 CAD</td>
                    <td className="py-3 px-4 text-zinc-700 dark:text-zinc-300">$53,213 est.</td>
                    <td className="py-3 px-4 text-emerald-700 dark:text-emerald-400 text-xs font-semibold">
                      Early 2027 · $445 under $50,000 EVAP transaction-value cap — qualifies for $2,500 CAD federal EVAP rebate (extended through 2027)
                    </td>
                  </tr>
                  <tr className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-zinc-900 dark:text-zinc-100">RAV4 PHEV XSE</td>
                    <td className="py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">$57,030 CAD</td>
                    <td className="py-3 px-4 text-zinc-700 dark:text-zinc-300">$60,688 est.</td>
                    <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400 text-xs">Early 2027 · Driver-side NACS port + 11-kW onboard charger</td>
                  </tr>
                  <tr className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-zinc-900 dark:text-zinc-100">RAV4 PHEV GR SPORT</td>
                    <td className="py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">$58,295 CAD</td>
                    <td className="py-3 px-4 text-zinc-700 dark:text-zinc-300">$61,953 est.</td>
                    <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400 text-xs">Early 2027 · Driver-side NACS port + 11-kW onboard charger</td>
                  </tr>
                  <tr className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-zinc-900 dark:text-zinc-100">RAV4 PHEV XSE Technology Package</td>
                    <td className="py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">$59,400 CAD</td>
                    <td className="py-3 px-4 text-zinc-700 dark:text-zinc-300">$63,058 est.</td>
                    <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400 text-xs">Early 2027 · Driver-side NACS port + 11-kW onboard charger</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>

          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 p-4 text-xs text-zinc-700 dark:text-zinc-300 space-y-2.5">
            <p className="font-bold text-zinc-900 dark:text-zinc-100">
              Standard 2027 Canadian Hardware Updates Confirmed Dec 3:
            </p>
            <p>
              Driver-side NACS charging port + 11-kW onboard charger across all PHEV grades, standard TPMS and rear camera washer across all models, and 20-inch alloy wheels on Limited. 2027 RAV4 Hybrid (HEV) grades deliver <strong>229 net combined hp</strong> (5th-gen hybrid) vs. <strong>321 hp</strong> on 2027 PHEV grades.
            </p>
            <div
              data-testid="evap-transaction-cap-guidance"
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 dark:bg-amber-950/30 p-3 text-xs text-zinc-800 dark:text-zinc-200 space-y-1"
            >
              <p className="font-bold text-amber-800 dark:text-amber-300">
                Important $50,000 EVAP Transaction-Cap Guidance (RAV4 PHEV SE):
              </p>
              <p>
                While the 2027 RAV4 PHEV SE lists at a starting MSRP of <strong>$49,555 CAD</strong> (under $50,000), its <strong>$53,213 CAD</strong> estimated price incl. freight/PDI/fees crosses Transport Canada&apos;s $50,000 pre-tax transaction-value threshold. Confirm pre-tax transaction cap eligibility or dealer fee adjustments in the finance office to secure the <strong>$2,500 CAD</strong> federal EVAP rebate (extended through 2027).
              </p>
            </div>
          </div>
        </section>
      )}

      {/* 2. "The Verdict" Decision Matrix */}
      <section className="space-y-6" aria-label="The Verdict Decision Matrix">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 mb-2">
            <Sliders className="h-3.5 w-3.5" />
            <span>Buyer Decision Matrix</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
            The Verdict: What Should Deposit Holders Do?
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Tailored recommendations based on powertrain type, allocation status, and home charging setup.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Gas Deposit Holders */}
          <Card className="flex flex-col justify-between border-2 border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-xs">
            <CardHeader className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="text-zinc-700 dark:text-zinc-300 border-zinc-400 text-xs font-bold">
                  <Fuel className="h-3 w-3 mr-1" />
                  Gas Trims
                </Badge>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Phasing Out
                </span>
              </div>
              <CardTitle className="text-lg font-black text-zinc-900 dark:text-zinc-100">
                Gas Deposit Holders
              </CardTitle>
              <CardDescription className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Toyota is transitioning RAV4 production to 100% electrified (HEV and PHEV). Pure ICE gas configurations are heavily constrained or eliminated in Canadian order books.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <div className="p-3 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60 text-xs space-y-1.5">
                <p className="font-bold text-zinc-900 dark:text-zinc-100">
                  Recommendation:
                </p>
                <p className="text-zinc-600 dark:text-zinc-300">
                  <strong>Take the 2026 build immediately</strong> if an allocation matches your deposit. Otherwise, request your dealer convert your deposit to an HEV (Hybrid) allocation before gas lines shut down.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Hybrid (HEV) Deposit Holders */}
          <Card className="flex flex-col justify-between border-2 border-emerald-500/50 bg-gradient-to-b from-emerald-500/5 to-transparent dark:from-emerald-950/20 dark:to-zinc-900 shadow-xs">
            <CardHeader className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge className="bg-emerald-600 text-white text-xs font-bold">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Hybrid (HEV)
                </Badge>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Take the 2026
                </span>
              </div>
              <CardTitle className="text-lg font-black text-zinc-900 dark:text-zinc-100">
                Hybrid (HEV) Holders
              </CardTitle>
              <CardDescription className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                The core Hybrid powertrain remains the proven 219 hp 5th-gen Hybrid Synergy Drive. You do not gain charging advantages by waiting since HEVs do not plug in.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs space-y-1.5">
                <p className="font-bold text-emerald-900 dark:text-emerald-300">
                  Recommendation:
                </p>
                <p className="text-zinc-700 dark:text-zinc-300">
                  <strong>Lock in the 2026 build now.</strong> Taking delivery saves 6–12 months in the national queue and dodges annual MSRP price inflation ($800–$1,500 CAD) without sacrificing mechanical performance.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Plug-in Hybrid (PHEV) Deposit Holders */}
          <Card className="flex flex-col justify-between border-2 border-amber-500/50 bg-gradient-to-b from-amber-500/5 to-transparent dark:from-amber-950/20 dark:to-zinc-900 shadow-xs">
            <CardHeader className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge className="bg-amber-600 text-white text-xs font-bold">
                  <Zap className="h-3 w-3 mr-1" />
                  Plug-in (PHEV)
                </Badge>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Decision Tradeoff
                </span>
              </div>
              <CardTitle className="text-lg font-black text-zinc-900 dark:text-zinc-100">
                PHEV Deposit Holders
              </CardTitle>
              <CardDescription className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                This is where the major hardware split occurs: native Tesla NACS, Level 3 DC fast charging, 11 kW AC charging, and 321 hp vs. locking in confirmed 2026 iZEV rebates and avoiding an 8–14+ month queue reset.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs space-y-1.5">
                <p className="font-bold text-amber-900 dark:text-amber-300">
                  Recommendation:
                </p>
                <p className="text-zinc-700 dark:text-zinc-300">
                  <strong>Take 2026</strong> if your allocation is arriving next month at MSRP—you lock in confirmed federal iZEV ($2,500–$5,000) and provincial rebates while charging overnight at home. <strong>Hold for 2027</strong> only if native NACS and 11 kW home charging justify waiting into late 2027.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Dedicated PHEV Buyer Dilemma Deep-Dive */}
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 dark:bg-amber-950/20 p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-bold text-sm uppercase tracking-wider">
            <Zap className="h-4 w-4 shrink-0" />
            <span>The PHEV Buyer Dilemma: Allocation Arriving Next Month vs. Waiting for 2027</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
            <div className="rounded-xl bg-white dark:bg-zinc-900/80 border border-amber-500/20 p-4 space-y-1.5">
              <p className="font-bold text-zinc-900 dark:text-zinc-100">
                1. Point-of-Sale Rebate Security
              </p>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                Taking a 2026 allocation now secures confirmed federal iZEV ($2,500–$5,000) and provincial incentives (e.g., CleanBC, Roulez vert) at delivery before scheduled phase-downs or 2027 MSRP price cap bracket shifts.
              </p>
            </div>
            <div className="rounded-xl bg-white dark:bg-zinc-900/80 border border-amber-500/20 p-4 space-y-1.5">
              <p className="font-bold text-zinc-900 dark:text-zinc-100">
                2. NACS &amp; DC Fast Charging ROI Reality
              </p>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                While 2027 adds native NACS and Level 3 DC fast charging, with an 18.1 kWh battery and 68 km EV range, commercial Supercharger rates provide minimal financial return compared to cheap overnight Level 2 home charging (and running the efficient hybrid engine on road trips).
              </p>
            </div>
            <div className="rounded-xl bg-white dark:bg-zinc-900/80 border border-amber-500/20 p-4 space-y-1.5">
              <p className="font-bold text-zinc-900 dark:text-zinc-100">
                3. Queue Reset Penalty
              </p>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                While unallocated waitlist deposits roll over automatically, passing on a matched 2026 VIN arriving &quot;next month&quot; at MSRP forfeits that priority build slot and typically resets wait times by 8–14+ months into late 2027.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Live Inventory Bridge CTA Card */}
      <section aria-label="Live Inventory Bridge">
        <div className="relative overflow-hidden rounded-2xl border-2 border-red-500/30 bg-gradient-to-r from-red-500/10 via-rose-500/5 to-zinc-50 dark:from-red-950/40 dark:via-zinc-900/60 dark:to-zinc-950 p-6 sm:p-7 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-100 dark:bg-red-950/80 text-red-700 dark:text-red-400 text-xs font-bold">
                <Warehouse className="w-3.5 h-3.5" />
                <span>Immediate In-Transit Pipeline</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-950 dark:text-zinc-50">
                Looking for an Immediate In-Transit Allocation?
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                If you do not need native NACS charging, claiming an unclaimed 2026 allocation can save you 6 to 12 months in the national queue.
              </p>
            </div>
            <Button asChild className="bg-red-600 hover:bg-red-700 text-white font-bold shrink-0 shadow-sm min-h-[44px] px-6 text-sm">
              <Link href="/inventory?model=Toyota%20RAV4" className="flex items-center gap-2">
                <span>Explore Live RAV4 Inventory ↗</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 4. Queue Rollover & Incentive Dynamics */}
      <section className="space-y-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
            Queue Rollover &amp; Incentive Dynamics
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Understanding how bi-weekly allocations, assembly plant tooling changeovers, and provincial rebates intersect.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Plant Changeover Cycles */}
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 space-y-3 shadow-xs">
            <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-100 font-bold text-base">
              <Calendar className="h-5 w-5 text-red-600 dark:text-red-400" />
              <span>Nagakusa, Takaoka &amp; TMMK Plant Changeovers</span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Toyota sources North American RAV4s from three key manufacturing facilities:
            </p>
            <ul className="text-xs text-zinc-700 dark:text-zinc-300 space-y-2">
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                <span><strong>Nagakusa &amp; Takaoka Plants (Japan):</strong> Build slots for RAV4 Plug-in Hybrid (Prime) transition to 2027 tooling starting mid-November through early January. Deposits clearing production after November 15 will naturally stamp a 2027 VIN.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                <span><strong>Toyota Motor Manufacturing Kentucky (TMMK) &amp; Woodstock (TMMC):</strong> North American RAV4 Hybrid lines stagger the switchover over late December to maintain uninterrupted bi-weekly dealer allocation flow.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                <span><strong>Queue Priority Protected:</strong> In Toyota&apos;s allocation matching system, your chronological deposit date at the dealer remains anchored. Your queue position is not reset during the model-year switchover.</span>
              </li>
            </ul>
          </div>

          {/* Canadian & US Rebate Mechanics */}
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 space-y-3 shadow-xs">
            <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-100 font-bold text-base">
              <DollarSign className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <span>Provincial &amp; Federal EVAP Rebates (Extended Through 2027)</span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Incentive eligibility is strictly tied to vehicle registration and delivery date, not deposit date:
            </p>
            <ul className="text-xs text-zinc-700 dark:text-zinc-300 space-y-2">
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>Federal EVAP ($2,500 Extended Through 2027):</strong> Transport Canada deferred the planned Jan 1 step-down to 2028, so 2026 and 2027 registered PHEV deliveries under the $50,000 cap continue to receive up to $2,500 CAD ($5,000 BEV) at point of sale.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <AlertCircle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Quebec Roulez vert &amp; BC CleanBC:</strong> Provincial rebates face scheduled reductions. Registering a late 2026 delivery locks in higher existing point-of-sale provincial subsidies before lower 2027 caps.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <AlertCircle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Price Cap Sensitivity:</strong> If annual MSRP price adjustments on 2027 trims push base pricing close to government caps, higher-trim rebate eligibility risks diminishing.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 5. Delivery Day Gear Shelf */}
      <Rav4DayOneGearShelf initialMarket={isUS ? 'US' : 'CA'} />

      {/* 6. Frequently Asked Questions */}
      <section className="space-y-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
            Frequently Asked Questions
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            {isUS
              ? 'Core answers for US buyers navigating 2026 vs. 2027 allocation, USD MSRP, ADM, and deposit rules.'
              : 'Core answers for Canadian and US buyers navigating 2026 vs. 2027 allocation decisions.'}
          </p>
        </div>

        <div className="space-y-4">
          {activeFaqs.map((faq, index) => (
            <Card key={index} className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 space-y-2 shadow-xs">
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-start gap-2">
                <HelpCircle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                <span>{faq.question}</span>
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 pl-7 leading-relaxed">
                {faq.answer}
              </p>
            </Card>
          ))}
        </div>
      </section>

      <CalculatorBridgeBanner
        href="/calculator/rav4-hybrid"
        framingVariant={framingVariant}
      />

      <OrderRolloverCalculator
        modelSlug="rav4"
        modelName="Toyota RAV4"
        baseMsrpCad={35650}
        baseMsrpUsd={30250}
        my27DeltaCad={1500}
        my27DeltaUsd={1100}
        medianWaitDays={240}
        isUS={isUS}
        initialMarket={isUS ? 'US' : 'CA'}
      />

      {/* Legal & Safety Disclaimer */}
      <GuideDisclaimer />
    </div>
  );
}
