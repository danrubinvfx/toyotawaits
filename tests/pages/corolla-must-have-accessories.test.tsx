import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import CorollaMustHaveAccessoriesPage, {
  dynamic,
  instant,
  generateMetadata,
} from '@/app/guides/toyota-corolla-must-have-accessories/page';
import CorollaModsGuidePage from '@/app/guides/corolla-mods/page';
import ModelWaitTimePage from '@/app/wait-times/[model]/page';
import GuidesIndexPage from '@/app/guides/page';
import sitemap from '@/app/sitemap';
import * as hostMetadata from '@/lib/seo/host-metadata';
import { getCuratedGearShelf } from '@/data/gear/catalog';

vi.mock('@/context/MarketContext', () => ({
  useMarket: () => ({ market: 'CA', setMarket: vi.fn() }),
  MarketProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

describe('Toyota Corolla & Corolla Cross Must-Have Accessories Guide (/guides/toyota-corolla-must-have-accessories)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('exports Next.js 16 route segment config and SEO metadata', async () => {
    expect(dynamic).toBe('force-dynamic');
    expect(instant).toBe(false);

    const metadata = await generateMetadata();
    expect(metadata.title).toBe(
      'Top 8 Must-Have Toyota Corolla & Corolla Cross Accessories (2019–2027) | ToyotaWaits'
    );
    expect(metadata.description).toBe(
      'Community-vetted delivery day gear and must-have accessories for 2019–2027 Toyota Corolla Sedan, Hatchback, Hybrid & Corolla Cross owners. Floor liners, TSS dashcams, screen protectors, and console trays.'
    );
    expect(metadata.alternates?.canonical).toBe(
      'https://www.toyotawaits.ca/guides/toyota-corolla-must-have-accessories'
    );
  });

  it('injects Article and FAQPage JSON-LD schemas with all 3 Corolla FAQs', async () => {
    vi.spyOn(hostMetadata, 'getRequestMarketMetadata').mockResolvedValue({
      market: 'CA',
      isUS: false,
      host: 'www.toyotawaits.ca',
      baseUrl: 'https://www.toyotawaits.ca',
    } as any);

    const jsx = await CorollaMustHaveAccessoriesPage();
    const { container } = render(jsx);
    const scripts = Array.from(container.querySelectorAll('script[type="application/ld+json"]'));
    expect(scripts.length).toBe(2);

    const parsedSchemas = scripts.map((s) => JSON.parse(s.textContent || '{}'));
    const faqSchema = parsedSchemas.find((s) => s['@type'] === 'FAQPage');
    const articleSchema = parsedSchemas.find((s) => s['@type'] === 'Article');

    expect(articleSchema).toBeDefined();
    expect(articleSchema.mainEntityOfPage).toBe(
      'https://www.toyotawaits.ca/guides/toyota-corolla-must-have-accessories'
    );

    expect(faqSchema).toBeDefined();
    expect(faqSchema.mainEntity).toHaveLength(3);
    expect(faqSchema.mainEntity[0].name).toBe(
      'Do Toyota Corolla Sedan/Hatchback accessories fit the Corolla Cross?'
    );
    expect(faqSchema.mainEntity[1].name).toBe(
      'What are the best all-weather floor mats for a Toyota Corolla or Corolla Cross?'
    );
    expect(faqSchema.mainEntity[2].name).toBe(
      'How do I install a dashcam in a Toyota Corolla or Corolla Cross without dangling wires?'
    );
  });

  it('renders 8 curated Corolla picks with CA affiliate routing (toyotawaits-20) when isUS === false', async () => {
    vi.spyOn(hostMetadata, 'getRequestMarketMetadata').mockResolvedValue({
      market: 'CA',
      isUS: false,
      host: 'www.toyotawaits.ca',
      baseUrl: 'https://www.toyotawaits.ca',
    } as any);

    const jsx = await CorollaMustHaveAccessoriesPage();
    const { container } = render(jsx);

    expect(screen.getByTestId('top-affiliate-disclosure')).toHaveTextContent(
      /As an Amazon Associate, ToyotaWaits earns from qualifying purchases\./i
    );
    expect(screen.getByTestId('variant-fitment-callout')).toHaveTextContent(/Corolla E210 vs\. Corolla Cross/i);

    const quickJump = screen.getByTestId('quick-jump-grid');
    expect(quickJump.querySelectorAll('a[href^="#item-"]').length).toBe(8);

    const topGrid = screen.getByRole('region', {
      name: /Top 8 Corolla and Corolla Cross Delivery Day Essentials/i,
    });
    const cards = topGrid.querySelectorAll('[data-testid^="checklist-item-"]');
    expect(cards.length).toBe(8);

    const amazonLinks = Array.from(topGrid.querySelectorAll('a[href*="amazon."]'));
    expect(amazonLinks.length).toBe(9); // 8 primary + 1 secondary Corolla Cross TuxMat link
    for (const link of amazonLinks) {
      expect(link.getAttribute('href')).toContain('amazon.ca/s?k=');
      expect(link.getAttribute('href')).toContain('tag=toyotawaits-20');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'sponsored noopener noreferrer nofollow');
    }

    expect(container.querySelector('a[href="/guides/corolla-mods"]')).not.toBeNull();
    expect(container.querySelector('a[href="/tires"]')).not.toBeNull();
    expect(container.querySelector('a[href="/wait-times/corolla"]')).not.toBeNull();
    expect(container.querySelector('a[href="/wait-times/corolla-cross"]')).not.toBeNull();
    expect(container.querySelector('a[href="/calculator/corolla-cross-hybrid"]')).not.toBeNull();
  });

  it('routes all Amazon affiliate links to amazon.com with tag=toyotawaits07-20 when isUS === true', async () => {
    vi.spyOn(hostMetadata, 'getRequestMarketMetadata').mockResolvedValue({
      market: 'US',
      isUS: true,
      host: 'www.toyotawaits.com',
      baseUrl: 'https://www.toyotawaits.com',
    } as any);

    const jsx = await CorollaMustHaveAccessoriesPage();
    render(jsx);

    const topGrid = screen.getByRole('region', {
      name: /Top 8 Corolla and Corolla Cross Delivery Day Essentials/i,
    });
    const amazonLinks = Array.from(topGrid.querySelectorAll('a[href*="amazon."]'));
    expect(amazonLinks.length).toBe(9);
    for (const link of amazonLinks) {
      expect(link.getAttribute('href')).toContain('amazon.com/s?k=');
      expect(link.getAttribute('href')).toContain('tag=toyotawaits07-20');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'sponsored noopener noreferrer nofollow');
    }
  });

  it('cross-links symmetrically with /guides/corolla-mods, /wait-times/corolla, /wait-times/corolla-cross, /guides, and sitemap', async () => {
    const { container: modsContainer } = render(<CorollaModsGuidePage />);
    expect(
      modsContainer.querySelector('a[href="/guides/toyota-corolla-must-have-accessories"]')
    ).not.toBeNull();
    expect(screen.getByTestId('corolla-accessories-crosslink-banner')).toHaveTextContent(
      /Just Looking for Day-One Cabin & Delivery Essentials\?/i
    );

    const corollaPageJsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'corolla' }),
    });
    const { container: corollaHubContainer } = render(corollaPageJsx);
    expect(
      corollaHubContainer.querySelector('[data-testid="corolla-delivery-prep-teaser"] a[href="/guides/toyota-corolla-must-have-accessories"]')
    ).not.toBeNull();

    const corollaCrossPageJsx = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'corolla-cross' }),
    });
    const { container: crossHubContainer } = render(corollaCrossPageJsx);
    expect(
      crossHubContainer.querySelector('[data-testid="corolla-cross-delivery-prep-teaser"] a[href="/guides/toyota-corolla-must-have-accessories"]')
    ).not.toBeNull();

    const { container: guidesContainer } = render(<GuidesIndexPage />);
    expect(
      guidesContainer.querySelector('a[href="/guides/toyota-corolla-must-have-accessories"]')
    ).not.toBeNull();

    const entries = await sitemap();
    const corollaEntry = entries.find(
      (e) => e.url === 'https://www.toyotawaits.ca/guides/toyota-corolla-must-have-accessories'
    );
    expect(corollaEntry).toBeDefined();
    expect(corollaEntry?.changeFrequency).toBe('weekly');
    expect(corollaEntry?.priority).toBe(0.8);
  });

  it('maps corolla and corolla-cross to Corolla-specific gear items in getCuratedGearShelf', () => {
    const corollaShelf = getCuratedGearShelf('delivery-prep', 'corolla');
    expect(corollaShelf.some((item) => item.slug === 'console-tray-corolla-hatchback')).toBe(true);
    expect(corollaShelf.some((item) => item.slug === 'fitcamx-corolla')).toBe(true);
    expect(corollaShelf.some((item) => item.slug === 'corolla-screen-protector')).toBe(true);
    expect(corollaShelf.some((item) => item.slug === 'muslogy-rav4')).toBe(false);

    const crossShelf = getCuratedGearShelf('delivery-prep', 'corolla-cross');
    expect(crossShelf.some((item) => item.slug === 'corolla-cross-console-organizer')).toBe(true);
    expect(crossShelf.some((item) => item.slug === 'fitcamx-corolla-cross')).toBe(true);
    expect(crossShelf.some((item) => item.slug === 'screen-protector-corolla-cross')).toBe(true);
    expect(crossShelf.some((item) => item.slug === 'muslogy-rav4')).toBe(false);
  });
});
