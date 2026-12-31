import type { MetadataRoute } from 'next';
import { createServerClient, isLiveSupabaseConfigured } from '@/lib/supabase/server';
import {
  CANADIAN_VEHICLE_CATALOG,
  CANADIAN_PROVINCES_LIST,
} from '@/lib/data/vehicles';
import { getAllModelConfigs, getModelConfig } from '@/lib/data/model-registry';
import { getRequestMarketMetadata } from '@/lib/seo/host-metadata';
import { withTimeout } from '@/lib/utils/timeout';

export const revalidate = 86400;
export const dynamic = 'force-dynamic';
export const { instant } = { instant: false };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { isUS, baseUrl } = await getRequestMarketMetadata();
  const now = new Date();

  const CA_ONLY_PATHS = new Set([
    '/inventory',
    '/tools/omvic-checker',
    '/tools/fee-auditor',
    '/guides/toyota-ecp-warranty-guide',
  ]);

  const buildAlternates = (path: string) => {
    if (CA_ONLY_PATHS.has(path)) {
      return {
        languages: {
          'en-CA': `https://www.toyotawaits.ca${path}`,
        },
      };
    }
    return {
      languages: {
        'en-CA': `https://www.toyotawaits.ca${path}`,
        'en-US': `https://www.toyotawaits.com${path}`,
      },
    };
  };

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    ...(!isUS
      ? [
          {
            url: `${baseUrl}/inventory`,
            lastModified: now,
            changeFrequency: 'hourly' as const,
            priority: 0.9,
          },
        ]
      : []),
    {
      url: `${baseUrl}/submit`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/estimates`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/calculator`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/calculator/rav4-hybrid`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/calculator/corolla-cross-hybrid`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/calculator/sienna-hybrid`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    ...(!isUS
      ? [
          {
            url: `${baseUrl}/tools/omvic-checker`,
            lastModified: now,
            changeFrequency: 'weekly' as const,
            priority: 0.9,
          },
        ]
      : []),
    {
      url: `${baseUrl}/otd`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tools/quote-auditor`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/calculator/grand-highlander`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/calculator/lexus-gx550`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/calculator/lexus-tx`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/calculator/lexus-nx`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/calculator/lexus-rx`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/winter-prep`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tires`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/delivery-prep`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/guides`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    ...(!isUS
      ? [
          {
            url: `${baseUrl}/guides/toyota-ecp-warranty-guide`,
            lastModified: now,
            changeFrequency: 'monthly' as const,
            priority: 0.8,
          },
        ]
      : []),
    {
      url: `${baseUrl}/guides/toyota-first-wash-paint-care`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/toyota-diy-maintenance-guide`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/toyota-rav4-must-have-accessories`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/toyota-sienna-must-have-accessories`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/toyota-highlander-must-have-accessories`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/toyota-corolla-must-have-accessories`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/best-toyota-all-weather-floor-mats`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/rav4-se-mods`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/prius-mods`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/sienna-mods`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/guides/toyota-sienna-trailer-hitch-guide`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/toyota-sienna-2026-vs-2027`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/toyota-corolla-cross-vs-rav4-hybrid`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/toyota-rav4-vs-sienna`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/toyota-rav4-2026-vs-2027`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/toyota-grand-highlander-2026-vs-2027`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/toyota-corolla-cross-2026-vs-2027`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/toyota-tundra-2026-vs-2027`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/toyota-sequoia-2026-vs-2027`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/toyota-highlander-2026-vs-2027`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/toyota-camry-2026-vs-2027`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/toyota-land-cruiser-2026-vs-2027`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/toyota-prius-2026-vs-2027`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/toyota-4runner-2026-vs-2027`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/toyota-tacoma-2026-vs-2027`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/camping/sienna`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/camping/rav4`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },

    {
      url: `${baseUrl}/guides/lexus-gx550-must-have-accessories`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/lexus-tx-delivery-prep-gear`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/lexus-tx-vs-rx`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/toyota-grand-highlander-vs-lexus-tx`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/lexus-phev-home-charging-setup`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides/grand-highlander-mods`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/guides/land-cruiser-mods`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/guides/ev-charging`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/guides/insurance`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];

  // Seed baseline map of model -> powertrains and provinces from local catalog constants
  const modelPowertrainsMap = new Map<string, Set<string>>();
  for (const model of CANADIAN_VEHICLE_CATALOG) {
    const slug = model.slug.toLowerCase();
    if (!modelPowertrainsMap.has(slug)) {
      modelPowertrainsMap.set(slug, new Set());
    }
    const ptSet = modelPowertrainsMap.get(slug)!;
    for (const pt of model.powertrains) {
      ptSet.add(pt.slug.toLowerCase());
    }
  }

  for (const config of getAllModelConfigs()) {
    if (!modelPowertrainsMap.has(config.slug)) {
      modelPowertrainsMap.set(config.slug, new Set(['hev']));
    }
  }

  const CA_PROVINCES = new Set([
    'ab', 'bc', 'mb', 'nb', 'nl', 'ns', 'nt', 'nu', 'on', 'pe', 'qc', 'sk', 'yt',
  ]);

  // Query Supabase for distinct active models
  if (isLiveSupabaseConfigured()) {
    try {
      const supabase = createServerClient({ revalidate: 86400, tags: ['submissions', 'benchmarks'] });
      const modelsResult = await withTimeout(
        supabase
          .from('vehicle_models')
          .select('slug')
          .eq('is_active', true)
          .limit(50),
        3000
      );

      if (!modelsResult.error && Array.isArray(modelsResult.data)) {
        for (const row of modelsResult.data) {
          if (!row?.slug) continue;
          const modelSlug = String(row.slug).toLowerCase();
          if (!modelPowertrainsMap.has(modelSlug)) {
            modelPowertrainsMap.set(modelSlug, new Set());
          }
        }
      }
    } catch {
      // Fail gracefully and rely on static routes + baseline catalog
    }
  }

  const dynamicRoutes: MetadataRoute.Sitemap = [];
  const seenWaitTimeSlugs = new Set<string>();

  for (const [modelSlug] of modelPowertrainsMap.entries()) {
    const canonicalSlug = getModelConfig(modelSlug)?.slug || modelSlug;
    if (!seenWaitTimeSlugs.has(canonicalSlug)) {
      seenWaitTimeSlugs.add(canonicalSlug);
      dynamicRoutes.push({
        url: `${baseUrl}/wait-times/${canonicalSlug}`,
        lastModified: now,
        changeFrequency: 'daily',
        priority: 0.9,
      });
    }
  }

  return [...staticRoutes, ...dynamicRoutes]
    .filter((entry) => {
      if (!isUS) return true;
      const path = entry.url.startsWith(baseUrl)
        ? entry.url.slice(baseUrl.length)
        : entry.url;
      const segments = path.split('/').filter(Boolean);
      const lastSegment = segments[segments.length - 1]?.toLowerCase();
      return !lastSegment || !CA_PROVINCES.has(lastSegment);
    })
    .map((entry) => {
      const path = entry.url.startsWith(baseUrl)
        ? entry.url.slice(baseUrl.length)
        : '';
      return {
        ...entry,
        alternates: buildAlternates(path),
      };
    });
}
