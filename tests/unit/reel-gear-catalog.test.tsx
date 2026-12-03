import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { GEAR_MARKET_CATALOG, ESSENTIAL_ACCESSORIES } from '@/data/gear/catalog';
import { buildAmazonAffiliateUrl } from '@/lib/gear/affiliate';
import { MarketProvider } from '@/context/MarketContext';
import { IgBioHubClient } from '@/components/social/IgBioHubClient';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => '/ig',
  useSearchParams: () => new URLSearchParams(),
}));

const REEL_ITEMS = [
  {
    catalogSlug: 'rfid-faraday-key-fob-pouch',
    accessoryId: 'rfid-faraday-key-fob-pouch',
    title: 'Faraday Key Pouch',
    description: 'Blocks keyless relay theft.',
    expectedCaPattern: /https:\/\/www\.amazon\.ca\/dp\/B07MDF5TX9\?tag=toyotawaits-20/,
    expectedUsPattern: /https:\/\/www\.amazon\.com\/dp\/B07MDF5TX9\?tag=toyotawaits07-20/,
  },
  {
    catalogSlug: 'fitcamx-rav4',
    accessoryId: '4k-front-rear-dash-cam',
    title: 'Integrated Dash Cam',
    description: 'Stealth OEM mirror-tap recording.',
    expectedCaPattern: /https:\/\/www\.amazon\.ca\/s\?k=.*tag=toyotawaits-20/,
    expectedUsPattern: /https:\/\/www\.amazon\.com\/s\?k=.*tag=toyotawaits07-20/,
  },
  {
    catalogSlug: 'high-wall-floor-liners-rav4',
    accessoryId: 'all-weather-floor-liners',
    title: 'All-Weather Liners',
    description: 'Laser-fit spill and slush protection.',
    expectedCaPattern: /https:\/\/www\.amazon\.ca\/s\?k=.*tag=toyotawaits-20/,
    expectedUsPattern: /https:\/\/www\.amazon\.com\/s\?k=.*tag=toyotawaits07-20/,
  },
  {
    catalogSlug: 'spigen-toyota-screen-protector',
    accessoryId: 'infotainment-screen-protector',
    title: 'Screen Protector',
    description: 'Stops fingerprints and glare.',
    expectedCaPattern: /https:\/\/www\.amazon\.ca\/s\?k=.*tag=toyotawaits-20/,
    expectedUsPattern: /https:\/\/www\.amazon\.com\/s\?k=.*tag=toyotawaits07-20/,
  },
  {
    catalogSlug: 'center-console-organizer-tray',
    accessoryId: 'center-console-organizer-tray',
    title: 'Console Organizer',
    description: 'Dual-tier armrest storage divider.',
    expectedCaPattern: /https:\/\/www\.amazon\.ca\/s\?k=.*tag=toyotawaits-20/,
    expectedUsPattern: /https:\/\/www\.amazon\.com\/s\?k=.*tag=toyotawaits07-20/,
  },
  {
    catalogSlug: 'noco-12v-battery-maintainer',
    accessoryId: 'noco-12v-battery-maintainer',
    title: '12V Smart Maintainer',
    description: 'Keeps 12V battery topped.',
    expectedCaPattern: /https:\/\/www\.amazon\.ca\/s\?k=NOCO%20Genius1.*tag=toyotawaits-20/,
    expectedUsPattern: /https:\/\/www\.amazon\.com\/s\?k=NOCO%20Genius1.*tag=toyotawaits07-20/,
  },
  {
    catalogSlug: 'torque-wrench-lug-socket',
    accessoryId: 'torque-wrench-lug-socket',
    title: 'Torque Wrench Kit',
    description: 'Precision wheel lug torque.',
    expectedCaPattern: /https:\/\/www\.amazon\.ca\/s\?k=1%2F2%20torque%20wrench.*tag=toyotawaits-20/,
    expectedUsPattern: /https:\/\/www\.amazon\.com\/s\?k=1%2F2%20torque%20wrench.*tag=toyotawaits07-20/,
  },
] as const;

describe('Reel 7-Product Gear Catalog & /ig Hub Coverage', () => {
  it('represents all 7 Reel items in GEAR_MARKET_CATALOG and ESSENTIAL_ACCESSORIES with dual-market routing', () => {
    for (const expected of REEL_ITEMS) {
      const catalogItem = GEAR_MARKET_CATALOG[expected.catalogSlug];
      expect(catalogItem, `Missing catalog item ${expected.catalogSlug}`).toBeDefined();
      expect(catalogItem.title).toBe(expected.title);
      expect(catalogItem.description).toBe(expected.description);

      const caUrl = buildAmazonAffiliateUrl({
        asin: catalogItem.asin,
        asin_ca: catalogItem.asin_ca,
        query: catalogItem.searchKeywordsCA || catalogItem.searchQuery || catalogItem.amazonFallbackQuery,
        market: 'CA',
      });
      const usUrl = buildAmazonAffiliateUrl({
        asin: catalogItem.asin,
        asin_us: catalogItem.asin_us,
        query: catalogItem.searchKeywordsUS || catalogItem.searchQuery || catalogItem.amazonFallbackQuery,
        market: 'US',
      });

      expect(caUrl).toMatch(expected.expectedCaPattern);
      expect(usUrl).toMatch(expected.expectedUsPattern);

      const accessory = ESSENTIAL_ACCESSORIES.find((a) => a.id === expected.accessoryId);
      expect(accessory, `Missing accessory ${expected.accessoryId}`).toBeDefined();
      expect(accessory!.title).toBe(expected.title);
      expect(accessory!.description).toBe(expected.description);
    }
  });

  it('renders all 7 Reel items on /ig hub with compliant affiliate link attributes for CA and US', () => {
    render(
      <MarketProvider initialMarket="CA">
        <IgBioHubClient
          initialMarket="CA"
          latestGuides={[]}
          models={[
            {
              slug: 'rav4',
              label: 'RAV4',
              fullName: 'RAV4',
              waitTimesHref: '/wait-times/rav4',
              gearHref: '/guides/toyota-rav4-must-have-accessories',
              inventoryModelQuery: 'Toyota RAV4',
            },
          ]}
          popularityWeights={{}}
        />
      </MarketProvider>
    );

    const reelSection = screen.getByRole('region', { name: /featured in latest reel/i });
    const links = reelSection.querySelectorAll('a');
    expect(links.length).toBe(7);

    for (const item of REEL_ITEMS) {
      expect(reelSection.textContent).toContain(item.title);
      expect(reelSection.textContent).toContain(item.description);
    }

    links.forEach((link) => {
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('sponsored noopener noreferrer nofollow');
      expect(link.getAttribute('href')).toContain('amazon.ca');
      expect(link.getAttribute('href')).toContain('tag=toyotawaits-20');
    });

    fireEvent.click(screen.getByRole('button', { name: /US/i }));

    const usSection = screen.getByRole('region', { name: /featured in latest reel/i });
    const usLinks = usSection.querySelectorAll('a');
    expect(usLinks.length).toBe(7);
    usLinks.forEach((link) => {
      expect(link.getAttribute('href')).toContain('amazon.com');
      expect(link.getAttribute('href')).toContain('tag=toyotawaits07-20');
    });
  });
});
