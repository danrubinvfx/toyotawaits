import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Rav4HybridPage, { generateMetadata as generateRav4Metadata } from '@/app/calculator/rav4-hybrid/page';
import SiennaHybridPage, { generateMetadata as generateSiennaMetadata } from '@/app/calculator/sienna-hybrid/page';
import GrandHighlanderPage, { generateMetadata as generateGhMetadata } from '@/app/calculator/grand-highlander/page';
import ModelPage from '@/app/[model]/page';
import CalculatorLayout from '@/app/calculator/layout';
import { Header } from '@/components/layout/header';
import sitemap from '@/app/sitemap';

// Mock next/navigation
const mockPermanentRedirect = vi.fn();
vi.mock('next/navigation', () => ({
  usePathname: () => '/calculator',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  notFound: vi.fn(),
  permanentRedirect: (...args: unknown[]) => mockPermanentRedirect(...args),
}));

// Mock getModelBenchmark to avoid database calls in ModelPage test while preserving exports
vi.mock('@/lib/db/stats', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/db/stats')>();
  return {
    ...actual,
    getModelBenchmark: vi.fn().mockResolvedValue({
      median_days: 120,
      p25_days: 90,
      p75_days: 180,
      sample_size: 25,
    }),
  };
});

describe('Stage 5: Search Rollout & Site Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('1. Programmatic Model Routes', () => {
    it('verifies RAV4 Hybrid page metadata, canonical, and static table', async () => {
      const shortMonthYear = new Date().toLocaleString('en-US', { month: 'short', year: 'numeric' });
      const rav4Metadata = await generateRav4Metadata();
      expect(rav4Metadata.title).toBe(
        `Is a Toyota RAV4 Hybrid Worth the Wait? (${shortMonthYear} Canada Fuel & Payback Math) | ToyotaWaits`
      );
      expect(rav4Metadata.description).toBe(
        'Find out if waiting for a 2026–2027 Toyota RAV4 Hybrid beats buying gas today in Canada. Compare NRCan fuel savings, provincial gas prices, and dealer wait times.'
      );
      expect(rav4Metadata.alternates?.canonical).toBe(
        'https://toyotawaits.ca/calculator/rav4-hybrid'
      );

      render(<Rav4HybridPage />);

      expect(
        screen.getByRole('heading', {
          name: /Toyota RAV4 Hybrid Fuel Savings & Payback Calculator/i,
        })
      ).toBeInTheDocument();
      expect(
        screen.getByText(/Canadian Annual Energy Benchmark Table/i)
      ).toBeInTheDocument();
      expect(
        screen.getAllByText('2026 Toyota RAV4 Hybrid AWD').length
      ).toBeGreaterThanOrEqual(1);
    });

    it('verifies Sienna Hybrid page metadata, canonical, and static table', async () => {
      const shortMonthYear = new Date().toLocaleString('en-US', { month: 'short', year: 'numeric' });
      const siennaMetadata = await generateSiennaMetadata();
      expect(siennaMetadata.title).toBe(
        `Is a Toyota Sienna Hybrid Worth the Wait? (${shortMonthYear} Canada Fuel & Payback Math) | ToyotaWaits`
      );
      expect(siennaMetadata.description).toBe(
        'Is the 2026–2027 Toyota Sienna Hybrid worth a 12-month wait in Canada? Compare annual fuel savings vs. V6 minivans and break-even timelines by province.'
      );
      expect(siennaMetadata.alternates?.canonical).toBe(
        'https://toyotawaits.ca/calculator/sienna-hybrid'
      );

      render(<SiennaHybridPage />);

      expect(
        screen.getByRole('heading', {
          name: /Toyota Sienna Hybrid Fuel Savings Calculator/i,
        })
      ).toBeInTheDocument();
      expect(
        screen.getByText(/Canadian Annual Energy Benchmark Table/i)
      ).toBeInTheDocument();
      expect(
        screen.getAllByText('2025 Toyota Sienna Hybrid AWD').length
      ).toBeGreaterThanOrEqual(1);
    });

    it('verifies Grand Highlander Hybrid page metadata, canonical, and static table', async () => {
      const shortMonthYear = new Date().toLocaleString('en-US', { month: 'short', year: 'numeric' });
      const ghMetadata = await generateGhMetadata();
      expect(ghMetadata.title).toBe(
        `Is a Grand Highlander Hybrid Worth the Wait? (${shortMonthYear} Canada Payback) | ToyotaWaits`
      );
      expect(ghMetadata.description).toBe(
        'Compare Grand Highlander Hybrid fuel savings vs 3-row gas SUVs. Real-world Canadian pump prices, break-even mileage, and wait-time trade-off math.'
      );
      expect(ghMetadata.alternates?.canonical).toBe(
        'https://toyotawaits.ca/calculator/grand-highlander'
      );

      render(<GrandHighlanderPage />);

      expect(
        screen.getByRole('heading', {
          name: /Toyota Grand Highlander Hybrid Savings Calculator/i,
        })
      ).toBeInTheDocument();
      expect(
        screen.getByText(/Canadian Annual Energy Benchmark Table/i)
      ).toBeInTheDocument();
      expect(
        screen.getAllByText('2025 Toyota Grand Highlander Hybrid AWD').length
      ).toBeGreaterThanOrEqual(1);
    });
  });

  describe('2. Truthful Schema.org WebApplication Metadata', () => {
    it('renders WebApplication JSON-LD and excludes deprecated FAQPage schema', async () => {
      const layoutEl = await CalculatorLayout({
        children: <div>Calculator Child Content</div>,
      });
      const { container } = render(layoutEl);

      const script = container.querySelector('script[type="application/ld+json"]');
      expect(script).not.toBeNull();

      const jsonLd = JSON.parse(script!.textContent || '{}');
      expect(jsonLd['@context']).toBe('https://schema.org');
      expect(jsonLd['@type']).toBe('WebApplication');
      expect(jsonLd.name).toBe(
        'ToyotaWaits Canadian Vehicle Energy Savings & Payback Calculator'
      );
      expect(jsonLd.applicationCategory).toBe('FinanceApplication');
      expect(jsonLd.operatingSystem).toBe('All');
      expect(jsonLd.offers).toEqual({
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'CAD',
      });

      // Strict requirement: NO deprecated FAQPage markup
      expect(jsonLd['@type']).not.toBe('FAQPage');
      expect(script!.textContent).not.toContain('FAQPage');
    });
  });

  describe('3. Global Navigation & Model Page Integration', () => {
    it('renders Calculator link in desktop and mobile header with active state styling', () => {
      render(<Header />);

      // Desktop Tools Dropdown reveals Calculator
      const toolsButton = screen.getByRole('button', { name: /Tools/i });
      expect(toolsButton).toHaveClass('text-amber-500', 'font-semibold');
      fireEvent.click(toolsButton);

      const calcLinks = screen.getAllByRole('link', { name: /Calculator/i });
      expect(calcLinks.length).toBeGreaterThanOrEqual(1);

      const desktopCalcLink = calcLinks.find((el) => el.getAttribute('href') === '/calculator');
      expect(desktopCalcLink).toBeDefined();
      expect(desktopCalcLink).toHaveAttribute('href', '/calculator');
    });

    it('permanently redirects legacy /rav4 root model route to /wait-times/rav4', async () => {
      await ModelPage({ params: Promise.resolve({ model: 'rav4' }) });
      expect(mockPermanentRedirect).toHaveBeenCalledWith('/wait-times/rav4');
    });

    it('permanently redirects legacy /sienna root model route to /wait-times/sienna', async () => {
      await ModelPage({ params: Promise.resolve({ model: 'sienna' }) });
      expect(mockPermanentRedirect).toHaveBeenCalledWith('/wait-times/sienna');
    });

    it('permanently redirects legacy /grand-highlander root model route to /wait-times/grand-highlander', async () => {
      await ModelPage({ params: Promise.resolve({ model: 'grand-highlander' }) });
      expect(mockPermanentRedirect).toHaveBeenCalledWith('/wait-times/grand-highlander');
    });
  });

  describe('4. Sitemap Verification Gate', () => {
    it('includes clean programmatic calculator routes in sitemap without query parameters', async () => {
      const entries = await sitemap();
      const urls = entries.map((e) => e.url);

      expect(urls.some((u) => u.includes('toyotawaits.ca/calculator'))).toBe(true);
      expect(urls.some((u) => u.includes('toyotawaits.ca/calculator/rav4-hybrid'))).toBe(true);
      expect(urls.some((u) => u.includes('toyotawaits.ca/calculator/sienna-hybrid'))).toBe(true);
      expect(urls.some((u) => u.includes('toyotawaits.ca/calculator/grand-highlander'))).toBe(true);

      // Verify no parameterized URLs in calculator entries
      const calcEntries = urls.filter((u) => u.includes('/calculator'));
      for (const url of calcEntries) {
        expect(url).not.toContain('?');
        expect(url).not.toContain('#');
      }
    });
  });
});
