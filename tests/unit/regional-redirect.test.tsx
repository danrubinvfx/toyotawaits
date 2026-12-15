import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { permanentRedirect } from 'next/navigation';

const mockHeaders = vi.fn();

vi.mock('next/headers', () => ({
  headers: () => mockHeaders(),
}));

vi.mock('@/components/calculator/wait-time-estimator', () => ({
  WaitTimeEstimator: () => <div data-testid="mock-wait-time-estimator">Estimator</div>,
}));

import ProvincialVehiclePage from '@/app/[model]/[powertrain]/[province]/page';
import sitemap from '@/app/sitemap';
import * as facetedWaitTimes from '@/lib/db/faceted-wait-times';

function setMockHeaders(entries: Record<string, string>) {
  mockHeaders.mockResolvedValue(new Headers(entries));
}

describe('Regional Route 308 Redirects (.com -> .ca) & Sitemap Host Filtering', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();
    mockHeaders.mockRejectedValue(new Error('No active request headers'));
  });

  it('triggers permanentRedirect (308) to toyotawaits.ca for /rav4/hev/on on toyotawaits.com without querying DB', async () => {
    setMockHeaders({ host: 'www.toyotawaits.com' });
    const statsSpy = vi.spyOn(facetedWaitTimes, 'getFacetedRouteWaitStats');

    await ProvincialVehiclePage({
      params: Promise.resolve({
        model: 'rav4',
        powertrain: 'hev',
        province: 'on',
      }),
    });

    expect(permanentRedirect).toHaveBeenCalledWith('https://www.toyotawaits.ca/rav4/hev/on');
    expect(statsSpy).not.toHaveBeenCalled();
  });

  it('triggers permanentRedirect (308) to toyotawaits.ca for /camry/hev/ns on toyotawaits.com without querying DB', async () => {
    setMockHeaders({ host: 'toyotawaits.com' });
    const statsSpy = vi.spyOn(facetedWaitTimes, 'getFacetedRouteWaitStats');

    await ProvincialVehiclePage({
      params: Promise.resolve({
        model: 'camry',
        powertrain: 'hev',
        province: 'ns',
      }),
    });

    expect(permanentRedirect).toHaveBeenCalledWith('https://www.toyotawaits.ca/camry/hev/ns');
    expect(statsSpy).not.toHaveBeenCalled();
  });

  it('renders /rav4/hev/on normally (200) without redirecting when host is toyotawaits.ca', async () => {
    setMockHeaders({ host: 'www.toyotawaits.ca' });
    vi.spyOn(facetedWaitTimes, 'getFacetedRouteWaitStats').mockResolvedValue({
      medianDays: 175,
      p25Days: 120,
      p75Days: 290,
      sampleCount: 240,
      source: 'baseline',
    });

    const element = await ProvincialVehiclePage({
      params: Promise.resolve({
        model: 'rav4',
        powertrain: 'hev',
        province: 'on',
      }),
    });

    expect(permanentRedirect).not.toHaveBeenCalled();
    render(element);
    expect(screen.getByText(/Toyota RAV4 Hybrid/i)).toBeInTheDocument();
    expect(screen.getByText(/Ontario \(ON\)/i)).toBeInTheDocument();
  });

  it('renders valid U.S. state routes (/rav4/hev/ca and /rav4/hev/tx) normally (200) on toyotawaits.com', async () => {
    setMockHeaders({ host: 'www.toyotawaits.com' });
    vi.spyOn(facetedWaitTimes, 'getFacetedRouteWaitStats').mockResolvedValue({
      medianDays: 175,
      p25Days: 120,
      p75Days: 290,
      sampleCount: 240,
      source: 'baseline',
    });

    const caElement = await ProvincialVehiclePage({
      params: Promise.resolve({
        model: 'rav4',
        powertrain: 'hev',
        province: 'ca',
      }),
    });

    expect(permanentRedirect).not.toHaveBeenCalled();
    const { unmount } = render(caElement);
    expect(screen.getByText(/California \(CA\)/i)).toBeInTheDocument();
    unmount();

    const txElement = await ProvincialVehiclePage({
      params: Promise.resolve({
        model: 'rav4',
        powertrain: 'hev',
        province: 'tx',
      }),
    });

    expect(permanentRedirect).not.toHaveBeenCalled();
    render(txElement);
    expect(screen.getByText(/Texas \(TX\)/i)).toBeInTheDocument();
  });

  it('falls back gracefully to static baseline priors if getFacetedRouteWaitStats throws', async () => {
    setMockHeaders({ host: 'www.toyotawaits.com' });
    vi.spyOn(facetedWaitTimes, 'getFacetedRouteWaitStats').mockRejectedValue(
      new Error('Cold-start timeout')
    );

    const element = await ProvincialVehiclePage({
      params: Promise.resolve({
        model: 'rav4',
        powertrain: 'hev',
        province: 'tx',
      }),
    });

    render(element);
    expect(screen.getByText('175 Days')).toBeInTheDocument();
  });

  it('emits only U.S. routes (excluding CA_PROVINCES) for toyotawaits.com sitemap and Canadian routes for toyotawaits.ca', async () => {
    const caProvinces = new Set([
      'ab', 'bc', 'mb', 'nb', 'nl', 'ns', 'nt', 'nu', 'on', 'pe', 'qc', 'sk', 'yt',
    ]);

    setMockHeaders({ host: 'www.toyotawaits.com' });
    const usSitemap = await sitemap();
    expect(usSitemap.length).toBeGreaterThan(0);
    for (const entry of usSitemap) {
      expect(entry.url.startsWith('https://www.toyotawaits.com')).toBe(true);
      const lastSeg = entry.url.split('/').filter(Boolean).pop()?.toLowerCase() ?? '';
      expect(caProvinces.has(lastSeg)).toBe(false);
    }

    setMockHeaders({ host: 'www.toyotawaits.ca' });
    const caSitemap = await sitemap();
    expect(caSitemap.length).toBeGreaterThan(0);
    for (const entry of caSitemap) {
      expect(entry.url.startsWith('https://www.toyotawaits.ca')).toBe(true);
    }
  });
});
