import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { NextRequest } from 'next/server';

const { mockTrack, mockInsert, mockFrom } = vi.hoisted(() => {
  const mockInsert = vi.fn().mockReturnValue({
    then: vi.fn((cb?: () => void) => {
      if (cb) cb();
      return Promise.resolve({ data: null, error: null });
    }),
  });
  const mockFrom = vi.fn().mockReturnValue({
    insert: mockInsert,
  });
  return {
    mockTrack: vi.fn(),
    mockInsert,
    mockFrom,
  };
});

vi.mock('@vercel/analytics', () => ({
  track: mockTrack,
}));

vi.mock('@/lib/supabase/server', () => ({
  createServerClient: () => ({
    from: mockFrom,
  }),
}));

import { GET, MAPLETORQUE_DIRECT_URLS } from '@/app/out/[slug]/route';
import { WhileYouWaitGear } from '@/components/submission/WhileYouWaitGear';
import { ModelDeliveryShelf } from '@/components/gear/ModelDeliveryShelf';
import { GearCarousel } from '@/components/gear/GearCarousel';
import { TickerWire } from '@/components/common/TickerWire';
import { InventoryExplorer, INITIAL_SAMPLE_LISTINGS } from '@/components/discovery/InventoryExplorer';
import { MapleTorqueCallout } from '@/app/guides/best-toyota-all-weather-floor-mats/MapleTorqueCallout';
import BestToyotaAllWeatherFloorMatsPage from '@/app/guides/best-toyota-all-weather-floor-mats/page';
import { MarketProvider } from '@/context/MarketContext';
import { ADMIN_OPT_OUT_KEY, IGNORE_ANALYTICS_KEY } from '@/lib/analytics';
import type { MapleTorqueSlug } from '@/config/affiliates';

const EXPECTED_SLUGS: Array<{ slug: MapleTorqueSlug; productPath: string }> = [
  {
    slug: 'mapletorque-rav4-hybrid-liners',
    productPath:
      'https://mapletorque.ca/products/husky-liners-weatherbeater-front-2nd-row-floor-liners-black-2026-toyota-rav4-hybrid-96651',
  },
  {
    slug: 'mapletorque-rav4-gas-liners',
    productPath:
      'https://mapletorque.ca/products/husky-liners-floor-liner-weatherbeater-front-rear-5501',
  },
  {
    slug: 'mapletorque-rav4-cargo',
    productPath:
      'https://mapletorque.ca/products/husky-liners-cargo-liner-weatherbeater-series-25501',
  },
  {
    slug: 'mapletorque-sienna-2021-2026',
    productPath:
      'https://mapletorque.ca/products/husky-liners-front-floor-liners-18821',
  },
  {
    slug: 'mapletorque-sienna-2011-2020',
    productPath:
      'https://mapletorque.ca/products/husky-liners-passenger-model-front-floor-liners-18851',
  },
  {
    slug: 'mapletorque-grand-highlander-liners',
    productPath:
      'https://mapletorque.ca/products/husky-liners-wb-floorliners-3-set-99351',
  },
  {
    slug: 'mapletorque-grand-highlander-cargo',
    productPath:
      'https://mapletorque.ca/products/husky-liners-wb-cargo-liner-1-25451',
  },
];

