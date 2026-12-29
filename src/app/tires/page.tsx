import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { TireCatalog } from '@/components/tires/tire-catalog';
import { DirectFitSizingMatrix } from '@/components/tires/direct-fit-sizing-matrix';
import { ProvincialMandateMatrix } from '@/components/tires/provincial-mandate-matrix';
import { TrimSizingTable } from '@/components/tires/trim-sizing-table';
import { TopRecommendedSolutions } from '@/components/tires/top-recommended-solutions';
import { ContextualWinterGear } from '@/components/tires/contextual-winter-gear';
import { BackButton } from '@/components/common/back-button';
import { ShareButton } from '@/components/ui/ShareButton';
import { GuideDisclaimer } from '@/components/common/GuideDisclaimer';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import {
  buildHostAwarePageMetadata,
  getRequestMarketMetadata,
} from '@/lib/seo/host-metadata';
import { GEAR_MARKET_CATALOG } from '@/data/gear/catalog';
import { buildAmazonAffiliateUrl } from '@/lib/gear/affiliate';
import {
  HelpCircle,
  Loader2,
  Snowflake,
  CheckCircle2,
  Calendar,
  ShieldCheck,
  Disc3,
  AlertTriangle,
  Wrench,
} from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  return buildHostAwarePageMetadata({
    path: '/tires',
    caTitle: 'Canadian Toyota Winter Tire Sizing & 17-Inch Downsizing Guide (2020–2027) | ToyotaWaits',
    caDescription:
      'Canadian seasonal winter tire fitment, 17-inch downsizing (225/65R17), OEM bolt patterns, and offsets for 2020–2027 RAV4, Sienna, Grand Highlander, Corolla Cross, and Tacoma.',
    usTitle: 'Toyota & Lexus OEM Winter Tire Downsizing Chart (2020–2027) | Bolt Patterns & Offsets',
    usDescription:
      'Verified OEM bolt patterns, hub bore, offsets, and winter tire/wheel downsizing sizes across 2020–2027 RAV4, Sienna, Grand Highlander, Corolla Cross, and Tacoma.',
    keywords: [
      'toyota winter tire sizing',
      'toyota rav4 17 inch winter downsizing',
      'sienna 225 65r17 winter tires',
      'grand highlander 5x120 winter wheels',
      'corolla cross winter tire size',
      'toyota bolt pattern 5x114.3 60.1',
      '3pmsf severe snow certified toyota',
    ],
    type: 'article',
  });
}

