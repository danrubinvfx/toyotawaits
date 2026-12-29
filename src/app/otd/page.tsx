import React from 'react';
import type { Metadata } from 'next';
import { OtdCalculatorClient } from '@/components/otd/OtdCalculatorClient';

export const metadata: Metadata = {
  title: '[2027] Toyota Out-the-Door (OTD) Price Calculator & Quote Audit | Canada & US',
  description:
    'Check if your Toyota dealer quote is fair. Reverse-calculate your OTD price against MSRP, Freight/PDI, doc fees, and provincial or state taxes.',
  alternates: {
    canonical: 'https://www.toyotawaits.ca/otd',
    languages: {
      'en-CA': 'https://www.toyotawaits.ca/otd',
      'en-US': 'https://www.toyotawaits.com/otd',
      'x-default': 'https://www.toyotawaits.ca/otd',
    },
  },
  openGraph: {
    title: '[2027] Toyota Out-the-Door (OTD) Price Calculator & Quote Audit | Canada & US',
    description:
      'Check if your Toyota dealer quote is fair. Reverse-calculate your OTD price against MSRP, Freight/PDI, doc fees, and provincial or state taxes.',
    url: 'https://www.toyotawaits.ca/otd',
    siteName: 'ToyotaWaits',
    type: 'website',
  },
};

export default async function OtdPage({
  searchParams,
}: {
  searchParams?: Promise<{ model?: string | string[]; market?: string | string[] }>;
}) {
  const resolved = searchParams ? await searchParams : {};
  const rawModel = Array.isArray(resolved.model) ? resolved.model[0] : resolved.model;
  const rawMarket = Array.isArray(resolved.market) ? resolved.market[0] : resolved.market;

  const initialModelSlug = rawModel ? rawModel.toLowerCase().trim() : 'rav4';
  const initialMarket = rawMarket?.toUpperCase() === 'US' ? 'US' : 'CA';

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <OtdCalculatorClient
        initialMarket={initialMarket}
        initialModelSlug={initialModelSlug}
      />
    </main>
  );
}
