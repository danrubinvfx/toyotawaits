import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { NextRequest } from 'next/server';
import { GET } from '@/app/out/[slug]/route';
import {
  getInsuranceAffiliateUrl,
  ONTARIO_INSURANCE_FALLBACK_URL,
  US_INSURANCE_FALLBACK_URL,
} from '@/config/affiliates';
import { MarketProvider } from '@/context/MarketContext';
import { CalculatorProvider } from '@/context/CalculatorContext';
import { VehicleSavingsCalculator } from '@/components/calculator/VehicleSavingsCalculator';

const mockHeaders = vi.fn();

vi.mock('next/headers', () => ({
  headers: () => mockHeaders(),
}));

describe('Host-Aware /out/insurance Routing & U.S. Comparison Cards', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('resolves getInsuranceAffiliateUrl for US and ON markets', () => {
    expect(getInsuranceAffiliateUrl('US')).toBe('https://sovrn.co/1f06ea2');
    expect(US_INSURANCE_FALLBACK_URL).toBe('https://sovrn.co/1f06ea2');
    expect(getInsuranceAffiliateUrl('ON')).toBe(ONTARIO_INSURANCE_FALLBACK_URL);
  });

  it('redirects /out/insurance to https://sovrn.co/1f06ea2 when request host is toyotawaits.com (isUS === true)', async () => {
    const infoSpy = vi.spyOn(console, 'info').mockImplementation(() => {});
    const request = new NextRequest('https://toyotawaits.com/out/insurance', {
      headers: {
        host: 'toyotawaits.com',
      },
    });

    const response = await GET(request, {
      params: Promise.resolve({ slug: 'insurance' }),
    });

    expect(response.status).toBe(307);
    expect(response.headers.get('Location')).toBe('https://sovrn.co/1f06ea2');
    expect(infoSpy).toHaveBeenCalledWith(
      '[out] affiliate_click',
      expect.objectContaining({
        slug: 'insurance',
        market: 'US',
      })
    );
    infoSpy.mockRestore();
  });

  it('preserves Canadian destination for /out/insurance when request host is toyotawaits.ca (isUS === false)', async () => {
    const request = new NextRequest('https://toyotawaits.ca/out/insurance', {
      headers: {
        host: 'toyotawaits.ca',
      },
    });

    const response = await GET(request, {
      params: Promise.resolve({ slug: 'insurance' }),
    });

    expect(response.status).toBe(307);
    expect(response.headers.get('Location')).toBe(ONTARIO_INSURANCE_FALLBACK_URL);
  });

  it('renders U.S. auto insurance comparison card on /delivery-prep when host is toyotawaits.com', async () => {
    mockHeaders.mockResolvedValue(
      new Headers({
        host: 'toyotawaits.com',
      })
    );

    const { default: DeliveryPrepPage } = await import('@/app/delivery-prep/page');
    render(await DeliveryPrepPage());

    const card = screen.getByTestId('us-insurance-card');
    expect(card).toBeInTheDocument();
    expect(
      screen.getByText('Compare New-Vehicle Auto Insurance Quotes Before Pickup')
    ).toBeInTheDocument();

    const cta = screen.getByTestId('us-insurance-cta');
    expect(cta).toHaveAttribute('href', '/out/insurance');
    expect(cta).toHaveAttribute('target', '_blank');
    expect(cta).toHaveAttribute('rel', 'nofollow sponsored noopener');
    expect(screen.queryByTestId('ontario-insurance-card')).toBeNull();
  });

  it('renders Canadian OntarioInsuranceCard on /delivery-prep when host is toyotawaits.ca', async () => {
    mockHeaders.mockResolvedValue(
      new Headers({
        host: 'toyotawaits.ca',
      })
    );

    const { default: DeliveryPrepPage } = await import('@/app/delivery-prep/page');
    render(await DeliveryPrepPage());

    expect(screen.getByTestId('ontario-insurance-card')).toBeInTheDocument();
    expect(screen.queryByTestId('us-insurance-card')).toBeNull();
  });

  it('renders U.S. auto insurance comparison card in VehicleSavingsCalculator when market is US and hides it for CA', () => {
    const { unmount } = render(
      <MarketProvider initialMarket="US">
        <CalculatorProvider>
          <VehicleSavingsCalculator />
        </CalculatorProvider>
      </MarketProvider>
    );

    const cta = screen.getByTestId('calculator-us-insurance-cta');
    expect(cta).toHaveAttribute('href', '/out/insurance');
    expect(cta).toHaveAttribute('target', '_blank');
    expect(cta).toHaveAttribute('rel', 'nofollow sponsored noopener');

    unmount();
    localStorage.clear();
    render(
      <MarketProvider initialMarket="CA">
        <CalculatorProvider>
          <VehicleSavingsCalculator />
        </CalculatorProvider>
      </MarketProvider>
    );
    expect(screen.queryByTestId('calculator-us-insurance-card')).toBeNull();
  });
});