const FAQ_ITEMS = [
  {
    question: 'Can you downsize 18-inch or 19-inch wheels to 17-inch for winter tires on a Toyota RAV4?',
    answer:
      'Downsizing Toyota RAV4 wheels from factory 18-inch (225/60R18) or 19-inch (235/55R19) wheels to 17-inch wheels with 225/65R17 tires is fully supported and recommended for winter driving on all 5th-Gen and 6th-Gen Toyota RAV4 models, including the RAV4 Prime PHEV. 17-inch rims with a 5x114.3 bolt pattern, 60.1mm center bore, and +35 to +45 offset safely clear the front and rear brake calipers. A 17-inch setup provides a taller sidewall to absorb frost heaves and hidden potholes, cuts through deep snow and slush more effectively, and saves $200 to $350 CAD per set compared to 18-inch or 19-inch winter tires.',
  },
  {
    question: 'What are the legal winter tire requirements in BC and Quebec?',
    answer:
      'In Quebec, winter tires bearing the 3PMSF (Three-Peak Mountain Snowflake) symbol are legally mandatory on all passenger vehicles from December 1 through March 15. All-season tires with only an M+S rating do not comply. In British Columbia, winter tires marked with either 3PMSF or M+S with a minimum of 3.5mm remaining tread depth are legally required on designated mountain highways (including the Coquihalla Hwy 5, Sea-to-Sky Hwy 99, Malahat Hwy 1, and Trans-Canada Hwy 1) from October 1 through April 30 (or March 31 on select southern routes). Vehicles without compliant tires face police turnarounds and provincial fines.',
  },
  {
    question: 'Do insurance companies in Ontario give discounts for winter tires?',
    answer:
      'In Ontario, all auto insurance companies are legally mandated by the Financial Services Regulatory Authority of Ontario (FSRA) to offer an annual discount of 2% to 5% on your auto insurance premium if you install four certified winter tires (bearing the 3PMSF Three-Peak Mountain Snowflake symbol). Most insurers require winter tires to be installed between November or December and April, and may request purchase or installation receipts as proof of compliance.',
  },
  {
    question: 'Will 225/65R17 or 235/65R17 tires fit on a Toyota Sienna AWD?',
    answer:
      'Both 225/65R17 and 235/65R17 winter tires mounted on 17x7J or 17x7.5J wheels (5x114.3 bolt pattern, 60.1mm hub bore, +35 to +45 offset) are a proven direct-fit winter package for the 4th-Gen (2021–2026+) Toyota Sienna AWD and FWD. The 17-inch wheel diameter clears all front brake calipers and rear e-AWD electric motor hardware while delivering taller sidewall protection and a narrower contact patch that bites through Canadian winter slush.',
  },
  {
    question: 'What bolt pattern does the Toyota Grand Highlander use for winter wheels?',
    answer:
      'The Toyota Grand Highlander uses a heavy-duty 5x120 PCD bolt pattern with a 60.1mm center bore, differing from the traditional 5x114.3 pattern on RAV4, Sienna, and standard Highlander models. Winter wheels must be at least 18 inches (e.g., 255/60R18) to clear the large dual-piston front brake calipers on Hybrid MAX models.',
  },
  {
    question: 'What tire size fits a Toyota RAV4 Hybrid?',
    answer:
      'A 2026–2027 Toyota RAV4 Hybrid or PHEV fits factory 225/65R17 on 17x7J ET35 wheels (LE Hybrid), 225/60R18 (XLE, XLE Premium, Limited, Woodland A/T, PHEV SE), or 235/50R20 (XSE Hybrid, XSE PHEV, GR SPORT PHEV). For winter driving, downsizing to 225/65R17 on 17-inch rims (5x114.3 bolt pattern, 60.1mm center bore) or 18-inch rims is fully supported across all models—including the RAV4 PHEV—and provides superior pothole cushion while saving $200–$350 CAD per set.',
  },
  {
    question: 'Does the Toyota Sienna come with a spare tire for winter emergencies?',
    answer:
      'Most Canadian 4th-Gen Toyota Sienna trims do not come with a physical spare tire; they are equipped from the factory with a 12V inflator and liquid tire sealant kit. Because cold Canadian winters cause severe pressure drops and sealant kits can ruin TPMS sensors, carrying a reliable battery-powered cordless inflator or arranging dedicated seasonal roadside assistance is highly recommended.',
  },
  {
    question: 'What is the OEM winter tire size and 17-inch downsize for the Toyota Corolla Cross?',
    answer:
      'The Toyota Corolla Cross comes with 215/65R17 tires on L and LE trims (17x6.5J ET40, 5x114.3 bolt pattern, 60.1mm center bore) and 225/55R18 tires on XLE and XSE Hybrid trims. Downsizing 18-inch XLE/XSE wheels to 215/65R17 for winter driving is fully supported, reducing tire costs while improving slush and snow traction.',
  },
];

