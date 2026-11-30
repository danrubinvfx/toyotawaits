'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  ExternalLink,
  MapPin,
  ShieldCheck,
  TrendingUp,
  PlusCircle,
  Car,
} from 'lucide-react';
import type { CommunityRecord } from '@/lib/data/community-records';

export interface USModelOption {
  label: string;
  toyotaSlug: string;
  visorModel: string;
  aliases: string[];
}

export const US_MODEL_OPTIONS: USModelOption[] = [
  {
    label: 'RAV4',
    toyotaSlug: 'rav4',
    visorModel: 'RAV4',
    aliases: ['rav4', 'toyota-rav4'],
  },
  {
    label: 'RAV4 Hybrid',
    toyotaSlug: 'rav4hybrid',
    visorModel: 'RAV4 Hybrid',
    aliases: ['rav4-hybrid', 'rav4hybrid', 'rav4 hev'],
  },
  {
    label: 'RAV4 Plug-in Hybrid',
    toyotaSlug: 'rav4pluginhybrid',
    visorModel: 'RAV4 Plug-In Hybrid',
    aliases: ['rav4-plug-in-hybrid', 'rav4-phev', 'rav4-prime', 'rav4pluginhybrid', 'rav4 prime'],
  },
  {
    label: 'Sienna',
    toyotaSlug: 'sienna',
    visorModel: 'Sienna',
    aliases: ['sienna', 'toyota-sienna'],
  },
  {
    label: 'Grand Highlander',
    toyotaSlug: 'grandhighlander',
    visorModel: 'Grand Highlander',
    aliases: ['grand-highlander', 'grandhighlander', 'grand-highlander-hybrid'],
  },
  {
    label: '4Runner',
    toyotaSlug: '4runner',
    visorModel: '4Runner',
    aliases: ['4runner', '4-runner', 'toyota-4runner'],
  },
  {
    label: 'Tacoma',
    toyotaSlug: 'tacoma',
    visorModel: 'Tacoma',
    aliases: ['tacoma', 'toyota-tacoma'],
  },
  {
    label: 'Camry',
    toyotaSlug: 'camry',
    visorModel: 'Camry',
    aliases: ['camry', 'toyota-camry'],
  },
  {
    label: 'Corolla Cross',
    toyotaSlug: 'corollacross',
    visorModel: 'Corolla Cross',
    aliases: ['corolla-cross', 'corollacross', 'corolla-cross-hybrid'],
  },
  {
    label: 'Land Cruiser',
    toyotaSlug: 'landcruiser',
    visorModel: 'Land Cruiser',
    aliases: ['land-cruiser', 'landcruiser', 'toyota-land-cruiser'],
  },
  {
    label: 'Prius',
    toyotaSlug: 'prius',
    visorModel: 'Prius',
    aliases: ['prius', 'toyota-prius', 'prius-prime'],
  },
];

const US_STATE_CODES = new Set([
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY',
  'DC',
]);

export function resolveUSModelOption(raw?: string | null): USModelOption {
  if (!raw) return US_MODEL_OPTIONS[0];
  const normalized = raw.trim().toLowerCase();
  if (!normalized) return US_MODEL_OPTIONS[0];

  const exact = US_MODEL_OPTIONS.find(
    (opt) =>
      opt.label.toLowerCase() === normalized ||
      opt.toyotaSlug.toLowerCase() === normalized ||
      opt.visorModel.toLowerCase() === normalized ||
      opt.aliases.some((alias) => alias.toLowerCase() === normalized)
  );
  if (exact) return exact;

  const partial = US_MODEL_OPTIONS.find(
    (opt) =>
      normalized.includes(opt.toyotaSlug.toLowerCase()) ||
      opt.label.toLowerCase().includes(normalized)
  );
  return partial ?? US_MODEL_OPTIONS[0];
}

export function buildSmartPathUrl(toyotaSlug: string, zip: string): string {
  const base = `https://www.toyota.com/search-inventory/model/${toyotaSlug}/`;
  return /^\d{5}$/.test(zip) ? `${base}?zipcode=${zip}` : base;
}

export function buildVisorUrl(visorModel: string, zip: string): string {
  const base = `https://visor.vin/search/listings/Toyota/${encodeURIComponent(visorModel)}`;
  return /^\d{5}$/.test(zip) ? `${base}?zip=${zip}` : base;
}

