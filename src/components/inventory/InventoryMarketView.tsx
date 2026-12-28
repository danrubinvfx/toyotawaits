'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowLeft, Globe, Lock } from 'lucide-react';
import { useMarket } from '@/context/MarketContext';
import { InventoryExplorer } from '@/components/discovery/InventoryExplorer';
import { USAllocationLauncher } from '@/components/discovery/USAllocationLauncher';
import { UsInventoryNotice } from '@/components/inventory/UsInventoryNotice';
import type { VehicleListingCardProps } from '@/components/discovery/VehicleListingCard';
import type { CommunityRecord } from '@/lib/data/community-records';

export function InventoryLoadingSkeleton() {
  return (
    <div className="space-y-4 animate-pulse" data-testid="inventory-skeleton">
      <div className="h-12 rounded-xl bg-zinc-900/80 border border-zinc-800" />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-64 rounded-2xl bg-zinc-900/60 border border-zinc-800" />
        ))}
      </div>
    </div>
  );
}

export interface InventoryMarketViewProps {
  serverIsUS: boolean;
  initialModel?: string;
  initialZip: string;
  usSubmissions: CommunityRecord[];
  isCaFeatureEnabled: boolean;
  initialListings?: VehicleListingCardProps[];
  initialVins?: string[];
  totalFleetCount?: number;
}