const US_FAQ_ITEMS = [
  {
    question: 'Can you downsize 18-inch or 19-inch wheels to 17-inch for snow tires on a Toyota RAV4?',
    answer:
      'Downsizing Toyota RAV4 wheels from factory 18-inch (225/60R18) or 19-inch (235/55R19) wheels to 17-inch wheels with 225/65R17 tires is fully supported and recommended for snow driving on all 5th-Gen and 6th-Gen Toyota RAV4 models, including the RAV4 Plug-in Hybrid. 17-inch rims with a 5x114.3 bolt pattern, 60.1mm center bore, and +35 to +45 offset safely clear the brake calipers and save $150 to $260 USD per set.',
  },
  {
    question: 'What are the legal snow tire and traction requirements on US mountain passes?',
    answer:
      'States with mountain corridors—such as Colorado (I-70 Traction Law, Sep 1–May 31), Washington (WSDOT passes, Nov 1–Apr 1), Oregon, and California (Caltrans R1/R2 chain control)—require AWD/4WD or 3PMSF / M+S traction tires with sufficient tread depth, or tire chains carried in the vehicle during active winter weather alerts.',
  },
  {
    question: 'Will 225/65R17 or 235/65R17 tires fit on a Toyota Sienna AWD?',
    answer:
      'Both 225/65R17 and 235/65R17 snow tires mounted on 17x7J or 17x7.5J wheels (5x114.3 bolt pattern, 60.1mm hub bore, +35 to +45 offset) are a proven direct-fit winter package for the 4th-Gen (2021–2026+) Toyota Sienna AWD and FWD.',
  },
  {
    question: 'What bolt pattern does the Toyota Grand Highlander use for winter wheels?',
    answer:
      'The Toyota Grand Highlander uses a heavy-duty 5x120 PCD bolt pattern with a 60.1mm center bore, differing from the traditional 5x114.3 pattern on RAV4, Sienna, and standard Highlander models. Winter wheels must be at least 18 inches (e.g., 255/60R18) to clear the large dual-piston front brake calipers on Hybrid MAX models.',
  },
  {
    question: 'Does the Toyota Sienna come with a spare tire for winter emergencies?',
    answer:
      'Many 4th-Gen Toyota Sienna trims ship with a 12V inflator and sealant kit instead of a physical spare tire (unless equipped with the factory spare option). Carrying a cordless 150 PSI tire inflator is strongly recommended for cold-weather pressure drops.',
  },
  {
    question: 'What is the OEM winter tire size and 17-inch downsize for the Toyota Corolla Cross?',
    answer:
      'The Toyota Corolla Cross comes with 215/65R17 tires on L and LE trims (17x6.5J ET40, 5x114.3 bolt pattern, 60.1mm center bore) and 225/55R18 tires on XLE and XSE Hybrid trims. Downsizing 18-inch wheels to 215/65R17 for winter driving is fully supported.',
  },
];

