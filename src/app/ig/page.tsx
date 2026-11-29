import type { Metadata } from 'next';
import { buildHostAwarePageMetadata, getRequestMarketMetadata } from '@/lib/seo/host-metadata';
import { IgBioHubClient } from './IgBioHubClient';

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

export default async function IgBioLinksPage() {
  const { market } = await getRequestMarketMetadata('/ig');

  return <IgBioHubClient initialMarket={market} />;
}
