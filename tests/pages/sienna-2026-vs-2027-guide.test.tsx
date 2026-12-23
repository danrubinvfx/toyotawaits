import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

const mockHeaders = vi.fn();

vi.mock('next/headers', () => ({
  headers: () => mockHeaders(),
}));

import Sienna2026Vs2027GuidePage, {
  generateMetadata,
  dynamic,
  instant,
} from '@/app/guides/toyota-sienna-2026-vs-2027/page';
import { MarketProvider } from '@/context/MarketContext';

describe('2026 vs. 2027 Toyota Sienna Guide Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockHeaders.mockRejectedValue(new Error('No active request headers'));
  });
  it('has valid Next.js 16 dynamic route configuration', async () => {
    expect(dynamic).toBe('force-dynamic');
    expect(instant).toBe(false);
  });

  it('has valid SEO metadata matching specification requirements', async () => {
    const meta = await generateMetadata();
    expect(meta.title).toBe(
      '2027 Toyota Sienna Price Canada & 2026 vs. 2027 Changes | Wait Times'
    );
    expect(meta.description).toBe(
      'See 2027 Toyota Sienna Canada pricing, MSRP increases over 2026, hybrid powertrain specs, and current provincial dealership wait times.'
    );
    expect(meta.alternates?.canonical).toBe(
      'https://www.toyotawaits.ca/guides/toyota-sienna-2026-vs-2027'
    );

    mockHeaders.mockResolvedValue(new Headers({ host: 'www.toyotawaits.com' }));
    const usMeta = await generateMetadata();
    expect(usMeta.description).toBe(
      'Compare 2026 vs. 2027 Toyota Sienna MSRP changes, 251-hp hybrid updates, trim allocations, and U.S. dealer wait times.'
    );
    expect(usMeta.alternates?.canonical).toBe(
      'https://www.toyotawaits.com/guides/toyota-sienna-2026-vs-2027'
    );
  });

  it('renders JSON-LD FAQPage schema with updated Nov 2026 251-hp and TSS 4.0 specs', async () => {
    const { container } = render(
      <MarketProvider initialMarket="CA">
        {await Sienna2026Vs2027GuidePage()}
      </MarketProvider>
    );

    const script = container.querySelector('script[type="application/ld+json"]');
    expect(script).not.toBeNull();
    const json = JSON.parse(script!.textContent || '{}');

    expect(json['@type']).toBe('FAQPage');
    expect(json.mainEntity).toHaveLength(4);

    expect(json.mainEntity[0].name).toBe(
      'Are there mechanical differences between the 2026 and 2027 Toyota Sienna?'
    );
    expect(json.mainEntity[0].acceptedAnswer.text).toContain('THS 6');
    expect(json.mainEntity[0].acceptedAnswer.text).toContain('251 hp');
    expect(json.mainEntity[0].acceptedAnswer.text).toContain('6.4 L/100 km');
    expect(json.mainEntity[0].acceptedAnswer.text).toContain('Toyota Safety Sense 4.0');

    expect(json.mainEntity[1].name).toBe(
      'How much did the 2027 Toyota Sienna price increase in Canada, and which trims changed?'
    );
    expect(json.mainEntity[1].acceptedAnswer.text).toContain('$54,000 CAD');
    expect(json.mainEntity[1].acceptedAnswer.text).toContain('+$3,580');
    expect(json.mainEntity[1].acceptedAnswer.text).toContain('$50,420');

    expect(json.mainEntity[2].name).toBe(
      'What is the difference between the Sienna XSE and LE suspension, and what is new for 2027?'
    );
    expect(json.mainEntity[2].acceptedAnswer.text).toContain('sport-tuned dampers');
    expect(json.mainEntity[2].acceptedAnswer.text).toContain('12.9-inch rear entertainment touchscreen');

    expect(json.mainEntity[3].name).toBe(
      'How much does the 2027 Toyota Sienna cost in Canada?'
    );
    expect(
      screen.getByText('How much does the 2027 Toyota Sienna cost in Canada?')
    ).toBeInTheDocument();
  });

  it('renders page header, Pass or Take It verdict, and 2026 vs 2027 comparison table', async () => {
    render(
      <MarketProvider initialMarket="CA">
        {await Sienna2026Vs2027GuidePage()}
      </MarketProvider>
    );

    expect(
      screen.getByRole('heading', {
        name: /2026 vs\. 2027 Toyota Sienna: Key Differences, Trim Matrix & Wait Times/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        name: /Pass or Take It\? 2026 Allocation vs\. 2027 Upgrade Verdict/i,
      })
    ).toBeInTheDocument();

    expect(screen.getByText(/Year-Over-Year Comparison \(2026 vs\. 2027\)/i)).toBeInTheDocument();
    expect(screen.getByText(/2\.5L 4-Cyl Hybrid \(245 hp net\)/i)).toBeInTheDocument();
    expect(screen.getAllByText(/6th-Gen Toyota Hybrid System \(251 hp \/ 176 lb-ft\)/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Revised steering column\/gearbox, Vehicle Braking Posture Control & -1\.6 dB dash silencer/i)).toBeInTheDocument();
    expect(screen.getByText(/Standard Toyota Safety Sense 4\.0 \(TSS 4\.0\) \+ built-in Drive Recorder dashcam/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Standard 12\.3" touchscreen \+ 12\.3" digital gauge cluster; Storm Cloud paint \(replaces Cypress\)/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/\$50,420 CAD base MSRP/i)).toBeInTheDocument();
    expect(screen.getByText(/\$54,000 CAD LE FWD \(\+\$3,580\)/i)).toBeInTheDocument();
    expect(screen.getAllByText(/33\.5 cu\. ft\. deep sunken tub/i)).toHaveLength(2);
    expect(screen.getAllByText(/3,500 lbs \/ 1,585 kg/i)).toHaveLength(2);
  });

  it('renders all 5 trim grades in the trim matrix with 2027 upgrades', async () => {
    render(
      <MarketProvider initialMarket="CA">
        {await Sienna2026Vs2027GuidePage()}
      </MarketProvider>
    );

    expect(screen.getByText(/LE \(8-Passenger\)/i)).toBeInTheDocument();
    expect(screen.getByText(/XLE \(7 or 8-Pass\)/i)).toBeInTheDocument();
    expect(screen.getByText(/XSE \(7-Passenger\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Limited \(7-Passenger\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Platinum \(7-Passenger\)/i)).toBeInTheDocument();
    expect(screen.getByText(/XLE\+ adds 8-way power passenger seat/i)).toBeInTheDocument();
    expect(screen.getByText(/Ventilated & memory front seats, Head-Up Display \(HUD\), Panoramic View Monitor/i)).toBeInTheDocument();
  });

  it('details Indiana TMMI queue rollover mechanics and Pass or Take It tradeoff', async () => {
    render(
      <MarketProvider initialMarket="CA">
        {await Sienna2026Vs2027GuidePage()}
      </MarketProvider>
    );

    expect(screen.getByText(/The TMMI Indiana Factory Switchover \(Nov–Jan\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Pass or Take It\? Weighing a 2026 Slot vs\. Early-2027 Arrival/i)).toBeInTheDocument();
  });

  it('renders live inventory bridge banner linking to Sienna stock', async () => {
    render(
      <MarketProvider initialMarket="CA">
        {await Sienna2026Vs2027GuidePage()}
      </MarketProvider>
    );

    expect(screen.getByText(/Looking for an Incoming Allocation Right Now\?/i)).toBeInTheDocument();
    const inventoryLink = screen.getByRole('link', { name: /Explore Live Sienna Stock ↗/i });
    expect(inventoryLink).toHaveAttribute('href', '/inventory?model=Toyota%20Sienna');
  });

  it('renders Delivery Day Gear shelf with localized Amazon, partner links, and 2027 fitment notes', async () => {
    render(
      <MarketProvider initialMarket="CA">
        {await Sienna2026Vs2027GuidePage()}
      </MarketProvider>
    );

    expect(screen.getByText(/Direct-Fit Delivery Day Gear Shelf/i)).toBeInTheDocument();

    // Muslogy Partner card
    expect(screen.getByText(/Muslogy Center Console Sliding Organizer & Bridge Box/i)).toBeInTheDocument();
    expect(screen.getByText(/Partner Deal · 2% Off/i)).toBeInTheDocument();
    expect(screen.getByText(/Code: TOYOTAWAITS/i)).toBeInTheDocument();
    const muslogyLink = screen.getByRole('link', { name: /Claim 2% Off Muslogy ↗/i });
    expect(muslogyLink).toHaveAttribute('href', '/out/muslogy-sienna');
    expect(muslogyLink).toHaveAttribute('target', '_blank');
    expect(muslogyLink).toHaveAttribute('rel', 'sponsored noopener noreferrer nofollow');

    // CURT Hitch card
    expect(screen.getByText(/CURT 13470 Class 3 Trailer Hitch Receiver \(2"\)/i)).toBeInTheDocument();
    expect(screen.getByText(/100% bolt-on, zero bumper trimming\./i)).toBeInTheDocument();
    const curtLink = screen.getByRole('link', { name: /View Hitch on Amazon ↗/i });
    expect(curtLink.getAttribute('href')).toContain('tag=toyotawaits-20');
    expect(curtLink.getAttribute('href')).toContain('amazon.ca');
    expect(curtLink).toHaveAttribute('target', '_blank');
    expect(curtLink).toHaveAttribute('rel', 'sponsored noopener noreferrer nofollow');

    // FitcamX card with 2027 Drive Recorder annotation
    expect(screen.getByText(/FitcamX 4K OEM Integrated Dashcam/i)).toBeInTheDocument();
    expect(
      screen.getByText(/2027 Siennas include factory Drive Recorder & TSS 4\.0/i)
    ).toBeInTheDocument();
    const fitcamxLink = screen.getByRole('link', { name: /View Camera on Amazon ↗/i });
    expect(fitcamxLink.getAttribute('href')).toContain('tag=toyotawaits-20');
    expect(fitcamxLink.getAttribute('href')).toContain('amazon.ca');

    // 12.3" Screen Protector card with 2027 standard 12.3" fitment annotation
    expect(screen.getByText(/Tempered Glass 12\.3" Screen Protector/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Fits all 2027 trims \(standard 12\.3" display\)/i)
    ).toBeInTheDocument();
    const protectorLink = screen.getByRole('link', { name: /View Protector on Amazon ↗/i });
    expect(protectorLink.getAttribute('href')).toContain('tag=toyotawaits-20');
    expect(protectorLink.getAttribute('href')).toContain('amazon.ca');
    expect(protectorLink).toHaveAttribute('target', '_blank');
    expect(protectorLink).toHaveAttribute('rel', 'sponsored noopener noreferrer nofollow');

    // Floor liners card
    expect(screen.getByText(/3-Row High-Wall All-Weather Floor Liners/i)).toBeInTheDocument();
    const floorMatsLink = screen.getByRole('link', { name: /Check Amazon Stock ↗/i });
    expect(floorMatsLink.getAttribute('href')).toContain('tag=toyotawaits-20');
    expect(floorMatsLink.getAttribute('href')).toContain('amazon.ca');
  });

  it('routes to Amazon.com with US tag when US market is selected', async () => {
    render(
      <MarketProvider initialMarket="US">
        {await Sienna2026Vs2027GuidePage()}
      </MarketProvider>
    );

    const curtLink = screen.getByRole('link', { name: /View Hitch on Amazon ↗/i });
    expect(curtLink.getAttribute('href')).toContain('tag=toyotawaits07-20');
    expect(curtLink.getAttribute('href')).toContain('amazon.com');
  });

  it('emits US metadata and localized US copy when requested on www.toyotawaits.com', async () => {
    mockHeaders.mockResolvedValue(
      new Headers({
        'x-forwarded-host': 'www.toyotawaits.com',
      })
    );

    const meta = await generateMetadata();
    expect(meta.title).toBe(
      '2026 vs 2027 Toyota Sienna: 251-HP Hybrid, TSS 4.0 & Order Rollover Guide | ToyotaWaits'
    );
    expect(meta.description).toBe(
      'Compare 2026 vs. 2027 Toyota Sienna MSRP changes, 251-hp hybrid updates, trim allocations, and U.S. dealer wait times.'
    );
    expect(meta.alternates?.canonical).toBe(
      'https://www.toyotawaits.com/guides/toyota-sienna-2026-vs-2027'
    );
    expect(meta.alternates?.languages).toEqual({
      'en-CA': 'https://www.toyotawaits.ca/guides/toyota-sienna-2026-vs-2027',
      'en-US': 'https://www.toyotawaits.com/guides/toyota-sienna-2026-vs-2027',
      'x-default': 'https://www.toyotawaits.ca/guides/toyota-sienna-2026-vs-2027',
    });

    render(
      <MarketProvider initialMarket="US">
        {await Sienna2026Vs2027GuidePage()}
      </MarketProvider>
    );

    expect(screen.getByText(/Independent US Buyer Intelligence/i)).toBeInTheDocument();
    expect(screen.getByText(/Complete US Trim Level Matrix/i)).toBeInTheDocument();
    expect(screen.getByText(/How US Sienna Allocation Queue Rollovers Work/i)).toBeInTheDocument();
    expect(screen.queryByText(/Canadian buyers/i)).not.toBeInTheDocument();

    // US pricing table ($42,900 LE FWD) shown and Canadian pricing ($54,000) hidden
    const usPricingSection = screen.getByTestId('sienna-2027-pricing-table');
    expect(usPricingSection).toHaveTextContent('$42,900');
    expect(usPricingSection).toHaveTextContent('$59,900');
    expect(usPricingSection).not.toHaveTextContent('$54,000 CAD');
  });

  it('renders 251 hp, TSS 4.0, Lithium-Ion battery, and CAD ($54,000) pricing when isUS === false', async () => {
    render(
      <MarketProvider initialMarket="CA">
        {await Sienna2026Vs2027GuidePage()}
      </MarketProvider>
    );

    const caPricingSection = screen.getByTestId('sienna-2027-pricing-table');
    expect(caPricingSection).toHaveTextContent('$54,000 CAD');
    expect(caPricingSection).toHaveTextContent('$57,658 est.');
    expect(caPricingSection).toHaveTextContent('$73,000 CAD');
    expect(caPricingSection).not.toHaveTextContent('$42,900');
    expect(screen.getAllByText(/Lithium-Ion battery/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/251 hp/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/TSS 4\.0/i).length).toBeGreaterThanOrEqual(1);
  });
});
