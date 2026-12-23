import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

const mockGetRequestMarketMetadata = vi.fn();
const mockGetCommunitySubmissions = vi.fn();
const mockSearchParamsGet = vi.fn();

vi.mock('@/lib/seo/host-metadata', () => ({
  getRequestMarketMetadata: (...args: unknown[]) => mockGetRequestMarketMetadata(...args),
}));

vi.mock('@/lib/db/submissions', () => ({
  getCommunitySubmissions: (...args: unknown[]) => mockGetCommunitySubmissions(...args),
}));

vi.mock('next/navigation', () => ({
  useSearchParams: () => ({
    get: (key: string) => mockSearchParamsGet(key),
  }),
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
  usePathname: () => '/inventory',
}));

import InventoryPage, { generateMetadata } from '@/app/inventory/page';
import { USAllocationLauncher } from '@/components/discovery/USAllocationLauncher';
import { INITIAL_US_COMMUNITY_RECORDS } from '@/lib/data/community-records';

describe('/inventory host-aware market branching', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.clearAllMocks();
    mockSearchParamsGet.mockReturnValue(null);
    process.env = { ...originalEnv };
    process.env.NEXT_PUBLIC_ENABLE_INVENTORY_DISCOVERY = 'true';
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  describe('generateMetadata', () => {
    it('returns US-specific metadata when isUS === true', async () => {
      mockGetRequestMarketMetadata.mockResolvedValue({
        market: 'US',
        isUS: true,
        baseUrl: 'https://www.toyotawaits.com',
        alternatesLanguages: {
          'en-CA': 'https://www.toyotawaits.ca/inventory',
          'en-US': 'https://www.toyotawaits.com/inventory',
          'x-default': 'https://www.toyotawaits.ca/inventory',
        },
      });

      const metadata = await generateMetadata();
      expect(metadata.title).toBe(
        'Live Toyota Allocation & In-Transit Inventory Finder (US) | ToyotaWaits'
      );
      expect(metadata.description).toBe(
        'Search live unreserved US Toyota allocations, in-transit VINs, and dealer markup reports by 5-digit ZIP code.'
      );
    });

    it('preserves CA metadata when isUS === false', async () => {
      mockGetRequestMarketMetadata.mockResolvedValue({
        market: 'CA',
        isUS: false,
        baseUrl: 'https://www.toyotawaits.ca',
        alternatesLanguages: {
          'en-CA': 'https://www.toyotawaits.ca/inventory',
          'en-US': 'https://www.toyotawaits.com/inventory',
          'x-default': 'https://www.toyotawaits.ca/inventory',
        },
      });

      const metadata = await generateMetadata();
      expect(metadata.title).toBe(
        'In-Stock & Incoming Toyota Allocations Canada — Live Dealer Inventory Tracker | ToyotaWaits'
      );
      expect(metadata.description).toContain('BC, Ontario, and Alberta dealerships');
    });
  });

  describe('SSR page branching', () => {
    it('renders USAllocationLauncher, hides BC Canadian dealer listings, and renders US crowdsourced feed when isUS === true', async () => {
      mockGetRequestMarketMetadata.mockResolvedValue({
        market: 'US',
        isUS: true,
        baseUrl: 'https://www.toyotawaits.com',
        alternatesLanguages: {
          'en-CA': 'https://www.toyotawaits.ca/inventory',
          'en-US': 'https://www.toyotawaits.com/inventory',
          'x-default': 'https://www.toyotawaits.ca/inventory',
        },
      });
      mockGetCommunitySubmissions.mockResolvedValue(INITIAL_US_COMMUNITY_RECORDS.slice(0, 4));

      render(await InventoryPage({ searchParams: { model: 'sienna' } }));

      expect(screen.getByTestId('us-allocation-launcher')).toBeInTheDocument();
      expect(screen.getByTestId('us-crowdsourced-feed')).toBeInTheDocument();
      expect(screen.getAllByTestId('us-submission-card').length).toBe(4);
      expect(screen.queryByTestId('us-feed-empty-cta')).not.toBeInTheDocument();

      // BC Canadian dealer inventory & CAD copy must be suppressed
      expect(screen.queryByText('BC & ON Fleet (30 Dealers)')).not.toBeInTheDocument();
      expect(screen.queryByTestId('unconfirmed-feed-badge')).not.toBeInTheDocument();
      expect(screen.queryByTestId('inventory-filter-bar')).not.toBeInTheDocument();
      expect(screen.queryByTestId('allocation-test-banner')).not.toBeInTheDocument();

      // Model dropdown pre-populated from ?model=sienna
      const modelSelect = screen.getByTestId('us-model-select') as HTMLSelectElement;
      expect(modelSelect.value).toBe('Sienna');
    });

    it('preserves existing BC Convertus dealer inventory rendering when isUS === false', async () => {
      mockGetRequestMarketMetadata.mockResolvedValue({
        market: 'CA',
        isUS: false,
        baseUrl: 'https://www.toyotawaits.ca',
        alternatesLanguages: {
          'en-CA': 'https://www.toyotawaits.ca/inventory',
          'en-US': 'https://www.toyotawaits.com/inventory',
          'x-default': 'https://www.toyotawaits.ca/inventory',
        },
      });

      render(await InventoryPage());

      expect(screen.getByTestId('inventory-page-main')).toBeInTheDocument();
      expect(screen.getByText('BC & ON Fleet (30 Dealers)')).toBeInTheDocument();
      expect(screen.getByTestId('unconfirmed-feed-badge')).toBeInTheDocument();
      expect(screen.queryByTestId('us-allocation-launcher')).not.toBeInTheDocument();
    });
  });

  describe('USAllocationLauncher URL builder & validation', () => {
    it('builds valid Toyota.com SmartPath and Visor URLs for 5-digit ZIP and root URLs when blank', () => {
      render(<USAllocationLauncher initialModel="rav4-hybrid" usSubmissions={[]} />);

      // Blank ZIP links cleanly to root model search
      const smartPathBlank = screen.getByTestId('smartpath-cta-link') as HTMLAnchorElement;
      const visorBlank = screen.getByTestId('visor-cta-link') as HTMLAnchorElement;
      expect(smartPathBlank).toHaveAttribute(
        'href',
        'https://www.toyota.com/search-inventory/model/rav4hybrid/'
      );
      expect(smartPathBlank).toHaveAttribute('target', '_blank');
      expect(smartPathBlank).toHaveAttribute('rel', 'noopener noreferrer');
      expect(visorBlank).toHaveAttribute(
        'href',
        'https://visor.vin/search/listings/Toyota/RAV4%20Hybrid'
      );

      // Partial ZIP disables CTAs and shows validation guidance
      const zipInput = screen.getByTestId('us-zip-input') as HTMLInputElement;
      fireEvent.change(zipInput, { target: { value: '981' } });
      expect(screen.getByTestId('smartpath-cta-disabled')).toBeDisabled();
      expect(screen.getByTestId('visor-cta-disabled')).toBeDisabled();
      expect(screen.getByText(/Enter a valid 5-digit US ZIP code/i)).toBeInTheDocument();

      // Valid 5-digit ZIP enables CTAs with ZIP query params
      fireEvent.change(zipInput, { target: { value: '98101' } });
      const smartPathZip = screen.getByTestId('smartpath-cta-link') as HTMLAnchorElement;
      const visorZip = screen.getByTestId('visor-cta-link') as HTMLAnchorElement;
      expect(smartPathZip).toHaveAttribute(
        'href',
        'https://www.toyota.com/search-inventory/model/rav4hybrid/?zipcode=98101'
      );
      expect(visorZip).toHaveAttribute(
        'href',
        'https://visor.vin/search/listings/Toyota/RAV4%20Hybrid?zip=98101'
      );

      // Empty-state CTA to /submit shown when < 3 US logs exist
      const submitCta = screen.getByTestId('us-feed-empty-cta');
      expect(submitCta).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Submit US Allocation Report/i })).toHaveAttribute(
        'href',
        '/submit'
      );
    });
  });
});
