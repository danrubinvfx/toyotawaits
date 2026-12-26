import React from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { NextRequest } from 'next/server';
import { GET } from '@/app/out/[slug]/route';
import {
  getInsuranceAffiliateUrl,
  getUsInsuranceAffiliateUrl,
  ONTARIO_INSURANCE_FALLBACK_URL,
} from '@/config/affiliates';
import { MarketProvider } from '@/context/MarketContext';
import { CalculatorProvider } from '@/context/CalculatorContext';
import { VehicleSavingsCalculator } from '@/components/calculator/VehicleSavingsCalculator';

const mockHeaders = vi.fn();

vi.mock('next/headers', () => ({
  headers: () => mockHeaders(),
}));

function collectSourceFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(fullPath));
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }
  return files;
}

describe('Host-Aware /out/insurance Routing & U.S. Comparison Cards', () => {
  const originalUsInsuranceUrl = process.env.US_INSURANCE_AFFILIATE_URL;
  const originalPublicUsInsuranceUrl = process.env.NEXT_PUBLIC_US_INSURANCE_AFFILIATE_URL;

  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.US_INSURANCE_AFFILIATE_URL;
    delete process.env.NEXT_PUBLIC_US_INSURANCE_AFFILIATE_URL;
  });

  afterEach(() => {
    if (originalUsInsuranceUrl === undefined) {
      delete process.env.US_INSURANCE_AFFILIATE_URL;
    } else {
      process.env.US_INSURANCE_AFFILIATE_URL = originalUsInsuranceUrl;
    }
    if (originalPublicUsInsuranceUrl === undefined) {
      delete process.env.NEXT_PUBLIC_US_INSURANCE_AFFILIATE_URL;
    } else {
      process.env.NEXT_PUBLIC_US_INSURANCE_AFFILIATE_URL = originalPublicUsInsuranceUrl;
    }
  });

  it('contains zero references to denied sovrn.co/1f06ea2 anywhere in src/', () => {
    const srcRoot = path.resolve(process.cwd(), 'src');
    const sourceFiles = collectSourceFiles(srcRoot);
    const matches = sourceFiles.filter((filePath) =>
      fs.readFileSync(filePath, 'utf8').includes('sovrn.co/1f06ea2')
    );
    expect(matches).toEqual([]);
  });

  it('resolves getUsInsuranceAffiliateUrl and getInsuranceAffiliateUrl for US and ON markets', () => {
    expect(getUsInsuranceAffiliateUrl()).toBeNull();
    expect(getInsuranceAffiliateUrl('US')).toBe('/delivery-prep');
    expect(getInsuranceAffiliateUrl('ON')).toBe(ONTARIO_INSURANCE_FALLBACK_URL);

    process.env.US_INSURANCE_AFFILIATE_URL = 'https://partners.example.com/us-insurance';
    expect(getUsInsuranceAffiliateUrl()).toBe('https://partners.example.com/us-insurance');
    expect(getInsuranceAffiliateUrl('US')).toBe('https://partners.example.com/us-insurance');
  });

  it('redirects /out/insurance cleanly to /delivery-prep (302) when host is toyotawaits.com and US_INSURANCE_AFFILIATE_URL is unset', async () => {
    const request = new NextRequest('https://toyotawaits.com/out/insurance', {
      headers: {
        host: 'toyotawaits.com',
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0 Safari/537.36',
      },
    });

    const response = await GET(request, {
      params: Promise.resolve({ slug: 'insurance' }),
    });

    expect(response.status).toBe(302);
    expect(response.headers.get('Location')).toBe('https://toyotawaits.com/delivery-prep');
  });

  it('redirects /out/insurance to configured US_INSURANCE_AFFILIATE_URL when host is toyotawaits.com and env is set', async () => {
    process.env.US_INSURANCE_AFFILIATE_URL = 'https://partners.example.com/us-insurance';
    const infoSpy = vi.spyOn(console, 'info').mockImplementation(() => {});
    const request = new NextRequest('https://toyotawaits.com/out/insurance', {
      headers: {
        host: 'toyotawaits.com',
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0 Safari/537.36',
      },
    });

    const response = await GET(request, {
      params: Promise.resolve({ slug: 'insurance' }),
    });

    expect(response.status).toBe(307);
    expect(response.headers.get('Location')).toBe('https://partners.example.com/us-insurance');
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

  it('hides U.S. auto insurance comparison card on /delivery-prep when host is toyotawaits.com and US_INSURANCE_AFFILIATE_URL is unset', async () => {
    mockHeaders.mockResolvedValue(
      new Headers({
        host: 'toyotawaits.com',
      })
    );

    const { default: DeliveryPrepPage } = await import('@/app/delivery-prep/page');
    render(await DeliveryPrepPage());

    expect(screen.queryByTestId('us-insurance-card')).toBeNull();
    expect(screen.queryByTestId('ontario-insurance-card')).toBeNull();
  });

  it('renders U.S. auto insurance comparison card on /delivery-prep when host is toyotawaits.com and US_INSURANCE_AFFILIATE_URL is set', async () => {
    process.env.US_INSURANCE_AFFILIATE_URL = 'https://partners.example.com/us-insurance';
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

  it('gates U.S. auto insurance comparison card in VehicleSavingsCalculator behind US_INSURANCE_AFFILIATE_URL and hides it for CA', () => {
    const { unmount: unmountUnset } = render(
      <MarketProvider initialMarket="US">
        <CalculatorProvider>
          <VehicleSavingsCalculator />
        </CalculatorProvider>
      </MarketProvider>
    );
    expect(screen.queryByTestId('calculator-us-insurance-card')).toBeNull();
    unmountUnset();

    process.env.US_INSURANCE_AFFILIATE_URL = 'https://partners.example.com/us-insurance';
    const { unmount: unmountSet } = render(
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

    unmountSet();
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
