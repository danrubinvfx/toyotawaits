import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { buildHostAwarePageMetadata, getRequestMarketMetadata } from '@/lib/seo/host-metadata';
import { IgBioHubClient } from '@/components/social/IgBioHubClient';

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
  const { market } = await getRequestMarketMetadata('/ig');

  return (
    <Suspense fallback={<IgBioHubFallback />}>
      <IgBioHubClient initialMarket={market} />
    </Suspense>
  );
}
