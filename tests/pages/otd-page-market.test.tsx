import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

const mockHeaders = vi.fn();

vi.mock('next/headers', () => ({
  headers: () => mockHeaders(),
}));

import OtdPage from '@/app/otd/page';
import { OtdCalculatorClient } from '@/components/otd/OtdCalculatorClient';

describe('/otd Host-Based Country Default & Toggle Reset', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        count: 0,
        threshold: 5,
        averageOtd: null,
        averageImpliedSellingPrice: null,
      }),
    }) as unknown as typeof fetch;
  });

  it('defaults to US mode when visited on www.toyotawaits.com', async () => {
    mockHeaders.mockResolvedValue(
      new Headers({
        host: 'www.toyotawaits.com',
      })
    );

    const ui = await OtdPage({});
    render(ui);

    const regionSelect = screen.getByLabelText(/State \/ Jurisdiction/i) as HTMLSelectElement;
    expect(regionSelect.value).toBe('TX');

    const quotedInput = screen.getByLabelText(/Dealer's Quoted OTD Price \(USD\)/i) as HTMLInputElement;
    expect(quotedInput.value).toBe('39500');
  });

  it('defaults to CA mode when visited on www.toyotawaits.ca', async () => {
    mockHeaders.mockResolvedValue(
      new Headers({
        host: 'www.toyotawaits.ca',
      })
    );

    const ui = await OtdPage({});
    render(ui);

    const regionSelect = screen.getByLabelText(/Province \/ Territory/i) as HTMLSelectElement;
    expect(regionSelect.value).toBe('ON');

    const quotedInput = screen.getByLabelText(/Dealer's Quoted OTD Price \(CAD\)/i) as HTMLInputElement;
    expect(quotedInput.value).toBe('46500');
  });

  it('resets region and quoted OTD input when toggling between CA and US', () => {
    render(<OtdCalculatorClient defaultCountry="CA" />);

    const quotedInput = screen.getByLabelText(/Dealer's Quoted OTD Price/i) as HTMLInputElement;
    fireEvent.change(quotedInput, { target: { value: '52000' } });
    expect(quotedInput.value).toBe('52000');

    // Switch to US -> should reset region to CA (US default) and quoted OTD to 39500
    fireEvent.click(screen.getByTestId('market-toggle-us'));

    const usRegionSelect = screen.getByLabelText(/State \/ Jurisdiction/i) as HTMLSelectElement;
    expect(usRegionSelect.value).toBe('CA');
    expect((screen.getByLabelText(/Dealer's Quoted OTD Price \(USD\)/i) as HTMLInputElement).value).toBe('39500');

    // Switch back to CA -> should reset region to ON and quoted OTD to 46500
    fireEvent.click(screen.getByTestId('market-toggle-ca'));

    const caRegionSelect = screen.getByLabelText(/Province \/ Territory/i) as HTMLSelectElement;
    expect(caRegionSelect.value).toBe('ON');
    expect((screen.getByLabelText(/Dealer's Quoted OTD Price \(CAD\)/i) as HTMLInputElement).value).toBe('46500');
  });
});
