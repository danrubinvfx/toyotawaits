import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';

const mockHeaders = vi.fn();

vi.mock('next/headers', () => ({
  headers: () => mockHeaders(),
}));

import { getRequestMarketMetadata } from '@/lib/seo/host-metadata';
import sitemap from '@/app/sitemap';
import robots from '@/app/robots';
import Rav42026Vs2027GuidePage from '@/app/guides/toyota-rav4-2026-vs-2027/page';
import Camry2026Vs2027GuidePage from '@/app/guides/toyota-camry-2026-vs-2027/page';
import WaitTimesModelPage from '@/app/wait-times/[model]/page';
import { generateMetadata as generateLayoutMetadata } from '@/app/layout';
import { generateMetadata as generateHomeMetadata } from '@/app/page';
import { generateMetadata as generateWaitTimesMetadata } from '@/app/wait-times/[model]/page';
import { generateMetadata as generateInventoryMetadata } from '@/app/inventory/page';
import { generateMetadata as generateCalculatorMetadata } from '@/app/calculator/page';
import { generateMetadata as generateDynamicCalculatorMetadata } from '@/app/calculator/[model]/page';
import { generateMetadata as generateRav4CalcMetadata } from '@/app/calculator/rav4-hybrid/page';
import { generateMetadata as generateSiennaCalcMetadata } from '@/app/calculator/sienna-hybrid/page';
import { generateMetadata as generateGhCalcMetadata } from '@/app/calculator/grand-highlander/page';
import { generateMetadata as generateCcCalcMetadata } from '@/app/calculator/corolla-cross-hybrid/page';
import { generateMetadata as generateRav4GuideMetadata } from '@/app/guides/toyota-rav4-2026-vs-2027/page';
import { generateMetadata as generateSiennaGuideMetadata } from '@/app/guides/toyota-sienna-2026-vs-2027/page';
import { generateMetadata as generateTundraGuideMetadata } from '@/app/guides/toyota-tundra-2026-vs-2027/page';
import { generateMetadata as generateLexusTxRxMetadata } from '@/app/guides/lexus-tx-vs-rx/page';
import { generateMetadata as generateHighlanderAccessoriesMetadata } from '@/app/guides/toyota-highlander-must-have-accessories/page';
import { generateMetadata as generateCamryGuideMetadata } from '@/app/guides/toyota-camry-2026-vs-2027/page';

function setMockHeaders(entries: Record<string, string>) {
  mockHeaders.mockResolvedValue(new Headers(entries));
}

