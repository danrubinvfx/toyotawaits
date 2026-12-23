import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Rav4MustHaveAccessoriesPage from '@/app/guides/toyota-rav4-must-have-accessories/page';
import BestToyotaAllWeatherFloorMatsPage from '@/app/guides/best-toyota-all-weather-floor-mats/page';
import SiennaModsGuidePage from '@/app/guides/sienna-mods/page';
import GrandHighlanderModsGuidePage from '@/app/guides/grand-highlander-mods/page';

const COMPACT_CUE_REGEX =
  /Curated owner picks · Qualifying Amazon & partner links support ToyotaWaits\./i;

describe('Gear Guides Disclosure Placement & Above-the-Fold Gear Cards', () => {
  it('renders top 7 RAV4 GearCards directly after H1 + 1-line cue and full disclosure at bottom', () => {
    const { container } = render(<Rav4MustHaveAccessoriesPage />);

    const h1 = screen.getByRole('heading', { level: 1 });
    const cue = screen.getByText(COMPACT_CUE_REGEX);
    const topGrid = screen.getByRole('region', {
      name: /Top 7 RAV4 Delivery Day Essentials/i,
    });
    const bottomDisclosure = screen.getByTestId('bottom-affiliate-disclosure');

    expect(cue).toBeInTheDocument();
    expect(topGrid).toBeInTheDocument();
    expect(bottomDisclosure).toHaveTextContent(/FTC & Ad Standards Canada Notice/i);

    // Verify 7 GearCard items in the top grid
    const topCards = topGrid.querySelectorAll('[data-testid^="checklist-item-"]');
    expect(topCards.length).toBe(7);

    // Verify RAV4 Wait-Time & 2027 NACS cross-link banner renders directly after top 3 cards
    const nacsBanner = screen.getByTestId('rav4-wait-time-nacs-banner');
    expect(nacsBanner).toBeInTheDocument();
    expect(nacsBanner).toHaveTextContent(/Waiting on a 2026 or 2027 RAV4\?/i);
    expect(screen.getByRole('link', { name: /Check RAV4 Wait Times/i })).toHaveAttribute(
      'href',
      '/wait-times/rav4'
    );
    expect(screen.getByRole('link', { name: /2026 vs 2027 RAV4 Guide/i })).toHaveAttribute(
      'href',
      '/guides/toyota-rav4-2026-vs-2027'
    );

    // Verify DOM order: H1 -> compact cue -> top 3rd card -> nacsBanner -> 4th card -> bottom disclosure
    const html = container.innerHTML;
    expect(html.indexOf(h1.outerHTML)).toBeLessThan(html.indexOf(cue.outerHTML));
    expect(html.indexOf(cue.outerHTML)).toBeLessThan(html.indexOf(topCards[2].outerHTML));
    expect(html.indexOf(topCards[2].outerHTML)).toBeLessThan(html.indexOf(nacsBanner.outerHTML));
    expect(html.indexOf(nacsBanner.outerHTML)).toBeLessThan(html.indexOf(topCards[3].outerHTML));
    expect(html.indexOf(topGrid.outerHTML)).toBeLessThan(html.indexOf(bottomDisclosure.outerHTML));
  });

  it('surfaces floor mat GearCards above the fold and puts full disclosure at bottom', () => {
    const { container } = render(<BestToyotaAllWeatherFloorMatsPage />);

    const cue = screen.getByText(COMPACT_CUE_REGEX);
    const bottomDisclosure = screen.getByTestId('bottom-affiliate-disclosure');
    const firstCard = screen.getByTestId('checklist-item-high-wall-floor-liners-rav4');

    expect(cue).toBeInTheDocument();
    expect(bottomDisclosure).toHaveTextContent(/FTC & Ad Standards Canada Notice/i);

    const html = container.innerHTML;
    expect(html.indexOf(cue.outerHTML)).toBeLessThan(html.indexOf(firstCard.outerHTML));
    expect(html.indexOf(firstCard.outerHTML)).toBeLessThan(html.indexOf(bottomDisclosure.outerHTML));

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'TuxMat vs. WeatherTech (Canada): Which Floor Mats Fit Toyota Better?',
      })
    ).toBeInTheDocument();
    expect(screen.getByTestId('tuxmat-vs-weathertech-summary')).toHaveTextContent(/sidewalls/i);

    const faqScript = Array.from(container.querySelectorAll('script[type="application/ld+json"]')).find(
      (el) => (el.textContent || '').includes('"FAQPage"')
    );
    expect(faqScript).toBeDefined();
    expect(faqScript!.textContent).toContain(
      'TuxMat vs. WeatherTech (Canada): Which Floor Mats Fit Toyota Better?'
    );
  });

  it('renders compact 1-line cue at top, Muslogy 2% off shelf, and full disclosure at bottom on Sienna Mods guide', () => {
    const { container } = render(<SiennaModsGuidePage />);

    const cue = screen.getByText(COMPACT_CUE_REGEX);
    const bottomDisclosure = screen.getByText(/Transparency & Disclosures \(Canadian Competition Act & FTC\)/i);
    const muslogyShelf = screen.getByTestId('sienna-muslogy-partner-shelf');

    expect(cue).toBeInTheDocument();
    expect(bottomDisclosure).toBeInTheDocument();
    expect(muslogyShelf).toHaveTextContent(/Use code Toyotawaits \(2% OFF\)/i);

    const muslogyLinks = muslogyShelf.querySelectorAll('a[href="/out/muslogy-sienna"]');
    expect(muslogyLinks.length).toBe(4);
    muslogyLinks.forEach((link) => {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'sponsored noopener noreferrer');
    });

    const html = container.innerHTML;
    expect(html.indexOf(cue.outerHTML)).toBeLessThan(html.indexOf(muslogyShelf.outerHTML));
    expect(html.indexOf(muslogyShelf.outerHTML)).toBeLessThan(html.indexOf(bottomDisclosure.outerHTML));
  });

  it('renders compact 1-line cue at top, Muslogy 2% off shelf, and full disclosure at bottom on Grand Highlander Mods guide', () => {
    const { container } = render(<GrandHighlanderModsGuidePage />);

    const cue = screen.getByText(COMPACT_CUE_REGEX);
    const bottomDisclosure = screen.getByText(/Transparency & Disclosures \(Canadian Competition Act & FTC\)/i);
    const muslogyShelf = screen.getByTestId('grand-highlander-muslogy-partner-shelf');

    expect(cue).toBeInTheDocument();
    expect(bottomDisclosure).toBeInTheDocument();
    expect(muslogyShelf).toHaveTextContent(/Use code Toyotawaits \(2% OFF\)/i);

    const muslogyLinks = muslogyShelf.querySelectorAll('a[href="/out/muslogy-grand-highlander"]');
    expect(muslogyLinks.length).toBe(4);
    muslogyLinks.forEach((link) => {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'sponsored noopener noreferrer');
    });

    const html = container.innerHTML;
    expect(html.indexOf(cue.outerHTML)).toBeLessThan(html.indexOf(muslogyShelf.outerHTML));
    expect(html.indexOf(muslogyShelf.outerHTML)).toBeLessThan(html.indexOf(bottomDisclosure.outerHTML));
  });
});
