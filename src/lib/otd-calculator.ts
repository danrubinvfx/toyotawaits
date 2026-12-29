/**
 * src/lib/otd-calculator.ts
 *
 * Deterministic Forward & Reverse Out-the-Door (OTD) Price Engine.
 * Reuses MSRP, Freight/PDI, Destination, and Catalog data from existing repo modules
 * without duplicating conflicting MSRP constants.
 */

import { CANADIAN_VEHICLE_CATALOG } from '@/lib/data/vehicles';
import { MODEL_REGISTRY } from '@/lib/data/model-registry';
import { CALCULATOR_VEHICLE_CATALOG } from '@/data/calculator/vehicle-catalog';
import {
  getDefaultFreightPdiCad,
  getDefaultDestinationUsd,
} from '@/components/seo/ModelOtdPricingSection';
import {
  getCanadianRate,
  getUsRate,
  type OtdMarket,
} from '@/lib/otd-rates';

export interface OtdTrimOption {
  id: string;
  label: string;
  powertrain: string;
  trimName: string;
  msrpCad: number;
  msrpUsd: number;
  markets?: OtdMarket[];
  destinationUsdOverride?: number;
}

export interface OtdModelOption {
  slug: string;
  name: string;
  make: 'Toyota' | 'Lexus';
  freightPdiCad: number;
  destinationUsd: number;
  trims: OtdTrimOption[];
}

export interface ForwardOtdInput {
  market: OtdMarket;
  regionCode: string;
  msrp: number;
  freightPdi: number;
  taxRateOverride?: number | null; // Decimal (e.g. 0.0825 for 8.25%)
  tradeInValue?: number;
  docFeeOverride?: number | null;
  addOnsAmount?: number;
}

export interface ForwardOtdResult {
  market: OtdMarket;
  regionCode: string;
  regionName: string;
  currency: 'CAD' | 'USD';
  msrp: number;
  freightPdi: number;
  acExcise: number;
  tireLevy: number;
  regulatoryLevy: number;
  regulatoryLevyName: string | null;
  docFee: number;
  docFeeNote: string;
  addOnsAmount: number;
  licensingFee: number;
  dmvAdValoremFee: number;
  dmvAdValoremRate: number;
  tradeInValue: number;
  tradeInTaxCredit: boolean;
  effectiveTaxRate: number;
  taxLabel: string;
  taxableBase: number;
  salesTax: number;
  totalBeforeTradeIn: number;
  estimatedOtd: number;
  specialFeeNote: string | null;
}

export interface ReverseOtdInput {
  market: OtdMarket;
  regionCode: string;
  msrp: number;
  freightPdi: number;
  quotedOtd: number;
  taxRateOverride?: number | null; // Decimal (e.g. 0.0825 for 8.25%)
  tradeInValue?: number;
  docFeeOverride?: number | null;
  addOnsAmount?: number;
}

export type OtdVerdictTier =
  | 'Below MSRP / Solid Deal'
  | 'Fair MSRP Baseline'
  | 'Slight Markup'
  | 'High Markup / Walk Away';

export interface ReverseOtdResult {
  market: OtdMarket;
  regionCode: string;
  regionName: string;
  currency: 'CAD' | 'USD';
  quotedOtd: number;
  msrp: number;
  freightPdi: number;
  msrpPlusFreight: number;
  impliedSellingPrice: number;
  varianceVsMsrp: number;
  verdict: OtdVerdictTier;
  impliedTaxAmount: number;
  impliedDmvAdValoremFee: number;
  docFeeUsed: number;
  licensingFeeUsed: number;
  acExciseUsed: number;
  tireLevyUsed: number;
  regulatoryLevyUsed: number;
  addOnsUsed: number;
  effectiveTaxRate: number;
  dmvAdValoremRate: number;
  tradeInValue: number;
  tradeInTaxCredit: boolean;
  taxLabel: string;
  specialFeeNote: string | null;
  docFeeNote: string;
}

/**
 * Derives US MSRP for a trim using existing MODEL_REGISTRY and CALCULATOR_VEHICLE_CATALOG
 * ratios when an explicit USD trim MSRP is not stored in CANADIAN_VEHICLE_CATALOG.
 */
