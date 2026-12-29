import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { createServerClient, isLiveSupabaseConfigured } from '@/lib/supabase/server';
import { getCommunitySubmissions } from '@/lib/db/submissions';
import { DeliveryPrepChecklist } from '@/components/dashboard/delivery-prep-checklist';
import { PartnerDealBanner } from '@/components/gear/PartnerDealBanner';
import { ModelFAQSection, type ModelFAQData } from '@/components/seo/ModelFAQSection';
import { ModelOtdPricingSection } from '@/components/seo/ModelOtdPricingSection';
import { BenchmarkMyOrderWidget } from '@/components/estimator/BenchmarkMyOrderWidget';
import { ModelDropAlertBridge } from '@/components/wait-times/ModelDropAlertBridge';
import { AllocationTestBanner } from '@/components/alerts/AllocationTestBanner';
import { CalculatorBridgeBanner } from '@/components/wait-times/CalculatorBridgeBanner';
import { FlagValues } from 'flags/react';
import {
  evaluateFlagSafely,
  dropAlertCtaVariant,
  calculatorBridgeFraming,
} from '@/flags';
import { CrossShopBridge } from '@/components/wait-times/CrossShopBridge';
import { WhileYouWaitGear } from '@/components/submission/WhileYouWaitGear';
import { GearCard } from '@/components/gear/GearCard';
import { MapleTorqueWaitTimeStrip } from '@/components/gear/MapleTorqueGuideBanner';
import { SeasonalDealBanner } from '@/components/monetization/SeasonalDealBanner';
import { ModelSubmissionsTable } from '@/components/wait-times/ModelSubmissionsTable';
import { EstimatorDisclaimer } from '@/components/wait-times/EstimatorDisclaimer';
import { ShareRegionalSnapshotButton } from '@/components/wait-times/ShareRegionalSnapshotButton';
import { OrderRolloverCalculator } from '@/components/calculators/OrderRolloverCalculator';
import { getModelRolloverDeltas } from '@/lib/data/rollover-deltas';
import {
  getTrimTransparencyMetrics,
  computeTrimTransparencyMetrics,
  findTrimMetric,
  type TrimTransparencySummary,
} from '@/lib/data/trim-metrics';
import {
  MODEL_REGISTRY,
  getModelConfig,
  getModelStartingPricing,
  type ModelRegistryEntry,
} from '@/lib/data/model-registry';
import { getRequestMarketMetadata } from '@/lib/seo/host-metadata';
import { getUsInsuranceAffiliateUrl } from '@/config/affiliates';
import { getPopularAccessoryWeights } from '@/lib/data/accessories-popularity';
import {
  computeModelStats,
  formatWaitMonthsLabel,
  formatWaitMonthsShort,
  type RawSubmissionRecord,
} from '@/lib/wait-time-stats';
import { withTimeout } from '@/lib/utils/timeout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Clock,
  MapPin,
  TrendingUp,
  Users,
  ChevronRight,
  PlusCircle,
  ShieldCheck,
  AlertCircle,
  Calendar,
  CheckCircle2,
  Snowflake,
  Package,
  Sparkles,
  ArrowRight,
  Calculator,
} from 'lucide-react';

export const dynamic = 'force-dynamic';
export const { instant } = { instant: false };

interface PageProps {
  params: Promise<{
    model: string;
  }>;
}

export async function generateStaticParams() {
  return Object.keys(MODEL_REGISTRY).map((model) => ({ model }));
}

export function getCalculatorBridgeHref(modelSlug: string): string {
  const clean = modelSlug.toLowerCase().trim();
  if (clean === 'rav4' || clean === 'rav4-hybrid') {
    return '/calculator/rav4-hybrid';
  }
  if (clean === 'sienna' || clean === 'sienna-hybrid') {
    return '/calculator/sienna-hybrid';
  }
  if (clean === 'grand-highlander' || clean === 'grand-highlander-hybrid') {
    return '/calculator/grand-highlander';
  }
  return `/calculator?model=${clean}`;
}

async function fetchModelSubmissions(modelConfig: ModelRegistryEntry): Promise<{
  submissions: RawSubmissionRecord[];
  latestSubmissionDate: string;
}> {
  let records: RawSubmissionRecord[] = [];
  let latestDate: string | null = null;

  if (isLiveSupabaseConfigured()) {
    try {
      const supabase = createServerClient({ revalidate: 14400, tags: ['submissions', 'benchmarks'] });
      const { data, error } = await withTimeout(
        supabase
          .from('wait_times')
          .select('id, created_at, order_date, delivery_date, wait_days, province, city, model, powertrain, trim, pricing, status')
          .ilike('model', `%${modelConfig.dbFilter}%`)
          .order('created_at', { ascending: false })
          .limit(50),
        3500
      );

      if (!error && Array.isArray(data) && data.length > 0) {
        records = data;
        latestDate = data[0]?.created_at || data[0]?.order_date || null;
      }
    } catch {
      // Fallback gracefully to verified community records
    }
  }

  if (records.length === 0) {
    try {
      const allSubmissions = await withTimeout(
        getCommunitySubmissions('CA', { revalidate: 14400, tags: ['submissions', 'benchmarks'], limit: 50 }),
        3500
      );
      const filtered = allSubmissions.filter((s) => {
        const slugMatch = s.modelSlug?.toLowerCase() === modelConfig.slug.toLowerCase();
        const nameMatch = s.model?.toLowerCase().includes(modelConfig.dbFilter.toLowerCase());
        return slugMatch || nameMatch;
      });

      if (filtered.length > 0) {
        records = filtered.map((s) => ({
          id: s.id,
          order_date: s.orderDate,
          delivery_date: s.deliveryDate,
          wait_days: s.waitDays,
          province: s.province,
          city: s.city,
          model: s.model,
          powertrain: s.powertrain,
          trim: s.trim,
          pricing: s.pricing,
          status: s.status,
          created_at: s.orderDate,
        }));
        latestDate = filtered[0]?.orderDate || null;
      }
    } catch {
      // Fallback
    }
  }

  const currentDate = new Date().toISOString().split('T')[0];
  return {
    submissions: records,
    latestSubmissionDate: latestDate || currentDate,
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { model } = await params;
  const modelConfig = getModelConfig(model);
  const path = modelConfig ? `/wait-times/${modelConfig.slug}` : '';
  const { isUS, baseUrl, alternatesLanguages } = await getRequestMarketMetadata(path);

  if (!modelConfig) {
    return {
      title: isUS ? 'Vehicle Not Found | ToyotaWaits' : 'Vehicle Not Found | ToyotaWaits.ca',
    };
  }

  if (isUS) {
    const isSienna = modelConfig.slug === 'sienna';
    const title = isSienna
      ? 'Toyota Sienna Tracker & Wait Times (2026–2027) | Live Allocation & Waitlist'
      : `${modelConfig.name} Wait Times & Dealer Markups (2026–2027 US Tracker) | ToyotaWaits`;
    const description = isSienna
      ? 'Track 2026–2027 Toyota Sienna hybrid allocations, dealership waitlist movement, and real-world delivery timelines across the U.S. Updated wait times by trim.'
      : `Track real-time 2026–2027 ${modelConfig.name} allocation transit times, state-by-state queues, and dealer markups (ADM) across the United States.`;
    const canonical = `${baseUrl}/wait-times/${modelConfig.slug}`;

    return {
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

  const currentDate = new Date();
  const currentMonthYear = currentDate.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  const shortMonthYear = currentDate.toLocaleString('en-US', { month: 'short', year: 'numeric' });
  const isSienna = modelConfig.slug === 'sienna';
  const isRav4 = modelConfig.slug === 'rav4';

  const title = isSienna
    ? `[${shortMonthYear}] Toyota Sienna Wait Time Canada & Ontario (~12 Mo Median)`
    : isRav4
      ? `[${shortMonthYear}] Toyota RAV4 Wait Times Canada: Hybrid (HEV) & PHEV (ON, BC, QC, AB)`
      : modelConfig.title ||
        `${modelConfig.name} Wait Times Canada (Updated ${currentMonthYear}) | Live Delivery Tracker`;
  const description = isSienna
    ? `[${shortMonthYear}] Updated 2026–2027 Toyota Sienna wait times in Ontario & Canada (~12–14 mo median). Compare real dealer waitlist timelines, Hybrid AWD/FWD trim spreads, and 2027 rollover allocations.`
    : isRav4
      ? `[${shortMonthYear}] Live 2026–2027 Toyota RAV4 Hybrid (HEV, ~4–9 mo) and Plug-in Hybrid (PHEV, ~10–14 mo) wait times across ON, BC, QC, and AB. Compare provincial spreads, dealer allocations, and 2027 rollover updates.`
      : (modelConfig.slug === 'corolla' && modelConfig.metaDescription) ||
        `Track real-time crowdsourced ${modelConfig.name} delivery wait times and allocations across Canada (Updated ${currentMonthYear}). Compare lead times by powertrain, trim, and province.`;
  const canonical = `https://www.toyotawaits.ca/wait-times/${modelConfig.slug}`;

  return {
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

function TableSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
        <Skeleton className="h-6 w-64" />
        <Skeleton className="h-9 w-36" />
      </div>
      <Card className="border-zinc-200 dark:border-zinc-800 p-4 space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
        <div className="space-y-2 pt-2">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-md" />
          ))}
        </div>
      </Card>
    </div>
  );
}

const MiniSubmissionFeed = ModelSubmissionsTable;

