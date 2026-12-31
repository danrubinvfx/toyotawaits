import React from 'react';
import type { Metadata } from 'next';
import { getRequestMarketMetadata } from '@/lib/seo/host-metadata';
import { notFound } from 'next/navigation';
import { BackButton } from '@/components/common/back-button';
import { VehicleSavingsCalculator } from '@/components/calculator/VehicleSavingsCalculator';
import { StaticEnergyTable } from '@/components/calculator/StaticEnergyTable';
import { CalculatorNewsWire } from '@/components/news/CalculatorNewsWire';
import { CalculatorGearCards } from '@/components/gear/CalculatorGearCards';
import { ShieldCheck, Fuel, Zap, HelpCircle, Calculator } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { NEW_VEHICLE_PRESETS, getVehiclePresetById } from '@/data/vehicle-presets';

export const revalidate = 86400; // Cache on edge for 24 hours

interface ModelInfo {
  name: string;
  year: number;
  presetId: string;
  archetypeId: string;
  combinedL100km: number;
}

const KNOWN_MODELS: Record<string, ModelInfo> = {
  'sienna-hev': {
    name: 'Sienna',
    year: 2025,
    presetId: '2025-toyota-sienna-hybrid',
    archetypeId: 'archetype-minivan',
    combinedL100km: 6.6,
  },
  'camry-hev': {
    name: 'Camry',
    year: 2025,
    presetId: '2025-toyota-camry-hybrid',
    archetypeId: 'archetype-sedan-gas',
    combinedL100km: 4.6,
  },
  'rav4-prime': {
    name: 'RAV4 PHEV',
    year: 2026,
    presetId: '2026-toyota-rav4-phev',
    archetypeId: 'archetype-compact-crossover-awd',
    combinedL100km: 6.0,
  },
  'rav4': {
    name: 'RAV4 Hybrid',
    year: 2026,
    presetId: '2026-toyota-rav4-hybrid',
    archetypeId: 'archetype-compact-crossover-awd',
    combinedL100km: 5.8,
  },
  'sienna': {
    name: 'Sienna',
    year: 2025,
    presetId: '2025-toyota-sienna-hybrid',
    archetypeId: 'archetype-minivan',
    combinedL100km: 6.6,
  },
  'camry': {
    name: 'Camry',
    year: 2025,
    presetId: '2025-toyota-camry-hybrid',
    archetypeId: 'archetype-sedan-gas',
    combinedL100km: 4.6,
  },
  'prius': {
    name: 'Prius',
    year: 2025,
    presetId: '2025-toyota-prius-hybrid',
    archetypeId: 'archetype-sedan-gas',
    combinedL100km: 4.1,
  },
  'grand-highlander-hybrid': {
    name: 'Grand Highlander',
    year: 2025,
    presetId: '2025-toyota-grand-highlander-hybrid',
    archetypeId: 'archetype-compact-crossover-awd',
    combinedL100km: 7.0,
  },
  'rav4-hybrid': {
    name: 'RAV4 Hybrid',
    year: 2026,
    presetId: '2026-toyota-rav4-hybrid',
    archetypeId: 'archetype-compact-crossover-awd',
    combinedL100km: 5.8,
  },
  'rav4-phev': {
    name: 'RAV4 PHEV',
    year: 2026,
    presetId: '2026-toyota-rav4-phev',
    archetypeId: 'archetype-compact-crossover-awd',
    combinedL100km: 6.0,
  },
  'sienna-hybrid': {
    name: 'Sienna',
    year: 2025,
    presetId: '2025-toyota-sienna-hybrid',
    archetypeId: 'archetype-minivan',
    combinedL100km: 6.6,
  },
  'grand-highlander': {
    name: 'Grand Highlander',
    year: 2025,
    presetId: '2025-toyota-grand-highlander-hybrid',
    archetypeId: 'archetype-compact-crossover-awd',
    combinedL100km: 7.0,
  },
  'camry-hybrid': {
    name: 'Camry',
    year: 2025,
    presetId: '2025-toyota-camry-hybrid',
    archetypeId: 'archetype-sedan-gas',
    combinedL100km: 4.6,
  },
  'prius-hybrid': {
    name: 'Prius',
    year: 2025,
    presetId: '2025-toyota-prius-hybrid',
    archetypeId: 'archetype-sedan-gas',
    combinedL100km: 4.1,
  },
  'crown-signia': {
    name: 'Crown Signia',
    year: 2025,
    presetId: '2025-toyota-crown-signia-hybrid',
    archetypeId: 'archetype-compact-crossover-awd',
    combinedL100km: 6.2,
  },
  'lexus-gx550': {
    name: 'Lexus GX 550',
    year: 2026,
    presetId: 'lexus-gx550',
    archetypeId: 'archetype-half-ton-truck',
    combinedL100km: 13.5,
  },
  'lexus-tx': {
    name: 'Lexus TX 350 AWD',
    year: 2026,
    presetId: 'lexus-tx-350',
    archetypeId: 'archetype-compact-crossover-awd',
    combinedL100km: 10.3,
  },
  'lexus-tx-350': {
    name: 'Lexus TX 350 AWD',
    year: 2026,
    presetId: 'lexus-tx-350',
    archetypeId: 'archetype-compact-crossover-awd',
    combinedL100km: 10.3,
  },
  'lexus-tx-500h': {
    name: 'Lexus TX 500h F SPORT',
    year: 2026,
    presetId: 'lexus-tx-500h',
    archetypeId: 'archetype-compact-crossover-awd',
    combinedL100km: 8.6,
  },
  'lexus-tx-550h-plus': {
    name: 'Lexus TX 550h+ Plug-in Hybrid',
    year: 2026,
    presetId: 'lexus-tx-550h-plus',
    archetypeId: 'archetype-compact-crossover-awd',
    combinedL100km: 8.1,
  },
  'lexus-nx': {
    name: 'Lexus NX 350h AWD',
    year: 2026,
    presetId: 'lexus-nx-350h',
    archetypeId: 'archetype-compact-crossover-awd',
    combinedL100km: 6.0,
  },
  'lexus-nx-350h': {
    name: 'Lexus NX 350h AWD',
    year: 2026,
    presetId: 'lexus-nx-350h',
    archetypeId: 'archetype-compact-crossover-awd',
    combinedL100km: 6.0,
  },
  'lexus-nx-450h-plus': {
    name: 'Lexus NX 450h+ Plug-in Hybrid',
    year: 2026,
    presetId: 'lexus-nx-450h-plus',
    archetypeId: 'archetype-compact-crossover-awd',
    combinedL100km: 6.6,
  },
  'lexus-rx': {
    name: 'Lexus RX 350h AWD',
    year: 2026,
    presetId: 'lexus-rx-350h',
    archetypeId: 'archetype-compact-crossover-awd',
    combinedL100km: 6.5,
  },
  'lexus-rx-350h': {
    name: 'Lexus RX 350h AWD',
    year: 2026,
    presetId: 'lexus-rx-350h',
    archetypeId: 'archetype-compact-crossover-awd',
    combinedL100km: 6.5,
  },
  'lexus-rx-450h-plus': {
    name: 'Lexus RX 450h+ Plug-in Hybrid',
    year: 2026,
    presetId: 'lexus-rx-450h-plus',
    archetypeId: 'archetype-compact-crossover-awd',
    combinedL100km: 6.7,
  },
};