function resolveTrimMsrpUsd(modelSlug: string, trimMsrpCad: number, isFirstTrim: boolean): number {
  const registry = MODEL_REGISTRY[modelSlug];
  if (isFirstTrim && registry?.startingMsrpUsd) {
    return registry.startingMsrpUsd;
  }

  const calcEntry = CALCULATOR_VEHICLE_CATALOG.find(
    (entry) =>
      entry.model.toLowerCase().replace(/\s+/g, '-') === modelSlug ||
      (modelSlug === 'lexus-gx550' && entry.model === 'GX') ||
      (modelSlug === 'lexus-tx' && entry.model === 'TX') ||
      (modelSlug === 'lexus-nx' && entry.model === 'NX') ||
      (modelSlug === 'lexus-rx' && entry.model === 'RX')
  );

  let ratio = 0.85;
  if (registry?.startingMsrpCad && registry?.startingMsrpUsd) {
    ratio = registry.startingMsrpUsd / registry.startingMsrpCad;
  } else if (calcEntry?.baseMsrpCad && calcEntry?.baseMsrpUsd) {
    if (isFirstTrim) {
      return calcEntry.baseMsrpUsd;
    }
    ratio = calcEntry.baseMsrpUsd / calcEntry.baseMsrpCad;
  }

  return Math.round((trimMsrpCad * ratio) / 50) * 50;
}

let cachedOtdModels: OtdModelOption[] | null = null;

/**
 * Returns the canonical list of Toyota & Lexus models and trims for the OTD calculator,
 * sourced directly from CANADIAN_VEHICLE_CATALOG + MODEL_REGISTRY + CALCULATOR_VEHICLE_CATALOG.
 */
export function getOtdModels(): OtdModelOption[] {
  if (cachedOtdModels) {
    return cachedOtdModels;
  }

  cachedOtdModels = CANADIAN_VEHICLE_CATALOG.map((model) => {
    const trims: OtdTrimOption[] = [];
    let trimIndex = 0;

    for (const pt of model.powertrains) {
      for (const trim of pt.trims) {
        trims.push({
          id: trim.id,
          label: `${pt.name} — ${trim.name}`,
          powertrain: pt.name,
          trimName: trim.name,
          msrpCad: trim.msrpCad,
          msrpUsd: resolveTrimMsrpUsd(model.slug, trim.msrpCad, trimIndex === 0),
          markets: ['CA', 'US'],
        });
        trimIndex += 1;
      }
    }

    // US-only trims not present in CANADIAN_VEHICLE_CATALOG
    if (model.slug === 'sienna') {
      const woodlandTrim: OtdTrimOption = {
        id: 'us-sienna-woodland-awd',
        label: 'Hybrid (HEV) — Woodland Edition AWD (7-Passenger)',
        powertrain: 'Hybrid (HEV)',
        trimName: 'Woodland Edition AWD (7-Passenger)',
        msrpCad: 0,
        msrpUsd: 53000,
        markets: ['US'],
        destinationUsdOverride: 1595,
      };
      // Insert Woodland Edition AWD after XLE and before XSE, matching Toyota US lineup order
      const xleIdx = trims.findIndex((t) => t.trimName.startsWith('XLE'));
      if (xleIdx >= 0) {
        trims.splice(xleIdx + 1, 0, woodlandTrim);
      } else {
        trims.push(woodlandTrim);
      }
    }

    const displayName =
      model.make === 'Lexus' || model.name.toLowerCase().startsWith('lexus')
        ? model.name
        : `Toyota ${model.name}`;

    return {
      slug: model.slug,
      name: displayName,
      make: model.make === 'Lexus' ? 'Lexus' : 'Toyota',
      freightPdiCad: getDefaultFreightPdiCad(model.slug),
      destinationUsd: getDefaultDestinationUsd(model.slug),
      trims,
    };
  });

  return cachedOtdModels;
}

export function getOtdModelBySlug(slug: string): OtdModelOption {
  const models = getOtdModels();
  return models.find((m) => m.slug === slug) || models[0];
}

