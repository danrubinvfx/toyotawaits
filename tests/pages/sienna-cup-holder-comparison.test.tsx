import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { NextRequest } from 'next/server';
import SiennaModsGuidePage from '@/app/guides/sienna-mods/page';
import { CupHolderDiagram } from '@/components/gear/CupHolderDiagram';
import { GEAR_MARKET_CATALOG } from '@/data/gear/catalog';
import { GET } from '@/app/out/[slug]/route';

const REVIEWED_SLUGS = [
  'sienna-cup-holder-swigzy',
  'sienna-cup-holder-seven-sparta',
  'sienna-cup-holder-etsy-3d',
  'sienna-cup-holder-amazon-basics',
] as const;

describe('Sienna Cup Holder Expander Comparison (/guides/sienna-mods)', () => {
  it('renders the head-to-head comparison table, 4 reviewed cards, and verbatim Amazon disclosure', () => {
    const { container } = render(<SiennaModsGuidePage />);

    expect(
      screen.getByRole('heading', {
        name: /Day-One Fix: Best Toyota Sienna Cup Holder Expanders \(Head-to-Head Comparison\)/i,
      })
    ).toBeInTheDocument();

    const section = screen.getByTestId('sienna-cup-holder-comparison');
    const cardsGrid = screen.getByTestId('sienna-cup-holder-cards');
    expect(section).toBeInTheDocument();
    expect(cardsGrid).toBeInTheDocument();

    // Collapsible comparison matrix is closed by default but keeps all 4 rows in SSR HTML
    const detailsEl = section.querySelector('details');
    expect(detailsEl).not.toBeNull();
    expect(detailsEl).not.toHaveAttribute('open');
    expect(
      screen.getByText('Compare All 4 Specs Side-by-Side (Base, Clearance, Handle Slot)')
    ).toBeInTheDocument();

    // All 4 reviewed /out/sienna-cup-holder-* slugs appear in both table and cards with proper rel & target
    for (const slug of REVIEWED_SLUGS) {
      const links = section.querySelectorAll(`a[href^="/out/${slug}"]`);
      expect(links.length).toBe(2);
      links.forEach((link) => {
        expect(link).toHaveAttribute('target', '_blank');
        expect(link).toHaveAttribute('rel', 'sponsored noopener noreferrer nofollow');
      });
    }

    // Verbatim Amazon Associate disclosure
    expect(
      screen.getByText('As an Amazon Associate, ToyotaWaits earns from qualifying purchases.')
    ).toBeInTheDocument();

    // No-Adapter Alternative tip
    expect(section).toHaveTextContent(/No-Adapter Alternative:/i);
    expect(section).toHaveTextContent(/40 oz Stanley/i);

    // Ensure the comparison section appears before the upgrades/hitch/suspension cards
    const muslogyShelf = screen.getByTestId('sienna-muslogy-partner-shelf');
    const html = container.innerHTML;
    expect(html.indexOf(section.outerHTML)).toBeLessThan(html.indexOf(muslogyShelf.outerHTML));
  });

  it('enforces zero hardcoded dollar prices and zero external Amazon/Etsy image hotlinks in the new section', () => {
    render(<SiennaModsGuidePage />);

    const section = screen.getByTestId('sienna-cup-holder-comparison');
    const textContent = section.textContent || '';

    // Should use relative Price Tier labels only, no hardcoded dollar amounts like $47 or $24-$36
    expect(textContent).not.toMatch(/\$\d+/);
    expect(textContent).toContain('$$$ (Premium)');
    expect(textContent).toContain('$$ (Mid-Range)');
    expect(textContent).toContain('$$ (Custom)');
    expect(textContent).toContain('$ (Budget)');

    // No external Amazon or Etsy image hotlinks
    const imgs = section.querySelectorAll('img');
    imgs.forEach((img) => {
      const src = img.getAttribute('src') || '';
      expect(src).not.toMatch(/amazon\.|media-amazon\.com|etsystatic\.com|etsy\.com/i);
    });
  });

  it('renders accessible aria-label SVG previews for all 4 CupHolderDiagram variants and supports imageSrc error fallback', () => {
    render(<SiennaModsGuidePage />);
    const section = screen.getByTestId('sienna-cup-holder-comparison');

    const svgPreviews = section.querySelectorAll('svg[role="img"]');
    // 4 compact table thumbnails + 4 card size="sm" previews = 8 accessible SVG diagrams
    expect(svgPreviews.length).toBe(8);
    svgPreviews.forEach((svg) => {
      const ariaLabel = svg.getAttribute('aria-label') || '';
      expect(ariaLabel.trim().length).toBeGreaterThan(15);
    });

    // Verify optional imageSrc renders an img and falls back to SVG on error
    const { container } = render(
      <CupHolderDiagram
        variant="swigzy-offset"
        imageSrc="/images/gear/nonexistent-swigzy.webp"
        alt="Swigzy offset preview"
      />
    );
    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    fireEvent.error(img!);
    expect(container.querySelector('svg[role="img"][aria-label="Swigzy offset preview"]')).not.toBeNull();
  });

  it('registers all 4 expanders in GEAR_MARKET_CATALOG and routes /out/[slug] cleanly for CA, US, and Etsy', async () => {
    for (const slug of REVIEWED_SLUGS) {
      expect(GEAR_MARKET_CATALOG[slug]).toBeDefined();
    }

    const amazonSlugs = [
      'sienna-cup-holder-swigzy',
      'sienna-cup-holder-seven-sparta',
      'sienna-cup-holder-amazon-basics',
    ];

    for (const slug of amazonSlugs) {
      const caReq = new NextRequest(`http://localhost:3000/out/${slug}`);
      const caRes = await GET(caReq, { params: Promise.resolve({ slug }) });
      expect(caRes.status).toBe(307);
      const caLoc = caRes.headers.get('Location') || '';
      expect(caLoc).toContain('www.amazon.ca/s?');
      expect(caLoc).toContain('tag=toyotawaits-20');
      expect(caLoc).not.toContain('/dp/');

      const usReq = new NextRequest(`http://localhost:3000/out/${slug}?market=US`);
      const usRes = await GET(usReq, { params: Promise.resolve({ slug }) });
      expect(usRes.status).toBe(307);
      const usLoc = usRes.headers.get('Location') || '';
      expect(usLoc).toContain('www.amazon.com/s?');
      expect(usLoc).toContain('tag=toyotawaits07-20');
      expect(usLoc).not.toContain('/dp/');
    }

    const etsyReq = new NextRequest('http://localhost:3000/out/sienna-cup-holder-etsy-3d');
    const etsyRes = await GET(etsyReq, {
      params: Promise.resolve({ slug: 'sienna-cup-holder-etsy-3d' }),
    });
    expect(etsyRes.status).toBe(307);
    expect(etsyRes.headers.get('Location')).toBe(
      'https://www.etsy.com/market/toyota_sienna_cup_holder'
    );
  });
});
