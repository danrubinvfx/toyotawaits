import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

const mockHeaders = vi.fn();

vi.mock('next/headers', () => ({
  headers: () => mockHeaders(),
}));

import Rav42026Vs2027GuidePage, {
  generateMetadata,
  dynamic,
} from '@/app/guides/toyota-rav4-2026-vs-2027/page';
import { MarketProvider } from '@/context/MarketContext';
import { WSJCalloutBanner } from '@/components/news/WSJCalloutBanner';

describe('2026 vs. 2027 Toyota RAV4 Guide Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockHeaders.mockRejectedValue(new Error('No active request headers'));
  });

  it('has valid Next.js dynamic route configuration', async () => {
    expect(dynamic).toBe('force-dynamic');
  });

  it('has valid SEO metadata matching specification requirements', async () => {
    const meta = await generateMetadata();
    expect(meta.title).toBe(
      '2026 vs 2027 Toyota RAV4 Canada: NACS Port, 321-HP PHEV & $2,500 EVAP Rebate | ToyotaWaits'
    );
    expect(meta.description).toBe(
      'Compare 2026 vs 2027 Toyota RAV4: native NACS Tesla port, 11 kW AC charger, 321 hp PHEV, 9.1" Woodland lift, TSS 4.0 dashcam, and allocation rollover rules.'
    );
    expect(meta.alternates?.canonical).toBe(
      'https://www.toyotawaits.ca/guides/toyota-rav4-2026-vs-2027'
    );
    expect(meta.alternates?.languages).toEqual({
      'en-CA': 'https://www.toyotawaits.ca/guides/toyota-rav4-2026-vs-2027',
      'en-US': 'https://www.toyotawaits.com/guides/toyota-rav4-2026-vs-2027',
      'x-default': 'https://www.toyotawaits.ca/guides/toyota-rav4-2026-vs-2027',
    });
  });

  it('renders JSON-LD FAQPage schema with the mandatory questions', async () => {
    const { container } = render(
      <MarketProvider initialMarket="CA">
        {await Rav42026Vs2027GuidePage()}
      </MarketProvider>
    );

    const script = container.querySelector('script[type="application/ld+json"]');
    expect(script).not.toBeNull();
    const json = JSON.parse(script!.textContent || '{}');

    expect(json['@type']).toBe('FAQPage');
    expect(json.mainEntity.length).toBeGreaterThanOrEqual(2);

    expect(json.mainEntity[0].name).toBe(
      'What are the biggest upgrades on the 2027 Toyota RAV4?'
    );
    expect(json.mainEntity[0].acceptedAnswer.text).toBe(
      'The 2027 RAV4 introduces a native NACS Tesla charging port, 321-hp 6th-gen PHEV output with Level 3 DC fast charging, an upgraded 11 kW AC onboard charger, 9.1" Woodland ground clearance, and TSS 4.0 with a factory integrated dashcam.'
    );

    expect(json.mainEntity[1].name).toBe(
      'Should I accept a 2026 RAV4 allocation or hold out for a 2027?'
    );
    expect(json.mainEntity[1].acceptedAnswer.text).toBe(
      'Hybrid (HEV) buyers should take a 2026 build immediately to dodge annual MSRP inflation. Plug-in Hybrid (PHEV) buyers wanting native NACS Tesla Supercharging may prefer waiting for 2027, as Transport Canada extended the full $2,500 CAD federal EVAP rebate through 2027 (deferring the planned step-down to 2028) for eligible trims under the $50,000 transaction cap.'
    );
  });

  it('renders page header and carryover comparison table', async () => {
    render(
      <MarketProvider initialMarket="CA">
        {await Rav42026Vs2027GuidePage()}
      </MarketProvider>
    );

    expect(
      screen.getByRole('heading', {
        name: /2026 vs\. 2027 Toyota RAV4: NACS Charging, Trims & Wait Times/i,
      })
    ).toBeInTheDocument();

    expect(screen.getByText(/2026 vs\. 2027 RAV4 Specification Matrix/i)).toBeInTheDocument();
    expect(screen.getByText(/Native NACS \(SAE J3400\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Standard on PHEV \(Level 3 DC\)/i)).toBeInTheDocument();
    expect(screen.getByText(/321 hp \(6th-Gen\)/i)).toBeInTheDocument();
    expect(screen.getByText(/9\.1" \(231 mm\)/i)).toBeInTheDocument();
    expect(screen.getByText(/TSS 4\.0 Factory Integrated Drive Recorder/i)).toBeInTheDocument();
    expect(screen.getByText(/\$2,500 CAD \(Full\)/i)).toBeInTheDocument();
  });

  it('renders "The Verdict" decision matrix with clear criteria', async () => {
    render(
      <MarketProvider initialMarket="CA">
        {await Rav42026Vs2027GuidePage()}
      </MarketProvider>
    );

    expect(screen.getByText(/The Verdict: What Should Deposit Holders Do\?/i)).toBeInTheDocument();
    expect(screen.getByText(/Gas Deposit Holders/i)).toBeInTheDocument();
    expect(screen.getByText(/Hybrid \(HEV\) Holders/i)).toBeInTheDocument();
    expect(screen.getByText(/PHEV Deposit Holders/i)).toBeInTheDocument();
    expect(screen.getByText(/1\. Point-of-Sale Rebate Security/i)).toBeInTheDocument();
    expect(screen.getByText(/2\. NACS & DC Fast Charging ROI Reality/i)).toBeInTheDocument();
    expect(screen.getByText(/18\.1 kWh battery and 68 km EV range/i)).toBeInTheDocument();
    expect(screen.getByText(/3\. Queue Reset Penalty/i)).toBeInTheDocument();
    expect(screen.getByText(/resets wait times by 8–14\+ months/i)).toBeInTheDocument();
  });

  it('renders live inventory bridge banner linking to RAV4 stock', async () => {
    render(
      <MarketProvider initialMarket="CA">
        {await Rav42026Vs2027GuidePage()}
      </MarketProvider>
    );

    expect(screen.getByText(/Looking for an Immediate In-Transit Allocation\?/i)).toBeInTheDocument();
    const inventoryLink = screen.getByRole('link', { name: /Explore Live RAV4 Inventory ↗/i });
    expect(inventoryLink).toHaveAttribute('href', '/inventory?model=Toyota%20RAV4');
  });

  it('details Nagakusa, Takaoka and TMMK factory queue rollover and rebate dynamics', async () => {
    render(
      <MarketProvider initialMarket="CA">
        {await Rav42026Vs2027GuidePage()}
      </MarketProvider>
    );

    expect(screen.getByText(/Nagakusa, Takaoka & TMMK Plant Changeovers/i)).toBeInTheDocument();
    expect(screen.getByText(/Provincial & Federal EVAP Rebates/i)).toBeInTheDocument();
  });

  it('renders Delivery Day Gear shelf with 4 cards and localized Amazon links', async () => {
    render(
      <MarketProvider initialMarket="CA">
        {await Rav42026Vs2027GuidePage()}
      </MarketProvider>
    );

    expect(screen.getByText(/Delivery Day Gear Shelf: Tested 2026 & 2027 Fitments/i)).toBeInTheDocument();

    // 1. NACS EVSE
    expect(screen.getByText(/Tesla Universal Wall Connector \(NACS & J1772 Level 2 EVSE\)/i)).toBeInTheDocument();
    expect(screen.getByText(/2027 Ready/i)).toBeInTheDocument();
    const evseLink = screen.getByRole('link', { name: /View EVSE on Amazon ↗/i });
    expect(evseLink.getAttribute('href')).toContain('tag=toyotawaits-20');
    expect(evseLink.getAttribute('href')).toContain('amazon.ca');
    expect(evseLink).toHaveAttribute('target', '_blank');
    expect(evseLink).toHaveAttribute('rel', 'sponsored noopener noreferrer nofollow');

    // 2. High-Wall Floor Mats / TuxMat
    expect(screen.getByText(/TuxMat Laser-Fit All-Weather Floor Liners/i)).toBeInTheDocument();
    expect(screen.getByText(/Confirmed Fit 2019-2027/i)).toBeInTheDocument();
    const matsLink = screen.getByRole('link', { name: /View TuxMat on Amazon ↗/i });
    expect(matsLink.getAttribute('href')).toContain('tag=toyotawaits-20');
    expect(matsLink.getAttribute('href')).toContain('amazon.ca');

    // 3. TSS Dashcam
    expect(screen.getByText(/FitcamX 4K OEM Integrated Dashcam \/ Backup Solution/i)).toBeInTheDocument();
    const dashcamLink = screen.getByRole('link', { name: /View Dashcam on Amazon ↗/i });
    expect(dashcamLink.getAttribute('href')).toContain('tag=toyotawaits-20');
    expect(dashcamLink.getAttribute('href')).toContain('amazon.ca');

    // 4. Spigen Screen Protector
    expect(screen.getByText(/Spigen Tempered Glass Screen Protector \(10\.5" \/ 12\.3"\)/i)).toBeInTheDocument();
    const screenLink = screen.getByRole('link', { name: /Check Screen Protector ↗/i });
    expect(screenLink.getAttribute('href')).toContain('tag=toyotawaits-20');
    expect(screenLink.getAttribute('href')).toContain('amazon.ca');
  });

  it('routes to Amazon.com with US tag when US market is active', async () => {
    render(
      <MarketProvider initialMarket="US">
        {await Rav42026Vs2027GuidePage()}
      </MarketProvider>
    );

    const evseLink = screen.getByRole('link', { name: /View EVSE on Amazon ↗/i });
    expect(evseLink.getAttribute('href')).toContain('tag=toyotawaits07-20');
    expect(evseLink.getAttribute('href')).toContain('amazon.com');
  });

  it('renders Dec 3 EVAP $2,500 extension callout on CA host and suppresses it on US host', async () => {
    render(
      <MarketProvider initialMarket="CA">
        {await Rav42026Vs2027GuidePage()}
      </MarketProvider>
    );

    const caCallout = screen.getByTestId('evap-extension-callout');
    expect(caCallout).toBeInTheDocument();
    expect(caCallout).toHaveTextContent(
      'Dec 3 Update: Full $2,500 PHEV / $5,000 BEV Federal EVAP Rebate Extended Through 2027'
    );
    expect(caCallout).toHaveTextContent(/Transport Canada extended the 2026 EVAP rates through 2027/i);

    // Switch to US host
    mockHeaders.mockResolvedValue(new Headers({ 'x-forwarded-host': 'www.toyotawaits.com' }));
    const { container } = render(
      <MarketProvider initialMarket="US">
        {await Rav42026Vs2027GuidePage()}
      </MarketProvider>
    );
    expect(container.querySelector('[data-testid="evap-extension-callout"]')).toBeNull();
    expect(container.querySelector('[data-testid="rav4-2027-canadian-pricing-table"]')).toBeNull();
  });

  it('renders Dec 3 Canadian 2027 RAV4 pricing table ($38,880 LE Hybrid, $49,555 PHEV SE EVAP) when isUS === false', async () => {
    render(
      <MarketProvider initialMarket="CA">
        {await Rav42026Vs2027GuidePage()}
      </MarketProvider>
    );

    const pricingSection = screen.getByTestId('rav4-2027-canadian-pricing-table');
    expect(pricingSection).toBeInTheDocument();
    expect(pricingSection).toHaveTextContent('RAV4 LE Hybrid');
    expect(pricingSection).toHaveTextContent('$38,880 CAD');
    expect(pricingSection).toHaveTextContent('$42,538 est.');
    expect(pricingSection).toHaveTextContent('RAV4 PHEV SE');
    expect(pricingSection).toHaveTextContent('$49,555 CAD');
    expect(pricingSection).toHaveTextContent('$445 under $50,000 EVAP transaction-value cap');
    expect(pricingSection).toHaveTextContent('$2,500 CAD federal EVAP rebate');
    expect(pricingSection).toHaveTextContent(/driver-side NACS charging port \+ 11-kW onboard charger/i);
    expect(pricingSection).toHaveTextContent('20-inch alloy wheels on Limited');
    expect(pricingSection).toHaveTextContent('229 net combined hp');

    const capGuidance = screen.getByTestId('evap-transaction-cap-guidance');
    expect(capGuidance).toHaveTextContent('$49,555 CAD');
    expect(capGuidance).toHaveTextContent('$53,213 CAD');
    expect(capGuidance).toHaveTextContent('$50,000 pre-tax transaction-value threshold');
    expect(capGuidance).toHaveTextContent('$2,500 CAD');
  });
});

describe('WSJCalloutBanner', () => {
  it('renders official 2027 announcement alert linking to the guide', async () => {
    render(
      <MarketProvider initialMarket="CA">
        <WSJCalloutBanner forceShow={true} />
      </MarketProvider>
    );

    expect(screen.getByTestId('wsj-callout-banner')).toBeInTheDocument();
    expect(
      screen.getByText(
        /Official Update: Toyota announces 2027 RAV4 with native NACS port, 321-hp PHEV, and 9\.1" Woodland lift\. See how 2026 build slots roll over →/i
      )
    ).toBeInTheDocument();

    const link = screen.getByRole('link', {
      name: /Official Update: Toyota announces 2027 RAV4 with native NACS port, 321-hp PHEV, and 9\.1" Woodland lift\. See how 2026 build slots roll over →/i,
    });
    expect(link).toHaveAttribute('href', '/guides/toyota-rav4-2026-vs-2027');
  });
});