function resolveRegionParameters(
  market: OtdMarket,
  regionCode: string,
  taxRateOverride?: number | null,
  docFeeOverride?: number | null
) {
  if (market === 'CA') {
    const rate = getCanadianRate(regionCode);
    const effectiveTaxRate =
      typeof taxRateOverride === 'number' && Number.isFinite(taxRateOverride) && taxRateOverride >= 0
        ? taxRateOverride
        : rate.taxRate;
    const docFee =
      typeof docFeeOverride === 'number' && Number.isFinite(docFeeOverride) && docFeeOverride >= 0
        ? docFeeOverride
        : rate.typicalDocFeeCad;

    return {
      regionCode: rate.code,
      regionName: rate.name,
      currency: 'CAD' as const,
      effectiveTaxRate,
      dmvAdValoremRate: 0,
      taxLabel: rate.taxLabel,
      acExcise: rate.acExciseCad,
      tireLevy: rate.tireLevyCad,
      regulatoryLevy: rate.regulatoryLevyCad,
      regulatoryLevyName: rate.regulatoryLevyName,
      docFee,
      docFeeNote: rate.docFeeNote,
      licensingFee: rate.typicalLicensingCad,
      tradeInTaxCredit: rate.tradeInTaxCredit,
      specialFeeNote: rate.specialFeeNote,
    };
  }

  const rate = getUsRate(regionCode);
  const effectiveTaxRate =
    typeof taxRateOverride === 'number' && Number.isFinite(taxRateOverride) && taxRateOverride >= 0
      ? taxRateOverride
      : rate.baseTaxRate;
  const docFee =
    typeof docFeeOverride === 'number' && Number.isFinite(docFeeOverride) && docFeeOverride >= 0
      ? docFeeOverride
      : rate.typicalDocFeeUsd;

  return {
    regionCode: rate.code,
    regionName: rate.name,
    currency: 'USD' as const,
    effectiveTaxRate,
    dmvAdValoremRate: rate.dmvAdValoremRate,
    taxLabel: rate.taxLabel,
    acExcise: 0,
    tireLevy: 0,
    regulatoryLevy: 0,
    regulatoryLevyName: null,
    docFee,
    docFeeNote: rate.docFeeNote,
    licensingFee: rate.titleRegistrationUsd,
    tradeInTaxCredit: rate.tradeInTaxCredit,
    specialFeeNote: rate.specialFeeNote,
  };
}

export function classifyOtdVerdict(varianceVsMsrp: number): OtdVerdictTier {
  if (varianceVsMsrp < -250) {
    return 'Below MSRP / Solid Deal';
  }
  if (varianceVsMsrp <= 500) {
    return 'Fair MSRP Baseline';
  }
  if (varianceVsMsrp <= 2500) {
    return 'Slight Markup';
  }
  return 'High Markup / Walk Away';
}

/**
 * Forward MSRP OTD Estimator:
 * Computes the itemized Out-the-Door baseline from MSRP, Freight/PDI, statutory levies,
 * doc fee, licensing/registration, trade-in tax credit, and provincial/state tax.
 */
export function calculateForwardOtd(input: ForwardOtdInput): ForwardOtdResult {
  const params = resolveRegionParameters(
    input.market,
    input.regionCode,
    input.taxRateOverride,
    input.docFeeOverride
  );

  const tradeInValue = Math.max(0, input.tradeInValue ?? 0);
  const addOnsAmount = Math.max(0, input.addOnsAmount ?? 0);

  const taxableVehicleSubtotal =
    input.msrp +
    input.freightPdi +
    params.acExcise +
    params.tireLevy +
    params.regulatoryLevy +
    params.docFee +
    addOnsAmount;

  const taxableBase = Math.max(
    0,
    taxableVehicleSubtotal - (params.tradeInTaxCredit ? tradeInValue : 0)
  );

  const salesTax = Math.round(taxableBase * params.effectiveTaxRate);
  const dmvAdValoremFee = Math.round(taxableBase * params.dmvAdValoremRate);
  const totalBeforeTradeIn =
    taxableVehicleSubtotal + salesTax + dmvAdValoremFee + params.licensingFee;
  const estimatedOtd = Math.max(0, Math.round(totalBeforeTradeIn - tradeInValue));

  return {
    market: input.market,
    regionCode: params.regionCode,
    regionName: params.regionName,
    currency: params.currency,
    msrp: input.msrp,
    freightPdi: input.freightPdi,
    acExcise: params.acExcise,
    tireLevy: params.tireLevy,
    regulatoryLevy: params.regulatoryLevy,
    regulatoryLevyName: params.regulatoryLevyName,
    docFee: params.docFee,
    docFeeNote: params.docFeeNote,
    addOnsAmount,
    licensingFee: params.licensingFee,
    dmvAdValoremFee,
    dmvAdValoremRate: params.dmvAdValoremRate,
    tradeInValue,
    tradeInTaxCredit: params.tradeInTaxCredit,
    effectiveTaxRate: params.effectiveTaxRate,
    taxLabel: params.taxLabel,
    taxableBase,
    salesTax,
    totalBeforeTradeIn: Math.round(totalBeforeTradeIn),
    estimatedOtd,
    specialFeeNote: params.specialFeeNote,
  };
}