export function InventoryMarketView({
  serverIsUS,
  initialModel,
  initialZip,
  usSubmissions,
  isCaFeatureEnabled,
  initialListings,
  initialVins,
  totalFleetCount,
}: InventoryMarketViewProps) {
  const { isUs: ctxIsUs, hasProvider } = useMarket();
  const isUS = hasProvider ? ctxIsUs : serverIsUS;

  if (isUS) {
    return (
      <main
        data-testid="inventory-page-main"
        className="min-h-screen bg-zinc-950 text-zinc-100 py-2 sm:py-5 px-2.5 sm:px-6 lg:px-8 pb-16 sm:pb-12 selection:bg-red-500 selection:text-white"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebPage',
              name: 'Live Toyota Allocation & In-Transit Inventory Finder (US)',
              url: 'https://www.toyotawaits.com/inventory',
              description:
                'Search live unreserved US Toyota allocations, in-transit VINs, and dealer markup reports by 5-digit ZIP code.',
            }),
          }}
        />
        <div className="max-w-7xl mx-auto space-y-4">
          <header className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 border-b border-zinc-800/80 pb-2 sm:pb-3">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-white transition shrink-0"
                aria-label="Back to wait-time tracker"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Back to Tracker</span>
                <span className="sm:hidden">Tracker</span>
              </Link>

              <span className="text-zinc-700 hidden sm:inline" aria-hidden="true">•</span>

              <h1 className="text-lg sm:text-xl md:text-2xl font-bold tracking-tight text-white leading-tight">
                Live US Toyota Allocation Finder
              </h1>

              <span
                data-testid="us-smartpath-badge"
                className="inline-flex items-center gap-1 text-[10px] sm:text-xs text-blue-300 bg-blue-950/50 border border-blue-800/50 px-2 py-0.5 rounded-full"
              >
                <Globe className="h-3 w-3 shrink-0 text-blue-400" aria-hidden="true" />
                <span>US SmartPath &amp; Visor</span>
              </span>
            </div>

            <span className="inline-flex items-center gap-1 rounded-full border border-zinc-800 bg-zinc-900/80 px-2 py-0.5 text-[11px] sm:text-xs font-medium text-zinc-400">
              United States (50 States)
            </span>
          </header>

          <Suspense fallback={<InventoryLoadingSkeleton />}>
            <USAllocationLauncher
              initialModel={initialModel}
              initialZip={initialZip}
              usSubmissions={usSubmissions}
            />
          </Suspense>

          <footer className="mt-8 pt-4 border-t border-zinc-800/80 text-[11px] text-zinc-500 space-y-1.5">
            <p>
              <strong>Epistemic Honesty Guarantee:</strong> ToyotaWaits.com is an independent community tracker. We do not sell vehicles, receive allocation kickbacks, or synthesize unconfirmed vehicle data.
            </p>
            <p>
              Zero-PII US Automotive Analytics &bull; Inquiries:{' '}
              <a href="mailto:support@toyotawaits.com" className="underline hover:text-zinc-300">
                support@toyotawaits.com
              </a>
            </p>
          </footer>
        </div>
      </main>
    );
  }

  if (!isCaFeatureEnabled) {
    return (
      <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4">
        <div
          data-testid="inventory-disabled-screen"
          className="max-w-md w-full rounded-2xl border border-zinc-800 bg-zinc-900/90 p-8 text-center space-y-4 shadow-xl backdrop-blur-md"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-950/80 text-amber-400 border border-amber-900/60">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            Inventory Discovery (Private Pilot)
          </h1>
          <p className="text-xs text-zinc-400 leading-relaxed">
            The ToyotaWaits.ca public inventory explorer is currently in private trial mode under Master Plan V3.2. Automated polite sweeps are validating dealer endpoints.
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to Wait Time Tracker</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main
      data-testid="inventory-page-main"
      className="min-h-screen bg-zinc-950 text-zinc-100 py-2 sm:py-5 px-2.5 sm:px-6 lg:px-8 pb-16 sm:pb-12 selection:bg-red-500 selection:text-white"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'AutoDealer',
            name: 'Toyota Public Inventory Explorer',
            url: 'https://www.toyotawaits.ca/inventory',
            description:
              'Explore 140+ observed Toyota vehicles across Vancouver, Surrey, and Pitt Meadows dealership feeds. Find in-transit and lot-ready units to skip the wait.',
          }),
        }}
      />
      <div className="max-w-7xl mx-auto space-y-2 sm:space-y-4">
        <header className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 border-b border-zinc-800/80 pb-2 sm:pb-3">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-white transition shrink-0"
              aria-label="Back to wait-time tracker"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Back to Tracker</span>
              <span className="sm:hidden">Tracker</span>
            </Link>

            <span className="text-zinc-700 hidden sm:inline" aria-hidden="true">•</span>

            <h1 className="text-lg sm:text-xl md:text-2xl font-bold tracking-tight text-white leading-tight">
              Toyota Public Inventory
            </h1>

            <span
              data-testid="unconfirmed-feed-badge"
              className="inline-flex items-center gap-1 text-[10px] sm:text-xs text-amber-400/90 bg-amber-950/40 border border-amber-800/40 px-2 py-0.5 rounded-full"
            >
              <AlertTriangle className="h-3 w-3 shrink-0 text-amber-400" aria-hidden="true" />
              <span>Unconfirmed Dealer Feed</span>
            </span>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full border border-zinc-800 bg-zinc-900/80 px-2 py-0.5 text-[11px] sm:text-xs font-medium text-zinc-400">
            BC &amp; ON Fleet (30 Dealers)
          </span>
        </header>

        <UsInventoryNotice />

        <Suspense fallback={<InventoryLoadingSkeleton />}>
          <InventoryExplorer
            initialListings={initialListings}
            initialModel={initialModel}
            initialVins={initialVins}
            totalFleetCount={totalFleetCount}
          />
        </Suspense>

        <footer className="mt-8 pt-4 border-t border-zinc-800/80 text-[11px] text-zinc-500 space-y-1.5">
          <p>
            <strong>Epistemic Honesty Guarantee:</strong> ToyotaWaits.ca is an independent community tracker. We do not sell vehicles, receive allocation kickbacks, or synthesize unconfirmed vehicle data.
          </p>
          <p>
            Zero-PII Canadian Automotive Analytics &bull; Inquiries:{' '}
            <a href="mailto:support@toyotawaits.ca" className="underline hover:text-zinc-300">
              support@toyotawaits.ca
            </a>
          </p>
        </footer>
      </div>
    </main>
  );
}
