import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

const mockHeaders = vi.fn();

vi.mock('next/headers', () => ({
  headers: () => mockHeaders(),
}));

import ModelWaitTimePage from '@/app/wait-times/[model]/page';
import DynamicModelCalculatorPage from '@/app/calculator/[model]/page';
import { MarketProvider } from '@/context/MarketContext';

describe('Dec 3, 2026 Transport Canada EVAP $2,500 Extension Callout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockHeaders.mockRejectedValue(new Error('No active request headers'));
  });

  it('renders EVAP $2,500 extension callout on /wait-times/rav4 when isUS === false and suppresses it when isUS === true', async () => {
    render(
      <MarketProvider initialMarket="CA">
        {await ModelWaitTimePage({ params: Promise.resolve({ model: 'rav4' }) })}
      </MarketProvider>
    );

    const caCallout = screen.getByTestId('evap-extension-callout');
    expect(caCallout).toBeInTheDocument();
    expect(caCallout).toHaveTextContent(
      'Dec 3 Update: Full $2,500 PHEV / $5,000 BEV Federal EVAP Rebate Extended Through 2027'
    );
    expect(caCallout).toHaveTextContent(/Transport Canada extended the 2026 EVAP rates through 2027/i);

    // US host suppresses the Canadian EVAP banner
    mockHeaders.mockResolvedValue(new Headers({ 'x-forwarded-host': 'www.toyotawaits.com' }));
    const { container } = render(
      <MarketProvider initialMarket="US">
        {await ModelWaitTimePage({ params: Promise.resolve({ model: 'rav4' }) })}
      </MarketProvider>
    );
    expect(container.querySelector('[data-testid="evap-extension-callout"]')).toBeNull();
  });

  it('renders EVAP $2,500 extension callout on /calculator/rav4-hybrid when isUS === false and suppresses it when isUS === true', async () => {
    render(
      <MarketProvider initialMarket="CA">
        {await DynamicModelCalculatorPage({ params: Promise.resolve({ model: 'rav4-hybrid' }) })}
      </MarketProvider>
    );

    const caCallout = screen.getByTestId('evap-extension-callout');
    expect(caCallout).toBeInTheDocument();
    expect(caCallout).toHaveTextContent(
      'Dec 3 Update: Full $2,500 PHEV / $5,000 BEV Federal EVAP Rebate Extended Through 2027'
    );
    expect(caCallout).toHaveTextContent(/RAV4 Plug-in Hybrid/i);

    // US host suppresses the Canadian EVAP banner
    mockHeaders.mockResolvedValue(new Headers({ 'x-forwarded-host': 'www.toyotawaits.com' }));
    const { container } = render(
      <MarketProvider initialMarket="US">
        {await DynamicModelCalculatorPage({ params: Promise.resolve({ model: 'rav4-hybrid' }) })}
      </MarketProvider>
    );
    expect(container.querySelector('[data-testid="evap-extension-callout"]')).toBeNull();
  });
});