export default async function ModelWaitTimePage({ params }: PageProps) {
  const { model } = await params;
  const modelConfig = getModelConfig(model);

  if (!modelConfig) {
    notFound();
  }

  // Canonical 301/308 redirect for model aliases and powertrain suffixes (e.g. rav4-hybrid, sienna-hev)
  if (model.toLowerCase().trim() !== modelConfig.slug) {
    permanentRedirect(`/wait-times/${modelConfig.slug}`);
  }

  const currentDateFallback = new Date().toISOString().split('T')[0];
  let submissions: RawSubmissionRecord[] = [];
  let latestSubmissionDate = currentDateFallback;
  let popularityWeights: Record<string, number> = {};
  let ctaVariant: Awaited<ReturnType<typeof dropAlertCtaVariant>> = 'control';
  let framingVariant: Awaited<ReturnType<typeof calculatorBridgeFraming>> = 'control';

  try {
    const [submissionsRes, weightsRes, ctaRes, framingRes] = await Promise.all([
      fetchModelSubmissions(modelConfig).catch(() => ({
        submissions: [] as RawSubmissionRecord[],
        latestSubmissionDate: currentDateFallback,
      })),
      withTimeout(getPopularAccessoryWeights(), 3000).catch(() => ({} as Record<string, number>)),
      evaluateFlagSafely(dropAlertCtaVariant, 'control' as const).catch(() => 'control' as const),
      evaluateFlagSafely(calculatorBridgeFraming, 'control' as const).catch(() => 'control' as const),
    ]);
    submissions = submissionsRes.submissions;
    latestSubmissionDate = submissionsRes.latestSubmissionDate;
    popularityWeights = weightsRes;
    ctaVariant = ctaRes;
    framingVariant = framingRes;
  } catch {
    // Defensive fallback to static baseline estimator priors
  }

  const stats = computeModelStats(modelConfig, submissions);
  const { isUS } = await getRequestMarketMetadata(`/wait-times/${modelConfig.slug}`);
  const marketCode: 'CA' | 'US' = isUS ? 'US' : 'CA';
  const startingPricing = getModelStartingPricing(modelConfig.slug);
  const resolvedUsdMsrp =
    startingPricing.startingMsrpUsd ?? Math.round(startingPricing.startingMsrpCad * 0.74);
  const resolvedUsdDest = startingPricing.destinationUsd ?? 1395;

  let trimMetrics: TrimTransparencySummary;
  try {
    trimMetrics = await withTimeout(
      getTrimTransparencyMetrics(modelConfig.slug, marketCode),
      3500
    );
  } catch {
    trimMetrics = computeTrimTransparencyMetrics(modelConfig.slug, marketCode, [], []);
  }
  const topTrimAllocation =
    trimMetrics.trims.length > 0 && trimMetrics.trims[0].allocationSharePct !== null
      ? `${trimMetrics.trims[0].trim} (${trimMetrics.trims[0].allocationSharePct}%)`
      : null;
  const currentMonthYear = new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' });

  // Core machine-readable FAQs targeting Google Position Zero and user queries
  const caCoreFaqs = [
    {
      question: `What is the average wait time for a Toyota ${modelConfig.shortName} in Canada?`,
      answer: `The Canadian national median wait time for a ${modelConfig.name} is approximately ${formatWaitMonthsLabel(stats.medianDays)} (${stats.medianDays} days), with typical delivery times ranging from ${stats.minWaitMonths} to ${stats.maxWaitMonths} months (${stats.p25Days} to ${stats.p75Days} days) depending on powertrain and trim level.`,
    },
    {
      question: `Which Canadian province has the shortest wait time for the ${modelConfig.shortName}?`,
      answer: `${stats.fastestProvince.name} (${stats.fastestProvince.code}) generally reports the shortest wait times for the ${modelConfig.name} in Canada at approximately ${formatWaitMonthsLabel(stats.fastestProvince.days)} (~${stats.fastestProvince.days} days), while provinces with heavy EV/ZEV rebate programs like ${stats.slowestProvince.name} (${stats.slowestProvince.code}) experience the longest delivery queues (~${stats.slowestProvince.days} days).`,
    },
    {
      question: `How long is the wait time for a ${modelConfig.name} in Canada?`,
      answer: `As of ${currentMonthYear}, the estimated median delivery wait time for a new ${modelConfig.name} in Canada is ${formatWaitMonthsLabel(stats.medianDays)} (${stats.medianDays} days) across all trims.`,
    },
  ];

  const siennaTrackerFaqs =
    modelConfig.slug === 'sienna'
      ? isUS
        ? [
            {
              question: 'How does the Toyota Sienna tracker work?',
              answer:
                'The ToyotaWaits Sienna tracker aggregates real-world U.S. dealer allocation matches, waitlist deposit dates, and verified delivery timelines across TMNA and regional distributors (SET/GST). Buyers can compare wait times by trim, drivetrain, and state to benchmark dealership queues and ADM pricing.',
            },
            {
              question: 'How long is the 2026–2027 Toyota Sienna waitlist?',
              answer:
                'Once a 2026–2027 Toyota Sienna allocation is matched to your deposit, rail and truck transit from Princeton, Indiana (TMMI) typically takes 30–90 days. Including dealer waitlist time, most U.S. buyers wait 2 to 6+ months depending on trim, AWD demand, and dealer ADM policies.',
            },
            {
              question: 'How often are Toyota Sienna allocations updated?',
              answer:
                'Toyota distributes U.S. Sienna allocations to dealerships twice per month (semi-monthly cycles). ToyotaWaits updates tracker benchmarks continuously as new community allocation reports and verified deliveries are submitted.',
            },
          ]
        : [
            {
              question: 'How does the Toyota Sienna tracker work?',
              answer:
                'The ToyotaWaits Sienna tracker aggregates crowdsourced Canadian dealer allocation matches, deposit dates, and verified delivery timelines across every province. You can compare wait times by trim, drivetrain, and region to benchmark your dealership waitlist.',
            },
            {
              question: 'How long is the 2026–2027 Toyota Sienna waitlist?',
              answer: `The Canadian national median wait time for a 2026–2027 Toyota Sienna Hybrid is approximately ${formatWaitMonthsLabel(stats.medianDays)} (${stats.medianDays} days), with typical deliveries ranging from ${stats.minWaitMonths} to ${stats.maxWaitMonths} months depending on province and trim level.`,
            },
            {
              question: 'How often are Toyota Sienna allocations updated?',
              answer:
                'Toyota Canada distributes Sienna allocations to dealerships on a semi-monthly cadence rather than custom factory orders. ToyotaWaits updates its Canadian tracker continuously as buyers log new allocation matches and deliveries.',
            },
          ]
      : [];

  const usModelFaqs =
    modelConfig.slug === 'sienna'
      ? siennaTrackerFaqs
      : modelConfig.slug === 'prius'
        ? [
            {
              question: 'How long is the wait for a 2026–2027 Toyota Prius in the United States?',
              answer:
                'For the 2026–2027 Toyota Prius Hybrid and Prius Plug-in Hybrid, U.S. dealer waitlists typically run 2 to 6 months for AWD hybrid trims and 4 to 9+ months for Plug-in Hybrid allocations. Because all U.S. Prius models are built at the Tsutsumi plant in Japan, once a semi-monthly TMNA allocation is assigned, ocean shipping and port-to-dealer transit take 45–90 days.',
            },
          ]
        : [];

  const usCoreFaqs = [
    ...usModelFaqs,
    {
      question: `How long is the allocation and transit wait time for a ${modelConfig.name} in the United States?`,
      answer: `As of ${currentMonthYear}, once a ${modelConfig.name} allocation is assigned by Toyota Motor North America (TMNA) or regional distributors (SET/GST), transit from ${stats.factoryPlant} typically takes 30–90 days. High-demand hybrid and specialty trims can carry dealer reservation queues of 3 to 9+ months.`,
    },
    {
      question: `What is the US MSRP and Additional Dealer Markup (ADM) range for the ${modelConfig.name}?`,
      answer: `The ${modelConfig.name} starts at ~$${resolvedUsdMsrp.toLocaleString('en-US')} USD MSRP (plus ~$${resolvedUsdDest.toLocaleString('en-US')} USD destination). Real-world US dealer pricing ranges from $0 MSRP at fair-price dealers to +$3,000+ ADM or mandatory accessory add-ons in tight coastal markets.`,
    },
    {
      question: `Are ${modelConfig.name} waitlist deposits refundable in the United States?`,
      answer: `US vehicle deposit refund rules vary by state motor vehicle franchise law and dealer contract. In states such as California, dealer deposits on unsigned purchase agreements are generally refundable prior to VIN assignment. Always obtain a signed deposit receipt stating full refundability upon request.`,
    },
  ];

  const coreFaqs = isUS ? usCoreFaqs : caCoreFaqs;

  const allFaqs = isUS
    ? usCoreFaqs
    : [
        ...coreFaqs,
        ...siennaTrackerFaqs,
        ...modelConfig.faqs.filter((faq) => {
          const qLower = faq.question.toLowerCase();
          return (
            !qLower.includes('average wait time for') &&
            !qLower.includes('shortest wait time for')
          );
        }),
      ];

  const faqData: ModelFAQData = {
    modelName: modelConfig.name,
    slug: modelConfig.slug,
    overallMedianMonths: stats.medianMonths,
    fastestProvince: stats.fastestProvince,
    slowestProvince: stats.slowestProvince,
    powertrainBreakdown: stats.powertrainGrid,
    totalReports: stats.sampleSize,
    additionalFaqs: isUS
      ? siennaTrackerFaqs
      : [...siennaTrackerFaqs, ...modelConfig.faqs],
    market: isUS ? 'US' : 'CA',
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Dataset',
        name: isUS
          ? `${modelConfig.name} Wait Times & Dealer Markups in the US (${currentMonthYear} Tracker)`
          : `${modelConfig.name} Wait Times in Canada (${currentMonthYear} Tracker)`,
        description: isUS
          ? `Track real-time ${modelConfig.name} allocation transit timelines (30–90 days), USD MSRP (~$${resolvedUsdMsrp.toLocaleString('en-US')} USD), and Additional Dealer Markup (ADM) ranges ($0 MSRP to +$3,000+) across the United States.`
          : `Track real-time ${modelConfig.name} delivery wait times across Canada. Compare crowdsourced lead times by trim and province.`,
        license: 'https://creativecommons.org/licenses/by-nc/4.0/',
        spatialCoverage: isUS ? 'United States' : 'Canada',
        dateModified: latestSubmissionDate,
        creator: {
          '@type': 'Organization',
          name: 'ToyotaWaits',
          url: isUS ? 'https://www.toyotawaits.com' : 'https://www.toyotawaits.ca',
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: allFaqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-10">
      <FlagValues
        values={{
          'drop-alert-cta-variant': ctaVariant,
          'calculator-bridge-framing': framingVariant,
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumbs */}
      <nav className="flex items-center text-xs text-zinc-500 gap-1.5 flex-wrap">
        <Link href="/" className="hover:text-red-600 transition-colors">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
        <Link href="/estimates" className="hover:text-red-600 transition-colors">
          Wait Times
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
        <span className="font-semibold text-zinc-900 dark:text-zinc-100">
          {modelConfig.name}
        </span>
      </nav>

      {/* Hero Header & Above-The-Fold Direct Answer */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge className="bg-red-600 text-white font-semibold">
            {isUS
              ? ['corolla', 'grand-highlander', 'rav4'].includes(modelConfig.slug)
                ? '🇺🇸 2026–2027 US Allocation & Markup Tracker'
                : '🇺🇸 2026 US Allocation & Markup Tracker'
              : ['corolla', 'grand-highlander', 'rav4'].includes(modelConfig.slug)
                ? '🇨🇦 2026–2027 Canadian Delivery Tracker'
                : '🇨🇦 2026 Canadian Delivery Tracker'}
          </Badge>
          <Badge variant="outline" className="text-xs">
            Updated {latestSubmissionDate}
          </Badge>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-zinc-950 dark:text-zinc-50">
          {modelConfig.slug === 'sienna'
            ? 'Toyota Sienna Tracker & Wait Times (2026–2027)'
            : isUS
              ? `${modelConfig.name} Wait Times & Dealer Markups US (Updated ${currentMonthYear})`
              : modelConfig.h1 || `${modelConfig.name} Wait Times Canada (Updated ${currentMonthYear})`}
        </h1>

        {modelConfig.slug === 'sienna' && (
          <p
            data-testid="sienna-hero-subtitle"
            className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 max-w-3xl leading-relaxed"
          >
            {isUS
              ? 'Track live 2026–2027 Toyota Sienna hybrid allocations, dealership waitlist movement, and real-world trim-level delivery timelines across the U.S.'
              : 'Track live 2026–2027 Toyota Sienna hybrid allocations, Canadian dealer waitlist movement, and real-world trim-level delivery timelines by province.'}
          </p>
        )}

        {(modelConfig.slug === 'rav4' ||
          modelConfig.slug === 'sienna' ||
          modelConfig.slug === 'grand-highlander' ||
          modelConfig.slug === 'corolla-cross') && (
          <Suspense fallback={<Skeleton className="h-20 w-full rounded-2xl my-4" />}>
            <AllocationTestBanner
              modelSlug={modelConfig.slug}
              modelName={modelConfig.shortName || modelConfig.name}
              placement="wait_times"
            />
          </Suspense>
        )}

        {/* RAV4 MSRP & Lead Time Summary Card (Featured Snippet Answer Box) */}
        {modelConfig.slug === 'rav4' && (
          <div
            data-testid="rav4-summary-card"
            className="rounded-2xl border-2 border-red-500/30 bg-gradient-to-br from-red-50/80 via-white to-zinc-50 dark:from-red-950/20 dark:via-zinc-900/60 dark:to-zinc-950 p-5 sm:p-6 shadow-sm space-y-4"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap border-b border-zinc-200/80 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white font-black text-xs">
                  ✓
                </span>
                <h2 className="text-base sm:text-lg font-bold text-zinc-950 dark:text-zinc-50 tracking-tight">
                  {isUS
                    ? '2026–2027 Toyota RAV4 US: 100% Electrified Allocation & Base Pricing'
                    : '2026–2027 Toyota RAV4 Canada: 100% Electrified Wait Times & Base Pricing'}
                </h2>
              </div>
              <Badge variant="outline" className="text-xs font-semibold text-red-600 dark:text-red-400 border-red-200 dark:border-red-900">
                {isUS ? 'US Pricing (USD) & ADM' : 'Canadian Pricing & Lead Times'}
              </Badge>
            </div>

            {/* Explicit Featured Snippet Answer */}
            <p className="text-base sm:text-lg font-medium text-zinc-900 dark:text-zinc-100 leading-relaxed">
              {isUS
                ? `The 2026–2027 Toyota RAV4 lineup is 100% electrified (Hybrid & PHEV only; gas-only discontinued after 2025). Once allocated by TMNA or regional distributors, transit from ${stats.factoryPlant} takes 30–90 days, with Additional Dealer Markup (ADM) ranging from $0 MSRP to +$3,000+ depending on trim.`
                : `The 2026–2027 Toyota RAV4 lineup is 100% electrified (Hybrid & PHEV only; gas-only discontinued after 2025). In Canada, the average wait time for a RAV4 Hybrid is currently ${stats.medianMonths} months, with fastest deliveries reported in Alberta and longer queues in BC and Ontario.`}
            </p>

            {/* Two-column visual grid (100% Electrified: Hybrid & PHEV) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
              {/* Column 1: Hybrid */}
              <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900/80 border border-red-200/80 dark:border-red-900/40 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
                  Hybrid (LE/XLE/Woodland/XSE/Limited)
                </span>
                <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  <span>{isUS ? 'MSRP ~$32,300 USD' : 'MSRP ~$37,500 CAD'}</span>
                  <span className="text-zinc-400 mx-1.5 font-normal">|</span>
                  <span className="text-zinc-600 dark:text-zinc-300 font-medium">
                    {isUS ? 'ADM: $0 MSRP to +$2,000' : 'Average Wait: ~4–9 months'}
                  </span>
                </div>
              </div>

              {/* Column 2: Plug-in Hybrid */}
              <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Plug-in Hybrid (SE/XSE/GR SPORT)
                </span>
                <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  <span>{isUS ? 'MSRP ~$42,100 USD' : 'MSRP ~$48,750 CAD'}</span>
                  <span className="text-zinc-400 mx-1.5 font-normal">|</span>
                  <span className="text-zinc-600 dark:text-zinc-300 font-medium">
                    {isUS ? 'ADM: $0 MSRP to +$3,000+' : 'Average Wait: ~10–14 months'}
                  </span>
                </div>
                <div className="pt-1.5">
                  <Link
                    href="/wait-times/lexus-nx"
                    className="inline-flex items-center text-xs font-semibold text-red-600 dark:text-red-400 hover:underline"
                  >
                    Can&apos;t wait for Prime? View Lexus NX 450h+ PHEV lead times &rarr;
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Breaking Dec 3, 2026 Transport Canada EVAP Extension Callout (CA only) */}
        {!isUS && (modelConfig.slug === 'rav4' || modelConfig.slug === 'prius') && (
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

        {/* Sienna 2027 Official Announcement Callout Banner */}
        {modelConfig.slug === 'sienna' && (
          <Link
            href="/guides/toyota-sienna-2026-vs-2027"
            data-testid="sienna-2027-callout-banner"
            className="flex items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/15 dark:bg-amber-950/30 dark:hover:bg-amber-950/50 px-4 py-3 text-xs sm:text-sm font-bold text-amber-800 dark:text-amber-300 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-500 shrink-0" />
              <span>2027 Sienna Announced (251 HP + TSS 4.0): See the $3,580 price change &amp; order rollover guide →</span>
            </span>
          </Link>
        )}

        {/* Dec 2, 2026: 2027 Corolla 60th Anniversary Special Edition Callout (CA only) */}
        {modelConfig.slug === 'corolla' && !isUS && (
          <div
            role="region"
            data-testid="corolla-2027-60th-anniversary-callout"
            aria-label="2027 Corolla Hybrid AWD 60th Anniversary Special Edition"
            className="rounded-2xl border-2 border-red-500/30 bg-red-500/10 dark:bg-red-950/25 p-4 sm:p-5 text-xs text-zinc-700 dark:text-zinc-300 space-y-1.5 shadow-xs"
          >
            <div className="flex items-center gap-2 text-red-700 dark:text-red-400 font-bold text-xs sm:text-sm">
              <Sparkles className="h-4 w-4 shrink-0" />
              <span>Dec 2 Update: 2027 Corolla Hybrid AWD 60th Anniversary Special Edition (250 Units in Canada)</span>
            </div>
            <p className="leading-relaxed text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
              Arriving early 2027 at a starting MSRP of <strong>$33,940 CAD</strong> (<strong>$37,428 est.</strong> incl. freight/fees), the SE Hybrid AWD-based 60th Anniversary Edition adds exclusive 18&quot; black-finished machined alloys, Supersonic Red or Classic White paint, a 10.5&quot; screen, 12.3&quot; digital gauge cluster, and custom badging, sills, and mats. Carryover 2027 Gas (2.0L 169 hp) and Hybrid (1.8L 138 hp) trims also add a new Ink black color.
            </p>
          </div>
        )}

        {/* Position Zero Featured Snippet Answer Box */}
        <div
          data-testid="featured-snippet-box"
          className="rounded-2xl border-2 border-red-500/30 bg-gradient-to-br from-red-50/80 via-white to-zinc-50 dark:from-red-950/20 dark:via-zinc-900/60 dark:to-zinc-950 p-5 sm:p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap border-b border-zinc-200/80 dark:border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white font-black text-xs">
                ✓
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
                {isUS
                  ? 'Quick Summary • US Allocation & ADM Overview'
                  : 'Quick Summary • Canadian Delivery Overview'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                Live Allocation Tracker &bull; Updated {currentMonthYear}
              </span>
              <ShareRegionalSnapshotButton
                modelSlug={modelConfig.slug}
                modelName={modelConfig.shortName}
                medianMonths={stats.medianMonths}
                medianDays={stats.medianDays}
                straightMsrpPct={trimMetrics.overallStraightMsrpPct}
                topTrimAllocation={topTrimAllocation}
              />
            </div>
          </div>

          {/* Core Snippet Direct Answer */}
          {isUS ? (
            <p className="text-base sm:text-lg font-medium text-zinc-900 dark:text-zinc-100 leading-relaxed">
              In the United States, the <strong>{modelConfig.name}</strong> starts at{' '}
              <strong className="text-red-600 dark:text-red-400">
                ${resolvedUsdMsrp.toLocaleString('en-US')} USD MSRP
              </strong>{' '}
              (+${resolvedUsdDest.toLocaleString('en-US')} destination). Once allocated by TMNA or regional distributors, transit from {stats.factoryPlant} takes{' '}
              <strong>30–90 days</strong>, with Additional Dealer Markup (ADM) ranging from{' '}
              <strong>$0 MSRP to +$3,000+</strong>.
            </p>
          ) : (
            <p className="text-base sm:text-lg font-medium text-zinc-900 dark:text-zinc-100 leading-relaxed">
              The Canadian national median wait time for a <strong>{modelConfig.name}</strong> is{' '}
              <strong className="text-red-600 dark:text-red-400">
                {formatWaitMonthsLabel(stats.medianDays)} ({stats.medianDays} days)
              </strong>
              , with typical buyer deliveries falling between {stats.minWaitMonths} and {stats.maxWaitMonths} months ({stats.p25Days}–{stats.p75Days} days).
            </p>
          )}

          {/* Key Takeaway Columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-1">
            {/* 1. Median Wait / US Allocation Transit */}
            <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800 space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                {isUS ? 'US Allocation Transit' : 'Canadian Median Wait'}
              </span>
              <div className="text-xl font-black text-zinc-950 dark:text-zinc-50">
                {isUS ? (
                  <>
                    30–90 Days <span className="text-sm font-normal text-zinc-500">(Allocated)</span>
                  </>
                ) : (
                  <>
                    {formatWaitMonthsShort(stats.medianDays)} <span className="text-sm font-normal text-zinc-500">({stats.medianDays} days)</span>
                  </>
                )}
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {isUS
                  ? `Factory: ${stats.factoryPlant}`
                  : `IQR: ${stats.minWaitMonths}–${stats.maxWaitMonths} months (${stats.p25Days}–${stats.p75Days} days)`}
              </p>
              <div data-testid="queue-freshness-badge" className="pt-1">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                  {stats.recentDeliveries180d > 0
                    ? `Based on ${stats.recentDeliveries180d} verified ${stats.recentDeliveries180d === 1 ? 'delivery' : 'deliveries'} in the last 180 days`
                    : 'Planning benchmark anchored to regional allocation cadence'}
                </span>
              </div>
            </div>

            {/* 2. Pricing & Fee Reality Badge */}
            <div
              data-testid="pricing-fee-reality-card"
              className="p-3.5 rounded-xl bg-white dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800 space-y-1.5 flex flex-col justify-between"
            >
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                  Pricing &amp; Fee Reality
                </span>
                <div className="text-lg font-black text-zinc-950 dark:text-zinc-50">
                  {trimMetrics.overallStraightMsrpPct !== null
                    ? `${trimMetrics.overallStraightMsrpPct}% Sold at Straight MSRP`
                    : 'Collecting MSRP Reports'}
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Median Doc: {trimMetrics.overallMedianDocFee !== null ? `$${trimMetrics.overallMedianDocFee}` : '—'} &bull; Add-Ons: {trimMetrics.overallMedianAddons !== null ? `$${trimMetrics.overallMedianAddons}` : '$0'}
                </p>
              </div>
              <Link
                href={`/tools/quote-auditor?model=${modelConfig.slug}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400 hover:underline pt-1"
              >
                <span>Audit Your Dealer Quote</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {/* 2. Powertrain Breakdown */}
            <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800 space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                Powertrain Breakdown
              </span>
              <ul className="text-xs space-y-1 text-zinc-700 dark:text-zinc-300">
                {stats.powertrainGrid.map((pt) => (
                  <li key={pt.powertrain} className="flex justify-between items-center gap-1">
                    <span className="font-semibold truncate">{pt.powertrain}:</span>
                    <span className="font-mono text-zinc-900 dark:text-zinc-100 shrink-0 font-medium">{pt.nationalMedian}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 3. Regional Lead Times / US ADM & Deposit Rules */}
            <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800 space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                {isUS ? 'US ADM & Deposit Rules' : 'Regional Lead Times'}
              </span>
              {isUS ? (
                <>
                  <div className="text-xs space-y-1 text-zinc-700 dark:text-zinc-300">
                    <div className="flex justify-between items-center">
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold truncate">Fair-Price Dealers:</span>
                      <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100 shrink-0">$0 MSRP</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-amber-700 dark:text-amber-400 font-semibold truncate">High-Demand ADM:</span>
                      <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100 shrink-0">+$1,000–$3,000+</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-tight pt-0.5">
                    US state deposit refund rules vary (e.g. CA refundable pre-VIN).
                  </p>
                </>
              ) : (
                <>
                  <div className="text-xs space-y-1 text-zinc-700 dark:text-zinc-300">
                    <div className="flex justify-between items-center">
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold truncate">Fastest: {stats.fastestProvince.name} ({stats.fastestProvince.code})</span>
                      <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100 shrink-0">~{stats.fastestProvince.days}d</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-amber-700 dark:text-amber-400 font-semibold truncate">Slowest: {stats.slowestProvince.name} ({stats.slowestProvince.code})</span>
                      <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100 shrink-0">~{stats.slowestProvince.days}d</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-tight pt-0.5">
                    Rebate demand compounds wait times in BC &amp; QC.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Inline Free Drop Alert Bridge directly below Quick Summary */}
        <ModelDropAlertBridge
          estimatedWaitMonths={stats.medianMonths}
          modelSlug={modelConfig.slug}
          modelName={modelConfig.name}
          isUS={isUS}
          ctaVariant={ctaVariant}
        />

        {!isUS &&
          (modelConfig.slug === 'rav4' ||
            modelConfig.slug === 'sienna' ||
            modelConfig.slug === 'grand-highlander') && (
            <MapleTorqueWaitTimeStrip modelKey={modelConfig.slug} />
          )}

        {isUS && (
          <div
            data-testid="us-estimator-inventory-bridge"
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-sky-500/30 bg-sky-950/20 p-3.5 sm:p-4 text-xs"
          >
            <div className="flex flex-col gap-0.5">
              <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-sky-400">
                ⚡ Can&apos;t Wait?
              </span>
              <span className="text-neutral-300 text-xs sm:text-sm">
                Search incoming US allocations &amp; dealer markups by ZIP
              </span>
            </div>
            <Link
              href={`/inventory?model=${encodeURIComponent(modelConfig.slug)}`}
              data-testid="us-bridge-view-stock-link"
              className="inline-flex shrink-0 items-center justify-center gap-1 rounded-lg bg-sky-500 px-3.5 py-2 font-bold text-zinc-950 shadow-sm transition hover:bg-sky-400"
            >
              View Live Stock ↗
            </Link>
          </div>
        )}

        {/* Unified While-You-Wait Gear Shelf (MapleTorque CA + Muslogy + Delivery Essentials) */}
        <WhileYouWaitGear
          modelName={modelConfig.name}
          popularityCounts={popularityWeights}
          placement="while_you_wait"
        />

        <div className="p-4 sm:p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 space-y-3">
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            {isUS
              ? `Current ${modelConfig.name} Allocation & Markup Outlook in the US`
              : `Current ${modelConfig.name} Wait Time in Canada`}
          </h2>
          <p className="text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed">
            {isUS
              ? `As of ${currentMonthYear}, the ${modelConfig.name} starts at $${resolvedUsdMsrp.toLocaleString('en-US')} USD MSRP (+$${resolvedUsdDest.toLocaleString('en-US')} destination), with allocated factory-to-dealer transit taking 30–90 days and ADM ranging from $0 MSRP to +$3,000+.`
              : `As of ${currentMonthYear}, the estimated median delivery wait time for a new ${modelConfig.name} in Canada is ${formatWaitMonthsLabel(stats.medianDays)} across all trims.`}
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs sm:text-sm text-zinc-800 dark:text-zinc-200">
            <li className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2">
              {isUS ? (
                <>
                  <strong>Transit Window:</strong> 30–90 days (allocated)
                </>
              ) : (
                <>
                  <strong>Median Wait:</strong> {formatWaitMonthsLabel(stats.medianDays)}
                </>
              )}
            </li>
            <li className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2">
              {isUS ? (
                <>
                  <strong>ADM Range:</strong> $0 MSRP to +$3,000+
                </>
              ) : (
                <>
                  <strong>Backlog Status:</strong> {stats.backlogStatus}
                </>
              )}
            </li>
            <li className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2">
              <strong>Factory Plant:</strong> {stats.factoryPlant}
            </li>
          </ul>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {isUS ? (
              <>
                In the United States, Toyota Motor North America (TMNA) and independent distributors (Southeast Toyota / Gulf States Toyota) assign <strong>{modelConfig.name}</strong> build slots bi-weekly. Deposit refundability depends on <strong>US state franchise laws</strong> (e.g. California requires refundability on unsigned orders prior to VIN assignment)—always secure a written refund clause before placing a hold.
              </>
            ) : (
              <>
                As of <strong>2026</strong>, Canadian buyers ordering a <strong>{modelConfig.name}</strong> report an overall national median wait time of <strong>{stats.medianDays} days</strong> (~{stats.medianMonths} months), with an interquartile delivery range (IQR) between <strong>{stats.p25Days} days</strong> ({stats.minWaitMonths} months) and <strong>{stats.p75Days} days</strong> ({stats.maxWaitMonths} months). New deposits placed today have a projected target delivery of <strong>{stats.projectedDeliveryText}</strong>.
              </>
            )}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {isUS
              ? 'Timelines and ADM vary by powertrain variant, regional distributor, and dealership allocation velocity.'
              : modelConfig.slug === 'rav4'
              ? 'Timelines vary considerably by powertrain variant (Hybrid vs. Plug-in Hybrid) and provincial allocation policies.'
              : 'Timelines vary considerably by powertrain variant (Gas vs. Hybrid vs. Plug-in Hybrid) and provincial allocation policies.'}
          </p>
        </div>

        {/* Winter Tire Seasonal Callout Banner */}
        <div
          data-testid="winter-tire-callout-banner"
          className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs"
        >
          <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-200 leading-relaxed">
            Taking winter delivery? Check factory OEM tire sizing, 17-inch downsizing wheels, and provincial winter compliance.
          </p>
          <Link
            href="/tires"
            className="shrink-0 inline-flex items-center justify-center rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 px-4 py-2 text-xs font-bold text-zinc-900 dark:text-white transition-colors"
          >
            View Toyota Winter Tire Guide →
          </Link>
        </div>
      </section>

      {/* 2026–2027 Out-the-Door Price & Provincial/State Fee Breakdown */}
      <ModelOtdPricingSection
        modelSlug={modelConfig.slug}
        modelName={modelConfig.name}
        baseMsrpCad={startingPricing.startingMsrpCad}
        baseMsrpUsd={startingPricing.startingMsrpUsd}
        freightPdiCad={startingPricing.freightPdiCad}
        destinationUsd={startingPricing.destinationUsd}
        isUS={isUS}
      />

      {/* Editorial Comparison Guide Bridge for Lexus TX / RX */}
      {(modelConfig.slug === 'lexus-tx' || modelConfig.slug === 'lexus-rx') && (
        <aside
          aria-label="Lexus TX vs. RX Sizing & Family Guide"
          className="rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-zinc-900/90 to-zinc-950 p-4 sm:p-5 my-4 shadow-md text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-400">
              <Sparkles className="h-3 w-3" />
              Editorial Comparison Guide
            </span>
            <p className="text-sm font-bold text-zinc-100">
              Torn between TX 3rd-row utility and RX maneuverability? Read our Lexus TX vs. RX Sizing &amp; Family Guide &rarr;
            </p>
            <p className="text-xs text-zinc-400">
              Compare physical dimensions, garage walkaround clearance, adult seating packaging, and Canadian queue times.
            </p>
          </div>
          <Link
            href="/guides/lexus-tx-vs-rx"
            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs shadow-sm transition-all active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <span>Compare TX vs. RX</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </aside>
      )}

      {/* Editorial Comparison Guide Bridge for Toyota Grand Highlander */}
      {(modelConfig.slug === 'grand-highlander' || modelConfig.slug === 'grand-highlander-hybrid') && (
        <aside
          aria-label="Toyota Grand Highlander vs. Lexus TX Comparison Guide"
          className="rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-zinc-900/90 to-zinc-950 p-4 sm:p-5 my-4 shadow-md text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-400">
              <Sparkles className="h-3 w-3" />
              Editorial Comparison Guide
            </span>
            <p className="text-sm font-bold text-zinc-100">
              Tired of the 8–14 month wait? Compare Grand Highlander vs. Lexus TX allocation timelines and luxury math &rarr;
            </p>
            <p className="text-xs text-zinc-400">
              Weighing an 8–14 month Grand Highlander wait against an available Lexus TX? Compare TNGA-K packaging, 3rd-row legroom, and luxury tax.
            </p>
          </div>
          <Link
            href="/guides/toyota-grand-highlander-vs-lexus-tx"
            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs shadow-sm transition-all active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <span>Compare GH vs. TX</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </aside>
      )}

      {/* Editorial Comparison Guide Bridge for Lexus TX vs Grand Highlander */}
      {modelConfig.slug === 'lexus-tx' && (
        <aside
          aria-label="Lexus TX vs. Toyota Grand Highlander Comparison Guide"
          className="rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-zinc-900/90 to-zinc-950 p-4 sm:p-5 my-4 shadow-md text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-400">
              <Sparkles className="h-3 w-3" />
              Editorial Comparison Guide
            </span>
            <p className="text-sm font-bold text-zinc-100">
              Weighing the Lexus TX against the Toyota Grand Highlander? Compare TNGA-K platform packaging, third-row legroom, and luxury tax &rarr;
            </p>
            <p className="text-xs text-zinc-400">
              Evaluate the $12k–$18k MSRP spread, acoustic dampening differences, and 6–8 months of avoided queue wait.
            </p>
          </div>
          <Link
            href="/guides/toyota-grand-highlander-vs-lexus-tx"
            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs shadow-sm transition-all active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <span>Compare TX vs. Grand Highlander</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </aside>
      )}

      {/* Editorial Comparison Guide Bridge for Toyota Corolla Cross vs. RAV4 */}
      {(modelConfig.slug === 'corolla-cross' || modelConfig.slug === 'corolla-cross-hybrid') && (
        <aside
          aria-label="Toyota Corolla Cross vs. RAV4 Hybrid Guide"
          className="rounded-2xl border border-red-500/30 bg-gradient-to-r from-red-500/10 via-zinc-900/90 to-zinc-950 p-4 sm:p-5 my-4 shadow-md text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-red-400">
              <Sparkles className="h-3 w-3" />
              Editorial Comparison Guide
            </span>
            <p className="text-sm font-bold text-zinc-100">
              Debating between Corolla Cross and RAV4? Read our Corolla Cross vs. RAV4 Hybrid Sizing &amp; Allocation Guide &rarr;
            </p>
            <p className="text-xs text-zinc-400">
              Compare physical dimensions, 21.5 vs. 37.5 cu. ft. cargo capacity, rear child seat fitment, and Ontario vs. Alabama waitlists.
            </p>
          </div>
          <Link
            href="/guides/toyota-corolla-cross-vs-rav4-hybrid"
            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-sm transition-all active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <span>Compare Corolla Cross vs. RAV4</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </aside>
      )}

      {/* Fuel Savings & Payback Calculator Bridge for Corolla Cross */}
      {(modelConfig.slug === 'corolla-cross' || modelConfig.slug === 'corolla-cross-hybrid') && (
        <aside
          aria-label="Corolla Cross Hybrid Fuel Savings Calculator"
          className="rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 via-zinc-900/90 to-zinc-950 p-4 sm:p-5 my-4 shadow-md text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              <Calculator className="h-3 w-3" />
              Fuel Savings &amp; Payback Calculator
            </span>
            <p className="text-sm font-bold text-zinc-100">
              Is the Corolla Cross Hybrid worth the $6,000 premium over gas? Calculate your provincial payback timeline &rarr;
            </p>
            <p className="text-xs text-zinc-400">
              Pre-seeded with 5.3 L/100 km NRCan metrics, Canadian pump prices, and MTM Alabama wait-time trade-off costs.
            </p>
          </div>
          <Link
            href="/calculator/corolla-cross-hybrid"
            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition-all active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <span>Launch Payback Calculator</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </aside>
      )}

      {/* Editorial Comparison Guide Bridge for Toyota RAV4 vs Corolla Cross */}
      {(modelConfig.slug === 'rav4' || modelConfig.slug === 'rav4-hybrid') && (
        <aside
          aria-label="Toyota RAV4 vs. Corolla Cross Hybrid Comparison Guide"
          className="rounded-2xl border border-red-500/30 bg-gradient-to-r from-red-500/10 via-zinc-900/90 to-zinc-950 p-4 sm:p-5 my-4 shadow-md text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-red-400">
              <Sparkles className="h-3 w-3" />
              Editorial Comparison Guide
            </span>
            <p className="text-sm font-bold text-zinc-100">
              Considering downsizing to save $6,000? Compare RAV4 vs. Corolla Cross Hybrid &rarr;
            </p>
            <p className="text-xs text-zinc-400">
              Evaluate real cargo trade-offs (37.5 vs. 21.5 cu. ft.), rear child seat space, and Ontario vs. Alabama delivery queues.
            </p>
          </div>
          <Link
            href="/guides/toyota-corolla-cross-vs-rav4-hybrid"
            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-sm transition-all active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <span>Compare RAV4 vs. Corolla Cross</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </aside>
      )}

      {/* Editorial Comparison Guide Bridge for Toyota RAV4 */}
      {(modelConfig.slug === 'rav4' || modelConfig.slug === 'rav4-hybrid') && (
        <aside
          aria-label="Toyota RAV4 vs. Sienna Family Sizing & Cargo Guide"
          className="rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-zinc-900/90 to-zinc-950 p-4 sm:p-5 my-4 shadow-md text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-400">
              <Sparkles className="h-3 w-3" />
              Editorial Comparison Guide
            </span>
            <p className="text-sm font-bold text-zinc-100">
              Feeling cramped in a compact SUV? Read our Toyota RAV4 vs. Sienna Family Sizing &amp; Cargo Guide &rarr;
            </p>
            <p className="text-xs text-zinc-400">
              Compare ground clearance, sunken cargo well utility, sliding doors, and Canadian allocation rollover options.
            </p>
          </div>
          <Link
            href="/guides/toyota-rav4-vs-sienna"
            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs shadow-sm transition-all active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <span>Compare RAV4 vs. Sienna</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </aside>
      )}

      {/* Editorial Comparison Guide Bridge for Toyota Sienna */}
      {(modelConfig.slug === 'sienna' || modelConfig.slug === 'sienna-hybrid') && (
        <aside
          aria-label="Toyota RAV4 vs. Sienna Family Sizing & Cargo Guide"
          className="rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-zinc-900/90 to-zinc-950 p-4 sm:p-5 my-4 shadow-md text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-400">
              <Sparkles className="h-3 w-3" />
              Editorial Comparison Guide
            </span>
            <p className="text-sm font-bold text-zinc-100">
              Cross-shopping the RAV4? Compare ground clearance, sliding doors, and wait times &rarr;
            </p>
            <p className="text-xs text-zinc-400">
              Analyze ramp breakover angles, iZEV point-of-sale rebates, flat vs. sunken floor cargo, and queue transitions.
            </p>
          </div>
          <Link
            href="/guides/toyota-rav4-vs-sienna"
            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs shadow-sm transition-all active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <span>Compare RAV4 vs. Sienna</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </aside>
      )}

      {/* Sibling Model Cross-Shopping Bridge Card */}
      <CrossShopBridge
        sourceModelSlug={modelConfig.slug}
        sourceModelName={modelConfig.name}
      />

      {/* Curated 3-Item Delivery Day Prep Shelf Mounted Directly Beneath Median Summary Card */}
      <Suspense fallback={null}>
        <SeasonalDealBanner
          modelSlug={modelConfig.slug}
          modelName={modelConfig.name}
        />
      </Suspense>

      {/* Muslogy 2% Off Direct Deal Cards for Sienna & Grand Highlander */}
      {(modelConfig.slug === 'sienna' || modelConfig.slug === 'grand-highlander') && (
        <section
          aria-label={`Muslogy Direct Partner Deals for ${modelConfig.name}`}
          data-testid={`${modelConfig.slug}-muslogy-partner-shelf`}
          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <GearCard
            item={
              modelConfig.slug === 'sienna'
                ? {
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
                    description: 'Dual-tier armrest storage divider for 2021–2026 Sienna.',
                    buttonLabel: 'Get 2% Off on Muslogy ↗',
                    imageUrl: '/assets/gear/muslogy-sienna-organizer.webp',
                    fallbackIcon: 'layout-grid',
                    models: ['sienna', 'sienna-hybrid'],
                    activeModel: 'sienna',
                  }
                : {
                    id: 'muslogy-grand-highlander',
                    slug: 'muslogy-grand-highlander',
                    title: 'Muslogy Center Console Organizer (Grand Highlander)',
                    brand: 'Muslogy',
                    category: 'Interior & Organization',
                    destinationType: 'direct_partner',
                    discountCode: 'Toyotawaits',
                    discountText: '2% off',
                    badge: 'Use code Toyotawaits (2% OFF)',
                    destinationUrl: '/out/muslogy-grand-highlander',
                    description: 'Dual-tier armrest storage divider for 2024–2026 Grand Highlander.',
                    buttonLabel: 'Get 2% Off on Muslogy ↗',
                    imageUrl: '/assets/gear/muslogy-grand-highlander-organizer.webp',
                    fallbackIcon: 'layout-grid',
                    models: ['grand-highlander', 'grand-highlander-hybrid'],
                    activeModel: 'grand-highlander',
                  }
            }
            placement="wait_times_muslogy_shelf"
            showCheckbox={false}
            className="w-full"
          />
          <GearCard
            item={
              modelConfig.slug === 'sienna'
                ? {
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
                    description: 'Memory-foam padded vegan leather armrest cover for 2021–2026 Sienna.',
                    buttonLabel: 'Get 2% Off on Muslogy ↗',
                    imageUrl: '/assets/gear/muslogy-armrest-cover.webp',
                    fallbackIcon: 'layers',
                    models: ['sienna', 'sienna-hybrid'],
                    activeModel: 'sienna',
                  }
                : {
                    id: 'muslogy-grand-highlander-armrest-cover',
                    slug: 'muslogy-grand-highlander-armrest-cover',
                    title: 'Muslogy Padded Center Console Armrest Cover (Grand Highlander)',
                    brand: 'Muslogy',
                    category: 'Comfort & Protection',
                    destinationType: 'direct_partner',
                    discountCode: 'Toyotawaits',
                    discountText: '2% off',
                    badge: 'Use code Toyotawaits (2% OFF)',
                    destinationUrl: '/out/muslogy-grand-highlander',
                    description: 'Memory-foam padded vegan leather armrest cover for Grand Highlander.',
                    buttonLabel: 'Get 2% Off on Muslogy ↗',
                    imageUrl: '/assets/gear/muslogy-armrest-cover.webp',
                    fallbackIcon: 'layers',
                    models: ['grand-highlander', 'grand-highlander-hybrid'],
                    activeModel: 'grand-highlander',
                  }
            }
            placement="wait_times_muslogy_shelf"
            showCheckbox={false}
            className="w-full"
          />
        </section>
      )}

      {/* Inline Benchmark My Order Acquisition Widget */}
      <section aria-label="Benchmark My Order Queue Placement">
        <BenchmarkMyOrderWidget
          modelSlug={modelConfig.slug}
          modelName={modelConfig.name}
          medianWaitDays={stats.medianDays}
        />
      </section>

      {/* Fast Summary Grid: Powertrain | National Median | BC Lead Time | Ontario Lead Time */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
          {isUS ? 'Fast Allocation & ADM Summary Grid' : 'Fast Lead Time Summary Grid'}
        </h2>
        <Card className="border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left border-collapse">
              <thead className="bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">Powertrain</th>
                  <th className="py-3 px-4">{isUS ? 'US Allocation Transit' : 'National Median'}</th>
                  <th className="py-3 px-4">{isUS ? 'Fair-Price Dealers' : 'BC Lead Time'}</th>
                  <th className="py-3 px-4">{isUS ? 'High-Demand ADM' : 'Ontario Lead Time'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 bg-white dark:bg-zinc-950">
                {stats.powertrainGrid.map((row) => (
                  <tr key={row.powertrain} className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-zinc-900 dark:text-zinc-100">
                      {row.powertrain}
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-red-600 dark:text-red-400">
                      {isUS ? '30–90 days (allocated)' : row.nationalMedian}
                    </td>
                    <td className="py-3 px-4 text-zinc-700 dark:text-zinc-300">
                      {isUS ? '$0 MSRP' : row.bcLeadTime}
                    </td>
                    <td className="py-3 px-4 text-zinc-700 dark:text-zinc-300">
                      {isUS ? '+$1,000–$3,000+ ADM' : row.onLeadTime}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      {/* Cross-Sell Teaser Cards: Calculator Bridge & Delivery Day Preparation Bridge */}
      <section aria-label="Calculator and Delivery Preparation Resources">
        {/* A. "Is the Hybrid Worth the Wait?" Calculator Bridge */}
        <CalculatorBridgeBanner
          href={getCalculatorBridgeHref(modelConfig.slug)}
          framingVariant={framingVariant}
        />

        {/* B. "Delivery Day Preparation" Checklist Bridge */}
        <div
          data-testid="delivery-prep-teaser-banner"
          className="rounded-xl border border-sky-500/30 bg-sky-950/20 p-4 my-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
              📋 Delivery Day Prep
            </div>
            <h3 className="text-sm font-bold text-white">
              Taking delivery in the next 30–90 days?
            </h3>
            <p className="text-xs text-neutral-300">
              Avoid unexpected dealer doc fees, unverified accessory packages, and inspect fit-and-finish before signing.
            </p>
          </div>
          <Link
            href="/delivery-prep"
            className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-zinc-950 font-bold text-xs inline-flex items-center gap-1.5 shadow-sm transition-all shrink-0 self-start sm:self-center"
          >
            View Delivery Checklist →
          </Link>
        </div>

        {/* C. "Finance Office Defense: Toyota ECP Extended Warranty" Bridge */}
        <div
          data-testid="ecp-warranty-teaser-banner"
          className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-4 my-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
              🛡️ Finance Office Defense
            </div>
            <h3 className="text-sm font-bold text-white">
              Quoted $3,000+ for Toyota ECP Extended Warranty?
            </h3>
            <p className="text-xs text-neutral-300">
              Break down factory hybrid coverage overlap, dealer margins, and whether extended protection makes financial sense for your {modelConfig.shortName || modelConfig.name}.
            </p>
          </div>
          <Link
            href="/guides/toyota-ecp-warranty-guide"
            className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs inline-flex items-center gap-1.5 shadow-sm transition-all shrink-0 self-start sm:self-center"
          >
            Check ECP Warranty Breakdown →
          </Link>
        </div>
      </section>

      {/* Seasonal Canadian Winter Delivery Alert Banner */}
      {['rav4', 'sienna', 'camry', 'grand-highlander'].includes(modelConfig.slug) && (
        <section
          aria-label="Seasonal Canadian Winter Delivery Alert"
          data-testid="seasonal-winter-delivery-banner"
        >
          <div className="relative overflow-hidden rounded-2xl border border-cyan-500/30 bg-gradient-to-r from-cyan-500/10 via-zinc-900/60 to-zinc-950 p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-0.5 text-xs font-semibold text-cyan-400">
                  <Snowflake className="h-3.5 w-3.5" />
                  <span>Seasonal Canadian Delivery Alert &bull; 2026/2027</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-950 dark:text-zinc-50">
                  Taking winter delivery?
                </h2>
                <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  Taking winter delivery? Check factory OEM tire specs, 17-inch downsizing guides, and BC/Quebec winter tire compliance.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button asChild className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold shadow-sm">
                  <Link href="/tires" className="gap-2">
                    <span>Tire Fitment Guide &rarr;</span>
                  </Link>
                </Button>
                <Button asChild variant="outline" className="border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/10 font-bold shadow-sm">
                  <Link href="/winter-prep" className="gap-2">
                    <span>Winter Prep Checklist &rarr;</span>
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Sienna Delivery Gear & Hitch Guide Callout Banner */}
      {model === 'sienna' && (
        <section>
          <div className="relative overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-zinc-50 dark:from-amber-950/40 dark:via-zinc-900/60 dark:to-zinc-950 p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <Badge className="bg-amber-500 text-zinc-950 font-bold text-xs">
                  Sienna Delivery Prep
                </Badge>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-950 dark:text-zinc-50">
                  Prepping for Delivery Day?
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  Waiting on your Sienna allocation? Review the 7 community-vetted day-one accessories (3-row liners, bridge organizers, screen protectors, and dashcams) before pickup&mdash;or check our Hitch &amp; Kick-Sensor Guide.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row items-start sm:items-center gap-3 shrink-0">
                <Button asChild className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold shadow-sm">
                  <Link href="/guides/toyota-sienna-must-have-accessories" className="gap-2">
                    View Sienna Delivery Gear Guide &rarr;
                  </Link>
                </Button>
                <Link
                  href="/guides/toyota-sienna-trailer-hitch-guide"
                  className="text-xs font-bold text-amber-500 hover:text-amber-400 inline-flex items-center gap-1 whitespace-nowrap"
                >
                  Sienna Hitch &amp; Kick-Sensor Guide &rarr;
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Highlander Delivery Gear Callout Banner */}
      {(model === 'highlander' || modelConfig.slug === 'highlander') && (
        <section>
          <div
            data-testid="highlander-delivery-prep-teaser"
            className="relative overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-zinc-50 dark:from-amber-950/40 dark:via-zinc-900/60 dark:to-zinc-950 p-6 shadow-sm"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <Badge className="bg-amber-500 text-zinc-950 font-bold text-xs">
                  Highlander Delivery Prep
                </Badge>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-950 dark:text-zinc-50">
                  Prepping for Delivery Day?
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  Waiting on your Highlander allocation? Review the 7 community-recommended 3-row accessories to order before picking up at the dealership.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row items-start sm:items-center gap-3 shrink-0">
                <Button asChild className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold shadow-sm">
                  <Link href="/guides/toyota-highlander-must-have-accessories" className="gap-2">
                    View Highlander Delivery Gear Guide &rarr;
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Corolla Delivery Gear Callout Banner */}
      {(model === 'corolla' || modelConfig.slug === 'corolla') && (
        <section>
          <div
            data-testid="corolla-delivery-prep-teaser"
            className="relative overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-zinc-50 dark:from-amber-950/40 dark:via-zinc-900/60 dark:to-zinc-950 p-6 shadow-sm"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <Badge className="bg-amber-500 text-zinc-950 font-bold text-xs">
                  Corolla Delivery Prep
                </Badge>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-950 dark:text-zinc-50">
                  Prepping for Delivery Day?
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  Waiting on your Corolla Sedan or Hatchback? Review the 8 community-vetted day-one
                  accessories (floor liners, screen protectors, console trays, and TSS dashcams)
                  before pickup.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row items-start sm:items-center gap-3 shrink-0">
                <Button asChild className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold shadow-sm">
                  <Link href="/guides/toyota-corolla-must-have-accessories" className="gap-2">
                    View Corolla Delivery Gear Guide &rarr;
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Corolla Cross Delivery Gear Callout Banner */}
      {(model === 'corolla-cross' || modelConfig.slug === 'corolla-cross') && (
        <section>
          <div
            data-testid="corolla-cross-delivery-prep-teaser"
            className="relative overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-zinc-50 dark:from-amber-950/40 dark:via-zinc-900/60 dark:to-zinc-950 p-6 shadow-sm"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <Badge className="bg-amber-500 text-zinc-950 font-bold text-xs">
                  Corolla Cross Delivery Prep
                </Badge>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-950 dark:text-zinc-50">
                  Prepping for Delivery Day?
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  Waiting on your Corolla Cross allocation? Review the 8 community-vetted day-one
                  accessories (high-wall liners, cargo backrest mats, screen protectors, and
                  dashcams) before pickup.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row items-start sm:items-center gap-3 shrink-0">
                <Button asChild className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold shadow-sm">
                  <Link href="/guides/toyota-corolla-must-have-accessories" className="gap-2">
                    View Corolla Cross Delivery Gear Guide &rarr;
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Section 1: Trim and Powertrain Delivery Spreads */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            Trim &amp; Powertrain Delivery Spreads
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500">
            Observed factory queue turnaround by trim package and mechanical configuration.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {modelConfig.popularTrims.map((item) => {
            const trimMetric = findTrimMetric(trimMetrics, item.trim);
            return (
              <Card key={item.trim} className="border-zinc-200 dark:border-zinc-800 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                    {item.trim}
                  </span>
                  <Badge
                    variant={
                      item.status === 'Constrained'
                        ? 'destructive'
                        : item.status === 'High Demand'
                        ? 'outline'
                        : 'secondary'
                    }
                    className="text-[10px]"
                  >
                    {item.status}
                  </Badge>
                </div>
                <div className="text-xs text-zinc-500">
                  Powertrain: <strong>{item.powertrain}</strong>
                </div>
                <div className="text-xs font-semibold text-red-600 dark:text-red-400 pt-1">
                  Typical Delivery Spread: {item.spread}
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/80 text-[11px]">
                  <span className="inline-flex items-center rounded-md bg-zinc-100 dark:bg-zinc-900 px-2 py-0.5 font-medium text-zinc-700 dark:text-zinc-300">
                    Allocation Share: {trimMetric ? trimMetric.allocationShareLabel : 'No live sweep units'}
                  </span>
                  <span className="inline-flex items-center rounded-md bg-zinc-100 dark:bg-zinc-900 px-2 py-0.5 font-semibold text-zinc-800 dark:text-zinc-200">
                    {trimMetric ? trimMetric.badge : '⚪ Needs Reports'} ({trimMetric?.reportCount ?? 0} reports)
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Section 1B: Trim & Allocation Tier Breakdown Matrix */}
      {modelConfig.trims && modelConfig.trims.length > 0 && modelConfig.slug !== 'sienna' && (
        <section className="space-y-3" data-testid="trim-allocation-matrix">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
              Trim Level, Wait Time &amp; Key Upgrades
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500">
              Allocation share, estimated queue wait, key feature step-ups, and starting {isUS ? 'US' : 'Canadian'} MSRP by trim tier.
            </p>
          </div>
          <Card className="border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm text-left border-collapse">
                <thead className="bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4">Trim &amp; Powertrain</th>
                    <th className="py-3 px-4">Est. Wait</th>
                    <th className="py-3 px-4">Allocation Share</th>
                    <th className="py-3 px-4">Key Upgrades</th>
                    <th className="py-3 px-4 text-right">Starting MSRP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 bg-white dark:bg-zinc-950">
                  {modelConfig.trims.map((row) => (
                    <tr
                      key={`${row.trim}-${row.powertrain}`}
                      className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40 transition-colors"
                    >
                      <td className="py-3 px-4 align-top">
                        <div className="font-bold text-zinc-900 dark:text-zinc-100">
                          {row.trim}
                        </div>
                        <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                          {row.powertrain}
                        </div>
                      </td>
                      <td className="py-3 px-4 align-top font-mono font-semibold text-red-600 dark:text-red-400 whitespace-nowrap">
                        {row.estWait}
                      </td>
                      <td className="py-3 px-4 align-top text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
                        {row.allocationShare}
                      </td>
                      <td className="py-3 px-4 align-top text-zinc-700 dark:text-zinc-300 min-w-[220px]">
                        {row.keyUpgrades}
                      </td>
                      <td className="py-3 px-4 align-top text-right font-mono font-semibold text-zinc-900 dark:text-zinc-100 whitespace-nowrap">
                        {isUS ? row.startingMsrpUsd || row.startingMsrpCad : row.startingMsrpCad}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            <strong className="text-zinc-900 dark:text-zinc-200">Buyer Tip:</strong>{' '}
            Stepping down one trim tier (or accepting an incoming dealer build with flexible colour preferences) can shave 2–5 months off your queue wait time.
          </p>
        </section>
      )}

      {/* 2026 vs 2027 RAV4 Guide Callout Banner */}
      {modelConfig.slug === 'rav4' && (
        <section aria-label="2026 vs 2027 RAV4 Guide Callout">
          <div className="relative overflow-hidden rounded-2xl border border-red-500/30 bg-gradient-to-r from-red-500/10 via-red-500/5 to-zinc-50 dark:from-red-950/40 dark:via-zinc-900/60 dark:to-zinc-950 p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <Badge className="bg-red-600 text-white font-bold text-xs">
                  2026 vs. 2027 Model Year
                </Badge>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-950 dark:text-zinc-50">
                  Allocated a 2026 or Holding Out for a 2027 RAV4?
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  Toyota has announced major 2027 hardware revisions including native NACS Tesla charging and Level 3 DC fast charging. Compare the changes before passing on an allocation.
                </p>
              </div>
              <Button asChild className="bg-red-600 hover:bg-red-700 text-white font-bold shrink-0 shadow-sm">
                <Link href="/guides/toyota-rav4-2026-vs-2027" className="gap-2">
                  Read 2026 vs. 2027 Comparison →
                </Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* 2026 vs 2027 Sienna Guide Callout Banner */}
      {modelConfig.slug === 'sienna' && (
        <section aria-label="2026 vs 2027 Sienna Guide Callout">
          <div className="relative overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-zinc-50 dark:from-amber-950/40 dark:via-zinc-900/60 dark:to-zinc-950 p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <Badge className="bg-amber-500 text-zinc-950 font-bold text-xs">
                  2026 vs. 2027 Model Year
                </Badge>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-950 dark:text-zinc-50">
                  2026 Allocation vs. Early-2027 Sienna?
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  Arriving in early 2027, the 2027 Sienna adds Toyota Safety Sense 4.0 (TSS 4.0), a 251-hp 6th-gen hybrid (THS 6), Drive Recorder, and standard 12.3&quot; dual displays. Compare 2026 vs. 2027 upgrades and queue rollovers before deciding to take a 2026 slot or wait.
                </p>
              </div>
              <Button asChild className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold shrink-0 shadow-sm">
                <Link href="/guides/toyota-sienna-2026-vs-2027" className="gap-2">
                  Read 2026 vs. 2027 Comparison →
                </Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* 2026 vs 2027 Grand Highlander Guide Callout Banner */}
      {modelConfig.slug === 'grand-highlander' && (
        <section aria-label="2026 vs 2027 Grand Highlander Guide Callout">
          <div className="relative overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-zinc-50 dark:from-amber-950/40 dark:via-zinc-900/60 dark:to-zinc-950 p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <Badge className="bg-amber-500 text-zinc-950 font-bold text-xs">
                  2026 vs. 2027 Model Year
                </Badge>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-950 dark:text-zinc-50">
                  Allocated a 2026 or Waiting for a 2027 Grand Highlander?
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  Toyota has officially announced the 2027 Grand Highlander featuring a new lifted Woodland Edition. Compare the trim changes and see how queue rollovers work.
                </p>
              </div>
              <Button asChild className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold shrink-0 shadow-sm">
                <Link href="/guides/toyota-grand-highlander-2026-vs-2027" className="gap-2">
                  Read 2026 vs. 2027 Comparison →
                </Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* 2026 vs 2027 Corolla Cross Guide Callout Banner */}
      {modelConfig.slug === 'corolla-cross' && (
        <section aria-label="2026 vs 2027 Corolla Cross Guide Callout" data-testid="corolla-cross-2026-2027-bridge">
          <div className="relative overflow-hidden rounded-2xl border border-red-500/30 bg-gradient-to-r from-red-500/10 via-red-500/5 to-zinc-50 dark:from-red-950/40 dark:via-zinc-900/60 dark:to-zinc-950 p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <Badge className="bg-red-600 text-white font-bold text-xs">
                  2026 vs. 2027 Model Year
                </Badge>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-950 dark:text-zinc-50">
                  Allocated a 2026 or Rolling Over to a 2027 Corolla Cross?
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  2027 Canadian pricing is up ~$565–$956 with identical 196-hp hybrid specs. See whether to claim an incoming 2026 build or wait.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button asChild className="bg-red-600 hover:bg-red-700 text-white font-bold shadow-sm">
                  <Link href="/guides/toyota-corolla-cross-2026-vs-2027" className="gap-2">
                    Read 2026 vs. 2027 Corolla Cross Guide →
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2026 vs 2027 Tundra Guide Callout Banner */}
      {modelConfig.slug === 'tundra' && (
        <section aria-label="2026 vs 2027 Tundra Guide Callout" data-testid="tundra-2026-2027-bridge">
          <div className="relative overflow-hidden rounded-2xl border border-red-500/30 bg-gradient-to-r from-red-500/10 via-red-500/5 to-zinc-50 dark:from-red-950/40 dark:via-zinc-900/60 dark:to-zinc-950 p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <Badge className="bg-red-600 text-white font-bold text-xs">
                  2026 vs. 2027 Model Year
                </Badge>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-950 dark:text-zinc-50">
                  Allocated a 2026 or Waiting for a 2027 Toyota Tundra?
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  Announced Nov 5, 2026: the 2027 Tundra adds a refreshed grille, new SR5 Trailhunter package, standard 14&quot; screen, TSS 4.0, and a standard 122L fuel tank. Compare 2026 vs. 2027 before deciding.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button asChild className="bg-red-600 hover:bg-red-700 text-white font-bold shadow-sm">
                  <Link href="/guides/toyota-tundra-2026-vs-2027" className="gap-2">
                    Read 2026 vs. 2027 Tundra Guide →
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2026 vs 2027 Sequoia Guide Callout Banner */}
      {modelConfig.slug === 'sequoia' && (
        <section aria-label="2026 vs 2027 Sequoia Guide Callout" data-testid="sequoia-2026-2027-bridge">
          <div className="relative overflow-hidden rounded-2xl border border-red-500/30 bg-gradient-to-r from-red-500/10 via-red-500/5 to-zinc-50 dark:from-red-950/40 dark:via-zinc-900/60 dark:to-zinc-950 p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <Badge className="bg-red-600 text-white font-bold text-xs">
                  2026 vs. 2027 Model Year
                </Badge>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-950 dark:text-zinc-50">
                  Allocated a 2026 or Waiting for a 2027 Toyota Sequoia?
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  2027 Canadian Sequoia pricing jumps +$5,560 on the SR5 TRD Off-Road and introduces the new SR5 Trailhunter ($95,552 MSRP), TSS 4.0, and Trailer ADAS. Compare 2026 vs. 2027 before deciding.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button asChild className="bg-red-600 hover:bg-red-700 text-white font-bold shadow-sm">
                  <Link href="/guides/toyota-sequoia-2026-vs-2027" className="gap-2">
                    Read 2026 vs. 2027 Sequoia Guide →
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2026 vs 2027 Highlander Guide Callout Banner */}
      {modelConfig.slug === 'highlander' && (
        <section aria-label="2026 vs 2027 Highlander Guide Callout" data-testid="highlander-2026-2027-bridge">
          <div className="relative overflow-hidden rounded-2xl border border-red-500/30 bg-gradient-to-r from-red-500/10 via-red-500/5 to-zinc-50 dark:from-red-950/40 dark:via-zinc-900/60 dark:to-zinc-950 p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <Badge className="bg-red-600 text-white font-bold text-xs">
                  2026 vs. 2027 Model Year
                </Badge>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-950 dark:text-zinc-50">
                  Buying a 2026 Highlander Hybrid or Waiting for the 2027 Highlander BEV?
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  The 2027 Highlander transforms into an all-electric 3-row SUV (up to 515 km range, native NACS, TSS 4.0). If you want a gas or hybrid 3-row without charging stops, compare 2026 vs. 2027 now.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button asChild className="bg-red-600 hover:bg-red-700 text-white font-bold shadow-sm">
                  <Link href="/guides/toyota-highlander-2026-vs-2027" className="gap-2">
                    Read 2026 vs. 2027 Highlander Guide →
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2026 vs 2027 Camry Guide Callout Banner */}
      {modelConfig.slug === 'camry' && (
        <section aria-label="2026 vs 2027 Camry Guide Callout" data-testid="camry-2026-2027-bridge">
          <div className="relative overflow-hidden rounded-2xl border border-red-500/30 bg-gradient-to-r from-red-500/10 via-red-500/5 to-zinc-50 dark:from-red-950/40 dark:via-zinc-900/60 dark:to-zinc-950 p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <Badge className="bg-red-600 text-white font-bold text-xs">
                  2026 vs. 2027 Model Year
                </Badge>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-950 dark:text-zinc-50">
                  Allocated a 2026 or Waiting for a 2027 Toyota Camry Hybrid?
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  The 2027 Camry adds the new XSE AWD Special Edition ($46,565 MSRP) while core trims carry over with a +$375–$385 MSRP increase. See whether to claim a 2026 allocation or wait.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button asChild className="bg-red-600 hover:bg-red-700 text-white font-bold shadow-sm">
                  <Link href="/guides/toyota-camry-2026-vs-2027" className="gap-2">
                    Read 2026 vs. 2027 Camry Guide →
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2026 vs 2027 Land Cruiser Guide Callout Banner */}
      {modelConfig.slug === 'land-cruiser' && (
        <section aria-label="2026 vs 2027 Land Cruiser Guide Callout" data-testid="land-cruiser-2026-2027-bridge">
          <div className="relative overflow-hidden rounded-2xl border border-red-500/30 bg-gradient-to-r from-red-500/10 via-red-500/5 to-zinc-50 dark:from-red-950/40 dark:via-zinc-900/60 dark:to-zinc-950 p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <Badge className="bg-red-600 text-white font-bold text-xs">
                  2026 vs. 2027 Model Year
                </Badge>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-950 dark:text-zinc-50">
                  Allocated a 2026 or Waiting for a 2027 Toyota Land Cruiser 250?
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  The 2027 Land Cruiser 250 is a 100% mechanical carryover in Canada with a +$1,470 MSRP increase on 1958 ($73,020) and +$2,340 on Land Cruiser Grade ($81,825). Compare 2026 vs. 2027 before passing on an allocation.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button asChild className="bg-red-600 hover:bg-red-700 text-white font-bold shadow-sm">
                  <Link href="/guides/toyota-land-cruiser-2026-vs-2027" className="gap-2">
                    Read 2026 vs. 2027 Land Cruiser Guide →
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2026 vs 2027 Prius Guide Callout Banner */}
      {modelConfig.slug === 'prius' && (
        <section aria-label="2026 vs 2027 Prius Guide Callout" data-testid="prius-2026-2027-bridge">
          <div className="relative overflow-hidden rounded-2xl border border-red-500/30 bg-gradient-to-r from-red-500/10 via-red-500/5 to-zinc-50 dark:from-red-950/40 dark:via-zinc-900/60 dark:to-zinc-950 p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <Badge className="bg-red-600 text-white font-bold text-xs">
                  2026 vs. 2027 Model Year
                </Badge>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-950 dark:text-zinc-50">
                  Allocated a 2026 or Waiting for a 2027 Prius / Plug-in Hybrid?
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  Both the 2027 Prius AWD and Prius Plug-in Hybrid are mechanical carryovers in Canada (+$375 to +$435 MSRP) with identical 72 km EV range. See how Tsutsumi queue rollovers work.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button asChild className="bg-red-600 hover:bg-red-700 text-white font-bold shadow-sm">
                  <Link href="/guides/toyota-prius-2026-vs-2027" className="gap-2">
                    Read 2026 vs. 2027 Prius Guide →
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2026 vs 2027 4Runner Guide Callout Banner */}
      {modelConfig.slug === '4runner' && (
        <section aria-label="2026 vs 2027 4Runner Guide Callout" data-testid="4runner-2026-2027-bridge">
          <div className="relative overflow-hidden rounded-2xl border border-red-500/30 bg-gradient-to-r from-red-500/10 via-red-500/5 to-zinc-50 dark:from-red-950/40 dark:via-zinc-900/60 dark:to-zinc-950 p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <Badge className="bg-red-600 text-white font-bold text-xs">
                  2026 vs. 2027 Model Year
                </Badge>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-950 dark:text-zinc-50">
                  Allocated a 2026 or Waiting for a 2027 Toyota 4Runner?
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  Nov 26 update: Base SR5 rises +$1,220 USD ($43,490 MSRP) with newly standard heated 8-way power front seats, while TRD Sport &amp; Off-Road rise +$870 USD. Compare 2026 vs. 2027 before passing on an allocation.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button asChild className="bg-red-600 hover:bg-red-700 text-white font-bold shadow-sm">
                  <Link href="/guides/toyota-4runner-2026-vs-2027" className="gap-2">
                    Read 2026 vs. 2027 4Runner Guide →
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2026 vs 2027 Tacoma Guide Callout Banner */}
      {modelConfig.slug === 'tacoma' && (
        <section aria-label="2026 vs 2027 Tacoma Guide Callout" data-testid="tacoma-2026-2027-bridge">
          <div className="relative overflow-hidden rounded-2xl border border-red-500/30 bg-gradient-to-r from-red-500/10 via-red-500/5 to-zinc-50 dark:from-red-950/40 dark:via-zinc-900/60 dark:to-zinc-950 p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <Badge className="bg-red-600 text-white font-bold text-xs">
                  2026 vs. 2027 Model Year
                </Badge>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-950 dark:text-zinc-50">
                  Allocated a 2026 or Waiting for a 2027 Toyota Tacoma?
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  Nov 27–28 update: 2027 Tacoma adds Honeycomb TRD Pro paint, unbundles option packages, and adjusts US MSRP (+$820 on SR5/TRD Sport/Off-Road Double Cabs; +$480 on other grades). Compare 2026 vs. 2027 before deciding.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button asChild className="bg-red-600 hover:bg-red-700 text-white font-bold shadow-sm">
                  <Link href="/guides/toyota-tacoma-2026-vs-2027" className="gap-2">
                    Read 2026 vs. 2027 Tacoma Guide →
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2026 -> 2027 Order Rollover Price-Protection Calculator */}
      {(() => {
        const rolloverDeltas = getModelRolloverDeltas(modelConfig.slug);
        return (
          <section aria-label="2026 to 2027 Order Rollover Price-Protection Calculator">
            <OrderRolloverCalculator
              modelSlug={modelConfig.slug}
              modelName={modelConfig.name}
              baseMsrpCad={startingPricing.startingMsrpCad}
              baseMsrpUsd={resolvedUsdMsrp}
              my27DeltaCad={rolloverDeltas.my27DeltaCad}
              my27DeltaUsd={rolloverDeltas.my27DeltaUsd}
              medianWaitDays={stats.medianDays}
              isUS={isUS}
              initialMarket={isUS ? 'US' : 'CA'}
            />
          </section>
        );
      })()}

      {/* Section 2: Provincial / US Regional Allocation Breakdown */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            {isUS
              ? 'US Regional Allocation & Markup Breakdown (TMNA, SET, GST, West Coast)'
              : 'Provincial Allocation Breakdown (BC, AB, ON, QC)'}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500">
            {isUS
              ? 'Comparison of 30–90 day allocation transit timelines, Additional Dealer Markup (ADM) ranges ($0 MSRP to +$3,000+), and state deposit rules.'
              : 'Comparison of lead times and allocation dynamics across the four primary Canadian automotive markets.'}
          </p>
        </div>

        {isUS ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                code: 'TMNA',
                name: 'Midwest & Northeast',
                metric: '30–60 Days',
                note: 'Direct TMNA bi-weekly allocation; higher share of $0 MSRP fair-price dealers.',
              },
              {
                code: 'CA / W',
                name: 'California & West Coast',
                metric: '30–90 Days',
                note: 'Strong hybrid demand (+$1,500–$3,000+ ADM); state law protects deposit refundability pre-VIN.',
              },
              {
                code: 'SET',
                name: 'Southeast Toyota',
                metric: '45–90 Days',
                note: 'Independent distributor; watch for port-installed Toyoguard & distributor add-on packages.',
              },
              {
                code: 'GST',
                name: 'Gulf States Toyota',
                metric: '45–90 Days',
                note: 'Independent TX/OK/LA/AR/MS distributor; compare OTD quotes to avoid mandatory add-ons.',
              },
            ].map((region) => (
              <Card key={region.code} className="border-zinc-200 dark:border-zinc-800 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-black text-lg text-zinc-900 dark:text-zinc-50">
                    {region.code}
                  </span>
                  <span className="text-[10px] font-semibold text-zinc-500">
                    Transit Window
                  </span>
                </div>
                <div className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  {region.name}
                </div>
                <div className="text-2xl font-black text-red-600 dark:text-red-500 pt-1">
                  {region.metric}
                </div>
                <p className="text-[11px] text-zinc-500 leading-snug">
                  {region.note}
                </p>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.provincialSpreads.map((prov) => (
              <Card key={prov.code} className="border-zinc-200 dark:border-zinc-800 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-black text-lg text-zinc-900 dark:text-zinc-50">
                    {prov.code}
                  </span>
                  <span className="text-[10px] font-semibold text-zinc-500">
                    {prov.multiplier.toFixed(2)}x factor
                  </span>
                </div>
                <div className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  {prov.name}
                </div>
                <div className="text-2xl font-black text-red-600 dark:text-red-500 pt-1">
                  ~{prov.days} Days
                </div>
                <p className="text-[11px] text-zinc-500 leading-snug">
                  {prov.policyNote}
                </p>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Section 3: Model-Specific Allocation Tips */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            Model-Specific Allocation Tips &amp; Order Guidance
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500">
            {isUS
              ? 'Field-tested recommendations from US buyers to navigate TMNA/distributor allocations, avoid ADM markups, and verify state deposit refund rules.'
              : 'Field-tested recommendations from Canadian buyers to navigate allocation constraints and avoid unnecessary delivery holds.'}
          </p>
        </div>

        <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-3">
          <ul className="space-y-2.5">
            {modelConfig.allocationTips.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400 font-bold text-[11px]">
                  {idx + 1}
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Section 4: Mini Submission Feed Wrapped in Suspense */}
      <section>
        <Suspense fallback={<TableSkeleton />}>
          <MiniSubmissionFeed
            modelName={modelConfig.name}
            slug={modelConfig.slug}
            submissions={submissions}
          />
        </Suspense>
      </section>

      {/* Section 4.5: Delivery Prep & Gear Shelf */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            Delivery Day Upgrades &amp; Partner Deals: {modelConfig.name}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500">
            Field-tested interior protection, cabin ergonomics, and plug-and-play accessories while you wait for allocation.
          </p>
        </div>

        {/* Featured Muslogy Authorized Partner Deal Banner */}
        <PartnerDealBanner modelSlug={modelConfig.slug} modelName={modelConfig.name} />

        <DeliveryPrepChecklist model={modelConfig.slug} powertrain={modelConfig.slug === 'sienna' ? 'hev' : undefined} />
      </section>

      {/* Independent Platform Disclaimer Safe Harbor */}
      <EstimatorDisclaimer className="my-6" />

      {/* U.S. Auto Insurance Quote Comparison Card (Sienna & RAV4 only) */}
      {isUS &&
        Boolean(getUsInsuranceAffiliateUrl()) &&
        (modelConfig.slug === 'sienna' || modelConfig.slug === 'rav4') && (
        <section
          aria-label="U.S. Auto Insurance Quote Comparison"
          data-testid="us-model-insurance-card"
        >
          <article className="w-full rounded-xl border border-sky-500/30 bg-gradient-to-r from-zinc-900 via-zinc-900/95 to-sky-950/30 p-4 sm:p-5 shadow-sm transition-all hover:border-sky-500/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/20 shrink-0">
                  U.S. AUTO INSURANCE COMPARISON
                </span>
                <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-400 truncate">
                  {modelConfig.name}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                Compare U.S. Auto Insurance Quotes for Your {modelConfig.name}
              </h2>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                Hybrid and family vehicle insurance rates vary widely across U.S. carriers. Compare personalized quotes and lock in coverage before your dealer allocation arrives.
              </p>
            </div>

            <div className="shrink-0 flex flex-col items-start sm:items-end gap-1">
              <a
                href="/out/insurance"
                target="_blank"
                rel="nofollow sponsored noopener"
                data-testid="us-model-insurance-cta"
                className="px-4 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 active:scale-95 text-zinc-950 font-bold text-xs sm:text-sm shadow inline-flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer"
              >
                <span>Compare Auto Rates ↗</span>
              </a>
              <span className="text-[10px] text-zinc-400 tracking-tight">
                Sponsored referral · Free 3-minute rate check
              </span>
            </div>
          </article>
        </section>
      )}

      {/* U.S. High-Intent Query H2/FAQ Hook: Sienna */}
      {isUS && modelConfig.slug === 'sienna' && (
        <section
          aria-label="Sienna Allocation and Waitlist Tracker"
          data-testid="us-sienna-waitlist-faq"
          className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-5 sm:p-6 space-y-3"
        >
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            Sienna Allocation &amp; Waitlist Tracker
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
            {usModelFaqs[0]?.answer}
          </p>
        </section>
      )}

      {/* U.S. High-Intent Query H2/FAQ Hook: Prius */}
      {isUS && modelConfig.slug === 'prius' && (
        <section
          aria-label="How Long Is the Wait for a 2026-2027 Prius"
          data-testid="us-prius-waitlist-faq"
          className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-5 sm:p-6 space-y-3"
        >
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            How Long Is the Wait for a 2026–2027 Prius?
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
            {usModelFaqs[0]?.answer}
          </p>
        </section>
      )}

      {/* Canadian 2026-to-2027 Rollover, Trade-In & Allocation Q&A (Visible HTML H2/H3) */}
      {!isUS && (modelConfig.slug === 'rav4' || modelConfig.slug === 'sienna') && (
        <section
          aria-label={`2026 to 2027 ${modelConfig.shortName} Order Rollover, Trade-In and Allocation Q&A`}
          data-testid="ca-rollover-tradein-qa"
          className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-5 sm:p-6 space-y-5"
        >
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
              2026–2027 {modelConfig.shortName} Order Rollover, Trade-In &amp; Allocation Q&amp;A
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              Direct answers for Canadian buyers navigating model-year rollovers, trade-in reappraisals, and cancelled dealer allocations.
            </p>
          </div>

          <div className="space-y-4">
            <article className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/40 p-4 space-y-2">
              <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">
                What happens if my 2026 {modelConfig.shortName} order rolls over into a 2027 model year?
              </h3>
              <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {modelConfig.slug === 'sienna'
                  ? 'Under Toyota Canada’s semi-monthly dealer allocation system, unbuilt late-2026 Sienna allocations automatically roll over into 2027 VINs without losing your place in the dealer queue. For 2027, Toyota consolidated the Canadian Sienna lineup to 7 grades and upgraded to the 251-hp 6th-gen hybrid system and TSS 4.0, with base LE FWD MSRP starting at $54,000 CAD (+$3,580 over 2026’s $50,420 CAD).'
                  : 'Under Toyota Canada’s semi-monthly dealer allocation system, unbuilt late-2026 RAV4 allocations transition to 2027 VINs without losing your queue position. Expect a model-year MSRP adjustment (modeled around +$1,500 CAD depending on trim, with 2027 PHEV trims also adding native NACS charging and DC fast charging).'}
              </p>
              <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                <strong>Price protection in Canada:</strong> Toyota Canada does not automatically lock 2026 pricing on rolled-over 2027 allocations unless you hold a signed Bill of Sale or written Price Protection Addendum explicitly locking MSRP. Verbal promises are not enforceable at delivery, and your pre-VIN deposit remains refundable under provincial rules (OMVIC in Ontario, AMVIC in Alberta, VSA in BC) if the 2027 MSRP increase exceeds your budget.
              </p>
            </article>

            <article className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/40 p-4 space-y-2">
              <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">
                How do long wait times affect trade-in reappraisals and provincial tax credit math?
              </h3>
              <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                Because dealer trade-in quotes are not locked for 6 to 14 months, your vehicle will be reappraised when your {modelConfig.shortName} VIN arrives to reflect added kilometres, seasonal demand, and market depreciation.
              </p>
              <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                <strong>Private sale vs. trade-in tax credit:</strong> In Canadian provinces with sales tax on the net difference, trading in at the dealership reduces the taxable purchase price of your new Toyota—saving you 13% HST in Ontario, 12% GST+PST in BC, 5% GST in Alberta, or 14.975% GST+QST in Quebec on the trade-in amount. A private sale only comes out ahead if the private offer exceeds the dealer’s reappraised value by more than that tax savings (for example, on a $20,000 CAD trade-in in Ontario at 13% HST, a private buyer must pay over $22,600 CAD just to break even).
              </p>
            </article>

            <article className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/40 p-4 space-y-2">
              <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">
                How can I find unassigned or cancelled incoming {modelConfig.shortName} allocations faster?
              </h3>
              <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                Toyota Canada allocates vehicles twice a month rather than building custom factory orders, so cancelled buyer deposits and unassigned incoming units surface between allocation cycles. To catch one sooner: place refundable pre-VIN deposits at two separate high-allocation dealership groups (and check mid-sized regional dealers outside major urban centres), stay flexible on exterior/interior color or port-installed accessories (such as tow hitches that add 2–3 weeks of dock processing), and watch incoming inventory or drop alerts so you can claim an abandoned slot before it hits the public lot.
              </p>
            </article>
          </div>
        </section>
      )}

      {/* Section 5: FAQ Accordion Section with Schema.org JSON-LD */}
      <ModelFAQSection faqData={faqData} market={isUS ? 'US' : 'CA'} />
    </div>
  );
}
