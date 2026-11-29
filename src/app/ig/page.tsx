import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import sitemap from '@/app/sitemap';
import { getAllModelConfigs } from '@/lib/data/model-registry';
import { getPopularAccessoryWeights } from '@/lib/data/accessories-popularity';
import { buildHostAwarePageMetadata, getRequestMarketMetadata } from '@/lib/seo/host-metadata';
import {
  IgBioHubClient,
  type IgGuideSpotlight,
  type IgModelConfig,
} from '@/components/social/IgBioHubClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const baseMeta = await buildHostAwarePageMetadata({
    path: '/ig',
    caTitle: 'ToyotaWaits Links | Wait Times, Live Stock & Buyer Guides',
    caDescription:
      'Crowd-sourced Toyota wait times, live lot sightings, and day-one delivery gear.',
    usTitle: 'ToyotaWaits Links | Wait Times, Live Stock & Buyer Guides',
    usDescription:
      'Crowd-sourced Toyota wait times, live lot sightings, and day-one delivery gear.',
  });

  return {
    ...baseMeta,
    robots: {
      index: false,
      follow: true,
    },
  };
}

const GUIDE_TITLE_OVERRIDES: Record<string, { title: string; badge: string }> = {
  'toyota-rav4-must-have-accessories': {
    title: '2026 RAV4 Must-Have Delivery Accessories',
    badge: 'Popular Gear',
  },
  'toyota-rav4-2026-vs-2027': {
    title: '2026 vs. 2027 Toyota RAV4: NACS & Rollover',
    badge: 'Rollover Alert',
  },
  'toyota-tacoma-2026-vs-2027': {
    title: '2026 vs. 2027 Toyota Tacoma: Unbundled Options & Pricing',
    badge: 'Rollover Alert',
  },
  'toyota-4runner-2026-vs-2027': {
    title: '2026 vs. 2027 Toyota 4Runner: Power Seats & Pricing',
    badge: 'Rollover Alert',
  },
  'best-toyota-all-weather-floor-mats': {
    title: 'Best All-Weather Floor Mats: TuxMat vs. WeatherTech',
    badge: 'Buyer Guide',
  },
  'toyota-sienna-trailer-hitch-guide': {
    title: 'Sienna Trailer Hitch & Kick-Sensor Guide',
    badge: 'Hitch Guide',
  },
  'toyota-diy-maintenance-guide': {
    title: 'Toyota DIY Maintenance & Upkeep Guide',
    badge: 'DIY Guide',
  },
  'toyota-ecp-warranty-guide': {
    title: 'Toyota ECP Extended Warranty Guide',
    badge: 'Finance Guide',
  },
};

const CURATED_GUIDE_PRIORITY: Record<string, number> = {
  'toyota-rav4-must-have-accessories': 100,
  'toyota-rav4-2026-vs-2027': 95,
  'toyota-tacoma-2026-vs-2027': 90,
  'toyota-4runner-2026-vs-2027': 85,
  'toyota-sienna-2026-vs-2027': 80,
  'toyota-grand-highlander-2026-vs-2027': 75,
  'best-toyota-all-weather-floor-mats': 70,
};

const ACRONYM_MAP: Record<string, string> = {
  rav4: 'RAV4',
  gx550: 'GX 550',
  phev: 'PHEV',
  ev: 'EV',
  diy: 'DIY',
  ecp: 'ECP',
  tx: 'TX',
  rx: 'RX',
  nx: 'NX',
  se: 'SE',
  xse: 'XSE',
  vs: 'vs.',
};

