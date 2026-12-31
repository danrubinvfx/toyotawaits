import React, { Suspense } from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ShieldCheck } from 'lucide-react';
import { QuoteAuditorClient } from '@/components/compliance/QuoteAuditorClient';
import { DealerScorecard } from '@/components/transparency/DealerScorecard';
import { getDealerScorecards } from '@/lib/data/dealer-scorecard';
import {
  buildHostAwarePageMetadata,
  getRequestMarketMetadata,
} from '@/lib/seo/host-metadata';

export const dynamic = 'force-dynamic';
export const { instant } = { instant: false };

export async function generateMetadata(): Promise<Metadata> {
  return buildHostAwarePageMetadata({
    path: '/tools/quote-auditor',
    caTitle: 'Toyota Dealer Bill of Sale & Worksheet Parser (Canada) | AMVIC & OMVIC',
    caDescription:
      'Paste your Toyota dealership worksheet or bill of sale to flag doc fees, $800 block heaters, and unrequested add-ons before signing.',
    usTitle: 'Toyota Dealer Worksheet Parser & ADM Flag Checker (US) | Monroney & PIO',
    usDescription:
      'Paste your US Toyota dealership worksheet or bill of sale to flag Additional Dealer Markup (ADM), inflated doc fees, and unrequested PIO/DIO add-ons.',
    type: 'website',
  });
}

export default async function QuoteAuditorPage() {
  const [{ isUS }, dealerEntries] = await Promise.all([
    getRequestMarketMetadata('/tools/quote-auditor'),
    getDealerScorecards('CA'),
  ]);

  return (
    <Suspense fallback={<div className="min-h-screen bg-zinc-950" />}>
      <QuoteAuditorClient>
        <section
          aria-label="Full Reverse-OTD Calculator"
          className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/30 via-zinc-900/90 to-zinc-950 p-5 sm:p-6 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Primary Out-the-Door Math Tool
            </p>
            <h2 className="text-base sm:text-lg font-black tracking-tight text-white">
              Need to reverse-calculate a single Out-the-Door (OTD) quote?
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              Use our primary Full Reverse-OTD Calculator to strip provincial/state taxes, Freight/PDI, and doc fees from your total quoted price in seconds.
            </p>
          </div>
          <Link
            href="/otd"
            className="shrink-0 inline-flex items-center justify-center rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2.5 text-xs font-bold text-zinc-950 shadow-md transition-colors"
          >
            Full Reverse-OTD Calculator →
          </Link>
        </section>
        <section
          aria-label="Toyota ECP Extended Warranty Audit Benchmark"
          className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-950/30 via-zinc-900/90 to-zinc-950 p-5 sm:p-6 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-0.5 text-xs font-bold text-amber-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{isUS ? 'Toyota VSA Extended Warranty Benchmark' : 'ECP Extended Warranty Benchmark'}</span>
            </div>
            <h2 className="text-lg sm:text-xl font-black tracking-tight text-white">
              {isUS ? 'Flagged an Extended Warranty (VSA) on Your Quote?' : 'Flagged an ECP Extended Warranty on Your Quote?'}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              {isUS
                ? 'Before paying $2,400–$3,200 USD at the finance desk, compare Toyota’s factory 8-year/100,000-mile hybrid & 10-year/150,000-mile battery coverage against TFS VSA wholesale pricing ($1,300–$1,800 USD) and the 3-year/36,000-mile grace window.'
                : 'Before paying $2,800–$3,200 CAD at the finance desk, compare Toyota’s factory 8-year/160,000 km hybrid & 10-year/240,000 km battery coverage against ECP wholesale pricing ($1,900–$2,100 CAD) and the 31-day post-delivery rule.'}
            </p>
          </div>
          <Link
            href="/guides/toyota-ecp-warranty-guide"
            className="shrink-0 inline-flex items-center justify-center rounded-xl bg-amber-500 hover:bg-amber-400 px-4 py-2.5 text-xs font-bold text-zinc-950 shadow-md transition-colors"
          >
            Compare Toyota Warranty &amp; ECP Pricing →
          </Link>
        </section>
        <DealerScorecard entries={dealerEntries} />
      </QuoteAuditorClient>
    </Suspense>
  );
}
