import React from 'react';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { InventoryMarketView, InventoryLoadingSkeleton } from '@/components/inventory/InventoryMarketView';
import { getRequestMarketMetadata } from '@/lib/seo/host-metadata';
import { getCommunitySubmissions } from '@/lib/db/submissions';
import type { CommunityRecord } from '@/lib/data/community-records';

export { InventoryLoadingSkeleton };

export const dynamic = 'force-dynamic';
export const { instant } = { instant: false };
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  const { isUS, baseUrl, alternatesLanguages } = await getRequestMarketMetadata('/inventory');

  if (isUS) {
    const title = 'Live Toyota Allocation & In-Transit Inventory Finder (US) | ToyotaWaits';
    const description =
      'Search live unreserved US Toyota allocations, in-transit VINs, and dealer markup reports by 5-digit ZIP code.';
    const canonical = `${baseUrl}/inventory`;

    return {
      metadataBase: new URL(baseUrl),
      title,
      description,
      keywords: [
        'toyota inventory tracker',
        'toyota incoming allocations',
        'toyota hybrid inventory',
        'toyota in transit',
        'toyota dealer allocation tracker',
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
    metadataBase: new URL('https://www.toyotawaits.ca'),
    title: 'In-Stock & Incoming Toyota Allocations Canada — Live Dealer Inventory Tracker | ToyotaWaits',
    description:
      'Search live incoming and on-lot Toyota hybrid and PHEV allocations across BC, Ontario, and Alberta dealerships before they sell.',
    keywords: [
      'toyota inventory vancouver',
      'toyota inventory bc',
      'toyota lower mainland inventory',
      'toyota in transit vancouver',
      'surrey toyota inventory',
      'pitt meadows toyota inventory',
      'skip the wait toyota canada',
    ],
    alternates: {
      canonical: 'https://www.toyotawaits.ca/inventory',
      languages: alternatesLanguages,
    },
    openGraph: {
      title: 'In-Stock & Incoming Toyota Allocations Canada — Live Dealer Inventory Tracker | ToyotaWaits',
      description:
        'Search live incoming and on-lot Toyota hybrid and PHEV allocations across BC, Ontario, and Alberta dealerships before they sell.',
      url: 'https://www.toyotawaits.ca/inventory',
      siteName: 'ToyotaWaits',
      locale: 'en_CA',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: 'In-Stock & Incoming Toyota Allocations Canada — Live Dealer Inventory Tracker | ToyotaWaits',
      description:
        'Search live incoming and on-lot Toyota hybrid and PHEV allocations across BC, Ontario, and Alberta dealerships before they sell.',
    },
  };
}

import { VehicleListingCardProps } from '@/components/discovery/VehicleListingCard';

export interface InventoryPageProps {
  searchParams?:
    | Promise<{ [key: string]: string | string[] | undefined }>
    | { [key: string]: string | string[] | undefined };
  initialListings?: VehicleListingCardProps[];
  totalFleetCount?: number;
  totalCount?: number;
}

type SearchParamsRecord = { [key: string]: string | string[] | undefined };
type SearchParamsPromiseLike = Promise<SearchParamsRecord> & {
  value?: SearchParamsRecord;
  _value?: SearchParamsRecord;
};

function useSearchParamsRecord(
  searchParams?: Promise<SearchParamsRecord> | SearchParamsRecord
): SearchParamsRecord {
  if (!searchParams) return {};
  if (typeof (searchParams as any).then === 'function') {
    const candidate = searchParams as SearchParamsPromiseLike;
    const maybeObj = candidate.value ?? candidate._value;
    if (maybeObj) return maybeObj;
    return React.use(searchParams as Promise<SearchParamsRecord>);
  }
  return searchParams as SearchParamsRecord;
}

function parsePreviewParam(
  searchParams?: Promise<SearchParamsRecord> | SearchParamsRecord
): boolean {
  if (!searchParams) return false;
  const candidate = searchParams as SearchParamsPromiseLike & SearchParamsRecord;
  if (typeof candidate.then !== 'function') {
    return (
      candidate.preview === 'true' ||
      (Array.isArray(candidate.preview) && candidate.preview.includes('true'))
    );
  }
  const maybeObj = candidate.value ?? candidate._value;
  if (maybeObj) {
    return (
      maybeObj.preview === 'true' ||
      (Array.isArray(maybeObj.preview) && maybeObj.preview.includes('true'))
    );
  }
  return false;
}

function parseModelParam(
  searchParams?: Promise<SearchParamsRecord> | SearchParamsRecord
): string | undefined {
  if (!searchParams) return undefined;
  const candidate = searchParams as SearchParamsPromiseLike & SearchParamsRecord;
  if (typeof candidate.then !== 'function') {
    if (typeof candidate.model === 'string') return candidate.model;
    if (Array.isArray(candidate.model) && candidate.model.length > 0) return candidate.model[0];
  }
  const maybeObj = candidate.value ?? candidate._value;
  if (maybeObj) {
    if (typeof maybeObj.model === 'string') return maybeObj.model;
    if (Array.isArray(maybeObj.model) && maybeObj.model.length > 0) return maybeObj.model[0];
  }
  return undefined;
}

function parseVinsParam(
  searchParams?: Promise<SearchParamsRecord> | SearchParamsRecord
): string[] {
  if (!searchParams) return [];
  const candidate = searchParams as SearchParamsPromiseLike & SearchParamsRecord;
  let raw: string | string[] | undefined;
  if (typeof candidate.then !== 'function') {
    raw = candidate.vins || candidate.vin;
  } else {
    const maybeObj = candidate.value ?? candidate._value;
    raw = maybeObj?.vins || maybeObj?.vin;
  }
  if (typeof raw === 'string') {
    return raw.split(',').map((v) => v.trim()).filter(Boolean);
  }
  if (Array.isArray(raw)) {
    return raw.flatMap((r) => r.split(',')).map((v) => v.trim()).filter(Boolean);
  }
  return [];
}

export default async function InventoryPage({
  searchParams,
  initialListings,
  totalFleetCount,
  totalCount,
}: InventoryPageProps = {}) {
  const [{ isUS: hostIsUS }, resolved] = await Promise.all([
    getRequestMarketMetadata('/inventory'),
    searchParams ? Promise.resolve(searchParams) : Promise.resolve({} as SearchParamsRecord),
  ]);

  let cookieMarket: string | undefined;
  try {
    const cookieStore = await cookies();
    cookieMarket = cookieStore.get('toyotawaits_market')?.value?.toUpperCase();
  } catch {
    // Ignore when called outside Next.js request context (e.g. unit tests)
  }

  const rawMarketParam =
    typeof resolved.market === 'string'
      ? resolved.market.toUpperCase()
      : Array.isArray(resolved.market) && resolved.market.length > 0
        ? resolved.market[0].toUpperCase()
        : undefined;

  const isUS =
    rawMarketParam === 'US'
      ? true
      : rawMarketParam === 'CA'
        ? false
        : cookieMarket === 'US'
          ? true
          : cookieMarket === 'CA'
            ? false
            : hostIsUS;

  const rawModel =
    typeof resolved.model === 'string'
      ? resolved.model
      : Array.isArray(resolved.model) && resolved.model.length > 0
        ? resolved.model[0]
        : parseModelParam(searchParams);

  const initialModel = rawModel?.trim() || undefined;

  const rawZip =
    typeof resolved.zip === 'string'
      ? resolved.zip
      : Array.isArray(resolved.zip) && resolved.zip.length > 0
        ? resolved.zip[0]
        : undefined;
  const initialZip = rawZip?.trim() || '';

  let usSubmissions: CommunityRecord[] = [];
  try {
    const fetched = await getCommunitySubmissions('US', {
      revalidate: 3600,
      tags: ['submissions', 'benchmarks'],
      limit: 25,
    });
    usSubmissions = Array.isArray(fetched) ? fetched : [];
  } catch {
    usSubmissions = [];
  }

  // Extract preview query parameter and initial model filter from searchParams
  const isPreviewParam =
    resolved.preview === 'true' ||
    (Array.isArray(resolved.preview) && resolved.preview.includes('true')) ||
    parsePreviewParam(searchParams);

  const rawVins = resolved.vins || resolved.vin;
  const initialVins =
    (typeof rawVins === 'string'
      ? rawVins.split(',').map((v) => v.trim()).filter(Boolean)
      : Array.isArray(rawVins)
        ? rawVins.flatMap((r) => r.split(',')).map((v) => v.trim()).filter(Boolean)
        : undefined) || parseVinsParam(searchParams);

  // Feature Flag: Enable if explicitly configured, running in Vercel preview, or preview query override is present
  const isFeatureEnabled =
    process.env.NEXT_PUBLIC_ENABLE_INVENTORY_DISCOVERY === 'true' ||
    process.env.ENABLE_INVENTORY_DISCOVERY === 'true' ||
    process.env.VERCEL_ENV === 'preview' ||
    process.env.NEXT_PUBLIC_VERCEL_ENV === 'preview' ||
    isPreviewParam;

  return (
    <InventoryMarketView
      serverIsUS={isUS}
      initialModel={initialModel}
      initialZip={initialZip}
      usSubmissions={usSubmissions}
      isCaFeatureEnabled={isFeatureEnabled}
      initialListings={initialListings}
      initialVins={initialVins}
      totalFleetCount={totalFleetCount ?? totalCount}
    />
  );
}
