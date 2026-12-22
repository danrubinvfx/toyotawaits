/**
 * src/config/affiliates.ts
 *
 * Centralized Affiliate Configuration & Regional Financial/Partner CPA Routing
 * ToyotaWaits.ca Discovery Platform
 */

export const ONTARIO_INSURANCE_FALLBACK_URL =
  'https://www.ratehub.ca/insurance/best-car-insurance-quote?utm_source=toyotawaits&utm_medium=referral&utm_campaign=ontario_delivery';

export const US_INSURANCE_AFFILIATE_URL: string | null =
  process.env.US_INSURANCE_AFFILIATE_URL?.trim() ||
  process.env.NEXT_PUBLIC_US_INSURANCE_AFFILIATE_URL?.trim() ||
  null;

/**
 * Resolves the configured U.S. auto insurance affiliate URL from environment variables,
 * or null when no approved U.S. partner (CJ Affiliate / Impact.com) is configured.
 */
export function getUsInsuranceAffiliateUrl(): string | null {
  const configured = (
    process.env.US_INSURANCE_AFFILIATE_URL ||
    process.env.NEXT_PUBLIC_US_INSURANCE_AFFILIATE_URL ||
    ''
  ).trim();
  return configured.length > 0 ? configured : null;
}

export const INSURANCE_AFFILIATE_URLS: Record<string, string> = {
  ON:
    process.env.NEXT_PUBLIC_ONTARIO_INSURANCE_AFFILIATE_URL ||
    ONTARIO_INSURANCE_FALLBACK_URL,
  ...(US_INSURANCE_AFFILIATE_URL ? { US: US_INSURANCE_AFFILIATE_URL } : {}),
};

/**
 * Resolves the centralized insurance affiliate quote URL for a given Canadian province or US market.
 */
export function getInsuranceAffiliateUrl(region: 'ON' | 'BC' | 'US' | string = 'ON'): string {
  const normalized = region.trim().toUpperCase();
  if (normalized === 'US' || normalized === 'USA') {
    return getUsInsuranceAffiliateUrl() || '/delivery-prep';
  }
  if (normalized === 'ON' || normalized === 'ONTARIO') {
    return (
      process.env.NEXT_PUBLIC_ONTARIO_INSURANCE_AFFILIATE_URL ||
      INSURANCE_AFFILIATE_URLS.ON ||
      ONTARIO_INSURANCE_FALLBACK_URL
    );
  }
  return INSURANCE_AFFILIATE_URLS[normalized] || ONTARIO_INSURANCE_FALLBACK_URL;
}

export const CA_TRADEIN_FALLBACK_URL =
  'https://www.clutch.ca/sell?utm_source=toyotawaits&utm_medium=referral&utm_campaign=delivery_prep';
export const US_TRADEIN_FALLBACK_URL =
  'https://www.carvana.com/sell-my-car?utm_source=toyotawaits&utm_medium=referral&utm_campaign=delivery_prep';

/**
 * Resolves the instant trade-in cash valuation partner URL for CA or US markets.
 */
export function getTradeInAffiliateUrl(market: 'CA' | 'US' = 'CA'): string {
  if (market === 'US') {
    return process.env.NEXT_PUBLIC_US_TRADEIN_AFFILIATE_URL || US_TRADEIN_FALLBACK_URL;
  }
  return process.env.NEXT_PUBLIC_CA_TRADEIN_AFFILIATE_URL || CA_TRADEIN_FALLBACK_URL;
}

export const CA_TIRE_FALLBACK_URL =
  'https://www.blackcircles.ca/en?utm_source=toyotawaits&utm_medium=referral&utm_campaign=tires_guide';
export const US_TIRE_FALLBACK_URL =
  'https://www.tirerack.com/?utm_source=toyotawaits&utm_medium=referral&utm_campaign=tires_guide';

/**
 * Resolves the installed winter tire & rim package retailer URL for CA or US markets.
 */
export function getTireRetailerAffiliateUrl(
  market: 'CA' | 'US' = 'CA',
  tireSize?: string
): string {
  const baseUrl =
    market === 'US'
      ? process.env.NEXT_PUBLIC_US_TIRE_AFFILIATE_URL || US_TIRE_FALLBACK_URL
      : process.env.NEXT_PUBLIC_CA_TIRE_AFFILIATE_URL || CA_TIRE_FALLBACK_URL;

  if (!tireSize || !tireSize.trim()) {
    return baseUrl;
  }

  try {
    const url = new URL(baseUrl);
    url.searchParams.set('size', tireSize.trim());
    return url.toString();
  } catch {
    return baseUrl;
  }
}

