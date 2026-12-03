import React from 'react';
import type { Metadata } from 'next';
import { BackButton } from '@/components/common/back-button';
import { VehicleSavingsCalculator } from '@/components/calculator/VehicleSavingsCalculator';
import { StaticEnergyTable } from '@/components/calculator/StaticEnergyTable';
import { CalculatorNewsWire } from '@/components/news/CalculatorNewsWire';
import { CalculatorGearCards } from '@/components/gear/CalculatorGearCards';
import { Calculator, ShieldCheck, Fuel, Zap, HelpCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { getRequestMarketMetadata } from '@/lib/seo/host-metadata';

export const revalidate = 86400; // Cache on edge for 24 hours

export async function generateMetadata(): Promise<Metadata> {
  const { isUS, baseUrl, alternatesLanguages } = await getRequestMarketMetadata('/calculator/rav4-hybrid');

  if (isUS) {
    const title = 'Is the 2026–2027 Toyota RAV4 Hybrid Worth the Wait? US Gas vs. Hybrid Payback Calculator | ToyotaWaits';
    const description =
      'Compare 2026–2027 RAV4 Hybrid vs. gas fuel costs in USD using real EPA ratings, local US gas prices, and dealer delivery wait times.';
    const canonical = `${baseUrl}/calculator/rav4-hybrid`;

    return {
      metadataBase: new URL(baseUrl),
      title,
      description,
      keywords: [
        'toyota rav4 hybrid fuel savings',
        'rav4 hybrid vs gas savings usa',
        'rav4 hybrid payback period',
        'rav4 hybrid fuel calculator',
        'toyota rav4 us fuel economy',
      ],
      alternates: {
        canonical,
        languages: alternatesLanguages,
      },
      openGraph: {
        title,
        description,
        url: canonical,
        siteName: 'ToyotaWaits',
        locale: 'en_US',
        type: 'website',
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
      },
    };
  }

  return {
    metadataBase: new URL('https://toyotawaits.ca'),
    title: 'Is the 2026–2027 Toyota RAV4 Hybrid Worth the Wait? Canada Payback Calculator | ToyotaWaits',
    description:
      'Compare 2026–2027 RAV4 Hybrid vs. gas fuel costs in Canada using real NRCan ratings, local gas prices, and dealer delivery wait times.',
    keywords: [
      'toyota rav4 hybrid fuel savings',
      'rav4 hybrid vs gas savings canada',
      'rav4 hybrid payback period',
      'rav4 hybrid fuel calculator',
      'toyota rav4 canada fuel economy',
    ],
    alternates: {
      canonical: 'https://toyotawaits.ca/calculator/rav4-hybrid',
      languages: alternatesLanguages,
    },
    openGraph: {
      title: 'Is the 2026–2027 Toyota RAV4 Hybrid Worth the Wait? Canada Payback Calculator | ToyotaWaits',
      description:
        'Compare 2026–2027 RAV4 Hybrid vs. gas fuel costs in Canada using real NRCan ratings, local gas prices, and dealer delivery wait times.',
      url: 'https://toyotawaits.ca/calculator/rav4-hybrid',
      siteName: 'ToyotaWaits.ca',
      locale: 'en_CA',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Is the 2026–2027 Toyota RAV4 Hybrid Worth the Wait? Canada Payback Calculator | ToyotaWaits',
      description:
        'Compare 2026–2027 RAV4 Hybrid vs. gas fuel costs in Canada using real NRCan ratings, local gas prices, and dealer delivery wait times.',
    },
  };
}

export default function Rav4HybridCalculatorPage() {
  return (
    <main className="min-h-screen pt-4 sm:pt-6 pb-20 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
        {/* Navigation & Header */}
        <div className="space-y-4">
          <BackButton fallbackHref="/wait-times/rav4" label="← Back to RAV4 Wait Tracker" />

          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 text-xs font-semibold">
              <Calculator className="w-3.5 h-3.5" />
              <span>RAV4 Hybrid Savings &amp; Payback</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
              Toyota RAV4 Hybrid Fuel Savings &amp; Payback Calculator
            </h1>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-3xl leading-relaxed">
              Compare actual annual fuel costs between your current gas vehicle and a 2026 Toyota RAV4 Hybrid AWD (5.8 L/100km combined). Pre-configured with a 9.5 L/100km compact crossover baseline.
            </p>
          </div>
        </div>

        {/* News Wire Announcement Ticker */}
        <CalculatorNewsWire activeModel="rav4" />

        {/* Client-Side Interactive Calculator with Pre-seeded RAV4 Hybrid */}
        <section aria-label="Interactive Savings Calculator">
          <VehicleSavingsCalculator
            initialTargetPresetId="2026-toyota-rav4-hybrid"
            initialCurrentArchetypeId="archetype-compact-crossover-awd"
          />
        </section>

        {/* Recommended Products */}
        <div className="pt-2 sm:pt-4">
          <CalculatorGearCards activeModel="rav4" />
        </div>

        {/* Pre-rendered Static Benchmark Table for SEO & No-JS Fallback */}
        <div className="pt-8 border-t border-zinc-200 dark:border-zinc-800">
          <StaticEnergyTable />
        </div>

        {/* Methodology & Provenance Disclosure */}
        <section aria-labelledby="methodology-heading" className="pt-4">
          <Card className="bg-zinc-100/60 dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800">
            <CardHeader className="pb-3">
              <CardTitle id="methodology-heading" as="h2" className="text-lg font-bold flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                Calculation Methodology &amp; Evidence Provenance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-3.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1.5">
                  <div className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                    <Fuel className="w-4 h-4 text-amber-600" />
                    Gasoline Consumption
                  </div>
                  <p className="text-xs">
                    Gas costs are modeled strictly as <code className="text-zinc-800 dark:text-zinc-200 font-mono">(Annual km / 100) × L/100km × Gas Price</code>. Ratings reflect official NRCan laboratory 5-cycle combined ratings.
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1.5">
                  <div className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-emerald-600" />
                    Waiting Opportunity Cost
                  </div>
                  <p className="text-xs">
                    Calculates the extra energy costs incurred while driving your existing vehicle during the verified Canadian wait period for RAV4 Hybrid delivery.
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1.5">
                  <div className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-blue-600" />
                    Shareable Hash Permalinks
                  </div>
                  <p className="text-xs">
                    Custom driving distances, gas prices, and trade-in outlays are saved directly into your URL hash (<code className="text-zinc-800 dark:text-zinc-200 font-mono">#c=...</code>) for instant bookmarking without server tracking.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}
