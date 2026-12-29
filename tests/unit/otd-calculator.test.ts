import { describe, it, expect } from 'vitest';
import { CANADIAN_PROVINCES, US_STATES } from '@/lib/constants/regions';
import { CANADIAN_OTD_RATES, US_OTD_RATES } from '@/lib/otd-rates';
import {
  calculateForwardOtd,
  calculateReverseOtd,
  classifyOtdVerdict,
  getOtdModels,
} from '@/lib/otd-calculator';

describe('OTD Static Tax & Fee Lookup Tables', () => {
  it('includes all 13 Canadian provinces and territories', () => {
    expect(Object.keys(CANADIAN_OTD_RATES)).toHaveLength(13);
    for (const code of CANADIAN_PROVINCES) {
      expect(CANADIAN_OTD_RATES[code]).toBeDefined();
      expect(CANADIAN_OTD_RATES[code].acExciseCad).toBe(100);
    }
  });

  it('includes all 51 US jurisdictions (50 states + DC)', () => {
    expect(Object.keys(US_OTD_RATES)).toHaveLength(51);
    for (const code of US_STATES) {
      expect(US_OTD_RATES[code]).toBeDefined();
    }
    // 0% base sales tax states
    for (const zeroTax of ['MT', 'NH', 'AK', 'DE', 'OR']) {
      expect(US_OTD_RATES[zeroTax].baseTaxRate).toBe(0);
    }
    // Delaware 4.25% DMV document fee
    expect(US_OTD_RATES.DE.dmvAdValoremRate).toBe(0.0425);
    // California no trade-in tax credit & $85 capped doc fee
    expect(US_OTD_RATES.CA.tradeInTaxCredit).toBe(false);
    expect(US_OTD_RATES.CA.typicalDocFeeUsd).toBe(85);
    expect(US_OTD_RATES.CA.docFeeCapped).toBe(true);
  });

  it('reuses canonical vehicle catalog without empty models', () => {
    const models = getOtdModels();
    expect(models.length).toBeGreaterThan(10);
    const rav4 = models.find((m) => m.slug === 'rav4');
    const sienna = models.find((m) => m.slug === 'sienna');
    expect(rav4).toBeDefined();
    expect(sienna).toBeDefined();
    expect(rav4?.trims[0].msrpCad).toBe(37500);
    expect(rav4?.trims[0].msrpUsd).toBe(32300);
  });
});

