import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import SiennaMustHaveAccessoriesPage, {
  dynamic,
  instant,
  metadata,
} from '@/app/guides/toyota-sienna-must-have-accessories/page';
import SiennaModsGuidePage from '@/app/guides/sienna-mods/page';
import GuidesIndexPage from '@/app/guides/page';
import sitemap from '@/app/sitemap';

describe('Toyota Sienna Must-Have Accessories Guide (/guides/toyota-sienna-must-have-accessories)', () => {
  it('exports Next.js 16 route segment config and SEO metadata', () => {
    expect(dynamic).toBe('force-dynamic');
    expect(instant).toBe(false);
    expect(metadata.title).toBe(
      'Top 7 Must-Have Toyota Sienna Accessories (2021–2027) — Delivery Day Gear | ToyotaWaits'
    );
    expect(metadata.description).toMatch(/2021–2027 Toyota Sienna Hybrid/i);
    expect(metadata.alternates?.canonical).toBe(
      'https://www.toyotawaits.ca/guides/toyota-sienna-must-have-accessories'
    );
  });

  it('injects Article and FAQPage JSON-LD schemas with all 3 Sienna FAQs', () => {
    const { container } = render(<SiennaMustHaveAccessoriesPage />);
    const scripts = Array.from(container.querySelectorAll('script[type="application/ld+json"]'));
    expect(scripts.length).toBe(2);

    const parsedSchemas = scripts.map((s) => JSON.parse(s.textContent || '{}'));
    const faqSchema = parsedSchemas.find((s) => s['@type'] === 'FAQPage');
    const articleSchema = parsedSchemas.find((s) => s['@type'] === 'Article');

    expect(articleSchema).toBeDefined();
    expect(articleSchema.mainEntityOfPage).toBe(
      'https://www.toyotawaits.ca/guides/toyota-sienna-must-have-accessories'
    );

    expect(faqSchema).toBeDefined();
    expect(faqSchema.mainEntity).toHaveLength(4);
    expect(faqSchema.mainEntity[0].name).toBe(
      'Do 2021–2026 Toyota Sienna accessories fit the 2027 Sienna?'
    );
    expect(faqSchema.mainEntity[1].name).toBe(
      'Which floor mats fit the Toyota Sienna 2nd-row Super-Long Slide seats?'
    );
    expect(faqSchema.mainEntity[2].name).toBe(
      'Do I need an aftermarket dashcam on a 2027 Toyota Sienna?'
    );
    expect(faqSchema.mainEntity[3].name).toBe(
      'How do I stop items from falling under the Toyota Sienna center console?'
    );
  });

  it('renders 12 curated Sienna GearItemCards with quick-jump grid, fitment notes, and compliant affiliate link attributes', () => {
    const { container } = render(<SiennaMustHaveAccessoriesPage />);

    const quickJump = screen.getByTestId('quick-jump-grid');
    expect(quickJump.querySelectorAll('a[href^="#item-"]').length).toBe(12);

    const topGrid = screen.getByRole('region', {
      name: /Top 7 Sienna Delivery Day Essentials/i,
    });
    const cards = topGrid.querySelectorAll('[data-testid^="checklist-item-"]');
    expect(cards.length).toBe(12);

    // Key fitment notes
    expect(screen.getAllByText(/Super-Long Slide/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/12\.3"/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/TSS 4\.0/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/HUD/i).length).toBeGreaterThanOrEqual(1);

    // Verify outbound Amazon affiliate links have tag=toyotawaits-20 and required target/rel
    const amazonLinks = Array.from(topGrid.querySelectorAll('a[href*="amazon."]'));
    expect(amazonLinks.length).toBeGreaterThanOrEqual(11);
    for (const link of amazonLinks) {
      expect(link.getAttribute('href')).toContain('tag=toyotawaits-20');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'sponsored noopener noreferrer nofollow');
    }

    // Verify Muslogy partner deal links route to /out/muslogy-sienna
    const muslogyLinks = Array.from(topGrid.querySelectorAll('a[href="/out/muslogy-sienna"]'));
    expect(muslogyLinks.length).toBeGreaterThanOrEqual(1);
    for (const link of muslogyLinks) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link.getAttribute('rel')).toContain('sponsored');
    }

    // Bottom affiliate disclosure present
    const disclosure = container.querySelector('[data-testid="bottom-affiliate-disclosure"]');
    expect(disclosure).not.toBeNull();
    expect(disclosure).toHaveTextContent(/FTC & Ad Standards Canada Notice/i);
  });

  it('renders symmetric cross-links to sienna-mods, hitch guide, wait-times, and inventory', () => {
    const { container } = render(<SiennaMustHaveAccessoriesPage />);

    expect(
      container.querySelector('a[href="/guides/sienna-mods"]')
    ).toBeInTheDocument();
    expect(
      container.querySelector('a[href="/guides/toyota-sienna-trailer-hitch-guide"]')
    ).toBeInTheDocument();
    expect(
      container.querySelector('a[href="/wait-times/sienna"]')
    ).toBeInTheDocument();
    expect(
      container.querySelector('a[href="/inventory?model=Toyota%20Sienna"]')
    ).toBeInTheDocument();
  });

  it('renders callout banner on /guides/sienna-mods linking back to /guides/toyota-sienna-must-have-accessories', () => {
    render(<SiennaModsGuidePage />);

    expect(screen.getByText('Just Looking for Day-One Family & Cabin Gear?')).toBeInTheDocument();
    const cta = screen.getByRole('link', { name: /View Must-Have Sienna Accessories →/i });
    expect(cta).toHaveAttribute('href', '/guides/toyota-sienna-must-have-accessories');
  });

  it('lists the new Sienna accessories guide in /guides hub and sitemap.ts', async () => {
    const { container } = render(<GuidesIndexPage />);
    const popularGrid = container.querySelector('[data-testid="popular-guides-grid"]');
    expect(popularGrid).not.toBeNull();
    expect(
      popularGrid!.querySelector('a[href="/guides/toyota-sienna-must-have-accessories"]')
    ).toBeInTheDocument();

    const entries = await sitemap();
    const siennaAccEntry = entries.find(
      (entry) => entry.url === 'https://www.toyotawaits.ca/guides/toyota-sienna-must-have-accessories'
    );
    expect(siennaAccEntry).toBeDefined();
    expect(siennaAccEntry?.changeFrequency).toBe('weekly');
    expect(siennaAccEntry?.priority).toBe(0.8);
  });
});
