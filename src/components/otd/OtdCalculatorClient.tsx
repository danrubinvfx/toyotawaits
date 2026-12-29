'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  DollarSign,
  ExternalLink,
  Info,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  CANADIAN_PROVINCES_LIST,
  US_STATES_LIST,
  getDefaultRegion,
} from '@/lib/constants/regions';
import {
  getCanadianRate,
  getUsRate,
  type OtdMarket,
} from '@/lib/otd-rates';
import {
  calculateForwardOtd,
  calculateReverseOtd,
  getOtdModelBySlug,
  getOtdModels,
  type OtdVerdictTier,
} from '@/lib/otd-calculator';
import { getInsuranceAffiliateUrl } from '@/config/affiliates';
import { buildAmazonAffiliateUrl } from '@/utils/affiliate';
import { CalculatorToolSwitcher } from '@/components/navigation/CalculatorToolSwitcher';

type OtdMode = 'reverse' | 'forward';

interface CommunityBenchmark {
  count: number;
  threshold: number;
  averageOtd: number | null;
  averageImpliedSellingPrice: number | null;
}

export interface OtdCalculatorClientProps {
  defaultCountry?: OtdMarket;
  initialMarket?: OtdMarket;
  initialModelSlug?: string;
}

const DEFAULT_QUOTED_OTD: Record<OtdMarket, string> = {
  CA: '46500',
  US: '39500',
};

function formatMoney(amount: number, currency: 'CAD' | 'USD'): string {
  const abs = Math.abs(Math.round(amount));
  const sign = amount < 0 ? '-' : '';
  return `${sign}$${abs.toLocaleString('en-US')} ${currency}`;
}

function formatSignedVariance(amount: number, currency: 'CAD' | 'USD'): string {
  const abs = Math.abs(Math.round(amount));
  const sign = amount > 0 ? '+' : amount < 0 ? '-' : '';
  return `${sign}$${abs.toLocaleString('en-US')} ${currency}`;
}

function getVerdictStyle(verdict: OtdVerdictTier): {
  badge: string;
  border: string;
  bg: string;
  text: string;
} {
  switch (verdict) {
    case 'Below MSRP / Solid Deal':
      return {
        badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
        border: 'border-emerald-500/30',
        bg: 'bg-emerald-50/60 dark:bg-emerald-950/20',
        text: 'text-emerald-700 dark:text-emerald-300',
      };
    case 'Fair MSRP Baseline':
      return {
        badge: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
        border: 'border-sky-500/30',
        bg: 'bg-sky-50/60 dark:bg-sky-950/20',
        text: 'text-sky-700 dark:text-sky-300',
      };
    case 'Slight Markup':
      return {
        badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
        border: 'border-amber-500/30',
        bg: 'bg-amber-50/60 dark:bg-amber-950/20',
        text: 'text-amber-700 dark:text-amber-300',
      };
    case 'High Markup / Walk Away':
      return {
        badge: 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30',
        border: 'border-red-500/30',
        bg: 'bg-red-50/60 dark:bg-red-950/20',
        text: 'text-red-700 dark:text-red-300',
      };
  }
}