function resolveModelInfo(slug: string): ModelInfo {
  const clean = slug.toLowerCase().trim();
  if (KNOWN_MODELS[clean]) {
    return KNOWN_MODELS[clean];
  }

  // Fallback heuristic: check presets
  const foundPreset = NEW_VEHICLE_PRESETS.find(
    (p) =>
      p.id.toLowerCase().includes(clean) ||
      clean.includes(p.identity.model.toLowerCase().replace(/\s+/g, '-'))
  );

  if (foundPreset) {
    return {
      name: foundPreset.identity.model,
      year: foundPreset.identity.year,
      presetId: foundPreset.id,
      archetypeId: 'archetype-compact-crossover-awd',
      combinedL100km: foundPreset.consumption.combinedL100km ?? 5.8,
    };
  }

  // Generic fallback
  const formattedName = clean
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  return {
    name: formattedName,
    year: 2026,
    presetId: '2026-toyota-rav4-hybrid',
    archetypeId: 'archetype-compact-crossover-awd',
    combinedL100km: 5.8,
  };
}

interface PageProps {
  params: Promise<{
    model: string;
  }>;
}

export async function generateStaticParams() {
  return [
    { model: 'rav4' },
    { model: 'rav4-hybrid' },
    { model: 'rav4-phev' },
    { model: 'sienna' },
    { model: 'sienna-hybrid' },
    { model: 'grand-highlander' },
    { model: 'grand-highlander-hybrid' },
    { model: 'camry' },
    { model: 'camry-hybrid' },
    { model: 'prius' },
    { model: 'prius-hybrid' },
    { model: 'crown-signia' },
    { model: 'highlander' },
    { model: 'tacoma' },
    { model: 'tundra' },
    { model: 'corolla-cross' },
    { model: 'land-cruiser' },
    { model: '4runner' },
    { model: 'sequoia' },
    { model: 'lexus-gx550' },
    { model: 'lexus-tx' },
    { model: 'lexus-nx' },
    { model: 'lexus-rx' },
  ];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { model } = await params;
  const info = resolveModelInfo(model);
  const { isUS, baseUrl, alternatesLanguages } = await getRequestMarketMetadata(`/calculator/${model}`);

  const clean = model.toLowerCase().trim();
  const isRav4Hybrid = clean === 'rav4' || clean === 'rav4-hybrid';
  const isSiennaHybrid = clean === 'sienna' || clean === 'sienna-hybrid' || clean === 'sienna-hev';
  const isGrandHighlander = clean === 'grand-highlander' || clean === 'grand-highlander-hybrid';

  if (isUS) {
    const title = isRav4Hybrid
      ? 'Is the RAV4 Hybrid Worth the Wait? (2026 US Gas vs. Hybrid Payback Calculator) | ToyotaWaits'
      : isSiennaHybrid
        ? 'Toyota Sienna Hybrid US Gas vs. Hybrid Payback Calculator (2026) | ToyotaWaits'
        : isGrandHighlander
          ? 'Grand Highlander Hybrid vs Gas: US Gas vs. Hybrid Payback Calculator (2026) | ToyotaWaits'
          : `${info.year} Toyota ${info.name} US Gas vs. Hybrid Payback Calculator | ToyotaWaits`;
    const description = isRav4Hybrid
      ? 'Compare RAV4 Hybrid vs Gas break-even timelines in USD. Calculate real annual fuel savings, PHEV electric driving costs, and the true cost of queue delays.'
      : isSiennaHybrid
        ? 'Calculate Sienna Hybrid USD fuel savings vs standard V6 minivans. Real US fuel prices, annual mileage break-even, and state payback timelines.'
        : isGrandHighlander
          ? 'Compare Grand Highlander Hybrid fuel savings vs 3-row gas SUVs in USD. Real-world US pump prices, break-even mileage, and wait-time trade-off math.'
          : `Compare Toyota ${info.name} Hybrid vs gas operating costs in USD. Calculate annual dollar savings, monthly fuel reduction, and payback timeline.`;
    const canonical = `${baseUrl}/calculator/${model}`;

    return {
      metadataBase: new URL(baseUrl),
      title,
      description,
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

  const shortMonthYear = new Date().toLocaleString('en-US', { month: 'short', year: 'numeric' });
  const title = isRav4Hybrid
    ? `Is a Toyota RAV4 Hybrid Worth the Wait? (${shortMonthYear} Canada Fuel & Payback Math) | ToyotaWaits`
    : isSiennaHybrid
      ? `Is a Toyota Sienna Hybrid Worth the Wait? (${shortMonthYear} Canada Fuel & Payback Math) | ToyotaWaits`
      : isGrandHighlander
        ? `Is a Grand Highlander Hybrid Worth the Wait? (${shortMonthYear} Canada Payback) | ToyotaWaits`
        : `Is a ${info.year} Toyota ${info.name} Worth the Wait? (${shortMonthYear} Canada Payback) | ToyotaWaits`;
  const description = isRav4Hybrid
    ? 'Find out if waiting for a 2026–2027 Toyota RAV4 Hybrid beats buying gas today in Canada. Compare NRCan fuel savings, provincial gas prices, and dealer wait times.'
    : isSiennaHybrid
      ? 'Is the 2026–2027 Toyota Sienna Hybrid worth a 12-month wait in Canada? Compare annual fuel savings vs. V6 minivans and break-even timelines by province.'
      : isGrandHighlander
        ? 'Compare Grand Highlander Hybrid fuel savings vs 3-row gas SUVs. Real-world Canadian pump prices, break-even mileage, and wait-time trade-off math.'
        : `Compare Toyota ${info.name} Hybrid vs gas operating costs in Canada. Calculate annual dollar savings, monthly fuel reduction, and wait-time payback.`;

  return {
    metadataBase: new URL('https://www.toyotawaits.ca'),
    title,
    description,
    alternates: {
      canonical: `https://www.toyotawaits.ca/calculator/${model}`,
      languages: alternatesLanguages,
    },
    openGraph: {
      title,
      description,
      url: `https://www.toyotawaits.ca/calculator/${model}`,
      siteName: 'ToyotaWaits.ca',
      locale: 'en_CA',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export default async function DynamicModelCalculatorPage({ params }: PageProps) {
  const { model } = await params;
  const info = resolveModelInfo(model);
  const { isUS } = await getRequestMarketMetadata(`/calculator/${model}`);
  const clean = model.toLowerCase().trim();
  const isEvapEligibleModel =
    clean === 'rav4' ||
    clean === 'rav4-hybrid' ||
    clean === 'rav4-phev' ||
    clean === 'prius' ||
    clean === 'prius-hybrid';

  return (
    <main className="min-h-screen pt-4 sm:pt-6 pb-20 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50">
      <div className="container mx-auto max-w-6xl px-3 sm:px-6 space-y-4 sm:space-y-6">
        {/* Navigation & Header */}
        <div className="space-y-2 sm:space-y-3">
          <BackButton fallbackHref="/calculator" label="← Back to Calculator" />

          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 text-xs font-semibold mb-1">
              <Calculator className="w-3.5 h-3.5" />
              <span>{info.name} Fuel Savings &amp; Payback</span>
            </div>
            <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
              Toyota {info.name} Fuel Savings &amp; Payback Calculator
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5 sm:mt-1">
              Compare actual annual fuel costs between your current vehicle and a {info.year} Toyota {info.name} ({info.combinedL100km} L/100km combined).
            </p>
          </div>
        </div>

        {/* Breaking Dec 3, 2026 Transport Canada EVAP Extension Callout (CA only) */}
        {!isUS && isEvapEligibleModel && (
          <div
            role="region"
            data-testid="evap-extension-callout"
            aria-label="Transport Canada EVAP Rebate Extension Update"
            className="rounded-2xl border-2 border-emerald-500/40 bg-emerald-500/10 dark:bg-emerald-950/30 p-4 sm:p-5 text-xs text-zinc-700 dark:text-zinc-300 space-y-1.5 shadow-xs"
          >
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs sm:text-sm">
              <Zap className="h-4 w-4 shrink-0" />
              <span>Dec 3 Update: Full $2,500 PHEV / $5,000 BEV Federal EVAP Rebate Extended Through 2027</span>
            </div>
            <p className="leading-relaxed text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
              Transport Canada extended the 2026 EVAP rates through 2027 (deferring the planned Jan 1 step-down to 2028), meaning 2026–2027 RAV4 Plug-in Hybrid (SE/eligible trims under the $50,000 transaction cap) and Prius Plug-in Hybrid buyers still qualify for up to $2,500 CAD at point of sale upon delivery.
            </p>
          </div>
        )}

        {/* News Wire Announcement Ticker */}
        <CalculatorNewsWire activeModel={model} />

        {/* Client-Side Interactive Calculator */}
        <section aria-label="Interactive Savings Calculator">
          <VehicleSavingsCalculator
            initialTargetPresetId={info.presetId}
            initialCurrentArchetypeId={info.archetypeId}
          />
        </section>

        {/* Recommended Products */}
        <div className="pt-2 sm:pt-4">
          <CalculatorGearCards activeModel={model} />
        </div>

        {/* Pre-rendered Static Benchmark Table */}
        <div className="pt-6 sm:pt-8 border-t border-zinc-200 dark:border-zinc-800">
          <StaticEnergyTable />
        </div>

        {/* Methodology Disclosure */}
        <section aria-labelledby="methodology-heading" className="pt-2 sm:pt-4">
          <Card className="bg-zinc-100/60 dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800">
            <CardHeader className="pb-3">
              <CardTitle id="methodology-heading" as="h2" className="text-base sm:text-lg font-bold flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                Calculation Methodology & Evidence Provenance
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
                    Wall-to-Wheel Electricity
                  </div>
                  <p className="text-xs">
                    PHEV electric draw uses wall-to-wheel kWh/100km (including 15-20% onboard charger conversion losses) rather than naive battery-side capacity, ensuring full billing accuracy.
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1.5">
                  <div className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-blue-600" />
                    Shareable Hash Permalinks
                  </div>
                  <p className="text-xs">
                    Custom driving distances, gas prices, and vehicle choices are persisted directly in the URL hash (<code className="text-zinc-800 dark:text-zinc-200 font-mono">#c=...</code>) for instant bookmarking without server tracking or cookies.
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