describe('Host-Aware Server Metadata (toyotawaits.com vs. toyotawaits.ca)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockHeaders.mockRejectedValue(new Error('No active request headers'));
  });

  describe('getRequestMarketMetadata helper', () => {
    it('defaults cleanly to CA when headers() throws or has no US host/region', async () => {
      const fallback = await getRequestMarketMetadata('/inventory');
      expect(fallback.market).toBe('CA');
      expect(fallback.isUS).toBe(false);
      expect(fallback.baseUrl).toBe('https://www.toyotawaits.ca');
      expect(fallback.alternatesLanguages).toEqual({
        'en-CA': 'https://www.toyotawaits.ca/inventory',
        'en-US': 'https://www.toyotawaits.com/inventory',
        'x-default': 'https://www.toyotawaits.ca/inventory',
      });

      setMockHeaders({ host: 'www.toyotawaits.ca', 'x-region': 'CA' });
      const ca = await getRequestMarketMetadata('/inventory');
      expect(ca.market).toBe('CA');
      expect(ca.isUS).toBe(false);
      expect(ca.baseUrl).toBe('https://www.toyotawaits.ca');
    });

    it('ALWAYS returns isUS: false and market: CA for www.toyotawaits.ca even when x-region: US is present', async () => {
      setMockHeaders({ host: 'www.toyotawaits.ca', 'x-region': 'US' });
      expect(await getRequestMarketMetadata('/wait-times/sienna')).toMatchObject({
        market: 'CA',
        isUS: false,
        baseUrl: 'https://www.toyotawaits.ca',
      });

      setMockHeaders({ host: 'toyotawaits.ca', 'x-region': 'US', 'x-domain': 'toyotawaits.com' });
      expect(await getRequestMarketMetadata('/wait-times/sienna')).toMatchObject({
        market: 'CA',
        isUS: false,
        baseUrl: 'https://www.toyotawaits.ca',
      });
    });

    it('detects US market via x-region: US, host: www.toyotawaits.com, or x-domain', async () => {
      setMockHeaders({ 'x-region': 'US' });
      expect(await getRequestMarketMetadata('/')).toMatchObject({
        market: 'US',
        isUS: true,
        baseUrl: 'https://www.toyotawaits.com',
      });

      setMockHeaders({ host: 'www.toyotawaits.com' });
      expect(await getRequestMarketMetadata('/')).toMatchObject({
        market: 'US',
        isUS: true,
        baseUrl: 'https://www.toyotawaits.com',
      });

      setMockHeaders({ 'x-domain': 'toyotawaits.com' });
      expect(await getRequestMarketMetadata('/')).toMatchObject({
        market: 'US',
        isUS: true,
        baseUrl: 'https://www.toyotawaits.com',
      });
    });
  });

  describe('US Host (www.toyotawaits.com / x-region: US)', () => {
    beforeEach(() => {
      setMockHeaders({ host: 'www.toyotawaits.com', 'x-region': 'US' });
    });

    it('emits US metadata without "Canada" and https://www.toyotawaits.com canonical for home while root layout remains static CA default', async () => {
      const layoutMeta = await generateLayoutMetadata();
      expect(layoutMeta.title).toBe(
        'ToyotaWaits | Canadian Toyota Wait Times & Allocation Tracker'
      );
      expect(layoutMeta.alternates?.canonical).toBe('https://www.toyotawaits.ca/');

      const homeMeta = await generateHomeMetadata();
      expect(homeMeta.title).toBe(
        'Toyota Wait Times & Dealer Markup Tracker (2026–2027) | ToyotaWaits'
      );
      expect(homeMeta.openGraph?.title).toBe(
        'Toyota Wait Times & Dealer Markup Tracker (2026–2027) | ToyotaWaits'
      );
      expect(homeMeta.alternates?.canonical).toBe('https://www.toyotawaits.com/');
    });

    it('emits US metadata for /wait-times/[model] without "Canada"', async () => {
      const meta = await generateWaitTimesMetadata({
        params: Promise.resolve({ model: 'rav4' }),
      });
      expect(meta.title).toBe(
        'Toyota RAV4 Wait Times & Dealer Markups (2026–2027 US Tracker) | ToyotaWaits'
      );
      expect(meta.description).toBe(
        'Track real-time 2026–2027 Toyota RAV4 allocation transit times, state-by-state queues, and dealer markups (ADM) across the United States.'
      );
      expect(String(meta.title)).not.toContain('Canada');
      expect(meta.description).not.toContain('Canada');
      expect(meta.alternates?.canonical).toBe('https://www.toyotawaits.com/wait-times/rav4');
      expect(meta.openGraph?.url).toBe('https://www.toyotawaits.com/wait-times/rav4');
    });

    it('emits US metadata for /inventory without "Canada"', async () => {
      const meta = await generateInventoryMetadata();
      expect(meta.title).toBe(
        'Live Toyota Allocation & In-Transit Inventory Finder (US) | ToyotaWaits'
      );
      expect(meta.description).toBe(
        'Search live unreserved US Toyota allocations, in-transit VINs, and dealer markup reports by 5-digit ZIP code.'
      );
      expect(String(meta.title)).not.toContain('Canada');
      expect(meta.alternates?.canonical).toBe('https://www.toyotawaits.com/inventory');
    });

    it('emits US metadata dropping "Canada" and "CAD" across calculator routes', async () => {
      const calcMeta = await generateCalculatorMetadata();
      expect(String(calcMeta.title)).toContain('Wait vs. Switch & Hybrid Payback Calculator');
      expect(String(calcMeta.title)).not.toContain('Canada');
      expect(calcMeta.description).toContain('USD');
      expect(calcMeta.description).not.toContain('CAD');
      expect(calcMeta.description).not.toContain('Canada');
      expect(calcMeta.alternates?.canonical).toBe('https://www.toyotawaits.com/calculator');

      const dynMeta = await generateDynamicCalculatorMetadata({
        params: Promise.resolve({ model: 'sienna-hybrid' }),
      });
      expect(String(dynMeta.title)).toContain('US Gas vs. Hybrid Payback Calculator');
      expect(String(dynMeta.title)).not.toContain('Canada');
      expect(dynMeta.description).toContain('USD');
      expect(dynMeta.alternates?.canonical).toBe(
        'https://www.toyotawaits.com/calculator/sienna-hybrid'
      );

      for (const [fn, slug] of [
        [generateRav4CalcMetadata, 'rav4-hybrid'],
        [generateSiennaCalcMetadata, 'sienna-hybrid'],
        [generateGhCalcMetadata, 'grand-highlander'],
        [generateCcCalcMetadata, 'corolla-cross-hybrid'],
      ] as const) {
        const meta = await fn();
        expect(String(meta.title)).toContain('US Gas vs. Hybrid Payback Calculator');
        expect(String(meta.title)).not.toContain('Canada');
        expect(meta.description).toContain('USD');
        expect(meta.description).not.toContain('Canada');
        expect(meta.alternates?.canonical).toBe(`https://www.toyotawaits.com/calculator/${slug}`);
      }
    });

    it('emits US metadata for 2026-vs-2027 guide routes with United States (2026–2027 Guide)', async () => {
      const rav4Guide = await generateRav4GuideMetadata();
      expect(String(rav4Guide.title)).toBe(
        '2026 vs 2027 Toyota RAV4: Native NACS Charging, 321-HP PHEV & Wait Times | ToyotaWaits'
      );
      expect(String(rav4Guide.title)).not.toContain('Canada');
      expect(rav4Guide.description).not.toContain('Canadian');
      expect(rav4Guide.alternates?.canonical).toBe(
        'https://www.toyotawaits.com/guides/toyota-rav4-2026-vs-2027'
      );
      expect(rav4Guide.alternates?.languages).toEqual({
        'en-CA': 'https://www.toyotawaits.ca/guides/toyota-rav4-2026-vs-2027',
        'en-US': 'https://www.toyotawaits.com/guides/toyota-rav4-2026-vs-2027',
        'x-default': 'https://www.toyotawaits.ca/guides/toyota-rav4-2026-vs-2027',
      });

      const siennaGuide = await generateSiennaGuideMetadata();
      expect(String(siennaGuide.title)).toBe(
        '2026 vs 2027 Toyota Sienna: 251-HP Hybrid, TSS 4.0 & Order Rollover Guide | ToyotaWaits'
      );
      expect(String(siennaGuide.title)).not.toContain('Canada');
      expect(siennaGuide.alternates?.canonical).toBe(
        'https://www.toyotawaits.com/guides/toyota-sienna-2026-vs-2027'
      );

      const tundraGuide = await generateTundraGuideMetadata();
      expect(String(tundraGuide.title)).toContain('United States (2026–2027 Guide)');
      expect(String(tundraGuide.title)).not.toContain('Canada');
      expect(tundraGuide.alternates?.canonical).toBe(
        'https://www.toyotawaits.com/guides/toyota-tundra-2026-vs-2027'
      );
    });
  });

  describe('CA Host (www.toyotawaits.ca / default)', () => {
    it('preserves Canadian titles and https://www.toyotawaits.ca canonicals', async () => {
      setMockHeaders({ host: 'www.toyotawaits.ca', 'x-region': 'CA' });

      const layoutMeta = await generateLayoutMetadata();
      expect(layoutMeta.title).toBe(
        'ToyotaWaits | Canadian Toyota Wait Times & Allocation Tracker'
      );
      expect(layoutMeta.alternates?.canonical).toBe('https://www.toyotawaits.ca/');

      const homeMeta = await generateHomeMetadata();
      expect(homeMeta.title).toBe(
        'Toyota Wait Times Canada (2026) | Crowd-Sourced Delivery Estimator'
      );
      expect(homeMeta.alternates?.canonical).toBe('https://www.toyotawaits.ca/');

      const shortMonthYear = new Date().toLocaleString('en-US', { month: 'short', year: 'numeric' });
      const rav4Meta = await generateWaitTimesMetadata({
        params: Promise.resolve({ model: 'rav4' }),
      });
      expect(rav4Meta.title).toBe(
        `[${shortMonthYear}] Toyota RAV4 Wait Times Canada: Hybrid (HEV) & PHEV (ON, BC, QC, AB)`
      );
      expect(rav4Meta.alternates?.canonical).toBe('https://www.toyotawaits.ca/wait-times/rav4');

      const tundraGuide = await generateTundraGuideMetadata();
      expect(tundraGuide.title).toBe(
        '2026 vs. 2027 Toyota Tundra Canada: Trailhunter, TSS 4.0 & Wait Times | ToyotaWaits'
      );
      expect(tundraGuide.alternates?.canonical).toBe(
        'https://www.toyotawaits.ca/guides/toyota-tundra-2026-vs-2027'
      );

      const caCalcMeta = await generateCalculatorMetadata();
      expect(caCalcMeta.title).toBe(
        `Is a Toyota Hybrid Worth the Wait? (${shortMonthYear} Canada Payback & Fuel Math) | ToyotaWaits`
      );
      expect(caCalcMeta.description).toBe(
        'Is waiting for a Toyota Hybrid worth it in Canada? Compare fuel savings, financing rates, and wait-time costs vs. buying gas or switching trims today.'
      );
      expect(caCalcMeta.alternates?.canonical).toBe('https://toyotawaits.ca/calculator');
    });
  });

  describe('Host-Aware Sitemap, Robots & US SSR Content', () => {
    it('emits https://www.toyotawaits.com sitemap & robots when x-region: US or host: www.toyotawaits.com', async () => {
      setMockHeaders({ host: 'www.toyotawaits.com', 'x-region': 'US' });

      const robotsConfig = await robots();
      expect(robotsConfig.sitemap).toBe('https://www.toyotawaits.com/sitemap.xml');
      expect(robotsConfig.host).toBe('https://www.toyotawaits.com');

      const entries = await sitemap();
      expect(entries.some((e) => e.url === 'https://www.toyotawaits.com')).toBe(true);
      expect(entries.some((e) => e.url.endsWith('/faq'))).toBe(false);
      expect(entries.some((e) => e.url === 'https://www.toyotawaits.com/calculator/rav4-hybrid')).toBe(true);
      expect(entries.some((e) => e.url === 'https://www.toyotawaits.com/wait-times/rav4')).toBe(true);
      expect(
        entries.some((e) => e.url === 'https://www.toyotawaits.com/guides/toyota-rav4-2026-vs-2027')
      ).toBe(true);
      expect(
        entries.some((e) => /\/(on|bc|ab|qc|ns|nb|nl|pe|mb|sk|yt|nt|nu)$/.test(e.url))
      ).toBe(false);
      expect(
        entries.some((e) => /^https:\/\/www\.toyotawaits\.com\/[^/]+\/(hev|phev|gas)$/.test(e.url))
      ).toBe(false);

      const rav4GuideEntry = entries.find(
        (e) => e.url === 'https://www.toyotawaits.com/guides/toyota-rav4-2026-vs-2027'
      );
      expect(rav4GuideEntry?.alternates?.languages).toEqual({
        'en-US': 'https://www.toyotawaits.com/guides/toyota-rav4-2026-vs-2027',
        'en-CA': 'https://www.toyotawaits.ca/guides/toyota-rav4-2026-vs-2027',
      });
    });

    it('defaults sitemap & robots to https://www.toyotawaits.ca when no US header is present', async () => {
      const robotsConfig = await robots();
      expect(robotsConfig.sitemap).toBe('https://www.toyotawaits.ca/sitemap.xml');
      expect(robotsConfig.host).toBeUndefined();

      const entries = await sitemap();
      expect(entries.some((e) => e.url === 'https://www.toyotawaits.ca')).toBe(true);
      expect(entries.some((e) => e.url === 'https://www.toyotawaits.com')).toBe(false);
    });

    it('renders USD MSRP, 30–90 day transit, ADM ranges, and US JSON-LD on 2026-vs-2027 guides when isUS === true', async () => {
      setMockHeaders({ host: 'www.toyotawaits.com', 'x-region': 'US' });

      const rav4El = await Rav42026Vs2027GuidePage();
      const { container: rav4Container } = render(rav4El);
      expect(rav4Container.textContent).toContain('USD');
      expect(rav4Container.textContent).toContain('30–90 days');
      expect(rav4Container.textContent).toContain('$0 MSRP to +$3,000+ ADM');
      expect(rav4Container.textContent).toContain('Varies by State Law');

      const camryEl = await Camry2026Vs2027GuidePage();
      const { container: camryContainer } = render(camryEl);
      expect(camryContainer.textContent).toContain('$28,700 – $36,425 USD');
      expect(camryContainer.textContent).toContain('Georgetown, Kentucky');
      const scripts = camryContainer.querySelectorAll('script[type="application/ld+json"]');
      const combinedJsonLd = Array.from(scripts).map((s) => s.textContent || '').join('\n');
      expect(combinedJsonLd).toContain('https://www.toyotawaits.com/guides/toyota-camry-2026-vs-2027');
      expect(combinedJsonLd).toContain('30–90 days');
      expect(combinedJsonLd).toContain('USD');
    });

    it('renders USD MSRP, US allocation transit, ADM, and US Dataset/FAQPage JSON-LD on /wait-times/[model] when isUS === true', async () => {
      setMockHeaders({ host: 'www.toyotawaits.com', 'x-region': 'US' });

      const ui = await WaitTimesModelPage({ params: Promise.resolve({ model: 'rav4' }) });
      const { container } = render(ui);

      expect(container.textContent).toContain('US Allocation & Markup Tracker');
      expect(container.textContent).toContain('30–90 days');
      expect(container.textContent).toContain('$0 MSRP to +$3,000+');
      expect(container.textContent).toContain('USD');

      const jsonLdScript = container.querySelector('script[type="application/ld+json"]');
      const parsed = JSON.parse(jsonLdScript?.textContent || '{}');
      const dataset = parsed['@graph']?.find((n: { '@type': string }) => n['@type'] === 'Dataset');
      const faqPage = parsed['@graph']?.find((n: { '@type': string }) => n['@type'] === 'FAQPage');
      expect(dataset?.spatialCoverage).toBe('United States');
      expect(dataset?.creator?.url).toBe('https://www.toyotawaits.com');
      expect(JSON.stringify(faqPage)).toContain('USD');
      expect(JSON.stringify(faqPage)).toContain('30–90 days');
    });

    it('renders Canadian content on /wait-times/sienna when host is www.toyotawaits.ca even if stale x-region: US is present', async () => {
      setMockHeaders({ host: 'www.toyotawaits.ca', 'x-region': 'US' });

      const ui = await WaitTimesModelPage({ params: Promise.resolve({ model: 'sienna' }) });
      const { container } = render(ui);

      expect(container.textContent).toContain('Canadian Delivery Tracker');
      expect(container.textContent).not.toContain('US Allocation & Markup Tracker');
      expect(container.textContent).not.toContain('Wait Times & Dealer Markups US');
    });
  });

  describe('Sharpened Guide Metadata (lexus-tx-vs-rx, highlander-accessories, camry-2026-vs-2027)', () => {
    it('emits host-aware titles, descriptions, canonicals, and hreflang alternates for isUS === true', async () => {
      setMockHeaders({ host: 'www.toyotawaits.com', 'x-region': 'US' });

      const lexusMeta = await generateLexusTxRxMetadata();
      expect(lexusMeta.title).toBe(
        '2026–2027 Lexus TX vs. RX: 3-Row Space, Cargo, MSRP & Wait Times'
      );
      expect(lexusMeta.description).toContain('3-row legroom');
      expect(lexusMeta.description).toContain('U.S. MSRP spread');
      expect(lexusMeta.description).not.toContain('Canadian');
      expect(lexusMeta.alternates?.canonical).toBe(
        'https://www.toyotawaits.com/guides/lexus-tx-vs-rx'
      );
      expect(lexusMeta.alternates?.languages).toEqual({
        'en-CA': 'https://www.toyotawaits.ca/guides/lexus-tx-vs-rx',
        'en-US': 'https://www.toyotawaits.com/guides/lexus-tx-vs-rx',
        'x-default': 'https://www.toyotawaits.ca/guides/lexus-tx-vs-rx',
      });

      const highlanderMeta = await generateHighlanderAccessoriesMetadata();
      expect(highlanderMeta.title).toBe(
        'Best Toyota Highlander & Grand Highlander Accessories (2020–2027): Day-One Essentials'
      );
      expect(highlanderMeta.description).toContain('floor liners');
      expect(highlanderMeta.description).toContain('dual-channel dashcams');
      expect(highlanderMeta.alternates?.canonical).toBe(
        'https://www.toyotawaits.com/guides/toyota-highlander-must-have-accessories'
      );
      expect(highlanderMeta.alternates?.languages).toEqual({
        'en-CA': 'https://www.toyotawaits.ca/guides/toyota-highlander-must-have-accessories',
        'en-US': 'https://www.toyotawaits.com/guides/toyota-highlander-must-have-accessories',
        'x-default': 'https://www.toyotawaits.ca/guides/toyota-highlander-must-have-accessories',
      });

      const camryMeta = await generateCamryGuideMetadata();
      expect(camryMeta.title).toBe(
        '2026 vs. 2027 Toyota Camry Hybrid: Pricing, Trim Changes & Wait Times'
      );
      expect(camryMeta.description).toContain('USD MSRP adjustments');
      expect(camryMeta.description).not.toContain('Canada');
      expect(camryMeta.alternates?.canonical).toBe(
        'https://www.toyotawaits.com/guides/toyota-camry-2026-vs-2027'
      );
      expect(camryMeta.alternates?.languages).toEqual({
        'en-CA': 'https://www.toyotawaits.ca/guides/toyota-camry-2026-vs-2027',
        'en-US': 'https://www.toyotawaits.com/guides/toyota-camry-2026-vs-2027',
        'x-default': 'https://www.toyotawaits.ca/guides/toyota-camry-2026-vs-2027',
      });
    });

    it('emits host-aware titles, descriptions, canonicals, and hreflang alternates for isUS === false', async () => {
      setMockHeaders({ host: 'www.toyotawaits.ca', 'x-region': 'CA' });

      const lexusMeta = await generateLexusTxRxMetadata();
      expect(lexusMeta.title).toBe(
        '2026–2027 Lexus TX vs. RX Canada: 3-Row Space, Cargo, MSRP & Wait Times'
      );
      expect(lexusMeta.description).toContain('Canadian MSRP spread');
      expect(lexusMeta.description).not.toContain('U.S.');
      expect(lexusMeta.alternates?.canonical).toBe(
        'https://www.toyotawaits.ca/guides/lexus-tx-vs-rx'
      );
      expect(lexusMeta.alternates?.languages).toEqual({
        'en-CA': 'https://www.toyotawaits.ca/guides/lexus-tx-vs-rx',
        'en-US': 'https://www.toyotawaits.com/guides/lexus-tx-vs-rx',
        'x-default': 'https://www.toyotawaits.ca/guides/lexus-tx-vs-rx',
      });

      const highlanderMeta = await generateHighlanderAccessoriesMetadata();
      expect(highlanderMeta.title).toBe(
        'Best Toyota Highlander & Grand Highlander Accessories (2020–2027): Day-One Essentials'
      );
      expect(highlanderMeta.description).toContain('floor liners');
      expect(highlanderMeta.alternates?.canonical).toBe(
        'https://www.toyotawaits.ca/guides/toyota-highlander-must-have-accessories'
      );
      expect(highlanderMeta.alternates?.languages).toEqual({
        'en-CA': 'https://www.toyotawaits.ca/guides/toyota-highlander-must-have-accessories',
        'en-US': 'https://www.toyotawaits.com/guides/toyota-highlander-must-have-accessories',
        'x-default': 'https://www.toyotawaits.ca/guides/toyota-highlander-must-have-accessories',
      });

      const camryMeta = await generateCamryGuideMetadata();
      expect(camryMeta.title).toBe(
        '2026 vs. 2027 Toyota Camry Hybrid Canada: MSRP, Specs & Wait Times'
      );
      expect(camryMeta.description).toContain('CAD MSRP adjustments');
      expect(camryMeta.alternates?.canonical).toBe(
        'https://www.toyotawaits.ca/guides/toyota-camry-2026-vs-2027'
      );
      expect(camryMeta.alternates?.languages).toEqual({
        'en-CA': 'https://www.toyotawaits.ca/guides/toyota-camry-2026-vs-2027',
        'en-US': 'https://www.toyotawaits.com/guides/toyota-camry-2026-vs-2027',
        'x-default': 'https://www.toyotawaits.ca/guides/toyota-camry-2026-vs-2027',
      });
    });
  });
});