describe('MapleTorque Canadian Sponsored Placements & Tracking', () => {
  beforeEach(() => {
    mockTrack.mockReset();
    mockInsert.mockClear();
    mockFrom.mockClear();
    window.localStorage.clear();
    document.cookie = 'toyotawaits_market=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
  });

  afterEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  describe('1. /out/[slug] Cloaked Redirects & Supabase Telemetry', () => {
    it('registers all 7 MapleTorque SKUs with required Shopify UTM parameters', () => {
      expect(Object.keys(MAPLETORQUE_DIRECT_URLS)).toHaveLength(7);

      for (const { slug, productPath } of EXPECTED_SLUGS) {
        const mapped = MAPLETORQUE_DIRECT_URLS[slug];
        expect(mapped).toBeDefined();
        const url = new URL(mapped);
        expect(`${url.origin}${url.pathname}`).toBe(productPath);
        expect(url.searchParams.get('utm_source')).toBe('toyotawaits');
        expect(url.searchParams.get('utm_medium')).toBe('sponsored_placement');
        expect(url.searchParams.get('utm_campaign')).toBe('mapletorque_trial');
        expect(url.searchParams.get('utm_content')).toBe(slug);
      }
    });

    it.each(EXPECTED_SLUGS)(
      'returns 307 redirect and logs telemetry_affiliate_clicks for /out/$slug',
      async ({ slug, productPath }) => {
        const req = new NextRequest(`https://www.toyotawaits.ca/out/${slug}?model=rav4`);
        const res = await GET(req, { params: Promise.resolve({ slug }) });

        expect(res.status).toBe(307);
        const location = res.headers.get('location');
        expect(location).toBe(
          `${productPath}?utm_source=toyotawaits&utm_medium=sponsored_placement&utm_campaign=mapletorque_trial&utm_content=${slug}`
        );

        expect(mockFrom).toHaveBeenCalledWith('telemetry_affiliate_clicks');
        expect(mockInsert).toHaveBeenCalledWith({
          accessory_id: slug,
          placement: 'while_you_wait',
          model_context: 'rav4',
          target_url: location,
        });
      }
    );

    it('skips telemetry_affiliate_clicks insert when tw_admin_opt_out or tw_ignore_analytics is set', async () => {
      const slug = 'mapletorque-rav4-hybrid-liners';
      const reqAdminOptOut = new NextRequest(
        `https://www.toyotawaits.ca/out/${slug}?tw_admin_opt_out=true`
      );
      const res1 = await GET(reqAdminOptOut, { params: Promise.resolve({ slug }) });
      expect(res1.status).toBe(307);
      expect(mockInsert).not.toHaveBeenCalled();

      const reqIgnoreCookie = new NextRequest(`https://www.toyotawaits.ca/out/${slug}`, {
        headers: { cookie: 'tw_ignore_analytics=true' },
      });
      const res2 = await GET(reqIgnoreCookie, { params: Promise.resolve({ slug }) });
      expect(res2.status).toBe(307);
      expect(mockInsert).not.toHaveBeenCalled();
    });
  });

  describe('2. WhileYouWaitGear Canadian Market Gating & Fitment Routing', () => {
    it('renders MapleTorque sponsored card on CA for RAV4 with primary and secondary fitment links', () => {
      render(
        <MarketProvider initialMarket="CA">
          <WhileYouWaitGear modelName="RAV4" />
        </MarketProvider>
      );

      const card = screen.getByTestId('mapletorque-sponsored-card');
      expect(card).toBeInTheDocument();
      expect(screen.getByText('Sponsored · Canadian Retailer (ON)')).toBeInTheDocument();
      expect(screen.getByText('Husky WeatherBeater Custom Floor Liners')).toBeInTheDocument();
      expect(
        screen.getByText('Priced in CAD · No duties or brokerage · Ships from Cambridge, ON')
      ).toBeInTheDocument();

      const primaryLink = screen.getByRole('link', {
        name: /Check CAD Price & Fitment for 2026 RAV4 Hybrid on MapleTorque/i,
      });
      expect(primaryLink).toHaveAttribute('href', '/out/mapletorque-rav4-hybrid-liners');
      expect(primaryLink).toHaveAttribute('target', '_blank');
      expect(primaryLink).toHaveAttribute('rel', 'sponsored noopener noreferrer nofollow');

      const gasLink = screen.getByRole('link', { name: /2019–2025 Gas Only/i });
      expect(gasLink).toHaveAttribute('href', '/out/mapletorque-rav4-gas-liners');
      expect(gasLink).toHaveAttribute('target', '_blank');
      expect(gasLink).toHaveAttribute('rel', 'sponsored noopener noreferrer nofollow');

      const cargoLink = screen.getByRole('link', { name: /2019–2025 Cargo Liner/i });
      expect(cargoLink).toHaveAttribute('href', '/out/mapletorque-rav4-cargo');
      expect(cargoLink).toHaveAttribute('target', '_blank');
      expect(cargoLink).toHaveAttribute('rel', 'sponsored noopener noreferrer nofollow');
    });

    it('renders MapleTorque sponsored card on CA for Sienna and Grand Highlander', () => {
      const { unmount } = render(
        <MarketProvider initialMarket="CA">
          <WhileYouWaitGear modelName="Sienna" />
        </MarketProvider>
      );

      expect(
        screen.getByRole('link', {
          name: /Check CAD Price & Fitment for 2021–2026 \(2nd-Row Bench\) on MapleTorque/i,
        })
      ).toHaveAttribute('href', '/out/mapletorque-sienna-2021-2026');
      expect(screen.getByRole('link', { name: /2011–2020 Passenger Front/i })).toHaveAttribute(
        'href',
        '/out/mapletorque-sienna-2011-2020'
      );
      unmount();

      render(
        <MarketProvider initialMarket="CA">
          <WhileYouWaitGear modelName="Grand Highlander" />
        </MarketProvider>
      );

      expect(
        screen.getByRole('link', {
          name: /Check CAD Price & Fitment for 2024–2026 Front & 2nd Row on MapleTorque/i,
        })
      ).toHaveAttribute('href', '/out/mapletorque-grand-highlander-liners');
      expect(screen.getByRole('link', { name: /2024–2026 Cargo Liner/i })).toHaveAttribute(
        'href',
        '/out/mapletorque-grand-highlander-cargo'
      );
    });

    it('hides MapleTorque sponsored card on US (toyotawaits.com) sessions', () => {
      render(
        <MarketProvider initialMarket="US">
          <WhileYouWaitGear modelName="RAV4" />
        </MarketProvider>
      );

      expect(screen.queryByTestId('mapletorque-sponsored-card')).not.toBeInTheDocument();
      expect(screen.queryByText('Sponsored · Canadian Retailer (ON)')).not.toBeInTheDocument();
    });
  });

  describe('3. Floor Mat Guide MapleTorque Callout & Analytics Events', () => {
    it('renders all 7 MapleTorque fitment links grouped by model on CA and hides on US', () => {
      const { unmount } = render(
        <MarketProvider initialMarket="CA">
          <MapleTorqueCallout />
        </MarketProvider>
      );

      expect(screen.getByTestId('mapletorque-guide-callout')).toBeInTheDocument();
      expect(
        screen.getByText('Sponsored Canadian Retailer · MapleTorque (Cambridge, ON)')
      ).toBeInTheDocument();
      expect(screen.getByText('RAV4 Hybrid')).toBeInTheDocument();
      expect(screen.getByText('RAV4 Gas')).toBeInTheDocument();
      expect(screen.getByText('Sienna')).toBeInTheDocument();
      expect(screen.getByText('Grand Highlander')).toBeInTheDocument();

      const links = screen.getAllByRole('link');
      expect(links).toHaveLength(7);
      links.forEach((link) => {
        expect(link).toHaveAttribute('target', '_blank');
        expect(link).toHaveAttribute('rel', 'sponsored noopener noreferrer nofollow');
        expect(link.getAttribute('href')).toMatch(/^\/out\/mapletorque-/);
      });
      unmount();

      render(
        <MarketProvider initialMarket="US">
          <MapleTorqueCallout />
        </MarketProvider>
      );
      expect(screen.queryByTestId('mapletorque-guide-callout')).not.toBeInTheDocument();
    });

    it('renders MapleTorqueCallout once, directly below the Head-to-Head Comparison Matrix and above Section 1 on the floor mats guide page', () => {
      const { container } = render(
        <MarketProvider initialMarket="CA">
          <BestToyotaAllWeatherFloorMatsPage />
        </MarketProvider>
      );

      const callouts = screen.getAllByTestId('mapletorque-guide-callout');
      expect(callouts).toHaveLength(1);

      const comparisonHeading = screen.getByText(
        /Head-to-Head Comparison: TuxMat vs\. WeatherTech vs\. OEM/i
      );
      const section1Heading = screen.getByText(
        /1\. Why OEM Carpet Mats Fail Catastrophically in Canadian Winters/i
      );
      const anchorWrapper = container.querySelector('#mapletorque-ca');
      expect(anchorWrapper).not.toBeNull();
      expect(anchorWrapper).toContainElement(callouts[0]);

      // Verify DOM order: Comparison Heading < MapleTorqueCallout < Section 1 Heading
      expect(
        comparisonHeading.compareDocumentPosition(callouts[0]) &
          Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();
      expect(
        callouts[0].compareDocumentPosition(section1Heading) &
          Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();
    });

    it('renders secondary CA-only MapleTorque buttons under RAV4, Sienna, and Grand Highlander cards with placement "guide" and hides on US', () => {
      const { unmount } = render(
        <MarketProvider initialMarket="CA">
          <BestToyotaAllWeatherFloorMatsPage />
        </MarketProvider>
      );

      const rav4Wrapper = screen.getByTestId('mapletorque-secondary-rav4');
      const siennaWrapper = screen.getByTestId('mapletorque-secondary-sienna');
      const ghWrapper = screen.getByTestId('mapletorque-secondary-grand-highlander');

      const rav4Link = rav4Wrapper.querySelector('a');
      const siennaLink = siennaWrapper.querySelector('a');
      const ghLink = ghWrapper.querySelector('a');

      expect(rav4Link).toHaveAttribute('href', '/out/mapletorque-rav4-hybrid-liners');
      expect(siennaLink).toHaveAttribute('href', '/out/mapletorque-sienna-2021-2026');
      expect(ghLink).toHaveAttribute('href', '/out/mapletorque-grand-highlander-liners');
      expect(
        screen.getByText('2026 Hybrid · 2019–2025 Gas also available')
      ).toBeInTheDocument();

      [rav4Link, siennaLink, ghLink].forEach((link) => {
        expect(link).toHaveAttribute('target', '_blank');
        expect(link).toHaveAttribute('rel', 'sponsored noopener noreferrer nofollow');
        expect(link).toHaveTextContent(
          'Husky WeatherBeater Alternative (Canada · CAD, No Duties) →'
        );
      });

      fireEvent.click(rav4Link!);
      expect(mockTrack).toHaveBeenCalledWith('affiliate_gear_clicked', {
        accessoryId: 'mapletorque-rav4-hybrid-liners',
        model: 'rav4',
        placement: 'guide',
      });
      expect(mockTrack).toHaveBeenCalledWith('sponsored_retailer_clicked', {
        partner: 'mapletorque',
        accessoryId: 'mapletorque-rav4-hybrid-liners',
        model: 'rav4',
        placement: 'guide',
      });
      unmount();

      render(
        <MarketProvider initialMarket="US">
          <BestToyotaAllWeatherFloorMatsPage />
        </MarketProvider>
      );

      expect(screen.queryByTestId('mapletorque-secondary-rav4')).not.toBeInTheDocument();
      expect(screen.queryByTestId('mapletorque-secondary-sienna')).not.toBeInTheDocument();
      expect(
        screen.queryByTestId('mapletorque-secondary-grand-highlander')
      ).not.toBeInTheDocument();
    });

    it('fires affiliate_gear_clicked and sponsored_retailer_clicked on click and respects opt-out flags', () => {
      render(
        <MarketProvider initialMarket="CA">
          <WhileYouWaitGear modelName="RAV4" placement="while_you_wait" />
        </MarketProvider>
      );

      const primaryLink = screen.getByRole('link', {
        name: /Check CAD Price & Fitment for 2026 RAV4 Hybrid on MapleTorque/i,
      });
      fireEvent.click(primaryLink);

      expect(mockTrack).toHaveBeenCalledWith('affiliate_gear_clicked', {
        accessoryId: 'mapletorque-rav4-hybrid-liners',
        model: 'RAV4',
        placement: 'while_you_wait',
      });
      expect(mockTrack).toHaveBeenCalledWith('sponsored_retailer_clicked', {
        partner: 'mapletorque',
        accessoryId: 'mapletorque-rav4-hybrid-liners',
        model: 'RAV4',
        placement: 'while_you_wait',
      });

      mockTrack.mockReset();
      window.localStorage.setItem(ADMIN_OPT_OUT_KEY, 'true');
      fireEvent.click(primaryLink);
      expect(mockTrack).not.toHaveBeenCalled();

      window.localStorage.removeItem(ADMIN_OPT_OUT_KEY);
      window.localStorage.setItem(IGNORE_ANALYTICS_KEY, 'true');
      fireEvent.click(primaryLink);
      expect(mockTrack).not.toHaveBeenCalled();
    });
  });

  describe('4. ModelDeliveryShelf Top Carousel (CA MapleTorque & Search Fallbacks)', () => {
    it.each([
      {
        modelSlug: 'rav4',
        modelName: 'Toyota RAV4',
        expectedHref: '/out/mapletorque-rav4-hybrid-liners',
        expectedSlug: 'mapletorque-rav4-hybrid-liners',
      },
      {
        modelSlug: 'sienna',
        modelName: 'Toyota Sienna',
        expectedHref: '/out/mapletorque-sienna-2021-2026',
        expectedSlug: 'mapletorque-sienna-2021-2026',
      },
      {
        modelSlug: 'grand-highlander',
        modelName: 'Toyota Grand Highlander',
        expectedHref: '/out/mapletorque-grand-highlander-liners',
        expectedSlug: 'mapletorque-grand-highlander-liners',
      },
    ])(
      'surfaces MapleTorque Liners on CA for $modelSlug and fires while_you_wait analytics',
      ({ modelSlug, modelName, expectedHref, expectedSlug }) => {
        render(
          <MarketProvider initialMarket="CA">
            <ModelDeliveryShelf modelSlug={modelSlug} modelName={modelName} />
          </MarketProvider>
        );

        const card = screen.getByTestId('mapletorque-shelf-card');
        expect(card).toBeInTheDocument();
        expect(screen.getByText('Sponsored · Canadian Retailer (ON)')).toBeInTheDocument();
        expect(screen.getByText('Husky WeatherBeater Liners')).toBeInTheDocument();
        expect(
          screen.getByText('Priced in CAD · No duties or brokerage · Ships from ON')
        ).toBeInTheDocument();

        const cta = screen.getByRole('link', { name: /Check CAD Price & Fitment →/i });
        expect(cta).toHaveAttribute('href', expectedHref);
        expect(cta).toHaveAttribute('target', '_blank');
        expect(cta).toHaveAttribute('rel', 'sponsored noopener noreferrer nofollow');

        fireEvent.click(cta);
        expect(mockTrack).toHaveBeenCalledWith('affiliate_gear_clicked', {
          accessoryId: expectedSlug,
          model: modelSlug,
          placement: 'while_you_wait',
        });
        expect(mockTrack).toHaveBeenCalledWith('sponsored_retailer_clicked', {
          partner: 'mapletorque',
          accessoryId: expectedSlug,
          model: modelSlug,
          placement: 'while_you_wait',
        });
      }
    );

    it('uses keyword search fallback (zero /dp/ ASIN 404s) for FitcamX and hides MapleTorque on US', () => {
      const { unmount } = render(
        <MarketProvider initialMarket="CA">
          <ModelDeliveryShelf modelSlug="rav4" modelName="Toyota RAV4" />
        </MarketProvider>
      );

      const fitcamxLink = screen.getByRole('link', { name: /Search on Amazon/i });
      expect(fitcamxLink).toHaveAttribute(
        'href',
        'https://www.amazon.ca/s?k=Fitcamx%204K%20dash%20cam%20Toyota%20RAV4&tag=toyotawaits-20'
      );
      expect(fitcamxLink.getAttribute('href')).not.toContain('/dp/');
      unmount();

      render(
        <MarketProvider initialMarket="US">
          <ModelDeliveryShelf modelSlug="rav4" modelName="Toyota RAV4" />
        </MarketProvider>
      );

      expect(screen.queryByTestId('mapletorque-shelf-card')).not.toBeInTheDocument();
      const usSearchLinks = screen.getAllByRole('link', { name: /Search on Amazon/i });
      expect(usSearchLinks.length).toBe(2);
      usSearchLinks.forEach((link) => {
        expect(link.getAttribute('href')).toContain('https://www.amazon.com/s?k=');
        expect(link.getAttribute('href')).toContain('tag=toyotawaits07-20');
        expect(link.getAttribute('href')).not.toContain('/dp/');
      });
    });
  });

  describe('5. Top GearCarousel, TickerWire & InventoryExplorer (CA-Only & US Isolation)', () => {
    it('renders MapleTorque in GearCarousel on CA for RAV4/default, Sienna, and Grand Highlander, sanitizes /dp/ links, and hides on US', () => {
      const mockItems = [
        {
          id: 'fitcamx-rav4',
          slug: 'fitcamx-rav4',
          title: 'FitcamX 4K Dash Cam',
          destinationType: 'amazon',
          searchQuery: 'Fitcamx 4K dash cam Toyota RAV4',
          url: 'https://www.amazon.ca/dp/B09GLVMB76?tag=toyotawaits-20',
          asin_ca: 'B09GLVMB76',
        },
      ];

      const { unmount } = render(
        <MarketProvider initialMarket="CA">
          <GearCarousel activeModel="all" items={mockItems} />
        </MarketProvider>
      );

      const card = screen.getByTestId('mapletorque-top-carousel-card');
      expect(card).toBeInTheDocument();
      expect(screen.getByText('Sponsored · Canadian Retailer (ON)')).toBeInTheDocument();
      expect(screen.getByText('Husky WeatherBeater Liners')).toBeInTheDocument();
      expect(screen.getByText('Priced in CAD · No Duties')).toBeInTheDocument();
      expect(
        screen.getByText('Exact-fit front, 2nd-row & cargo liners shipped from Cambridge, ON.')
      ).toBeInTheDocument();

      const cta = screen.getByRole('link', { name: /Check CAD Price & Fitment →/i });
      expect(cta).toHaveAttribute('href', '/out/mapletorque-rav4-hybrid-liners');
      expect(cta).toHaveAttribute('target', '_blank');
      expect(cta).toHaveAttribute('rel', 'sponsored noopener noreferrer nofollow');

      fireEvent.click(cta);
      expect(mockTrack).toHaveBeenCalledWith('affiliate_gear_clicked', {
        accessoryId: 'mapletorque-rav4-hybrid-liners',
        model: 'rav4',
        placement: 'top_carousel',
      });
      expect(mockTrack).toHaveBeenCalledWith('sponsored_retailer_clicked', {
        partner: 'mapletorque',
        accessoryId: 'mapletorque-rav4-hybrid-liners',
        model: 'rav4',
        placement: 'top_carousel',
      });

      // Ensure retired /dp/ FitcamX link is sanitized to keyword search URL in GearCarousel
      const fitcamCard = screen.getByTestId('checklist-item-fitcamx-rav4');
      const fitcamLinks = Array.from(fitcamCard.querySelectorAll('a'));
      expect(fitcamLinks.length).toBeGreaterThanOrEqual(1);
      fitcamLinks.forEach((link) => {
        expect(link.getAttribute('href') || '').not.toContain('/dp/');
        expect(link.getAttribute('href') || '').toContain('amazon.ca/s?k=');
      });
      unmount();

      render(
        <MarketProvider initialMarket="US">
          <GearCarousel activeModel="rav4" items={mockItems} />
        </MarketProvider>
      );
      expect(screen.queryByTestId('mapletorque-top-carousel-card')).not.toBeInTheDocument();
    });

    it('injects MapleTorque sponsored highlight into TickerWire on CA and hides on US', () => {
      const initialTicker = [
        {
          id: 'news-1',
          type: 'news',
          badge: '[🗞️ UPDATE]',
          text: 'Toyota RAV4 Hybrid allocations updated',
          linkUrl: '/wait-times/rav4',
          isExternal: false,
        },
      ];

      const { unmount } = render(
        <MarketProvider initialMarket="CA">
          <TickerWire initialData={initialTicker} />
        </MarketProvider>
      );

      const mapleLinks = screen.getAllByRole('link', {
        name: /Sponsored · MapleTorque \(ON\): Husky WeatherBeater Liners in CAD with no duties or brokerage/i,
      });
      expect(mapleLinks.length).toBeGreaterThanOrEqual(1);
      expect(mapleLinks[0]).toHaveAttribute('href', '/out/mapletorque-rav4-hybrid-liners');
      expect(mapleLinks[0]).toHaveAttribute('target', '_blank');
      expect(mapleLinks[0]).toHaveAttribute('rel', 'sponsored noopener noreferrer nofollow');

      fireEvent.click(mapleLinks[0]);
      expect(mockTrack).toHaveBeenCalledWith('affiliate_gear_clicked', {
        accessoryId: 'mapletorque-rav4-hybrid-liners',
        model: 'rav4',
        placement: 'ticker',
      });
      expect(mockTrack).toHaveBeenCalledWith('sponsored_retailer_clicked', {
        partner: 'mapletorque',
        accessoryId: 'mapletorque-rav4-hybrid-liners',
        model: 'rav4',
        placement: 'ticker',
      });
      unmount();

      render(
        <MarketProvider initialMarket="US">
          <TickerWire initialData={initialTicker} />
        </MarketProvider>
      );
      expect(
        screen.queryByText(/Sponsored · MapleTorque \(ON\)/i)
      ).not.toBeInTheDocument();
    });

    it('renders inline MapleTorque strip in InventoryExplorer after listing #4 on CA and hides on US', () => {
      const rav4Batch = Array.from({ length: 6 }, (_, i) => ({
        ...INITIAL_SAMPLE_LISTINGS[0],
        id: `rav4-sample-${i}`,
        vin: `JTDACAAJ0T303821${i}`,
        model: 'RAV4 Hybrid',
      }));

      const { unmount } = render(
        <MarketProvider initialMarket="CA">
          <InventoryExplorer
            initialListings={rav4Batch}
            initialModel="RAV4"
            previewOverride={true}
          />
        </MarketProvider>
      );

      const strip = screen.getByTestId('mapletorque-inventory-strip');
      expect(strip).toBeInTheDocument();
      expect(
        screen.getByText('SPONSORED · CANADIAN RETAILER (CAMBRIDGE, ON)')
      ).toBeInTheDocument();
      expect(
        screen.getByText(/Picking up a RAV4\? Protect your carpet in CAD with zero duties\./i)
      ).toBeInTheDocument();

      const cta = screen.getByRole('link', { name: /Check RAV4 CAD Fitment →/i });
      expect(cta).toHaveAttribute('href', '/out/mapletorque-rav4-hybrid-liners');
      expect(cta).toHaveAttribute('target', '_blank');
      expect(cta).toHaveAttribute('rel', 'sponsored noopener noreferrer nofollow');

      fireEvent.click(cta);
      expect(mockTrack).toHaveBeenCalledWith('affiliate_gear_clicked', {
        accessoryId: 'mapletorque-rav4-hybrid-liners',
        model: 'rav4',
        placement: 'inventory_feed',
      });
      expect(mockTrack).toHaveBeenCalledWith('sponsored_retailer_clicked', {
        partner: 'mapletorque',
        accessoryId: 'mapletorque-rav4-hybrid-liners',
        model: 'rav4',
        placement: 'inventory_feed',
      });
      unmount();

      render(
        <MarketProvider initialMarket="US">
          <InventoryExplorer
            initialListings={rav4Batch}
            initialModel="RAV4"
            previewOverride={true}
          />
        </MarketProvider>
      );
      expect(screen.queryByTestId('mapletorque-inventory-strip')).not.toBeInTheDocument();
    });
  });
});