function formatSlugWords(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLowerCase();
      if (ACRONYM_MAP[lower]) return ACRONYM_MAP[lower];
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

function formatGuideMetadata(slug: string): { title: string; badge: string } {
  if (GUIDE_TITLE_OVERRIDES[slug]) {
    return GUIDE_TITLE_OVERRIDES[slug];
  }

  const rolloverMatch = slug.match(/^toyota-(.+)-2026-vs-2027$/);
  if (rolloverMatch) {
    const modelLabel = formatSlugWords(rolloverMatch[1]);
    return {
      title: `2026 vs. 2027 Toyota ${modelLabel}: Pricing & Rollover`,
      badge: 'Rollover Alert',
    };
  }

  if (slug.endsWith('-must-have-accessories')) {
    const base = slug.replace(/-must-have-accessories$/, '');
    return {
      title: `${formatSlugWords(base)} Must-Have Delivery Accessories`,
      badge: 'Gear Guide',
    };
  }

  if (slug.endsWith('-mods')) {
    const base = slug.replace(/-mods$/, '');
    return {
      title: `${formatSlugWords(base)} DIY Mods & Upgrades`,
      badge: 'Mod Playbook',
    };
  }

  return {
    title: formatSlugWords(slug),
    badge: slug.includes('2026-vs-2027') ? 'Rollover Alert' : 'Buyer Guide',
  };
}

function resolveModelGearHref(slug: string, existingPaths: Set<string>): string {
  const candidates = [
    `/guides/toyota-${slug}-must-have-accessories`,
    `/guides/${slug}-must-have-accessories`,
    `/guides/${slug}-delivery-prep-gear`,
    `/guides/toyota-${slug}-trailer-hitch-guide`,
    `/guides/${slug}-mods`,
  ];

  for (const candidate of candidates) {
    if (existingPaths.has(candidate)) {
      return candidate;
    }
  }

  return `/wait-times/${slug}#gear`;
}

function IgBioHubFallback() {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-zinc-950 text-zinc-50">
      <div className="max-w-md mx-auto px-4 py-6 flex flex-col gap-5 animate-pulse">
        <div className="h-14 rounded-xl bg-zinc-900" />
        <div className="h-44 rounded-xl bg-zinc-900" />
        <div className="h-10 rounded-full bg-zinc-900" />
        <div className="h-52 rounded-xl bg-zinc-900" />
      </div>
    </div>
  );
}

export default async function IgBioLinksPage() {
  const [{ market }, sitemapEntries, popularityWeights] = await Promise.all([
    getRequestMarketMetadata('/ig'),
    sitemap(),
    getPopularAccessoryWeights(),
  ]);

  const existingPaths = new Set<string>();
  const guideCandidates: Array<{
    slug: string;
    href: string;
    lastModifiedMs: number;
    priority: number;
    curatedRank: number;
    sitemapIndex: number;
  }> = [];

  sitemapEntries.forEach((entry, index) => {
    let pathname = '';
    try {
      pathname = new URL(entry.url).pathname;
    } catch {
      pathname = entry.url;
    }
    if (!pathname) return;
    existingPaths.add(pathname);

    if (pathname.startsWith('/guides/') && pathname !== '/guides/') {
      const slug = pathname.slice('/guides/'.length);
      if (!slug || slug.includes('/')) return;

      const lastModifiedMs = entry.lastModified
        ? new Date(entry.lastModified).getTime()
        : 0;
      const priority = typeof entry.priority === 'number' ? entry.priority : 0.5;
      const curatedRank =
        CURATED_GUIDE_PRIORITY[slug] ??
        (slug.includes('2026-vs-2027') ? 60 : entry.changeFrequency === 'weekly' ? 50 : 20);

      guideCandidates.push({
        slug,
        href: pathname,
        lastModifiedMs: Number.isFinite(lastModifiedMs) ? lastModifiedMs : 0,
        priority,
        curatedRank,
        sitemapIndex: index,
      });
    }
  });

  guideCandidates.sort((a, b) => {
    if (b.lastModifiedMs !== a.lastModifiedMs) {
      return b.lastModifiedMs - a.lastModifiedMs;
    }
    if (b.priority !== a.priority) {
      return b.priority - a.priority;
    }
    if (b.curatedRank !== a.curatedRank) {
      return b.curatedRank - a.curatedRank;
    }
    return b.sitemapIndex - a.sitemapIndex;
  });

  const latestGuides: IgGuideSpotlight[] = guideCandidates.slice(0, 4).map((guide) => {
    const meta = formatGuideMetadata(guide.slug);
    return {
      slug: guide.slug,
      title: meta.title,
      href: guide.href,
      badge: meta.badge,
    };
  });

  const models: IgModelConfig[] = getAllModelConfigs().map((model) => {
    const rolloverCandidate = `/guides/toyota-${model.slug}-2026-vs-2027`;
    const rolloverHref = existingPaths.has(rolloverCandidate) ? rolloverCandidate : undefined;
    const isLexus = model.name.toLowerCase().startsWith('lexus ');

    return {
      slug: model.slug,
      label: isLexus ? model.name : model.shortName,
      fullName: isLexus ? model.name : model.shortName,
      waitTimesHref: `/wait-times/${model.slug}`,
      rolloverHref,
      gearHref: resolveModelGearHref(model.slug, existingPaths),
      inventoryModelQuery: model.name,
    };
  });

  return (
    <Suspense fallback={<IgBioHubFallback />}>
      <IgBioHubClient
        initialMarket={market}
        latestGuides={latestGuides}
        models={models}
        popularityWeights={popularityWeights}
      />
    </Suspense>
  );
}