export type DirectBrandPartner = 'muslogy' | 'tuxmat' | 'fitcamx';

export const MUSLOGY_DIRECT_PARTNER_URL =
  'https://muslogy.myshopify.com/discount/Toyotawaits?rs_ref=3f6lkniA';

export const DIRECT_BRAND_PARTNER_BADGES: Record<DirectBrandPartner, string> = {
  muslogy: '2% Off • Code: Toyotawaits',
  tuxmat: 'Direct Manufacturer Store',
  fitcamx: 'OEM-Look Dashcam Store',
};

/**
 * Resolves direct brand partner URLs with environment variable overrides and market defaults.
 */
export function getDirectBrandPartnerUrl(
  brand: DirectBrandPartner,
  market: 'CA' | 'US' = 'CA'
): string {
  if (brand === 'muslogy') {
    return MUSLOGY_DIRECT_PARTNER_URL;
  }
  if (brand === 'tuxmat') {
    return (
      process.env.NEXT_PUBLIC_TUXMAT_AFFILIATE_URL ||
      (market === 'CA' ? 'https://www.tuxmat.ca' : 'https://www.tuxmat.com')
    );
  }
  return process.env.NEXT_PUBLIC_FITCAMX_AFFILIATE_URL || 'https://fitcamx.com';
}

export type MapleTorqueSlug =
  | 'mapletorque-rav4-hybrid-liners'
  | 'mapletorque-rav4-gas-liners'
  | 'mapletorque-rav4-cargo'
  | 'mapletorque-sienna-2021-2026'
  | 'mapletorque-sienna-2011-2020'
  | 'mapletorque-grand-highlander-liners'
  | 'mapletorque-grand-highlander-cargo';

export type MapleTorqueModelKey = 'rav4' | 'sienna' | 'grand-highlander';

export interface MapleTorquePlacementItem {
  slug: MapleTorqueSlug;
  href: `/out/${MapleTorqueSlug}`;
  modelKey: MapleTorqueModelKey;
  guideGroup: 'RAV4 Hybrid' | 'RAV4 Gas' | 'Sienna' | 'Grand Highlander';
  fitmentLabel: string;
  isPrimary?: boolean;
}

const MAPLETORQUE_BASE_PRODUCTS: Record<MapleTorqueSlug, string> = {
  'mapletorque-rav4-hybrid-liners':
    'https://mapletorque.ca/products/husky-liners-weatherbeater-front-2nd-row-floor-liners-black-2026-toyota-rav4-hybrid-96651',
  'mapletorque-rav4-gas-liners':
    'https://mapletorque.ca/products/husky-liners-floor-liner-weatherbeater-front-rear-5501',
  'mapletorque-rav4-cargo':
    'https://mapletorque.ca/products/husky-liners-cargo-liner-weatherbeater-series-25501',
  'mapletorque-sienna-2021-2026':
    'https://mapletorque.ca/products/husky-liners-front-floor-liners-18821',
  'mapletorque-sienna-2011-2020':
    'https://mapletorque.ca/products/husky-liners-passenger-model-front-floor-liners-18851',
  'mapletorque-grand-highlander-liners':
    'https://mapletorque.ca/products/husky-liners-wb-floorliners-3-set-99351',
  'mapletorque-grand-highlander-cargo':
    'https://mapletorque.ca/products/husky-liners-wb-cargo-liner-1-25451',
};

/**
 * Appends standardized Shopify UTM parameters for MapleTorque sponsored placements.
 */
export function buildMapleTorqueUrl(productUrl: string, slug: MapleTorqueSlug): string {
  const url = new URL(productUrl);
  url.searchParams.set('utm_source', 'toyotawaits');
  url.searchParams.set('utm_medium', 'sponsored_placement');
  url.searchParams.set('utm_campaign', 'mapletorque_trial');
  url.searchParams.set('utm_content', slug);
  return url.toString();
}

