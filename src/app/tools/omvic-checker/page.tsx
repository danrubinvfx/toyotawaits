import type { Metadata } from 'next';
import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';
import { OmvicPriceChecker } from '@/components/compliance/OmvicPriceChecker';
import {
  buildHostAwarePageMetadata,
  getRequestMarketMetadata,
} from '@/lib/seo/host-metadata';

export async function generateMetadata(): Promise<Metadata> {
  return buildHostAwarePageMetadata({
    path: '/tools/omvic-checker',
    caTitle: 'OMVIC All-In Price Checker & Dealer Quote Auditor | ToyotaWaits.ca',
    caDescription:
      'Audit your Ontario Toyota dealership quote against OMVIC All-In Price Advertising regulations (MVDA). Identify non-compliant admin fees, security etching, and mandatory add-ons.',
    usTitle: 'OMVIC All-In Price Checker (Ontario, Canada) | ToyotaWaits',
    usDescription:
      'Ontario OMVIC All-In Price Advertising quote checker. For US Monroney MSRP, PIO/DIO, and Additional Dealer Markup (ADM) audits, use our US Delivery Prep & Fee Auditor.',
    type: 'website',
    marketScope: 'CA',
  });
}

export default async function OmvicCheckerPage() {
  const { isUS } = await getRequestMarketMetadata('/tools/omvic-checker');

  return (
    <>
      {isUS && (
        <div
          role="region"
          aria-label="Canada-Specific Tool Notice"
          className="container mx-auto max-w-4xl px-4 sm:px-6 pt-6"
        >
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-200">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong>Ontario, Canada Regulatory Tool:</strong> OMVIC All-In Price Advertising rules apply specifically to Ontario, Canada dealerships. For US Monroney window sticker, PIO/DIO, and Additional Dealer Markup (ADM) checks, use our US Delivery Prep &amp; Fee Auditor.
              </p>
            </div>
            <Link
              href="/delivery-prep"
              className="shrink-0 inline-flex items-center justify-center rounded-lg bg-amber-500 hover:bg-amber-400 px-3.5 py-2 text-xs font-bold text-zinc-950 transition-colors"
            >
              Open US Delivery Prep →
            </Link>
          </div>
        </div>
      )}
      <OmvicPriceChecker />
    </>
  );
}
