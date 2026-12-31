import React, { act } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import ModelWaitTimePage, {
  generateMetadata,
  generateStaticParams,
  getCalculatorBridgeHref,
} from '@/app/wait-times/[model]/page';
import { MODEL_REGISTRY } from '@/lib/data/model-registry';
import * as popularityData from '@/lib/data/accessories-popularity';
import * as hostMetadata from '@/lib/seo/host-metadata';

// Mock MarketContext for client components in testing environment
vi.mock('@/context/MarketContext', () => ({
  useMarket: () => ({ market: 'CA', setMarket: vi.fn() }),
  MarketProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

describe('Dedicated SEO Route: /wait-times/[model]', () => {
  it('generates static params for all registered Canadian vehicle models', async () => {
    const params = await generateStaticParams();
    expect(params.length).toBe(Object.keys(MODEL_REGISTRY).length);
    expect(params.some((p) => p.model === 'rav4')).toBe(true);
    expect(params.some((p) => p.model === 'sienna')).toBe(true);
    expect(params.some((p) => p.model === 'grand-highlander')).toBe(true);
    expect(params.some((p) => p.model === 'highlander')).toBe(true);
    expect(params.some((p) => p.model === 'prius')).toBe(true);
    expect(params.some((p) => p.model === 'tacoma')).toBe(true);
    expect(params.some((p) => p.model === 'tundra')).toBe(true);
    expect(params.some((p) => p.model === 'corolla')).toBe(true);
    expect(params.some((p) => p.model === 'corolla-cross')).toBe(true);
    expect(params.some((p) => p.model === 'camry')).toBe(true);
    expect(params.some((p) => p.model === 'land-cruiser')).toBe(true);
    expect(params.some((p) => p.model === '4runner')).toBe(true);
    expect(params.some((p) => p.model === 'sequoia')).toBe(true);
    expect(params.some((p) => p.model === 'crown-signia')).toBe(true);
  });

  it('optimizes Grand Highlander dynamic title, description, OpenGraph, and Twitter tags for high CTR', async () => {
    const currentMonthYear = new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' });
    const metadata = await generateMetadata({
      params: Promise.resolve({ model: 'grand-highlander' }),
    });

    expect(metadata.title).toBe(
      'Toyota Grand Highlander Wait Times Canada (2026–2027 Backlog Tracker) | ToyotaWaits'
    );
    expect(metadata.description).toBe(
      `Track real-time crowdsourced Toyota Grand Highlander delivery wait times and allocations across Canada (Updated ${currentMonthYear}). Compare lead times by powertrain, trim, and province.`
    );
    expect(metadata.openGraph?.title).toBe(
      'Toyota Grand Highlander Wait Times Canada (2026–2027 Backlog Tracker) | ToyotaWaits'
    );
    expect(metadata.openGraph?.description).toBe(
      `Track real-time crowdsourced Toyota Grand Highlander delivery wait times and allocations across Canada (Updated ${currentMonthYear}). Compare lead times by powertrain, trim, and province.`
    );
    expect((metadata.twitter as any)?.title).toBe(
      'Toyota Grand Highlander Wait Times Canada (2026–2027 Backlog Tracker) | ToyotaWaits'
    );
    expect((metadata.twitter as any)?.description).toBe(
      `Track real-time crowdsourced Toyota Grand Highlander delivery wait times and allocations across Canada (Updated ${currentMonthYear}). Compare lead times by powertrain, trim, and province.`
    );
    expect(metadata.alternates?.canonical).toBe(
      'https://www.toyotawaits.ca/wait-times/grand-highlander'
    );
  });

  it('generates high-intent dynamic metadata with canonical URL and dynamic freshness date', async () => {
    const shortMonthYear = new Date().toLocaleString('en-US', { month: 'short', year: 'numeric' });
    const metadata = await generateMetadata({
      params: Promise.resolve({ model: 'rav4' }),
    });

    expect(metadata.title).toBe(
      `[${shortMonthYear}] Toyota RAV4 Wait Times Canada: Hybrid (HEV) & PHEV (ON, BC, QC, AB)`
    );
    expect(metadata.description).toBe(
      `[${shortMonthYear}] Live 2026–2027 Toyota RAV4 Hybrid (HEV, ~4–9 mo) and Plug-in Hybrid (PHEV, ~10–14 mo) wait times across ON, BC, QC, and AB. Compare provincial spreads, dealer allocations, and 2027 rollover updates.`
    );
    expect(metadata.alternates?.canonical).toBe('https://www.toyotawaits.ca/wait-times/rav4');

    const siennaMetadata = await generateMetadata({
      params: Promise.resolve({ model: 'sienna' }),
    });

    expect(siennaMetadata.title).toBe(
      `[${shortMonthYear}] Toyota Sienna Live Tracker (2026–2027): Real Wait Times by Province`
    );
    expect(siennaMetadata.description).toBe(
      `[${shortMonthYear}] Updated 2026–2027 Toyota Sienna wait times in Ontario & Canada (~12–14 mo median). Compare real dealer waitlist timelines, Hybrid AWD/FWD trim spreads, and 2027 rollover allocations.`
    );
    expect(siennaMetadata.alternates?.canonical).toBe('https://www.toyotawaits.ca/wait-times/sienna');
  });

  it('optimizes Corolla dynamic title, h1, and description for 2026–2027 delivery tracking', async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ model: 'corolla' }),
    });

    expect(metadata.title).toBe(
      'Toyota Corolla Wait Times Canada (2026–2027 Delivery Tracker) | ToyotaWaits'
    );
    expect(metadata.description).toContain('incoming 2027 allocations');
    expect(metadata.description).toContain('remaining 2026 units');
    expect(metadata.alternates?.canonical).toBe('https://www.toyotawaits.ca/wait-times/corolla');

    const jsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'corolla' }),
    });
    render(jsx);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Toyota Corolla Wait Times in Canada (2026–2027 Delivery Tracker)',
      })
    ).toBeInTheDocument();
  });

  it('renders exact <h1>, Position Zero answer box, fast summary grid, calculator banner, and Sienna hitch guide banner', async () => {
    const currentMonthYear = new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' });
    const jsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'sienna' }),
    });

    let container: HTMLElement = document.body;
    await act(async () => {
      const rendered = render(jsx);
      container = rendered.container;
    });

    // Verify exact H1 search target for Sienna Tracker & Wait Times
    const heading = screen.getByRole('heading', {
      level: 1,
      name: 'Toyota Sienna Tracker & Wait Times (2026–2027)',
    });
    expect(heading).toBeInTheDocument();
    expect(screen.getByTestId('sienna-hero-subtitle')).toHaveTextContent(
      /live 2026–2027 Toyota Sienna hybrid allocations.*waitlist movement.*trim-level delivery timelines/i
    );

    // Verify Featured Snippet Position Zero Answer Box
    const snippetBox = screen.getByTestId('featured-snippet-box');
    expect(snippetBox).toBeInTheDocument();
    expect(screen.getByText(/Quick Summary • Canadian Delivery Overview/i)).toBeInTheDocument();
    expect(screen.getByText('Canadian Median Wait')).toBeInTheDocument();
    const freshnessBadge = screen.getByTestId('queue-freshness-badge');
    expect(freshnessBadge).toBeInTheDocument();
    expect(freshnessBadge.textContent).toMatch(
      /Based on \d+ verified deliver(y|ies) in the last 180 days|Planning benchmark anchored to regional allocation cadence/
    );
    expect(screen.getAllByText('Powertrain Breakdown').length).toBeGreaterThan(0);
    expect(screen.getByText('Regional Lead Times')).toBeInTheDocument();
    expect(screen.getByText(/Fastest:/i)).toBeInTheDocument();
    expect(screen.getByText(/Slowest:/i)).toBeInTheDocument();

    // Verify Benchmark My Order Acquisition Widget is mounted
    const benchmarkWidget = screen.getByTestId('benchmark-order-widget');
    expect(benchmarkWidget).toBeInTheDocument();
    expect(screen.getByText('Where Do You Stand in Line?')).toBeInTheDocument();

    // Verify fast summary grid columns
    expect(screen.getAllByText('Powertrain').length).toBeGreaterThan(0);
    expect(screen.getByText('National Median')).toBeInTheDocument();
    expect(screen.getByText('BC Lead Time')).toBeInTheDocument();
    expect(screen.getByText('Ontario Lead Time')).toBeInTheDocument();
    expect(screen.getAllByText('Hybrid AWD / FWD').length).toBeGreaterThan(0);

    // Verify "Skip the Wait" Live Inventory Bridge Card
    const alertBridge = screen.getByTestId('model-drop-alert-bridge');
    expect(alertBridge).toBeInTheDocument();
    expect(screen.getByText(/⚡ SKIP THE QUEUE/i)).toBeInTheDocument();
    expect(screen.getByText(/Skip the Queue: Get Free Toyota Sienna Drop Alerts/i)).toBeInTheDocument();
    const liveStockLink = screen.getByRole('link', { name: /View Live (Toyota )?Sienna Stock ↗/i });
    expect(liveStockLink).toHaveAttribute('href', '/inventory?model=sienna');

    // Verify Contextual Calculator Bridge & Delivery Day Preparation Bridge Cards
    const calcBanner = screen.getByTestId('calculator-teaser-banner');
    expect(calcBanner).toBeInTheDocument();
    expect(screen.getByText(/⚡ Financial Break-Even Analysis/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Is the Hybrid Worth the Wait\? Calculate Annual Fuel Savings/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Calculate your annual fuel savings and determine if paying the hybrid premium or waiting out the queue makes financial sense\./i
      )
    ).toBeInTheDocument();
    const calcCta = screen.getByRole('link', { name: /Calculate Payback & Savings →/i });
    expect(calcCta).toHaveAttribute('href', '/calculator/sienna-hybrid');

    const deliveryPrepBanner = screen.getByTestId('delivery-prep-teaser-banner');
    expect(deliveryPrepBanner).toBeInTheDocument();
    expect(screen.getByText(/📋 Delivery Day Prep/i)).toBeInTheDocument();
    expect(screen.getByText(/Taking delivery in the next 30–90 days\?/i)).toBeInTheDocument();
    expect(
      screen.getByText(
        /Avoid unexpected dealer doc fees, unverified accessory packages, and inspect fit-and-finish before signing\./i
      )
    ).toBeInTheDocument();
    const deliveryPrepCta = screen.getByRole('link', { name: /View Delivery Checklist →/i });
    expect(deliveryPrepCta).toHaveAttribute('href', '/delivery-prep');

    const ecpBanner = screen.getByTestId('ecp-warranty-teaser-banner');
    expect(ecpBanner).toBeInTheDocument();
    expect(screen.getByText(/🛡️ Finance Office Defense/i)).toBeInTheDocument();
    expect(screen.getByText(/Quoted \$3,000\+ for Toyota ECP Extended Warranty\?/i)).toBeInTheDocument();
    expect(
      screen.getByText(
        /Break down factory hybrid coverage overlap, dealer margins, and whether extended protection makes financial sense for your Sienna\./i
      )
    ).toBeInTheDocument();
    const ecpCta = screen.getByRole('link', { name: /Check ECP Warranty Breakdown →/i });
    expect(ecpCta).toHaveAttribute('href', '/guides/toyota-ecp-warranty-guide');

    // Verify Breakdown sections (<h2>)
    expect(screen.getByText(/Trim & Powertrain Delivery Spreads/i)).toBeInTheDocument();
    expect(screen.getByText(/Provincial Allocation Breakdown \(BC, AB, ON, QC\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Model-Specific Allocation Tips & Order Guidance/i)).toBeInTheDocument();
    expect(screen.getByText(/Recent Verified Submissions & Delivery Log/i)).toBeInTheDocument();
    expect(screen.getByText(/Frequently Asked Questions: Toyota Sienna Wait Times/i)).toBeInTheDocument();

    // Verify Sienna Delivery Prep & Hitch Guide Banner
    expect(screen.getAllByText('Prepping for Delivery Day?').length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByText(
        /Waiting on your Sienna allocation\? Review the 7 community-vetted day-one accessories/i
      )
    ).toBeInTheDocument();
    const deliveryGearLink = screen.getByRole('link', { name: /View Sienna Delivery Gear Guide →/i });
    expect(deliveryGearLink).toHaveAttribute('href', '/guides/toyota-sienna-must-have-accessories');
    const hitchLink = screen.getByRole('link', { name: /Sienna Hitch & Kick-Sensor Guide →/i });
    expect(hitchLink).toHaveAttribute('href', '/guides/toyota-sienna-trailer-hitch-guide');

    // Verify 2026 vs 2027 Sienna Guide Callout Banner
    expect(screen.getByText('2026 Allocation vs. Early-2027 Sienna?')).toBeInTheDocument();
    expect(
      screen.getByText(
        /Arriving in early 2027, the 2027 Sienna adds Toyota Safety Sense 4\.0 \(TSS 4\.0\), a 251-hp 6th-gen hybrid \(THS 6\)/i
      )
    ).toBeInTheDocument();
    const comparisonLink = screen.getByRole('link', { name: /Read 2026 vs\. 2027 Comparison →/i });
    expect(comparisonLink).toHaveAttribute('href', '/guides/toyota-sienna-2026-vs-2027');

    // Verify JSON-LD Schema
    const script = container.querySelector('script[type="application/ld+json"]');
    expect(script).not.toBeNull();
    const json = JSON.parse(script!.textContent || '{}');
    expect(json['@context']).toBe('https://schema.org');

    const dataset = json['@graph'].find((e: any) => e['@type'] === 'Dataset');
    expect(dataset).toBeDefined();
    expect(dataset.name).toBe(`Toyota Sienna Wait Times in Canada (${currentMonthYear} Tracker)`);
    expect(dataset.license).toBe('https://creativecommons.org/licenses/by-nc/4.0/');
    expect(dataset.spatialCoverage).toBe('Canada');

    const faqPage = json['@graph'].find((e: any) => e['@type'] === 'FAQPage');
    expect(faqPage).toBeDefined();
    expect(faqPage.mainEntity.length).toBeGreaterThanOrEqual(2);
    // Core user queries
    expect(faqPage.mainEntity[0].name).toBe('What is the average wait time for a Toyota Sienna in Canada?');
    expect(faqPage.mainEntity[1].name).toBe('Which Canadian province has the shortest wait time for the Sienna?');
  });

  it('renders 2026 vs 2027 comparison card for RAV4 wait times page', async () => {
    const jsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'rav4' }),
    });

    render(jsx);

    expect(screen.getByText('Allocated a 2026 or Holding Out for a 2027 RAV4?')).toBeInTheDocument();
    expect(
      screen.getByText(
        /Toyota has announced major 2027 hardware revisions including native NACS Tesla charging and Level 3 DC fast charging\. Compare the changes before passing on an allocation\./i
      )
    ).toBeInTheDocument();
    const comparisonLink = screen.getByRole('link', { name: /Read 2026 vs\. 2027 Comparison →/i });
    expect(comparisonLink).toHaveAttribute('href', '/guides/toyota-rav4-2026-vs-2027');
  });

  it('renders 2026 vs 2027 comparison card for Grand Highlander wait times page', async () => {
    const jsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'grand-highlander' }),
    });

    render(jsx);

    expect(screen.getByText('Allocated a 2026 or Waiting for a 2027 Grand Highlander?')).toBeInTheDocument();
    expect(
      screen.getByText(
        /Toyota has officially announced the 2027 Grand Highlander featuring a new lifted Woodland Edition\. Compare the trim changes and see how queue rollovers work\./i
      )
    ).toBeInTheDocument();
    const comparisonLink = screen.getByRole('link', { name: /Read 2026 vs\. 2027 Comparison →/i });
    expect(comparisonLink).toHaveAttribute('href', '/guides/toyota-grand-highlander-2026-vs-2027');
  });

  it('renders 2026 vs 2027 comparison bridge card for Corolla Cross wait times page linking to guide and live inventory', async () => {
    const jsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'corolla-cross' }),
    });

    render(jsx);

    expect(screen.getByText('Allocated a 2026 or Rolling Over to a 2027 Corolla Cross?')).toBeInTheDocument();
    const ccComparisonLink = screen.getByRole('link', { name: /Read 2026 vs\. 2027 Corolla Cross Guide →/i });
    expect(ccComparisonLink).toHaveAttribute('href', '/guides/toyota-corolla-cross-2026-vs-2027');

    expect(screen.getByText(/2027 Canadian pricing is up ~\$565–\$956 with identical 196-hp hybrid specs\. See whether to claim an incoming 2026 build or wait\./i)).toBeInTheDocument();

  });

  it('renders distinct data separation for rav4, sienna, and tacoma', async () => {
    const currentMonthYear = new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' });
    // 1. RAV4
    const rav4Jsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'rav4' }),
    });
    const rav4Render = render(rav4Jsx);
    expect(rav4Render.getByRole('heading', { level: 1, name: `Toyota RAV4 Wait Times Canada (Updated ${currentMonthYear})` })).toBeInTheDocument();
    expect(rav4Render.queryByText('Gas')).not.toBeInTheDocument();
    expect(rav4Render.getAllByText('Hybrid').length).toBeGreaterThan(0);
    expect(rav4Render.getAllByText('Plug-in Hybrid').length).toBeGreaterThan(0);
    // RAV4 has calculator banner linking to /calculator/rav4-hybrid
    expect(rav4Render.getByTestId('calculator-teaser-banner')).toBeInTheDocument();
    expect(
      rav4Render.getByRole('link', { name: /Calculate Payback & Savings →/i })
    ).toHaveAttribute('href', '/calculator/rav4-hybrid');
    expect(rav4Render.getByRole('heading', { level: 2, name: '2026–2027 Toyota RAV4 Canada: 100% Electrified Wait Times & Base Pricing' })).toBeInTheDocument();
    expect(rav4Render.getByTestId('rav4-summary-card')).toBeInTheDocument();
    expect(rav4Render.queryByText('Gas (LE/XLE/Trail)')).not.toBeInTheDocument();
    expect(rav4Render.getByText('Hybrid (LE/XLE/Woodland/XSE/Limited)')).toBeInTheDocument();
    expect(rav4Render.getByText(/MSRP ~\$37,500 CAD/)).toBeInTheDocument();
    expect(rav4Render.getByText(/Average Wait: ~4–9 months/)).toBeInTheDocument();
    expect(rav4Render.getByText('Plug-in Hybrid (SE/XSE/GR SPORT)')).toBeInTheDocument();
    expect(rav4Render.getByText(/MSRP ~\$48,750 CAD/)).toBeInTheDocument();
    expect(rav4Render.getByText(/Average Wait: ~10–14 months/)).toBeInTheDocument();
    expect(rav4Render.getByText(/100% electrified.*In Canada, the average wait time for a RAV4 Hybrid is currently .* months, with fastest deliveries reported in Alberta and longer queues in BC and Ontario\./i)).toBeInTheDocument();
    const rav4RolloverQa = rav4Render.getByTestId('ca-rollover-tradein-qa');
    expect(rav4RolloverQa).toBeInTheDocument();
    expect(within(rav4RolloverQa).getByRole('heading', { level: 2 })).toHaveTextContent(
      /2026–2027 RAV4 Order Rollover, Trade-In & Allocation Q&A/i
    );
    expect(within(rav4RolloverQa).getAllByRole('heading', { level: 3 }).length).toBe(3);
    rav4Render.unmount();

    // 2. Tacoma
    const tacomaJsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'tacoma' }),
    });
    const tacomaRender = render(tacomaJsx);
    expect(tacomaRender.getByRole('heading', { level: 1, name: `Toyota Tacoma Wait Times Canada (Updated ${currentMonthYear})` })).toBeInTheDocument();
    expect(tacomaRender.getAllByText('i-FORCE').length).toBeGreaterThan(0);
    expect(tacomaRender.getAllByText('i-FORCE MAX').length).toBeGreaterThan(0);
    // Tacoma routes calculator bridge to fallback /calculator?model=tacoma
    expect(tacomaRender.getByTestId('calculator-teaser-banner')).toBeInTheDocument();
    expect(
      tacomaRender.getByRole('link', { name: /Calculate Payback & Savings →/i })
    ).toHaveAttribute('href', '/calculator?model=tacoma');
    tacomaRender.unmount();
  });

  it('renders Delivery Day Upgrades & Partner Deals section with Muslogy partner items for rav4, sienna, and grand-highlander', async () => {
    // 1. RAV4 Wait Times Page
    const rav4Jsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'rav4' }),
    });
    const rav4Render = render(rav4Jsx);
    expect(rav4Render.getByTestId('partner-deals-section')).toBeInTheDocument();
    expect(rav4Render.getAllByText(/Delivery Day Upgrades & Partner Deals/i).length).toBeGreaterThan(0);
    expect(rav4Render.getAllByText(/Muslogy Center Console Organizer Tray/i).length).toBeGreaterThan(0);
    expect(rav4Render.getAllByText('Toyotawaits').length).toBeGreaterThan(0);
    expect(rav4Render.getAllByText(/Partner Deal · 2% Off/i).length).toBeGreaterThan(0);

    const rav4Link = rav4Render.getAllByRole('link', { name: /Get 2% Off on Muslogy/i })[0];
    expect(rav4Link).toHaveAttribute('href', '/out/muslogy-rav4');
    expect(rav4Link).toHaveAttribute('target', '_blank');
    expect(rav4Link).toHaveAttribute('rel', 'sponsored noopener noreferrer');
    rav4Render.unmount();

    // 2. Sienna Wait Times Page
    const siennaJsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'sienna' }),
    });
    const siennaRender = render(siennaJsx);
    expect(siennaRender.getByTestId('partner-deals-section')).toBeInTheDocument();
    expect(siennaRender.getAllByText(/Delivery Day Upgrades & Partner Deals/i).length).toBeGreaterThan(0);
    expect(siennaRender.getAllByText(/Muslogy Sliding Center Console & Bridge Organizer/i).length).toBeGreaterThan(0);

    const partnerDealsSection = siennaRender.getByTestId('partner-deals-section');
    const siennaLink = within(partnerDealsSection).getAllByRole('link', {
      name: /Get 2% Off on Muslogy/i,
    })[0];
    expect(siennaLink).toHaveAttribute('href', '/out/muslogy-console');
    siennaRender.unmount();

    // 3. Grand Highlander Wait Times Page
    const ghJsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'grand-highlander' }),
    });
    const ghRender = render(ghJsx);
    expect(ghRender.getByTestId('partner-deals-section')).toBeInTheDocument();
    expect(ghRender.getAllByText(/Delivery Day Upgrades & Partner Deals/i).length).toBeGreaterThan(0);
    expect(ghRender.getAllByText(/Muslogy Center Console Dual-Tier Divider Tray/i).length).toBeGreaterThan(0);
    expect(
      ghRender.getByRole('link', { name: /Calculate Payback & Savings →/i })
    ).toHaveAttribute('href', '/calculator/grand-highlander');
    ghRender.unmount();

    // Verify dynamic model context mapping helper
    expect(getCalculatorBridgeHref('rav4')).toBe('/calculator/rav4-hybrid');
    expect(getCalculatorBridgeHref('rav4-hybrid')).toBe('/calculator/rav4-hybrid');
    expect(getCalculatorBridgeHref('sienna')).toBe('/calculator/sienna-hybrid');
    expect(getCalculatorBridgeHref('grand-highlander')).toBe('/calculator/grand-highlander');
    expect(getCalculatorBridgeHref('camry')).toBe('/calculator?model=camry');
    expect(getCalculatorBridgeHref('corolla')).toBe('/calculator?model=corolla');
  });

  it('renders the seasonal Canadian winter delivery alert banner with tire and winter-prep cross-links', async () => {
    const rav4Jsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'rav4' }),
    });
    const { getByTestId, getByRole, unmount } = render(rav4Jsx);

    const banner = getByTestId('seasonal-winter-delivery-banner');
    expect(banner).toBeInTheDocument();
    expect(banner).toHaveTextContent(/Taking winter delivery\? Check factory OEM tire specs/i);

    const tireLink = getByRole('link', { name: /Tire Fitment Guide →/i });
    expect(tireLink).toHaveAttribute('href', '/tires');

    const prepLink = getByRole('link', { name: /Winter Prep Checklist →/i });
    expect(prepLink).toHaveAttribute('href', '/winter-prep');

    unmount();
  });

  it('triggers notFound() when an invalid slug is requested', async () => {
    await expect(
      ModelWaitTimePage({
        params: Promise.resolve({ model: 'invalid-model-slug' }),
      })
    ).rejects.toThrow();
  });

  it('renders consolidated WhileYouWaitGear beneath ModelDropAlertBridge without redundant above-the-fold gear carousels', async () => {
    const spy = vi.spyOn(popularityData, 'getPopularAccessoryWeights').mockResolvedValue({
      '4k-front-rear-dash-cam': 120,
      'all-weather-floor-liners': 25,
    });

    const rav4Jsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'rav4' }),
    });
    const { getByTestId, queryByTestId, unmount } = render(rav4Jsx);

    const alertBridge = getByTestId('model-drop-alert-bridge');
    const gearShelf = getByTestId('while-you-wait-gear');
    expect(alertBridge).toBeInTheDocument();
    expect(gearShelf).toBeInTheDocument();

    // Redundant above-the-fold carousels are removed
    expect(queryByTestId('day-one-gear-shelf')).not.toBeInTheDocument();
    expect(queryByTestId('delivery-day-prep-shelf')).not.toBeInTheDocument();

    // Verify WhileYouWaitGear appears after ModelDropAlertBridge in DOM order
    expect(
      alertBridge.compareDocumentPosition(gearShelf) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();

    // Verify MapleTorque (CA) and Muslogy are surfaced inside the unified shelf
    const mapleCard = within(gearShelf).getByTestId('mapletorque-sponsored-card');
    expect(mapleCard).toBeInTheDocument();
    const mapleLinks = within(mapleCard).getAllByRole('link');
    expect(mapleLinks.length).toBeGreaterThanOrEqual(1);
    for (const link of mapleLinks) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'sponsored noopener noreferrer nofollow');
    }

    const muslogyLinks = within(gearShelf).getAllByRole('link', { name: /View .* on Muslogy/i });
    expect(muslogyLinks.length).toBeGreaterThanOrEqual(1);

    spy.mockRestore();
    unmount();
  });

  it('surfaces Muslogy 2% Off Direct Deal cards (Code: Toyotawaits) on /wait-times/sienna and /wait-times/grand-highlander', async () => {
    const siennaJsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'sienna' }),
    });
    const siennaRender = render(siennaJsx);
    const siennaShelf = siennaRender.getByTestId('sienna-muslogy-partner-shelf');
    expect(siennaShelf).toHaveTextContent(/Use code Toyotawaits \(2% OFF\)/i);
    const siennaLinks = siennaShelf.querySelectorAll('a[href="/out/muslogy-sienna"]');
    expect(siennaLinks.length).toBe(4);
    siennaLinks.forEach((link) => {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'sponsored noopener noreferrer');
    });
    siennaRender.unmount();

    const ghJsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'grand-highlander' }),
    });
    const ghRender = render(ghJsx);
    const ghShelf = ghRender.getByTestId('grand-highlander-muslogy-partner-shelf');
    expect(ghShelf).toHaveTextContent(/Use code Toyotawaits \(2% OFF\)/i);
    const ghLinks = ghShelf.querySelectorAll('a[href="/out/muslogy-grand-highlander"]');
    expect(ghLinks.length).toBe(4);
    ghLinks.forEach((link) => {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'sponsored noopener noreferrer');
    });
    ghRender.unmount();
  });

  it('renders Trim & Allocation Breakdown Matrix for RAV4, Corolla Cross, and Grand Highlander with localized MSRPs and without breaking other models', async () => {
    // 1. Canadian market (default)
    const rav4Jsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'rav4' }),
    });
    const rav4Render = render(rav4Jsx);
    const rav4Matrix = rav4Render.getByTestId('trim-allocation-matrix');
    expect(rav4Matrix).toBeInTheDocument();
    expect(within(rav4Matrix).getByText('Trim Level, Wait Time & Key Upgrades')).toBeInTheDocument();
    expect(within(rav4Matrix).queryByText('LE AWD')).not.toBeInTheDocument();
    expect(within(rav4Matrix).getByText('Hybrid LE AWD (US: LE FWD/AWD)')).toBeInTheDocument();
    expect(within(rav4Matrix).getByText('Hybrid XLE / XLE Premium AWD (US: SE / XLE Premium)')).toBeInTheDocument();
    expect(within(rav4Matrix).getByText('Hybrid Woodland AWD (US: HEV & PHEV)')).toBeInTheDocument();
    expect(within(rav4Matrix).getByText('Hybrid XSE / Limited AWD')).toBeInTheDocument();
    expect(within(rav4Matrix).getByText('Plug-in Hybrid (PHEV) SE AWD')).toBeInTheDocument();
    expect(within(rav4Matrix).getByText('Plug-in Hybrid (PHEV) XSE / GR SPORT AWD')).toBeInTheDocument();
    expect(within(rav4Matrix).getByText('$37,500 CAD')).toBeInTheDocument();
    expect(within(rav4Matrix).getByText('$41,500 CAD')).toBeInTheDocument();
    expect(within(rav4Matrix).getByText('$45,950 CAD')).toBeInTheDocument();
    expect(within(rav4Matrix).getByText('$48,850 CAD')).toBeInTheDocument();
    expect(within(rav4Matrix).getByText('$48,750 CAD')).toBeInTheDocument();
    expect(within(rav4Matrix).getByText('$56,400 CAD')).toBeInTheDocument();
    expect(within(rav4Matrix).getByText(/Stepping down one trim tier/i)).toBeInTheDocument();
    rav4Render.unmount();

    const ccJsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'corolla-cross' }),
    });
    const ccRender = render(ccJsx);
    const ccMatrix = ccRender.getByTestId('trim-allocation-matrix');
    expect(ccMatrix).toBeInTheDocument();
    expect(within(ccMatrix).getByText('L / LE')).toBeInTheDocument();
    expect(within(ccMatrix).getByText('Hybrid XSE AWD')).toBeInTheDocument();
    expect(within(ccMatrix).getByText('$28,890 CAD')).toBeInTheDocument();
    expect(within(ccMatrix).getByText('$39,550 CAD')).toBeInTheDocument();
    ccRender.unmount();

    const ghJsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'grand-highlander' }),
    });
    const ghRender = render(ghJsx);
    const ghMatrix = ghRender.getByTestId('trim-allocation-matrix');
    expect(ghMatrix).toBeInTheDocument();
    expect(within(ghMatrix).getByText('Hybrid Woodland Edition (2027+)')).toBeInTheDocument();
    expect(within(ghMatrix).getByText('Hybrid MAX Platinum AWD')).toBeInTheDocument();
    expect(within(ghMatrix).getByText('$53,180 CAD')).toBeInTheDocument();
    expect(within(ghMatrix).getByText('$68,750 CAD')).toBeInTheDocument();
    ghRender.unmount();

    // 2. US market localization
    const hostSpy = vi.spyOn(hostMetadata, 'getRequestMarketMetadata').mockResolvedValue({
      market: 'US',
      isUS: true,
      baseUrl: 'https://www.toyotawaits.com',
      alternatesLanguages: {
        'en-CA': 'https://www.toyotawaits.ca/wait-times/rav4',
        'en-US': 'https://www.toyotawaits.com/wait-times/rav4',
        'x-default': 'https://www.toyotawaits.ca/wait-times/rav4',
      },
    });

    const rav4UsJsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'rav4' }),
    });
    const rav4UsRender = render(rav4UsJsx);
    const rav4UsMatrix = rav4UsRender.getByTestId('trim-allocation-matrix');
    expect(within(rav4UsMatrix).getByText('$32,300 USD')).toBeInTheDocument();
    expect(within(rav4UsMatrix).getByText('$36,500 USD')).toBeInTheDocument();
    expect(within(rav4UsMatrix).getByText('$40,655 USD')).toBeInTheDocument();
    expect(within(rav4UsMatrix).getByText('$41,900 USD')).toBeInTheDocument();
    expect(within(rav4UsMatrix).getByText('$42,100 USD')).toBeInTheDocument();
    expect(within(rav4UsMatrix).getByText('$47,800 USD')).toBeInTheDocument();
    expect(within(rav4UsMatrix).queryByText('$37,500 CAD')).not.toBeInTheDocument();
    expect(within(rav4UsMatrix).queryByText('$35,950 CAD')).not.toBeInTheDocument();
    rav4UsRender.unmount();
    hostSpy.mockRestore();

    // 3. Other models (e.g. Sienna and Corolla) do not render the matrix
    const siennaJsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'sienna' }),
    });
    const siennaRender = render(siennaJsx);
    expect(siennaRender.queryByTestId('trim-allocation-matrix')).not.toBeInTheDocument();
    siennaRender.unmount();

    const corollaJsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'corolla' }),
    });
    const corollaRender = render(corollaJsx);
    expect(corollaRender.queryByTestId('trim-allocation-matrix')).not.toBeInTheDocument();
    corollaRender.unmount();
  });

  it('renders 2027 Corolla 60th Anniversary Special Edition callout on /wait-times/corolla when isUS === false and hides it when isUS === true', async () => {
    const corollaCaJsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'corolla' }),
    });
    const corollaCaRender = render(corollaCaJsx);
    const callout = corollaCaRender.getByTestId('corolla-2027-60th-anniversary-callout');
    expect(callout).toBeInTheDocument();
    expect(callout).toHaveTextContent('250 Units in Canada');
    expect(callout).toHaveTextContent('$33,940 CAD');
    expect(callout).toHaveTextContent('$37,428 est.');
    expect(callout).toHaveTextContent('18" black-finished machined alloys');
    expect(callout).toHaveTextContent('2.0L 169 hp');
    expect(callout).toHaveTextContent('1.8L 138 hp');
    corollaCaRender.unmount();

    const hostSpy = vi.spyOn(hostMetadata, 'getRequestMarketMetadata').mockResolvedValue({
      market: 'US',
      isUS: true,
      baseUrl: 'https://www.toyotawaits.com',
      alternatesLanguages: {
        'en-CA': 'https://www.toyotawaits.ca/wait-times/corolla',
        'en-US': 'https://www.toyotawaits.com/wait-times/corolla',
        'x-default': 'https://www.toyotawaits.ca/wait-times/corolla',
      },
    });
    const corollaUsJsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'corolla' }),
    });
    const corollaUsRender = render(corollaUsJsx);
    expect(corollaUsRender.queryByTestId('corolla-2027-60th-anniversary-callout')).not.toBeInTheDocument();
    corollaUsRender.unmount();
    hostSpy.mockRestore();
  });

  it('renders U.S. FAQ hooks for sienna and prius and gates /out/insurance card for sienna and rav4 behind US_INSURANCE_AFFILIATE_URL when isUS === true', async () => {
    const originalUsInsuranceUrl = process.env.US_INSURANCE_AFFILIATE_URL;
    delete process.env.US_INSURANCE_AFFILIATE_URL;

    // CA check: U.S. FAQ hooks and insurance card must NOT render on CA host
    const siennaCaJsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'sienna' }),
    });
    const siennaCaRender = render(siennaCaJsx);
    expect(siennaCaRender.queryByTestId('us-sienna-waitlist-faq')).not.toBeInTheDocument();
    expect(siennaCaRender.queryByTestId('us-model-insurance-card')).not.toBeInTheDocument();
    siennaCaRender.unmount();

    const hostSpy = vi.spyOn(hostMetadata, 'getRequestMarketMetadata').mockImplementation(async (path = '') => ({
      market: 'US',
      isUS: true,
      baseUrl: 'https://www.toyotawaits.com',
      alternatesLanguages: {
        'en-CA': `https://www.toyotawaits.ca${path}`,
        'en-US': `https://www.toyotawaits.com${path}`,
        'x-default': `https://www.toyotawaits.ca${path}`,
      },
    }));

    try {
      // US Sienna with US_INSURANCE_AFFILIATE_URL unset: FAQ heading renders, insurance card is hidden
      const siennaUsUnsetJsx = await ModelWaitTimePage({
        params: Promise.resolve({ model: 'sienna' }),
      });
      const siennaUsUnsetRender = render(siennaUsUnsetJsx);
      expect(
        siennaUsUnsetRender.getByRole('heading', {
          level: 2,
          name: 'Sienna Allocation & Waitlist Tracker',
        })
      ).toBeInTheDocument();
      expect(siennaUsUnsetRender.queryByTestId('us-model-insurance-card')).not.toBeInTheDocument();
      siennaUsUnsetRender.unmount();

      // US RAV4 with US_INSURANCE_AFFILIATE_URL unset: insurance card is hidden
      const rav4UsUnsetJsx = await ModelWaitTimePage({
        params: Promise.resolve({ model: 'rav4' }),
      });
      const rav4UsUnsetRender = render(rav4UsUnsetJsx);
      expect(rav4UsUnsetRender.queryByTestId('us-model-insurance-card')).not.toBeInTheDocument();
      rav4UsUnsetRender.unmount();

      // US Sienna with US_INSURANCE_AFFILIATE_URL set: /out/insurance card renders
      process.env.US_INSURANCE_AFFILIATE_URL = 'https://partners.example.com/us-insurance';
      const siennaUsJsx = await ModelWaitTimePage({
        params: Promise.resolve({ model: 'sienna' }),
      });
      const siennaUsRender = render(siennaUsJsx);
      const siennaInsuranceLink = siennaUsRender.getByTestId('us-model-insurance-cta');
      expect(siennaInsuranceLink).toHaveAttribute('href', '/out/insurance');
      expect(siennaInsuranceLink).toHaveAttribute('target', '_blank');
      expect(siennaInsuranceLink).toHaveAttribute('rel', 'nofollow sponsored noopener');
      siennaUsRender.unmount();

      // US Prius: FAQ heading + JSON-LD (no insurance card even when env is set)
      const priusUsJsx = await ModelWaitTimePage({
        params: Promise.resolve({ model: 'prius' }),
      });
      const priusUsRender = render(priusUsJsx);
      expect(
        priusUsRender.getByRole('heading', {
          level: 2,
          name: 'How Long Is the Wait for a 2026–2027 Prius?',
        })
      ).toBeInTheDocument();
      expect(priusUsRender.queryByTestId('us-model-insurance-card')).not.toBeInTheDocument();
      priusUsRender.unmount();

      // US RAV4 with US_INSURANCE_AFFILIATE_URL set: /out/insurance card renders
      const rav4UsJsx = await ModelWaitTimePage({
        params: Promise.resolve({ model: 'rav4' }),
      });
      const rav4UsRender = render(rav4UsJsx);
      const rav4InsuranceLink = rav4UsRender.getByTestId('us-model-insurance-cta');
      expect(rav4InsuranceLink).toHaveAttribute('href', '/out/insurance');
      expect(rav4InsuranceLink).toHaveAttribute('target', '_blank');
      expect(rav4InsuranceLink).toHaveAttribute('rel', 'nofollow sponsored noopener');
      rav4UsRender.unmount();
    } finally {
      hostSpy.mockRestore();
      if (originalUsInsuranceUrl === undefined) {
        delete process.env.US_INSURANCE_AFFILIATE_URL;
      } else {
        process.env.US_INSURANCE_AFFILIATE_URL = originalUsInsuranceUrl;
      }
    }
  });

  it('reframes /wait-times/sienna metadata, H1, subtitle, and tracker FAQs + JSON-LD for both isUS === true and isUS === false', async () => {
    const expectedTrackerQuestions = [
      'How does the Toyota Sienna tracker work?',
      'How long is the 2026–2027 Toyota Sienna waitlist?',
      'How often are Toyota Sienna allocations updated?',
    ];

    // 1. CA (isUS === false)
    const shortMonthYear = new Date().toLocaleString('en-US', { month: 'short', year: 'numeric' });
    const caMeta = await generateMetadata({ params: Promise.resolve({ model: 'sienna' }) });
    expect(caMeta.title).toBe(
      `[${shortMonthYear}] Toyota Sienna Live Tracker (2026–2027): Real Wait Times by Province`
    );
    expect(caMeta.description).toBe(
      `[${shortMonthYear}] Updated 2026–2027 Toyota Sienna wait times in Ontario & Canada (~12–14 mo median). Compare real dealer waitlist timelines, Hybrid AWD/FWD trim spreads, and 2027 rollover allocations.`
    );

    const caJsx = await ModelWaitTimePage({ params: Promise.resolve({ model: 'sienna' }) });
    const caRender = render(caJsx);
    expect(
      caRender.getByRole('heading', {
        level: 1,
        name: 'Toyota Sienna Tracker & Wait Times (2026–2027)',
      })
    ).toBeInTheDocument();
    expect(caRender.getByTestId('sienna-hero-subtitle')).toHaveTextContent(
      /live 2026–2027 Toyota Sienna hybrid allocations/i
    );
    const rolloverQa = caRender.getByTestId('ca-rollover-tradein-qa');
    expect(rolloverQa).toBeInTheDocument();
    expect(within(rolloverQa).getByRole('heading', { level: 2 })).toHaveTextContent(
      /2026–2027 Sienna Order Rollover, Trade-In & Allocation Q&A/i
    );
    expect(within(rolloverQa).getAllByRole('heading', { level: 3 }).length).toBe(3);
    for (const q of expectedTrackerQuestions) {
      expect(caRender.getByText(q)).toBeInTheDocument();
    }
    const caSchemas = Array.from(
      caRender.container.querySelectorAll('script[type="application/ld+json"]')
    ).map((el) => el.textContent || '');
    for (const q of expectedTrackerQuestions) {
      expect(caSchemas.every((s) => s.includes(q))).toBe(true);
    }
    caRender.unmount();

    // 2. US (isUS === true)
    const hostSpy = vi.spyOn(hostMetadata, 'getRequestMarketMetadata').mockImplementation(async (path = '') => ({
      market: 'US',
      isUS: true,
      baseUrl: 'https://www.toyotawaits.com',
      alternatesLanguages: {
        'en-CA': `https://www.toyotawaits.ca${path}`,
        'en-US': `https://www.toyotawaits.com${path}`,
        'x-default': `https://www.toyotawaits.ca${path}`,
      },
    }));

    try {
      const usMeta = await generateMetadata({ params: Promise.resolve({ model: 'sienna' }) });
      expect(usMeta.title).toBe(
        'Toyota Sienna Live Tracker (2026–2027): Real Wait Times by State'
      );
      expect(usMeta.description).toBe(
        'Track 2026–2027 Toyota Sienna hybrid allocations, dealership waitlist movement, and real-world delivery timelines across the U.S. Updated wait times by trim.'
      );
      expect(usMeta.alternates?.canonical).toBe('https://www.toyotawaits.com/wait-times/sienna');

      const usJsx = await ModelWaitTimePage({ params: Promise.resolve({ model: 'sienna' }) });
      const usRender = render(usJsx);
      expect(
        usRender.getByRole('heading', {
          level: 1,
          name: 'Toyota Sienna Tracker & Wait Times (2026–2027)',
        })
      ).toBeInTheDocument();
      expect(usRender.getByTestId('sienna-hero-subtitle')).toHaveTextContent(
        /live 2026–2027 Toyota Sienna hybrid allocations/i
      );
      for (const q of expectedTrackerQuestions) {
        expect(usRender.getByText(q)).toBeInTheDocument();
      }
      const usSchemas = Array.from(
        usRender.container.querySelectorAll('script[type="application/ld+json"]')
      ).map((el) => el.textContent || '');
      for (const q of expectedTrackerQuestions) {
        expect(usSchemas.every((s) => s.includes(q))).toBe(true);
      }
      usRender.unmount();
    } finally {
      hostSpy.mockRestore();
    }
  });

  it('renders AllocationTestBanner with Corolla Cross copy on /wait-times/corolla-cross', async () => {
    const jsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'corolla-cross' }),
    });
    render(jsx);

    expect(screen.getByTestId('allocation-test-banner')).toBeInTheDocument();
    expect(
      screen.getByText(
        /Skip the waitlist: Get an instant alert the minute an unreserved Corolla Cross hits a lot in your region\./i
      )
    ).toBeInTheDocument();
  });
});