function getTireFaqSchema(items: typeof FAQ_ITEMS) {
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

const faqPageSchema = getTireFaqSchema(FAQ_ITEMS);

function CatalogLoadingFallback() {
  return (
    <div className="container mx-auto max-w-6xl px-4 sm:px-6 py-12 flex flex-col items-center justify-center space-y-3">
      <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
      <p className="text-sm text-zinc-400">Loading Canadian tire fitment catalog...</p>
    </div>
  );
}

export default async function TiresPage() {
  const { isUS } = await getRequestMarketMetadata('/tires');
  const market: 'CA' | 'US' = isUS ? 'US' : 'CA';
  const faqItems = isUS ? US_FAQ_ITEMS : FAQ_ITEMS;
  const activeFaqSchema = isUS ? getTireFaqSchema(US_FAQ_ITEMS) : faqPageSchema;
  return (
    <main className="min-h-screen pt-3 sm:pt-4">
      {/* FAQPage JSON-LD Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(activeFaqSchema) }}
      />

      <div className="container mx-auto max-w-6xl px-4 sm:px-6 flex items-center justify-between gap-4 mb-2">
        <BackButton />
        <ShareButton
          variant="header"
          title={
            isUS
              ? 'Toyota Snow & All-Weather Tire Sizing, 17" Downsizing & Traction Laws'
              : 'Toyota Winter Tire Sizing, 17" Downsizing & Provincial Mandates'
          }
        />
      </div>

      {/* 1. Server-Rendered Hero Section */}
      <section className="container mx-auto max-w-6xl px-4 sm:px-6 pt-1 pb-4">
        <div className="relative overflow-hidden border border-zinc-800 bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950 py-5 sm:py-7 text-white rounded-2xl px-5 sm:px-8 shadow-2xl">
          <div className="max-w-4xl mx-auto text-center space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold text-cyan-400">
              <Snowflake className="h-3.5 w-3.5 text-cyan-400" />
              <span>{isUS ? '🇺🇸 US Toyota Snow & All-Weather Tire Guide' : '🇨🇦 Canadian Toyota Winter & All-Weather Guide'}</span>
              <span className="text-zinc-600">•</span>
              <span>2026/2027 Season</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight">
              {isUS
                ? 'Toyota Snow & All-Weather Tire Sizing, 17" Downsizing & Traction Laws'
                : 'Toyota Winter Tire Sizing, 17" Downsizing & Provincial Mandates'}
            </h1>

            <p className="text-xs text-zinc-400">
              Curated owner picks · Qualifying Amazon &amp; partner links support ToyotaWaits.
            </p>

            {/* Top-of-Page Jump Links for RAV4, Sienna, and Corolla Cross OEM Sizes */}
            <nav
              aria-label="Jump to Model OEM Tire Sizes"
              data-testid="tire-oem-jump-links"
              className="flex flex-wrap items-center justify-center gap-2 pt-1"
            >
              <a
                href="#rav4-oem-sizes"
                className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/40 bg-cyan-950/50 hover:bg-cyan-900/60 px-3.5 py-1.5 text-xs font-bold text-cyan-300 transition-colors"
              >
                <span>RAV4 OEM Sizes &darr;</span>
              </a>
              <a
                href="#sienna-oem-sizes"
                className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/40 bg-cyan-950/50 hover:bg-cyan-900/60 px-3.5 py-1.5 text-xs font-bold text-cyan-300 transition-colors"
              >
                <span>Sienna OEM Sizes &darr;</span>
              </a>
              <a
                href="#corolla-cross-oem-sizes"
                className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/40 bg-cyan-950/50 hover:bg-cyan-900/60 px-3.5 py-1.5 text-xs font-bold text-cyan-300 transition-colors"
              >
                <span>Corolla Cross OEM Sizes &darr;</span>
              </a>
            </nav>
          </div>
        </div>
      </section>

      {/* 2. Direct-Fit Sizing Quick-Lookup Matrix (Server Rendered Directly Beneath Hero) */}
      <DirectFitSizingMatrix market={market} />

      {/* 2a. No Factory Spare? Compact Spare Tire Kits */}
      <section
        aria-label="No Factory Spare? Compact Spare Tire Kits"
        data-testid="no-factory-spare-section"
        className="container mx-auto max-w-6xl px-4 sm:px-6 py-4"
      >
        <Card className="border-amber-500/30 bg-zinc-900/80 shadow-xl overflow-hidden">
          <CardHeader className="p-5 sm:p-6 pb-4 border-b border-zinc-800 space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-400 w-fit">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Roadside Readiness</span>
            </div>
            <CardTitle as="h2" className="text-xl sm:text-2xl font-black text-white tracking-tight">
              No Factory Spare? Compact Spare Tire Kits
            </CardTitle>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed max-w-3xl">
              Several Toyota hybrids and EVs—including <strong>Sienna AWD/upper trims</strong>,{' '}
              <strong>Prius / Prius PHEV</strong>, <strong>Corolla Cross Hybrid</strong>,{' '}
              <strong>Corolla Hybrid</strong>, and <strong>bZ4X</strong>—ship with a 12V inflator
              and liquid sealant kit instead of a physical spare tire. Sealant kits cannot repair
              sidewall blowouts or larger tread punctures.
            </p>
          </CardHeader>
          <CardContent className="p-5 sm:p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  slug: 'sienna-compact-spare-tire-kit',
                  modelLabel: 'Sienna',
                },
                {
                  slug: 'prius-compact-spare-tire-kit',
                  modelLabel: 'Prius / PHEV',
                },
                {
                  slug: 'corolla-cross-hybrid-spare-tire-kit',
                  modelLabel: 'Corolla Cross Hybrid',
                },
                {
                  slug: 'corolla-hybrid-spare-tire-kit',
                  modelLabel: 'Corolla Hybrid',
                },
              ].map(({ slug, modelLabel }) => {
                const kit = GEAR_MARKET_CATALOG[slug];
                if (!kit) return null;
                const href = buildAmazonAffiliateUrl({
                  query: kit.searchQuery,
                  market,
                });
                const priceRange = isUS ? kit.priceRangeUS : kit.priceRangeCA;

                return (
                  <div
                    key={slug}
                    data-testid={`spare-kit-card-${slug}`}
                    className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-4 flex flex-col justify-between gap-3 hover:border-amber-500/40 transition-colors"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                          {modelLabel}
                        </span>
                        {kit.badge && (
                          <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                            {kit.badge}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-white leading-snug">
                        {kit.title}
                      </h3>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        {kit.description}
                      </p>
                    </div>
                    <div className="space-y-2.5 pt-2 border-t border-zinc-800/80">
                      {priceRange && (
                        <div className="flex items-center justify-between text-[11px] text-zinc-400">
                          <span>Est. Kit Range</span>
                          <span className="font-bold text-emerald-400">{priceRange}</span>
                        </div>
                      )}
                      <a
                        href={href}
                        target="_blank"
                        rel="sponsored noopener noreferrer nofollow"
                        data-testid={`spare-kit-link-${slug}`}
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs px-3 py-2 transition-colors"
                      >
                        <Wrench className="h-3.5 w-3.5 shrink-0" />
                        <span>Search Spare Kit ↗</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-3.5 text-xs text-zinc-300 flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong className="text-white">Models With a Factory Spare:</strong> RAV4, Camry,
                Grand Highlander, Tacoma, 4Runner, Land Cruiser, and Sequoia still include a factory
                spare tire.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Quick Context Highlights */}
      <section className="container mx-auto max-w-6xl px-4 sm:px-6 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left text-xs">
          <div className="p-3 rounded-xl bg-zinc-950/70 border border-zinc-800 space-y-1">
            <div className="flex items-center gap-1.5 text-cyan-400 font-bold">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>17&quot; Downsize Approved</span>
            </div>
            <p className="text-zinc-400 text-[11px] leading-snug">
              {isUS
                ? 'RAV4 (including Plug-in Hybrid) & Sienna safely clear 17" wheels, saving $150–$260 USD per set.'
                : 'RAV4 (including Prime PHEV) & Sienna safely clear 17" wheels, saving $200–$350 CAD per set.'}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-zinc-950/70 border border-zinc-800 space-y-1">
            <div className="flex items-center gap-1.5 text-amber-400 font-bold">
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <span>{isUS ? 'Mountain Pass Traction Laws' : 'QC Dec 1 & BC Oct 1 Mandates'}</span>
            </div>
            <p className="text-zinc-400 text-[11px] leading-snug">
              {isUS
                ? 'Colorado (I-70), WA/OR passes, and CA chain control enforce 3PMSF / M+S traction tires in winter.'
                : 'Quebec mandates 3PMSF Dec 1–Mar 15; BC requires 3PMSF or M+S with ≥3.5mm tread on highways.'}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-zinc-950/70 border border-zinc-800 space-y-1">
            <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>{isUS ? '3PMSF Severe Snow Rated' : '2%–5% Insurance Discount'}</span>
            </div>
            <p className="text-zinc-400 text-[11px] leading-snug">
              {isUS
                ? 'Three-Peak Mountain Snowflake tires cut ice braking distance by up to 30% vs. all-season tires.'
                : 'Ontario FSRA mandates discounts for certified 4-tire winter setups; Alberta insurers offer equal savings.'}
            </p>
          </div>
        </div>
      </section>

      {/* 2b. Installed Winter Tire & Rim Packages Retailer CTA */}
      <section
        aria-label="Compare Installed Winter Tire and Rim Packages"
        data-testid="tire-retailer-cta-section"
        className="container mx-auto max-w-6xl px-4 sm:px-6 py-4"
      >
        <div className="rounded-2xl border border-cyan-500/30 bg-gradient-to-r from-zinc-900 via-zinc-900/95 to-cyan-950/30 p-5 sm:p-6 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
              <Disc3 className="h-3.5 w-3.5" />
              <span>Mounted &amp; Balanced Packages</span>
            </div>
            <h2 className="text-lg sm:text-xl font-black tracking-tight text-white">
              Compare Installed Winter Tire &amp; Rim Packages
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              Skip dealership winter wheel markups. Price complete 17-inch and 18-inch winter tire + alloy/steel rim bundles with local installation or home delivery.
            </p>
          </div>
          <div className="shrink-0 flex flex-col items-start sm:items-end gap-2">
            {isUS ? (
              <a
                href="/out/tire-retailer-us"
                target="_blank"
                rel="sponsored noopener noreferrer nofollow"
                data-testid="tire-retailer-us-cta"
                className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-bold text-xs shadow-md inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <span>Compare US Tire &amp; Wheel Packages (Tire Rack) ↗</span>
              </a>
            ) : (
              <>
                <a
                  href="/out/tire-retailer-ca"
                  target="_blank"
                  rel="sponsored noopener noreferrer nofollow"
                  data-testid="tire-retailer-ca-cta"
                  className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-bold text-xs shadow-md inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                >
                  <span>Compare Canadian Tire Packages (Blackcircles.ca) ↗</span>
                </a>
                <a
                  href="/out/tire-retailer-us"
                  target="_blank"
                  rel="sponsored noopener noreferrer nofollow"
                  data-testid="tire-retailer-us-cta"
                  className="text-[11px] font-semibold text-cyan-300 hover:text-cyan-200 hover:underline inline-flex items-center gap-1"
                >
                  <span>US Buyer? Compare Tire Rack Packages ↗</span>
                </a>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 3. Canadian Provincial Winter Tire Mandate & Insurance Table */}
      {!isUS && <ProvincialMandateMatrix />}

      {/* 4. Trim-by-Trim OEM Tire Sizing Reference Table */}
      <TrimSizingTable market={market} />

      {/* 5. Top Recommended Winter & All-Weather Tire Solutions */}
      <TopRecommendedSolutions market={market} />

      {/* 6. Main Interactive Tire Catalog & Reviews wrapped in Suspense */}
      <Suspense fallback={<CatalogLoadingFallback />}>
        <TireCatalog market={market} />
      </Suspense>

      {/* 7. Contextual Winter Gear Integration */}
      <ContextualWinterGear market={market} />

      {/* 8. Frequently Asked Questions Section */}
      <section
        aria-label={isUS ? 'Frequently Asked Questions: US Toyota Snow Tires' : 'Frequently Asked Questions: Canadian Toyota Winter Tires'}
        className="container mx-auto max-w-6xl px-4 sm:px-6 py-8"
      >
        <Card className="border-zinc-800 bg-zinc-900/60 shadow-xl overflow-hidden">
          <CardHeader className="p-5 sm:p-6 pb-3 border-b border-zinc-800">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
              <HelpCircle className="w-4 h-4" />
              <span>Winter Tire FAQs • 2026 Guide</span>
            </div>
            <CardTitle as="h2" className="text-xl sm:text-2xl font-black text-white tracking-tight mt-1">
              {isUS ? 'US Snow Tire Sizing, Traction Laws & Fitment FAQs' : 'Canadian Winter Tire Sizing, Regulations & Insurance FAQs'}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 sm:p-6 space-y-5">
            {faqItems.map((faq, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-zinc-800 bg-zinc-950/60 space-y-2"
              >
                <h3 className="text-sm sm:text-base font-bold text-white flex items-start gap-2">
                  <span className="text-cyan-400 font-mono text-sm shrink-0">Q:</span>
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

      {/* Full FTC & Canadian Ad Standards Affiliate Disclosure + Guide Legal Disclaimer */}
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 pt-4 pb-16 space-y-6">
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
                <strong>FTC Affiliate Disclosure:</strong> toyotawaits.com is an independent, enthusiast-run tracking platform and community resource. We participate in verified affiliate partner programs, including the Amazon Associates Program and tire retailer partner programs. As an Amazon Associate, toyotawaits.com earns from qualifying purchases at no extra cost to you.
              </>
            ) : (
              <>
                <strong>FTC &amp; Ad Standards Canada Notice:</strong> toyotawaits.ca is an independent, enthusiast-run tracking platform and community resource. We participate in verified affiliate partner programs, including the Amazon Associates Program and tire retailer partner programs. As an Amazon Associate, toyotawaits.ca earns from qualifying purchases at no extra cost to you.
              </>
            )}
          </p>
        </div>
        <GuideDisclaimer market={market} />
      </div>
    </main>
  );
}