export const MAPLETORQUE_DIRECT_URLS: Record<MapleTorqueSlug, string> = {
  'mapletorque-rav4-hybrid-liners': buildMapleTorqueUrl(
    MAPLETORQUE_BASE_PRODUCTS['mapletorque-rav4-hybrid-liners'],
    'mapletorque-rav4-hybrid-liners'
  ),
  'mapletorque-rav4-gas-liners': buildMapleTorqueUrl(
    MAPLETORQUE_BASE_PRODUCTS['mapletorque-rav4-gas-liners'],
    'mapletorque-rav4-gas-liners'
  ),
  'mapletorque-rav4-cargo': buildMapleTorqueUrl(
    MAPLETORQUE_BASE_PRODUCTS['mapletorque-rav4-cargo'],
    'mapletorque-rav4-cargo'
  ),
  'mapletorque-sienna-2021-2026': buildMapleTorqueUrl(
    MAPLETORQUE_BASE_PRODUCTS['mapletorque-sienna-2021-2026'],
    'mapletorque-sienna-2021-2026'
  ),
  'mapletorque-sienna-2011-2020': buildMapleTorqueUrl(
    MAPLETORQUE_BASE_PRODUCTS['mapletorque-sienna-2011-2020'],
    'mapletorque-sienna-2011-2020'
  ),
  'mapletorque-grand-highlander-liners': buildMapleTorqueUrl(
    MAPLETORQUE_BASE_PRODUCTS['mapletorque-grand-highlander-liners'],
    'mapletorque-grand-highlander-liners'
  ),
  'mapletorque-grand-highlander-cargo': buildMapleTorqueUrl(
    MAPLETORQUE_BASE_PRODUCTS['mapletorque-grand-highlander-cargo'],
    'mapletorque-grand-highlander-cargo'
  ),
};

export const MAPLETORQUE_FITMENT_ITEMS: MapleTorquePlacementItem[] = [
  {
    slug: 'mapletorque-rav4-hybrid-liners',
    href: '/out/mapletorque-rav4-hybrid-liners',
    modelKey: 'rav4',
    guideGroup: 'RAV4 Hybrid',
    fitmentLabel: '2026 RAV4 Hybrid',
    isPrimary: true,
  },
  {
    slug: 'mapletorque-rav4-gas-liners',
    href: '/out/mapletorque-rav4-gas-liners',
    modelKey: 'rav4',
    guideGroup: 'RAV4 Gas',
    fitmentLabel: '2019–2025 Gas Only',
  },
  {
    slug: 'mapletorque-rav4-cargo',
    href: '/out/mapletorque-rav4-cargo',
    modelKey: 'rav4',
    guideGroup: 'RAV4 Gas',
    fitmentLabel: '2019–2025 Cargo Liner',
  },
  {
    slug: 'mapletorque-sienna-2021-2026',
    href: '/out/mapletorque-sienna-2021-2026',
    modelKey: 'sienna',
    guideGroup: 'Sienna',
    fitmentLabel: '2021–2026 (2nd-Row Bench)',
    isPrimary: true,
  },
  {
    slug: 'mapletorque-sienna-2011-2020',
    href: '/out/mapletorque-sienna-2011-2020',
    modelKey: 'sienna',
    guideGroup: 'Sienna',
    fitmentLabel: '2011–2020 Passenger Front',
  },
  {
    slug: 'mapletorque-grand-highlander-liners',
    href: '/out/mapletorque-grand-highlander-liners',
    modelKey: 'grand-highlander',
    guideGroup: 'Grand Highlander',
    fitmentLabel: '2024–2026 Front & 2nd Row',
    isPrimary: true,
  },
  {
    slug: 'mapletorque-grand-highlander-cargo',
    href: '/out/mapletorque-grand-highlander-cargo',
    modelKey: 'grand-highlander',
    guideGroup: 'Grand Highlander',
    fitmentLabel: '2024–2026 Cargo Liner',
  },
];

export function resolveMapleTorqueModelKey(modelName?: string | null): MapleTorqueModelKey | null {
  if (!modelName) return null;
  const lower = modelName.toLowerCase().trim();
  if (lower.includes('grand highlander') || lower.includes('grand-highlander')) {
    return 'grand-highlander';
  }
  if (lower.includes('sienna')) {
    return 'sienna';
  }
  if (lower.includes('rav4')) {
    return 'rav4';
  }
  return null;
}
