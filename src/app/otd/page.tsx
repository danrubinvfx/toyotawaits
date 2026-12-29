import React from 'react';
import type { Metadata } from 'next';
import { OtdCalculatorClient } from '@/components/otd/OtdCalculatorClient';
import { getRequestMarketMetadata } from '@/lib/seo/host-metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { isUS, baseUrl, alternatesLanguages } = await getRequestMarketMetadata('/otd');
  const canonical = `${baseUrl}/otd`;

  return {
    title: '[2027] Toyota Out-the-Door (OTD) Price Calculator & Quote Audit | Canada & US',
    description:
      'Check if your Toyota dealer quote is fair. Reverse-calculate your OTD price against MSRP, Freight/PDI, doc fees, and provincial or state taxes.',
    alternates: {
      canonical,
      languages: alternatesLanguages,
    },
    openGraph: {
      title: '[2027] Toyota Out-the-Door (OTD) Price Calculator & Quote Audit | Canada & US',
      description:
        'Check if your Toyota dealer quote is fair. Reverse-calculate your OTD price against MSRP, Freight/PDI, doc fees, and provincial or state taxes.',
      url: canonical,
      siteName: 'ToyotaWaits',
      locale: isUS ? 'en_US' : 'en_CA',
      type: 'website',
    },
  };
}

export default async function OtdPage({
  searchParams,
}: {
  searchParams?: Promise<{ model?: string | string[]; market?: string | string[] }>;
}) {
  const [{ market: requestMarket }, resolved] = await Promise.all([
    getRequestMarketMetadata('/otd'),
    searchParams ? searchParams : Promise.resolve({} as { model?: string | string[]; market?: string | string[] }),
  ]);

  const rawModel = Array.isArray(resolved.model) ? resolved.model[0] : resolved.model;
  const rawMarket = Array.isArray(resolved.market) ? resolved.market[0] : resolved.market;

  const initialModelSlug = rawModel ? rawModel.toLowerCase().trim() : 'rav4';
  const defaultCountry =
    rawMarket?.toUpperCase() === 'US'
      ? 'US'
      : rawMarket?.toUpperCase() === 'CA'
        ? 'CA'
        : requestMarket;

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <OtdCalculatorClient
        defaultCountry={defaultCountry}
        initialModelSlug={initialModelSlug}
      />
    </main>
  );
}