export function OtdCalculatorClient({
  defaultCountry,
  initialMarket,
  initialModelSlug = 'rav4',
}: OtdCalculatorClientProps) {
  const resolvedDefaultCountry: OtdMarket = defaultCountry ?? initialMarket ?? 'CA';
  const models = useMemo(() => getOtdModels(), []);
  const startingModel = useMemo(
    () => getOtdModelBySlug(initialModelSlug),
    [initialModelSlug]
  );

  const [market, setMarket] = useState<OtdMarket>(resolvedDefaultCountry);
  const [mode, setMode] = useState<OtdMode>('reverse');
  const [modelSlug, setModelSlug] = useState<string>(startingModel.slug);
  const [trimId, setTrimId] = useState<string>(startingModel.trims[0]?.id || '');
  const [regionCode, setRegionCode] = useState<string>(
    resolvedDefaultCountry === 'CA' ? 'ON' : 'TX'
  );

  // Reverse mode quoted OTD input
  const [quotedOtdInput, setQuotedOtdInput] = useState<string>(
    DEFAULT_QUOTED_OTD[resolvedDefaultCountry]
  );

  // Collapsible optional overrides
  const [overridesOpen, setOverridesOpen] = useState<boolean>(false);
  const [taxRateOverridePct, setTaxRateOverridePct] = useState<string>('');
  const [tradeInInput, setTradeInInput] = useState<string>('0');
  const [docFeeOverrideInput, setDocFeeOverrideInput] = useState<string>('');
  const [addOnsInput, setAddOnsInput] = useState<string>('0');
  const [includesExtendedWarranty, setIncludesExtendedWarranty] = useState<boolean>(false);

  // Community benchmark state
  const [community, setCommunity] = useState<CommunityBenchmark>({
    count: 0,
    threshold: 5,
    averageOtd: null,
    averageImpliedSellingPrice: null,
  });
  const [submitState, setSubmitState] = useState<'idle' | 'submitting' | 'submitted' | 'error'>('idle');

  const selectedModel = useMemo(
    () => models.find((m) => m.slug === modelSlug) || models[0],
    [models, modelSlug]
  );

  const visibleTrims = useMemo(
    () =>
      selectedModel.trims.filter(
        (t) => !t.markets || t.markets.includes(market)
      ),
    [selectedModel, market]
  );

  const selectedTrim = useMemo(
    () => visibleTrims.find((t) => t.id === trimId) || visibleTrims[0],
    [visibleTrims, trimId]
  );

  const regionsList = market === 'CA' ? CANADIAN_PROVINCES_LIST : US_STATES_LIST;
  const regionRateInfo = useMemo(
    () => (market === 'CA' ? getCanadianRate(regionCode) : getUsRate(regionCode)),
    [market, regionCode]
  );

  // Reset trim when model changes
  const handleModelChange = (nextSlug: string) => {
    const nextModel = getOtdModelBySlug(nextSlug);
    setModelSlug(nextModel.slug);
    setTrimId(nextModel.trims[0]?.id || '');
    setSubmitState('idle');
  };

  // Switch CA | US cleanly
  const handleMarketToggle = (nextMarket: OtdMarket) => {
    if (nextMarket === market) return;
    setMarket(nextMarket);
    setRegionCode(nextMarket === 'CA' ? 'ON' : getDefaultRegion('US'));
    setQuotedOtdInput(DEFAULT_QUOTED_OTD[nextMarket]);
    setTaxRateOverridePct('');
    setDocFeeOverrideInput('');
    setSubmitState('idle');
  };

  const parsedTaxOverride = useMemo(() => {
    const trimmed = taxRateOverridePct.trim();
    if (!trimmed) return null;
    const num = Number(trimmed);
    if (!Number.isFinite(num) || num < 0 || num > 30) return null;
    return num / 100;
  }, [taxRateOverridePct]);

  const parsedDocFeeOverride = useMemo(() => {
    const trimmed = docFeeOverrideInput.trim();
    if (!trimmed) return null;
    const num = Number(trimmed);
    if (!Number.isFinite(num) || num < 0) return null;
    return num;
  }, [docFeeOverrideInput]);

  const tradeInValue = useMemo(() => {
    const num = Number(tradeInInput);
    return Number.isFinite(num) && num > 0 ? num : 0;
  }, [tradeInInput]);

  const addOnsAmount = useMemo(() => {
    const num = Number(addOnsInput);
    return Number.isFinite(num) && num > 0 ? num : 0;
  }, [addOnsInput]);

  const activeMsrp = market === 'CA' ? selectedTrim.msrpCad : selectedTrim.msrpUsd;
  const activeFreightPdi =
    market === 'CA'
      ? selectedModel.freightPdiCad
      : (selectedTrim.destinationUsdOverride ?? selectedModel.destinationUsd);

  const forwardResult = useMemo(
    () =>
      calculateForwardOtd({
        market,
        regionCode,
        msrp: activeMsrp,
        freightPdi: activeFreightPdi,
        taxRateOverride: parsedTaxOverride,
        tradeInValue,
        docFeeOverride: parsedDocFeeOverride,
        addOnsAmount,
      }),
    [
      market,
      regionCode,
      activeMsrp,
      activeFreightPdi,
      parsedTaxOverride,
      tradeInValue,
      parsedDocFeeOverride,
      addOnsAmount,
    ]
  );

  const parsedQuotedOtd = useMemo(() => {
    const cleaned = Number(quotedOtdInput.replace(/[^0-9.]/g, ''));
    return Number.isFinite(cleaned) && cleaned > 0 ? cleaned : 0;
  }, [quotedOtdInput]);

  const reverseResult = useMemo(
    () =>
      calculateReverseOtd({
        market,
        regionCode,
        msrp: activeMsrp,
        freightPdi: activeFreightPdi,
        quotedOtd: parsedQuotedOtd,
        taxRateOverride: parsedTaxOverride,
        tradeInValue,
        docFeeOverride: parsedDocFeeOverride,
        addOnsAmount,
      }),
    [
      market,
      regionCode,
      activeMsrp,
      activeFreightPdi,
      parsedQuotedOtd,
      parsedTaxOverride,
      tradeInValue,
      parsedDocFeeOverride,
      addOnsAmount,
    ]
  );

  // Fetch community benchmark for model + region
  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      country: market,
      region: regionCode,
      model: selectedModel.name,
    });

    fetch(`/api/otd-quotes?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setCommunity({
          count: Number(data.count || 0),
          threshold: Number(data.threshold || 5),
          averageOtd: data.averageOtd ?? null,
          averageImpliedSellingPrice: data.averageImpliedSellingPrice ?? null,
        });
      })
      .catch(() => {
        // Non-blocking fallback
      });

    return () => {
      active = false;
    };
  }, [market, regionCode, selectedModel.name]);

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitState === 'submitting' || submitState === 'submitted') return;
    if (parsedQuotedOtd < 10000) return;

    setSubmitState('submitting');
    try {
      const res = await fetch('/api/otd-quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          country: market,
          region: regionCode,
          model: selectedModel.name,
          trim: selectedTrim.label,
          quoted_otd: Math.round(parsedQuotedOtd),
          selling_price_implied: Math.round(reverseResult.impliedSellingPrice),
          add_ons_flag: addOnsAmount > 0 || includesExtendedWarranty,
        }),
      });

      if (!res.ok) {
        setSubmitState('error');
        return;
      }

      setSubmitState('submitted');
      const params = new URLSearchParams({
        country: market,
        region: regionCode,
        model: selectedModel.name,
      });
      const refreshRes = await fetch(`/api/otd-quotes?${params.toString()}`);
      if (refreshRes.ok) {
        const data = await refreshRes.json();
        setCommunity({
          count: Number(data.count || 0),
          threshold: Number(data.threshold || 5),
          averageOtd: data.averageOtd ?? null,
          averageImpliedSellingPrice: data.averageImpliedSellingPrice ?? null,
        });
      }
    } catch {
      setSubmitState('error');
    }
  };

  const currency = market === 'CA' ? 'CAD' : 'USD';
  const verdictStyle = getVerdictStyle(reverseResult.verdict);
  const floorMatsUrl = buildAmazonAffiliateUrl({
    searchQuery: `${selectedModel.name} all weather floor mats`,
    market,
  });
  const insuranceUrl = getInsuranceAffiliateUrl(market === 'US' ? 'US' : regionCode);
  const isInsuranceExternal = insuranceUrl.startsWith('http');

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-4 sm:py-8 space-y-3 md:space-y-5">
      {/* Compact Header */}
      <header className="space-y-1.5 mb-2 md:mb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CalculatorToolSwitcher activeTool="otd" />
          <div className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
            <Scale className="h-3 w-3" />
            <span>Out-the-Door Sanity Check</span>
          </div>
        </div>
        <h1 className="text-xl sm:text-3xl font-black tracking-tight text-zinc-950 dark:text-zinc-50">
          Toyota Out-the-Door (OTD) Price Calculator
        </h1>
        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-snug max-w-2xl">
          Reverse-calculate a dealer quote to see the implied selling price before taxes and fees, or estimate your MSRP Out-the-Door baseline.
        </p>
      </header>

      {/* Single-Row Mode Tabs + Compact CA | US Toggle */}
      <div className="flex items-center gap-2">
        <div
          role="tablist"
          aria-label="Calculation mode"
          className="grid grid-cols-2 gap-1 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-900/70 p-1 flex-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'reverse'}
            data-testid="tab-reverse-otd"
            onClick={() => setMode('reverse')}
            className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs sm:text-sm font-bold transition-all ${
              mode === 'reverse'
                ? 'bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white shadow-xs border border-zinc-200/80 dark:border-zinc-800'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200'
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5 text-red-600 dark:text-red-400 shrink-0" />
            <span>Reverse OTD</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'forward'}
            data-testid="tab-forward-otd"
            onClick={() => setMode('forward')}
            className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs sm:text-sm font-bold transition-all ${
              mode === 'forward'
                ? 'bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white shadow-xs border border-zinc-200/80 dark:border-zinc-800'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200'
            }`}
          >
            <Calculator className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Forward Estimate</span>
          </button>
        </div>

        {/* Compact CA | US Toggle */}
        <div
          role="group"
          aria-label="Country selector"
          className="inline-flex shrink-0 items-center rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 p-1"
        >
          <button
            type="button"
            data-testid="market-toggle-ca"
            onClick={() => handleMarketToggle('CA')}
            className={`px-2.5 sm:px-3 py-2 rounded-lg text-xs font-bold transition-colors ${
              market === 'CA'
                ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            CA
          </button>
          <button
            type="button"
            data-testid="market-toggle-us"
            onClick={() => handleMarketToggle('US')}
            className={`px-2.5 sm:px-3 py-2 rounded-lg text-xs font-bold transition-colors ${
              market === 'US'
                ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            US
          </button>
        </div>
      </div>

      {/* Main Grid: Inputs Left, Results Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6 items-start">
        {/* Input Card */}
        <section className="lg:col-span-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4 md:p-6 shadow-xs space-y-3.5">
          <div className="space-y-3">
            {/* Model */}
            <div className="space-y-1.5">
              <label
                htmlFor="otd-model"
                className="block text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
              >
                Model
              </label>
              <select
                id="otd-model"
                value={selectedModel.slug}
                onChange={(e) => handleModelChange(e.target.value)}
                className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3.5 py-2.5 text-sm font-medium text-zinc-950 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                {models.map((m) => (
                  <option key={m.slug} value={m.slug}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Trim */}
            <div className="space-y-1.5">
              <label
                htmlFor="otd-trim"
                className="block text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
              >
                Trim &amp; Powertrain
              </label>
              <select
                id="otd-trim"
                value={selectedTrim.id}
                onChange={(e) => {
                  setTrimId(e.target.value);
                  setSubmitState('idle');
                }}
                className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 sm:px-3.5 py-2.5 text-xs sm:text-sm font-medium text-zinc-950 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                {visibleTrims.map((t) => {
                  const trimMsrp = market === 'CA' ? t.msrpCad : t.msrpUsd;
                  return (
                    <option key={t.id} value={t.id}>
                      {t.trimName} — ${trimMsrp.toLocaleString('en-US')} {currency}
                    </option>
                  );
                })}
              </select>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {selectedTrim.powertrain} · Base MSRP {formatMoney(activeMsrp, currency)}
              </p>
            </div>

            {/* Province / State */}
            <div className="space-y-1.5">
              <label
                htmlFor="otd-region"
                className="block text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
              >
                {market === 'CA' ? 'Province / Territory' : 'State / Jurisdiction'}
              </label>
              <select
                id="otd-region"
                value={regionCode}
                onChange={(e) => {
                  setRegionCode(e.target.value);
                  setSubmitState('idle');
                }}
                className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3.5 py-2.5 text-sm font-medium text-zinc-950 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                {regionsList.map((r) => (
                  <option key={r.code} value={r.code}>
                    {r.name} ({r.code})
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {regionRateInfo.taxLabel}
              </p>
            </div>

            {/* Quoted OTD Price (Reverse Mode Only) */}
            {mode === 'reverse' && (
              <div className="space-y-1.5 pt-1">
                <label
                  htmlFor="otd-quoted-price"
                  className="block text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400"
                >
                  Dealer&apos;s Quoted OTD Price ({currency})
                </label>
                <div className="relative">
                  <DollarSign className="h-4 w-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="otd-quoted-price"
                    type="number"
                    min={0}
                    step={100}
                    value={quotedOtdInput}
                    onChange={(e) => {
                      setQuotedOtdInput(e.target.value);
                      setSubmitState('idle');
                    }}
                    placeholder={market === 'CA' ? 'e.g. 46500' : 'e.g. 39500'}
                    className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 pl-9 pr-14 py-2.5 text-base font-bold font-mono text-zinc-950 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-400">
                    {currency}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Collapsible Optional Overrides */}
          <div className="border-t border-zinc-200 dark:border-zinc-800 pt-4">
            <button
              type="button"
              onClick={() => setOverridesOpen((prev) => !prev)}
              aria-expanded={overridesOpen}
              className="flex w-full items-center justify-between text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white"
            >
              <span>Optional Overrides (Tax, Trade-In, Doc Fee, Add-ons)</span>
              {overridesOpen ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>

            {overridesOpen && (
              <div className="mt-4 space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="otd-tax-override"
                      className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400"
                    >
                      Combined Tax Rate (%)
                    </label>
                    <input
                      id="otd-tax-override"
                      type="number"
                      min={0}
                      max={30}
                      step={0.01}
                      value={taxRateOverridePct}
                      onChange={(e) => setTaxRateOverridePct(e.target.value)}
                      placeholder={
                        market === 'CA'
                          ? `${(getCanadianRate(regionCode).taxRate * 100).toFixed(2)}`
                          : `${(getUsRate(regionCode).baseTaxRate * 100).toFixed(2)}`
                      }
                      className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-xs font-mono text-zinc-950 dark:text-zinc-50"
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="otd-doc-override"
                      className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400"
                    >
                      Custom Doc Fee ({currency})
                    </label>
                    <input
                      id="otd-doc-override"
                      type="number"
                      min={0}
                      step={25}
                      value={docFeeOverrideInput}
                      onChange={(e) => setDocFeeOverrideInput(e.target.value)}
                      placeholder={
                        market === 'CA'
                          ? `${getCanadianRate(regionCode).typicalDocFeeCad}`
                          : `${getUsRate(regionCode).typicalDocFeeUsd}`
                      }
                      className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-xs font-mono text-zinc-950 dark:text-zinc-50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="otd-trade-in"
                      className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400"
                    >
                      Trade-In Value ({currency})
                    </label>
                    <input
                      id="otd-trade-in"
                      type="number"
                      min={0}
                      step={500}
                      value={tradeInInput}
                      onChange={(e) => setTradeInInput(e.target.value)}
                      className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-xs font-mono text-zinc-950 dark:text-zinc-50"
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="otd-addons"
                      className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400"
                    >
                      Add-Ons / Warranty ({currency})
                    </label>
                    <input
                      id="otd-addons"
                      type="number"
                      min={0}
                      step={100}
                      value={addOnsInput}
                      onChange={(e) => setAddOnsInput(e.target.value)}
                      className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-xs font-mono text-zinc-950 dark:text-zinc-50"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={includesExtendedWarranty}
                    onChange={(e) => setIncludesExtendedWarranty(e.target.checked)}
                    className="rounded border-zinc-300 dark:border-zinc-700 text-red-600 focus:ring-red-500"
                  />
                  <span>Quote includes an extended warranty (ECP / VSA)</span>
                </label>

                {!regionRateInfo.tradeInTaxCredit && (
                  <p className="text-[11px] text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-lg px-2.5 py-1.5">
                    Note: {regionRateInfo.name} does not credit trade-in value against sales tax.
                  </p>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Results Column */}
        <section className="lg:col-span-7 space-y-5">
          {mode === 'reverse' ? (
            <div
              data-testid="reverse-otd-result"
              className={`rounded-2xl border ${verdictStyle.border} ${verdictStyle.bg} p-5 sm:p-6 shadow-xs space-y-5`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Reverse OTD Audit Verdict
                  </span>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span
                      data-testid="otd-verdict-badge"
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${verdictStyle.badge}`}
                    >
                      {reverseResult.verdict}
                    </span>
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Variance vs. MSRP + {market === 'CA' ? 'Freight/PDI' : 'Dest.'}
                  </span>
                  <p
                    data-testid="otd-variance"
                    className={`text-2xl sm:text-3xl font-black font-mono ${verdictStyle.text}`}
                  >
                    {formatSignedVariance(reverseResult.varianceVsMsrp, currency)}
                  </p>
                </div>
              </div>

              {/* Implied Selling Price Comparison Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950/80 p-3.5 space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                    Implied Selling Price
                  </span>
                  <p
                    data-testid="implied-selling-price"
                    className="text-lg font-black font-mono text-zinc-950 dark:text-zinc-50"
                  >
                    {formatMoney(reverseResult.impliedSellingPrice, currency)}
                  </p>
                  <p className="text-[11px] text-zinc-500">Before tax, doc &amp; gov fees</p>
                </div>
                <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950/80 p-3.5 space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                    MSRP + {market === 'CA' ? 'Freight/PDI' : 'Destination'}
                  </span>
                  <p className="text-lg font-black font-mono text-zinc-950 dark:text-zinc-50">
                    {formatMoney(reverseResult.msrpPlusFreight, currency)}
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    {formatMoney(reverseResult.msrp, currency)} + {formatMoney(reverseResult.freightPdi, currency)}
                  </p>
                </div>
                <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950/80 p-3.5 space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                    Estimated MSRP OTD (Baseline)
                  </span>
                  <p
                    data-testid="baseline-msrp-otd"
                    className="text-lg font-black font-mono text-emerald-700 dark:text-emerald-400"
                  >
                    {formatMoney(forwardResult.estimatedOtd, currency)}
                  </p>
                  <p className="text-[11px] text-zinc-500">Fair all-in target</p>
                </div>
              </div>

              {/* Reverse Strip Breakdown */}
              <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950/80 p-4 space-y-2 text-xs">
                <p className="font-bold uppercase tracking-wider text-zinc-500 text-[11px]">
                  How we stripped your {formatMoney(reverseResult.quotedOtd, currency)} quote
                </p>
                <div className="flex justify-between text-zinc-700 dark:text-zinc-300">
                  <span>Estimated Sales Tax ({(reverseResult.effectiveTaxRate * 100).toFixed(2)}%)</span>
                  <span className="font-mono">{formatMoney(reverseResult.impliedTaxAmount, currency)}</span>
                </div>
                {reverseResult.impliedDmvAdValoremFee > 0 && (
                  <div className="flex justify-between text-zinc-700 dark:text-zinc-300">
                    <span>State DMV / Privilege Fee ({(reverseResult.dmvAdValoremRate * 100).toFixed(2)}%)</span>
                    <span className="font-mono">{formatMoney(reverseResult.impliedDmvAdValoremFee, currency)}</span>
                  </div>
                )}
                {market === 'CA' && (
                  <div className="flex justify-between text-zinc-700 dark:text-zinc-300">
                    <span>A/C Excise, Tire &amp; Regulatory Levies</span>
                    <span className="font-mono">
                      {formatMoney(
                        reverseResult.acExciseUsed +
                          reverseResult.tireLevyUsed +
                          reverseResult.regulatoryLevyUsed,
                        currency
                      )}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-700 dark:text-zinc-300">
                  <span>{market === 'CA' ? 'Licensing / Plates' : 'Title & Registration'}</span>
                  <span className="font-mono">{formatMoney(reverseResult.licensingFeeUsed, currency)}</span>
                </div>
                <div className="flex justify-between text-zinc-700 dark:text-zinc-300">
                  <span>Dealer Doc Fee Assumed</span>
                  <span className="font-mono">{formatMoney(reverseResult.docFeeUsed, currency)}</span>
                </div>
                {reverseResult.addOnsUsed > 0 && (
                  <div className="flex justify-between text-zinc-700 dark:text-zinc-300">
                    <span>Optional Add-Ons / Warranty Entered</span>
                    <span className="font-mono">{formatMoney(reverseResult.addOnsUsed, currency)}</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div
              data-testid="forward-otd-result"
              className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 sm:p-6 shadow-xs space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Estimated MSRP OTD (Baseline)
                  </span>
                  <h2 className="text-lg font-bold text-zinc-950 dark:text-zinc-50">
                    {selectedModel.name} — {selectedTrim.trimName}
                  </h2>
                </div>
                <p
                  data-testid="forward-estimated-otd"
                  className="text-2xl sm:text-3xl font-black font-mono text-zinc-950 dark:text-zinc-50"
                >
                  {formatMoney(forwardResult.estimatedOtd, currency)}
                </p>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-zinc-700 dark:text-zinc-300">
                  <span>Factory MSRP</span>
                  <span className="font-mono font-semibold">{formatMoney(forwardResult.msrp, currency)}</span>
                </div>
                <div className="flex justify-between text-zinc-700 dark:text-zinc-300">
                  <span>{market === 'CA' ? 'Freight & PDI' : 'Destination & Delivery'}</span>
                  <span className="font-mono">+{formatMoney(forwardResult.freightPdi, currency)}</span>
                </div>
                {market === 'CA' && (
                  <>
                    <div className="flex justify-between text-zinc-700 dark:text-zinc-300">
                      <span>Federal A/C Excise &amp; Tire Levy</span>
                      <span className="font-mono">
                        +{formatMoney(forwardResult.acExcise + forwardResult.tireLevy, currency)}
                      </span>
                    </div>
                    {forwardResult.regulatoryLevy > 0 && (
                      <div className="flex justify-between text-zinc-700 dark:text-zinc-300">
                        <span>{forwardResult.regulatoryLevyName || 'Regulatory Levy'}</span>
                        <span className="font-mono">+{formatMoney(forwardResult.regulatoryLevy, currency)}</span>
                      </div>
                    )}
                  </>
                )}
                <div className="flex justify-between text-zinc-700 dark:text-zinc-300">
                  <span>Dealer Doc Fee</span>
                  <span className="font-mono">+{formatMoney(forwardResult.docFee, currency)}</span>
                </div>
                {forwardResult.addOnsAmount > 0 && (
                  <div className="flex justify-between text-zinc-700 dark:text-zinc-300">
                    <span>Add-Ons / Extended Warranty</span>
                    <span className="font-mono">+{formatMoney(forwardResult.addOnsAmount, currency)}</span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-700 dark:text-zinc-300">
                  <span>
                    Sales Tax ({(forwardResult.effectiveTaxRate * 100).toFixed(2)}% on {formatMoney(forwardResult.taxableBase, currency)})
                  </span>
                  <span className="font-mono">+{formatMoney(forwardResult.salesTax, currency)}</span>
                </div>
                {forwardResult.dmvAdValoremFee > 0 && (
                  <div className="flex justify-between text-zinc-700 dark:text-zinc-300">
                    <span>State DMV / Privilege Fee ({(forwardResult.dmvAdValoremRate * 100).toFixed(2)}%)</span>
                    <span className="font-mono">+{formatMoney(forwardResult.dmvAdValoremFee, currency)}</span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-700 dark:text-zinc-300">
                  <span>{market === 'CA' ? 'Licensing / Plates (Est.)' : 'Title & Registration (Est.)'}</span>
                  <span className="font-mono">+{formatMoney(forwardResult.licensingFee, currency)}</span>
                </div>
                {forwardResult.tradeInValue > 0 && (
                  <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                    <span>
                      Trade-In Credit ({forwardResult.tradeInTaxCredit ? 'Tax-Credited' : 'No Tax Credit'})
                    </span>
                    <span className="font-mono">-{formatMoney(forwardResult.tradeInValue, currency)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-zinc-200 dark:border-zinc-800 pt-3 font-black text-zinc-950 dark:text-zinc-50 text-base">
                  <span>Estimated MSRP OTD (Baseline)</span>
                  <span className="font-mono">{formatMoney(forwardResult.estimatedOtd, currency)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Jurisdiction Fee & Baseline Disclaimer Note */}
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 p-4 space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
            <div className="flex items-start gap-2">
              <Info className="h-4 w-4 text-zinc-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                  {regionRateInfo.name} Notes: {regionRateInfo.docFeeNote}
                </p>
                {regionRateInfo.specialFeeNote && <p>{regionRateInfo.specialFeeNote}</p>}
                <p>
                  All numbers above are Estimated MSRP OTD (Baseline) figures. Local county/city taxes, weight or EV registration surcharges, and dealer doc fees vary by ZIP or postal code.
                </p>
              </div>
            </div>
          </div>

          {/* High-Intent Ownership Callouts (Contextual & Clean) */}
          <div
            data-testid="otd-ownership-callouts"
            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4 sm:p-5 space-y-3"
          >
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Ownership &amp; Delivery-Day Checklists
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Skip dealer add-ons -> DIY floor mats */}
              <a
                href={floorMatsUrl}
                target="_blank"
                rel="sponsored noopener noreferrer nofollow"
                className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 px-3.5 py-3 text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:border-red-500/40 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-amber-500 shrink-0" />
                  <span>Skip dealer add-ons: DIY day-one floor mats</span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
              </a>

              {/* Insurance quote check CTA (swapped by CA | US) */}
              {isInsuranceExternal ? (
                <a
                  href={insuranceUrl}
                  target="_blank"
                  rel="sponsored noopener noreferrer nofollow"
                  data-testid="otd-insurance-cta"
                  className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 px-3.5 py-3 text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:border-sky-500/40 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-sky-500 shrink-0" />
                    <span>
                      {market === 'CA'
                        ? `Compare ${regionRateInfo.code} insurance quotes`
                        : 'Compare U.S. auto insurance quotes'}
                    </span>
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                </a>
              ) : (
                <Link
                  href={insuranceUrl}
                  data-testid="otd-insurance-cta"
                  className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 px-3.5 py-3 text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:border-sky-500/40 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-sky-500 shrink-0" />
                    <span>
                      {market === 'CA'
                        ? `Compare ${regionRateInfo.code} insurance quotes`
                        : 'Pre-delivery insurance & prep checklist'}
                    </span>
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                </Link>
              )}
            </div>

            {/* Extended warranty checked -> link to ECP Warranty Breakdown (CA) */}
            {(includesExtendedWarranty || addOnsAmount > 0) && (
              <Link
                href="/guides/toyota-ecp-warranty-guide"
                data-testid="otd-ecp-warranty-link"
                className="flex items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-3 text-xs font-semibold text-amber-800 dark:text-amber-200 hover:bg-amber-500/15 transition-colors"
              >
                <span>
                  {market === 'CA'
                    ? 'Comparing Toyota ECP Extended Warranty pricing? Read the Canadian ECP Breakdown'
                    : 'Comparing Extended Warranty (VSA) pricing? Read the Toyota Warranty Breakdown'}
                </span>
                <span className="font-bold shrink-0">View Guide →</span>
              </Link>
            )}
          </div>

          {/* Honest Crowdsourcing Layer */}
          <div
            data-testid="otd-community-benchmark"
            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-zinc-500" />
                <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">
                  Community Quote Benchmark ({regionRateInfo.name})
                </h3>
              </div>
              {community.count >= community.threshold && community.averageOtd !== null ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  Community Average: {formatMoney(community.averageOtd, currency)} ({community.count} quotes)
                </span>
              ) : (
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  Collecting {regionRateInfo.name} quotes to track real-world markups.
                </span>
              )}
            </div>

            {mode === 'reverse' && parsedQuotedOtd >= 10000 && (
              <form
                onSubmit={handleQuoteSubmit}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-zinc-200 dark:border-zinc-800 pt-4"
              >
                <p className="text-xs text-zinc-600 dark:text-zinc-300">
                  Help other {regionRateInfo.name} buyers benchmark real OTD quotes — save this quote anonymously (zero personal info stored).
                </p>
                {submitState === 'submitted' ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                    <CheckCircle2 className="h-4 w-4" />
                    Saved anonymously
                  </span>
                ) : (
                  <button
                    type="submit"
                    disabled={submitState === 'submitting'}
                    className="shrink-0 rounded-xl bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white px-4 py-2 text-xs font-bold text-white dark:text-zinc-950 transition-colors disabled:opacity-50"
                  >
                    {submitState === 'submitting' ? 'Saving...' : 'Save Quote Anonymously'}
                  </button>
                )}
              </form>
            )}
            {submitState === 'error' && (
              <p className="text-xs text-red-600 dark:text-red-400">
                Could not save quote right now. Please try again later.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
