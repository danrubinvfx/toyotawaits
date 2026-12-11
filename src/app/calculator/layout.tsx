import React from 'react';
import { CalculatorProvider } from '@/context/CalculatorContext';
import { getRequestMarketMetadata } from '@/lib/seo/host-metadata';

export default async function CalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isUS, baseUrl } = await getRequestMarketMetadata('/calculator');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: isUS
      ? 'ToyotaWaits US Vehicle Energy Savings & Payback Calculator'
      : 'ToyotaWaits Canadian Vehicle Energy Savings & Payback Calculator',
    url: `${baseUrl}/calculator`,
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'All',
    browserRequirements: 'Requires JavaScript and HTML5 support',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: isUS ? 'USD' : 'CAD',
    },
    description: isUS
      ? 'Calculate real-world US fuel and electricity savings comparing Hybrid (HEV), Plug-in Hybrid (PHEV), and Gas vehicles with verified EPA ratings in MPG and USD.'
      : 'Calculate real-world Canadian fuel and electricity savings comparing Hybrid (HEV), Plug-in Hybrid (PHEV), and Gas vehicles with verified NRCan ratings and delivery wait times.',
  };

  return (
    <CalculatorProvider>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </CalculatorProvider>
  );
}
