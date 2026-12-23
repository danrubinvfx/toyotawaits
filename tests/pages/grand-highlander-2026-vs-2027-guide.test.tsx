import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

const mockHeaders = vi.fn();

vi.mock('next/headers', () => ({
  headers: () => mockHeaders(),
}));

import GrandHighlander2026Vs2027GuidePage, {
  generateMetadata,
  dynamic,
  instant,
} from '@/app/guides/toyota-grand-highlander-2026-vs-2027/page';
import { MarketProvider } from '@/context/MarketContext';

describe('2026 vs. 2027 Toyota Grand Highlander Guide Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockHeaders.mockRejectedValue(new Error('No active request headers'));
  });

  it('has valid Next.js route segment exports', async () => {
    expect(dynamic).toBe('force-dynamic');
    expect(instant).toBe(false);
  });

  it('has valid SEO metadata matching specification requirements', async () => {
    const meta = await generateMetadata();
    expect(meta.title).toBe(
      '2026 vs. 2027 Grand Highlander Canada: Price, Hybrid MAX & Wait Times'
    );
    expect(meta.description).toBe(
      'Compare 2026 vs. 2027 Toyota Grand Highlander changes in Canada, including CAD MSRP updates, Hybrid vs. Hybrid MAX specs, and real-world dealer wait times.'
    );
    expect(meta.alternates?.canonical).toBe(
      'https://www.toyotawaits.ca/guides/toyota-grand-highlander-2026-vs-2027'
    );
    expect(meta.alternates?.languages).toEqual({
      'en-CA': 'https://www.toyotawaits.ca/guides/toyota-grand-highlander-2026-vs-2027',
      'en-US': 'https://www.toyotawaits.com/guides/toyota-grand-highlander-2026-vs-2027',
      'x-default': 'https://www.toyotawaits.ca/guides/toyota-grand-highlander-2026-vs-2027',
    });
  });

  it('emits distinct US metadata, canonical, hreflang alternates, and US allocation link in verdict box when US host is active', async () => {
    mockHeaders.mockResolvedValue(new Headers({ 'x-forwarded-host': 'www.toyotawaits.com' }));

    const usMeta = await generateMetadata();
    expect(usMeta.title).toBe(
      '2026 vs. 2027 Toyota Grand Highlander: Woodland Edition, Trims & US Wait Times | ToyotaWaits'
    );
    expect(usMeta.description).toBe(
      'Compare the 2026 and 2027 Toyota Grand Highlander in the US: new Hybrid Woodland Edition (+12mm lift, 1500W outlet), blacked-out MAX Platinum, standard XLE heated wheel, and live dealer allocation waits.'
    );
    expect(usMeta.alternates?.canonical).toBe(
      'https://www.toyotawaits.com/guides/toyota-grand-highlander-2026-vs-2027'
    );
    expect(usMeta.alternates?.languages).toEqual({
      'en-CA': 'https://www.toyotawaits.ca/guides/toyota-grand-highlander-2026-vs-2027',
      'en-US': 'https://www.toyotawaits.com/guides/toyota-grand-highlander-2026-vs-2027',
      'x-default': 'https://www.toyotawaits.ca/guides/toyota-grand-highlander-2026-vs-2027',
    });

    render(
      <MarketProvider initialMarket="US">
        {await GrandHighlander2026Vs2027GuidePage()}
      </MarketProvider>
    );

    const usAllocationLink = screen.getByRole('link', { name: /Check US Allocations by ZIP/i });
    expect(usAllocationLink).toHaveAttribute('href', '/inventory?model=grand-highlander');
  });

  it('renders JSON-LD FAQPage schema with required questions', async () => {
    const { container } = render(
      <MarketProvider initialMarket="CA">
        {await GrandHighlander2026Vs2027GuidePage()}
      </MarketProvider>
    );

    const script = container.querySelector('script[type="application/ld+json"]');
    expect(script).not.toBeNull();
    const json = JSON.parse(script!.textContent || '{}');

    expect(json['@type']).toBe('FAQPage');
    expect(json.mainEntity.length).toBeGreaterThanOrEqual(4);

    expect(
      json.mainEntity.some(
        (item: { name: string }) =>
          item.name === 'What changed between the 2026 and 2027 Toyota Grand Highlander in Canada?'
      )
    ).toBe(true);
    expect(
      screen.getByText('What changed between the 2026 and 2027 Toyota Grand Highlander in Canada?')
    ).toBeInTheDocument();

    expect(json.mainEntity[0].name).toBe(
      'What are the major changes for the 2027 Toyota Grand Highlander?'
    );
    expect(json.mainEntity[0].acceptedAnswer.text).toContain('Falken Wildpeak A/T');
    expect(json.mainEntity[0].acceptedAnswer.text).toContain('removable 6-can cooler');
    expect(json.mainEntity[0].acceptedAnswer.text).toContain('$53,180+ CAD XLE AWD');

    expect(json.mainEntity[1].name).toBe(
      'Will my 2026 Grand Highlander allocation automatically roll into a 2027?'
    );
    expect(json.mainEntity[1].acceptedAnswer.text).toBe(
      'Unallocated 2026 Toyota Grand Highlander orders roll over to 2027 VINs without losing queue position due to 8–14 month Canadian delivery queues at the Indiana plant.'
    );
  });

  it('renders page header and side-by-side comparison table', async () => {
    render(
      <MarketProvider initialMarket="CA">
        {await GrandHighlander2026Vs2027GuidePage()}
      </MarketProvider>
    );

    expect(
      screen.getByRole('heading', {
        name: /2026 vs\. 2027 Toyota Grand Highlander: Woodland Edition, Trims & Wait Times/i,
      })
    ).toBeInTheDocument();

    expect(screen.getByText(/Side-by-Side Comparison: 2026 vs\. 2027 Grand Highlander/i)).toBeInTheDocument();
    expect(screen.getByText(/Woodland Edition Trim/i)).toBeInTheDocument();
    expect(screen.getByText(/XLE Heated Steering Wheel/i)).toBeInTheDocument();
    expect(screen.getByText(/Hybrid MAX Platinum Styling/i)).toBeInTheDocument();
    expect(screen.getByText(/Canadian Winter Win/i)).toBeInTheDocument();
  });

  it('renders "Should You Pass on a 2026?" guide section', async () => {
    render(
      <MarketProvider initialMarket="CA">
        {await GrandHighlander2026Vs2027GuidePage()}
      </MarketProvider>
    );

    expect(
      screen.getByText(/Executive Verdict: Should You Pass on a 2026 Grand Highlander\?/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Powertrain Carryover/i)).toBeInTheDocument();
    expect(screen.getByText(/\+8 to \+14 Months/i)).toBeInTheDocument();
    expect(screen.getByText(/\+\$600 – \$1,200 CAD/i)).toBeInTheDocument();
  });

  it('renders live inventory bridge button linking to Grand Highlander stock', async () => {
    render(
      <MarketProvider initialMarket="CA">
        {await GrandHighlander2026Vs2027GuidePage()}
      </MarketProvider>
    );

    const bridgeLink = screen.getByRole('link', {
      name: /View Live Grand Highlander Stock ↗/i,
    });
    expect(bridgeLink).toHaveAttribute(
      'href',
      '/inventory?model=Toyota%20Grand%20Highlander'
    );
  });

  it('renders vetted Day-1 accessory shelf with TuxMat, Spigen, and CURT', async () => {
    render(
      <MarketProvider initialMarket="CA">
        {await GrandHighlander2026Vs2027GuidePage()}
      </MarketProvider>
    );

    expect(screen.getByText(/Delivery Day Gear Shelf: Vetted 2026 & 2027 Fitments/i)).toBeInTheDocument();
    expect(screen.getByText(/TuxMat Custom High-Wall 3-Row Floor Liners/i)).toBeInTheDocument();
    expect(screen.getByText(/Spigen Tempered Glass Screen Protector \(12\.3-inch\)/i)).toBeInTheDocument();
    expect(screen.getByText(/CURT Class 3 Trailer Hitch Receiver \(2-inch\)/i)).toBeInTheDocument();

    const tuxmatLink = screen.getByRole('link', { name: /Check TuxMat on Amazon ↗/i });
    expect(tuxmatLink).toHaveAttribute('target', '_blank');
    expect(tuxmatLink).toHaveAttribute('rel', 'sponsored noopener noreferrer nofollow');
    expect(tuxmatLink.getAttribute('href')).toContain('tag=toyotawaits-20');

    const spigenLink = screen.getByRole('link', { name: /Check Screen Protector ↗/i });
    expect(spigenLink).toHaveAttribute('target', '_blank');
    expect(spigenLink).toHaveAttribute('rel', 'sponsored noopener noreferrer nofollow');
    expect(spigenLink.getAttribute('href')).toContain('tag=toyotawaits-20');

    const curtLink = screen.getByRole('link', { name: /Check Hitch on Amazon ↗/i });
    expect(curtLink).toHaveAttribute('target', '_blank');
    expect(curtLink).toHaveAttribute('rel', 'sponsored noopener noreferrer nofollow');
    expect(curtLink.getAttribute('href')).toContain('tag=toyotawaits-20');
  });
});