describe('Forward & Reverse OTD Math', () => {
  it('calculates Ontario 13% HST forward and reverse OTD accurately', () => {
    const forward = calculateForwardOtd({
      market: 'CA',
      regionCode: 'ON',
      msrp: 37500,
      freightPdi: 1930,
    });

    // Taxable subtotal: 37500 + 1930 + 100 (AC) + 20 (tire) + 22 (OMVIC) = 39572
    // HST 13%: Math.round(39572 * 0.13) = 5144
    // Licensing: 59
    // Estimated OTD: 39572 + 5144 + 59 = 44775
    expect(forward.effectiveTaxRate).toBe(0.13);
    expect(forward.taxableBase).toBe(39572);
    expect(forward.salesTax).toBe(5144);
    expect(forward.estimatedOtd).toBe(44775);

    const reverse = calculateReverseOtd({
      market: 'CA',
      regionCode: 'ON',
      msrp: 37500,
      freightPdi: 1930,
      quotedOtd: forward.estimatedOtd,
    });

    expect(reverse.impliedSellingPrice).toBe(39430); // 37500 + 1930
    expect(reverse.varianceVsMsrp).toBe(0);
    expect(reverse.verdict).toBe('Fair MSRP Baseline');
  });

  it('calculates BC 12% PST/GST forward and reverse OTD accurately', () => {
    const forward = calculateForwardOtd({
      market: 'CA',
      regionCode: 'BC',
      msrp: 49370,
      freightPdi: 2030,
    });

    // Taxable subtotal: 49370 + 2030 + 100 (AC) + 25 (tire) + 12 (VSA) = 51537
    // Tax 12%: Math.round(51537 * 0.12) = 6184
    // Licensing: 45
    // Estimated OTD: 51537 + 6184 + 45 = 57766
    expect(forward.effectiveTaxRate).toBe(0.12);
    expect(forward.salesTax).toBe(6184);
    expect(forward.estimatedOtd).toBe(57766);

    const reverse = calculateReverseOtd({
      market: 'CA',
      regionCode: 'BC',
      msrp: 49370,
      freightPdi: 2030,
      quotedOtd: forward.estimatedOtd,
    });

    expect(reverse.impliedSellingPrice).toBe(51400);
    expect(reverse.varianceVsMsrp).toBe(0);
    expect(reverse.verdict).toBe('Fair MSRP Baseline');
  });

  it('performs Texas 6.25% flat tax reverse OTD check with $48,500 quoted OTD', () => {
    const reverse = calculateReverseOtd({
      market: 'US',
      regionCode: 'TX',
      msrp: 40000,
      freightPdi: 1450,
      quotedOtd: 48500,
    });

    // TX: 6.25% tax, $225 doc fee, $195 title/reg
    // (48500 - 195) / 1.0625 - 225 = 45463.53 - 225 = 45238.53 -> 45239
    expect(reverse.effectiveTaxRate).toBe(0.0625);
    expect(reverse.docFeeUsed).toBe(225);
    expect(reverse.licensingFeeUsed).toBe(195);
    expect(reverse.impliedSellingPrice).toBe(45239);
    expect(reverse.varianceVsMsrp).toBe(45239 - 41450); // +3789
    expect(reverse.verdict).toBe('High Markup / Walk Away');
  });

  it('enforces California no trade-in tax credit in both forward and reverse modes', () => {
    const forward = calculateForwardOtd({
      market: 'US',
      regionCode: 'CA',
      msrp: 32300,
      freightPdi: 1395,
      tradeInValue: 10000,
    });

    // CA: 7.25% base tax, $85 doc fee, $575 title/reg, NO trade-in tax credit
    // Taxable base must NOT subtract the $10,000 trade-in
    // taxableBase = 32300 + 1395 + 85 = 33780
    expect(forward.tradeInTaxCredit).toBe(false);
    expect(forward.taxableBase).toBe(33780);
    expect(forward.salesTax).toBe(Math.round(33780 * 0.0725)); // 2449
    // estimatedOtd = 33780 + 2449 + 575 - 10000 = 26804
    expect(forward.estimatedOtd).toBe(26804);

    const reverse = calculateReverseOtd({
      market: 'US',
      regionCode: 'CA',
      msrp: 32300,
      freightPdi: 1395,
      tradeInValue: 10000,
      quotedOtd: forward.estimatedOtd,
    });

    expect(reverse.impliedSellingPrice).toBe(33695); // 32300 + 1395
    expect(reverse.varianceVsMsrp).toBe(0);
  });

  it('accounts for Delaware 4.25% DMV doc fee with 0% sales tax', () => {
    const forward = calculateForwardOtd({
      market: 'US',
      regionCode: 'DE',
      msrp: 32300,
      freightPdi: 1395,
    });

    // DE: 0% sales tax, 4.25% DMV ad valorem doc fee, $499 typical dealer doc fee, $115 title/reg
    // taxableBase = 32300 + 1395 + 499 = 34194
    // dmvAdValoremFee = Math.round(34194 * 0.0425) = 1453
    expect(forward.effectiveTaxRate).toBe(0);
    expect(forward.salesTax).toBe(0);
    expect(forward.dmvAdValoremFee).toBe(1453);
    expect(forward.estimatedOtd).toBe(34194 + 1453 + 115); // 35762

    const reverse = calculateReverseOtd({
      market: 'US',
      regionCode: 'DE',
      msrp: 32300,
      freightPdi: 1395,
      quotedOtd: forward.estimatedOtd,
    });

    expect(reverse.impliedDmvAdValoremFee).toBe(1453);
    expect(reverse.impliedSellingPrice).toBe(33695);
    expect(reverse.varianceVsMsrp).toBe(0);
  });

  it('classifies OTD verdicts accurately across all four tiers', () => {
    expect(classifyOtdVerdict(-800)).toBe('Below MSRP / Solid Deal');
    expect(classifyOtdVerdict(0)).toBe('Fair MSRP Baseline');
    expect(classifyOtdVerdict(1200)).toBe('Slight Markup');
    expect(classifyOtdVerdict(3200)).toBe('High Markup / Walk Away');
  });

  it('includes US-only Sienna Woodland Edition AWD ($53,000 MSRP + $1,595 dest) and excludes it from CA', () => {
    const models = getOtdModels();
    const sienna = models.find((m) => m.slug === 'sienna');
    expect(sienna).toBeDefined();

    const woodland = sienna!.trims.find((t) => t.id === 'us-sienna-woodland-awd');
    expect(woodland).toBeDefined();
    expect(woodland!.label).toBe('Hybrid (HEV) — Woodland Edition AWD (7-Passenger)');
    expect(woodland!.msrpUsd).toBe(53000);
    expect(woodland!.destinationUsdOverride).toBe(1595);
    expect(woodland!.markets).toEqual(['US']);

    const caTrims = sienna!.trims.filter((t) => !t.markets || t.markets.includes('CA'));
    expect(caTrims.some((t) => t.id === 'us-sienna-woodland-awd')).toBe(false);

    const forward = calculateForwardOtd({
      market: 'US',
      regionCode: 'TX',
      msrp: woodland!.msrpUsd,
      freightPdi: woodland!.destinationUsdOverride ?? sienna!.destinationUsd,
    });

    // TX: 6.25% tax, $225 doc fee, $195 title/reg
    // taxableBase = 53000 + 1595 + 225 = 54820
    // salesTax = Math.round(54820 * 0.0625) = 3426
    // estimatedOtd = 54820 + 3426 + 195 = 58441
    expect(forward.taxableBase).toBe(54820);
    expect(forward.salesTax).toBe(3426);
    expect(forward.estimatedOtd).toBe(58441);

    const reverse = calculateReverseOtd({
      market: 'US',
      regionCode: 'TX',
      msrp: woodland!.msrpUsd,
      freightPdi: woodland!.destinationUsdOverride ?? sienna!.destinationUsd,
      quotedOtd: forward.estimatedOtd,
    });

    expect(reverse.impliedSellingPrice).toBe(54595); // 53000 + 1595
    expect(reverse.varianceVsMsrp).toBe(0);
    expect(reverse.verdict).toBe('Fair MSRP Baseline');
  });
});