function formatStageLabel(stage?: string, status?: string): string {
  const value = (stage || status || 'pending').toLowerCase();
  switch (value) {
    case 'delivered':
      return 'Delivered';
    case 'in_transit':
    case 'in transit':
      return 'In Transit';
    case 'allocation_confirmed':
    case 'allocated':
      return 'Allocation Confirmed';
    case 'built':
      return 'Built';
    case 'deposit_placed':
      return 'Deposit Placed';
    default:
      return 'In Queue';
  }
}

export interface USAllocationLauncherProps {
  initialModel?: string;
  initialZip?: string;
  usSubmissions?: CommunityRecord[];
}

export function USAllocationLauncher({
  initialModel,
  initialZip = '',
  usSubmissions = [],
}: USAllocationLauncherProps) {
  const searchParams = useSearchParams();
  const paramModel = searchParams?.get('model');
  const resolvedInitial = useMemo(
    () => resolveUSModelOption(initialModel || paramModel),
    [initialModel, paramModel]
  );

  const [selectedLabel, setSelectedLabel] = useState<string>(resolvedInitial.label);
  const [zip, setZip] = useState<string>(() =>
    initialZip.replace(/\D/g, '').slice(0, 5)
  );

  const selectedModel = useMemo(
    () => resolveUSModelOption(selectedLabel),
    [selectedLabel]
  );

  const isBlankZip = zip.length === 0;
  const isValidZip = /^\d{5}$/.test(zip);
  const isActionEnabled = isBlankZip || isValidZip;

  const smartPathUrl = buildSmartPathUrl(selectedModel.toyotaSlug, zip);
  const visorUrl = buildVisorUrl(selectedModel.visorModel, zip);

  const filteredUsLogs = useMemo(() => {
    return usSubmissions.filter((sub) => {
      const code = (sub.countryCode || sub.country_code || '').toUpperCase();
      const stateCode = (sub.state || sub.province || '').toUpperCase();
      return code === 'US' || US_STATE_CODES.has(stateCode);
    });
  }, [usSubmissions]);

  const displayedLogs = filteredUsLogs.slice(0, 12);

  return (
    <div data-testid="us-allocation-launcher" className="space-y-6">
      {/* ZIP-Code SmartPath & Visor Allocation Launcher Card */}
      <section
        aria-label="US Toyota Allocation and Markup Finder"
        className="rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-900 via-zinc-900/95 to-blue-950/30 p-5 sm:p-7 shadow-xl space-y-5"
      >
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-blue-300">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>US ZIP-Code Allocation Launcher</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Find Unreserved US Allocations &amp; Check Dealer Markups
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl leading-relaxed">
            Enter your 5-digit US ZIP code and choose a model to launch Toyota SmartPath live factory allocations or inspect dealer ADM markups on Visor.
          </p>
        </div>

        {/* Controls Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="us-zip-input"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-300"
            >
              5-Digit US ZIP Code
            </label>
            <input
              id="us-zip-input"
              data-testid="us-zip-input"
              type="text"
              inputMode="numeric"
              pattern="\d{5}"
              maxLength={5}
              value={zip}
              onChange={(e) => setZip(e.target.value.replace(/\D/g, '').slice(0, 5))}
              placeholder="98101"
              aria-describedby="us-zip-help"
              className="w-full h-11 rounded-xl border border-zinc-700 bg-zinc-950/90 px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <p
              id="us-zip-help"
              className={`text-[11px] ${
                zip.length > 0 && !isValidZip ? 'text-amber-400' : 'text-zinc-500'
              }`}
            >
              {zip.length > 0 && !isValidZip
                ? 'Enter a valid 5-digit US ZIP code (e.g. 98101) to continue.'
                : 'Leave blank to open the national root model search.'}
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="us-model-select"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-300"
            >
              Toyota Model
            </label>
            <select
              id="us-model-select"
              data-testid="us-model-select"
              value={selectedModel.label}
              onChange={(e) => setSelectedLabel(e.target.value)}
              className="w-full h-11 rounded-xl border border-zinc-700 bg-zinc-950/90 px-3.5 text-sm text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {US_MODEL_OPTIONS.map((opt) => (
                <option key={opt.label} value={opt.label}>
                  {opt.label}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-zinc-500">
              Pre-configured for Toyota SmartPath &amp; Visor VIN listings.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
          {isActionEnabled ? (
            <a
              href={smartPathUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="smartpath-cta-link"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 hover:bg-red-500 px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-lg transition-colors"
            >
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Search Toyota.com SmartPath Inventory ↗</span>
            </a>
          ) : (
            <button
              type="button"
              disabled
              data-testid="smartpath-cta-disabled"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600/40 px-5 py-3 text-xs sm:text-sm font-bold text-white/60 cursor-not-allowed"
            >
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Search Toyota.com SmartPath Inventory ↗</span>
            </button>
          )}

          {isActionEnabled ? (
            <a
              href={visorUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="visor-cta-link"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800/90 hover:bg-zinc-700 px-5 py-3 text-xs sm:text-sm font-semibold text-zinc-100 shadow transition-colors"
            >
              <TrendingUp className="h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
              <span>Check US Dealer Markups on Visor ↗</span>
            </a>
          ) : (
            <button
              type="button"
              disabled
              data-testid="visor-cta-disabled"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-5 py-3 text-xs sm:text-sm font-semibold text-zinc-500 cursor-not-allowed"
            >
              <TrendingUp className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Check US Dealer Markups on Visor ↗</span>
            </button>
          )}
        </div>

        {/* Helpful US Allocation Guidance Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-zinc-800/80 text-xs text-zinc-400">
          <div className="flex items-start gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong className="text-zinc-200">No-ADM Dealers:</strong> Filter Visor by price vs. MSRP to spot $0 markup dealers.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <Car className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong className="text-zinc-200">In-Transit VINs:</strong> SmartPath shows allocated builds before lot arrival.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <ExternalLink className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong className="text-zinc-200">Deposit Rules:</strong> Verify written refundability before placing a hold.
            </span>
          </div>
        </div>
      </section>

      {/* US Crowdsourced Allocation & Delivery Feed */}
      <section
        data-testid="us-crowdsourced-feed"
        aria-label="US Crowdsourced Allocation and Markup Feed"
        className="space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white">
              US Crowdsourced Allocation &amp; Markup Feed
            </h3>
            <p className="text-xs text-zinc-400">
              Recent buyer-reported US allocations, transit times, and Additional Dealer Markup (ADM) logs.
            </p>
          </div>
          <Link
            href="/submit"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-zinc-200 transition-colors"
          >
            <PlusCircle className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
            <span>Log Your Allocation</span>
          </Link>
        </div>

        {displayedLogs.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {displayedLogs.map((log) => {
              const stateCode = (log.state || log.province || 'US').toUpperCase();
              const adm = log.dealerMarkupAdm ?? log.dealer_markup_adm;
              const admLabel =
                log.pricing === 'at_msrp' || adm === 0
                  ? '$0 ADM (MSRP)'
                  : log.pricing === 'below_msrp'
                    ? 'Below MSRP'
                    : adm && adm > 0
                      ? `+$${adm.toLocaleString('en-US')} ADM`
                      : 'Above MSRP';

              const admBadgeClass =
                log.pricing === 'at_msrp' || adm === 0
                  ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                  : log.pricing === 'below_msrp'
                    ? 'bg-sky-500/10 text-sky-300 border-sky-500/30'
                    : 'bg-amber-500/10 text-amber-300 border-amber-500/30';

              return (
                <article
                  key={log.id}
                  data-testid="us-submission-card"
                  className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-white">
                        {log.modelYear} {log.model} {log.trim}
                      </div>
                      <div className="text-xs text-zinc-400">{log.powertrain}</div>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold shrink-0 ${admBadgeClass}`}
                    >
                      {admLabel}
                    </span>
                  </div>

                  <div className="text-xs text-zinc-300">
                    <span className="font-medium text-zinc-100">
                      {log.dealerName || log.dealershipName || 'US Toyota Dealer'}
                    </span>
                    {log.city ? ` • ${log.city}, ${stateCode}` : ` • ${stateCode}`}
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1 border-t border-zinc-800/80">
                    <span>{formatStageLabel(log.stage, log.status)}</span>
                    <span>
                      {log.waitDays != null
                        ? `${log.waitDays} days`
                        : log.orderDate
                          ? `Ordered ${log.orderDate}`
                          : 'Recent report'}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {filteredUsLogs.length < 3 && (
          <div
            data-testid="us-feed-empty-cta"
            className="rounded-xl border border-dashed border-zinc-700 bg-zinc-900/40 p-6 text-center space-y-3"
          >
            <p className="text-sm font-semibold text-zinc-200">
              Help grow the US Toyota Allocation &amp; Markup Tracker
            </p>
            <p className="text-xs text-zinc-400 max-w-lg mx-auto">
              Share your dealer&apos;s MSRP/ADM quote, allocation date, or transit timeline so other US buyers can spot fair-price dealerships.
            </p>
            <div>
              <Link
                href="/submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-500 hover:bg-blue-400 px-4 py-2 text-xs font-bold text-zinc-950 transition-colors"
              >
                <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Submit US Allocation Report</span>
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