/**
 * Reverse OTD Sanity Check:
 * Given a dealer's quoted OTD price, strips out sales tax, ad-valorem DMV fees,
 * statutory levies, licensing/registration, doc fee, and optional add-ons to
 * reveal the implied selling price (including Freight/PDI) and dollar variance vs. MSRP + Freight/PDI.
 */
export function calculateReverseOtd(input: ReverseOtdInput): ReverseOtdResult {
  const params = resolveRegionParameters(
    input.market,
    input.regionCode,
    input.taxRateOverride,
    input.docFeeOverride
  );

  const tradeInValue = Math.max(0, input.tradeInValue ?? 0);
  const addOnsAmount = Math.max(0, input.addOnsAmount ?? 0);
  const totalTaxRate = params.effectiveTaxRate + params.dmvAdValoremRate;

  const fixedTaxableFees =
    params.acExcise +
    params.tireLevy +
    params.regulatoryLevy +
    params.docFee +
    addOnsAmount;

  let impliedTaxableVehicleSubtotal: number;
  if (params.tradeInTaxCredit) {
    impliedTaxableVehicleSubtotal =
      (input.quotedOtd - params.licensingFee) / (1 + totalTaxRate) + tradeInValue;
  } else {
    impliedTaxableVehicleSubtotal =
      (input.quotedOtd + tradeInValue - params.licensingFee) / (1 + totalTaxRate);
  }

  const impliedSellingPrice = Math.round(impliedTaxableVehicleSubtotal - fixedTaxableFees);
  const msrpPlusFreight = input.msrp + input.freightPdi;
  const varianceVsMsrp = impliedSellingPrice - msrpPlusFreight;

  const impliedTaxableBase = Math.max(
    0,
    impliedTaxableVehicleSubtotal - (params.tradeInTaxCredit ? tradeInValue : 0)
  );
  const impliedTaxAmount = Math.round(impliedTaxableBase * params.effectiveTaxRate);
  const impliedDmvAdValoremFee = Math.round(impliedTaxableBase * params.dmvAdValoremRate);

  return {
    market: input.market,
    regionCode: params.regionCode,
    regionName: params.regionName,
    currency: params.currency,
    quotedOtd: input.quotedOtd,
    msrp: input.msrp,
    freightPdi: input.freightPdi,
    msrpPlusFreight,
    impliedSellingPrice,
    varianceVsMsrp,
    verdict: classifyOtdVerdict(varianceVsMsrp),
    impliedTaxAmount,
    impliedDmvAdValoremFee,
    docFeeUsed: params.docFee,
    licensingFeeUsed: params.licensingFee,
    acExciseUsed: params.acExcise,
    tireLevyUsed: params.tireLevy,
    regulatoryLevyUsed: params.regulatoryLevy,
    addOnsUsed: addOnsAmount,
    effectiveTaxRate: params.effectiveTaxRate,
    dmvAdValoremRate: params.dmvAdValoremRate,
    tradeInValue,
    tradeInTaxCredit: params.tradeInTaxCredit,
    taxLabel: params.taxLabel,
    specialFeeNote: params.specialFeeNote,
    docFeeNote: params.docFeeNote,
  };
}
