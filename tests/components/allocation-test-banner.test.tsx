import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MarketProvider } from '@/context/MarketContext';
import { AllocationTestBanner } from '@/components/alerts/AllocationTestBanner';

describe('AllocationTestBanner & AllocationTestModal', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('renders banner copy and CTA button', () => {
    render(
      <MarketProvider initialMarket="CA">
        <AllocationTestBanner modelSlug="rav4" modelName="RAV4" />
      </MarketProvider>
    );

    expect(
      screen.getByText(
        /Skip the waitlist: Get an instant alert the minute an unreserved RAV4 hits a lot in your region\./i
      )
    ).toBeInTheDocument();
    expect(screen.getByTestId('allocation-test-cta-button')).toHaveTextContent(
      'Set Up Priority Alert →'
    );
  });

  it('opens modal with CA provinces when market is CA and submits Option A ($29 Priority Pass)', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, id: '123' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(
      <MarketProvider initialMarket="CA">
        <AllocationTestBanner modelSlug="sienna" modelName="Sienna" />
      </MarketProvider>
    );

    fireEvent.click(screen.getByTestId('allocation-test-cta-button'));

    expect(screen.getByTestId('allocation-test-modal')).toBeInTheDocument();
    expect(screen.getByTestId('allocation-test-model')).toHaveValue('Sienna');

    const regionSelect = screen.getByTestId('allocation-test-region') as HTMLSelectElement;
    expect(regionSelect.value).toBe('BC');
    expect(screen.getByRole('option', { name: /Ontario \(ON\)/i })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /Texas \(TX\)/i })).not.toBeInTheDocument();

    fireEvent.change(screen.getByTestId('allocation-test-email'), {
      target: { value: 'ca-buyer@example.com' },
    });
    fireEvent.click(screen.getByTestId('allocation-test-submit'));

    await waitFor(() => {
      expect(screen.getByTestId('allocation-test-confirmation')).toBeInTheDocument();
    });

    expect(screen.getByTestId('allocation-test-confirmation')).toHaveTextContent(
      "You're on the Priority Pass beta list (rate locked at $29). We won't charge you anything today—we'll email when your slot opens."
    );
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/telemetry/allocation-intent',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          email: 'ca-buyer@example.com',
          model: 'sienna',
          region: 'BC',
          market: 'CA',
          intent_type: 'priority_pass_29',
        }),
      })
    );
  });

  it('isolates US states when market is US and submits Option B (Free Dealer Allocation Match)', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, fallback: true }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(
      <MarketProvider initialMarket="US">
        <AllocationTestBanner
          modelSlug="grand-highlander"
          modelName="Grand Highlander"
        />
      </MarketProvider>
    );

    fireEvent.click(screen.getByTestId('allocation-test-cta-button'));

    const regionSelect = screen.getByTestId('allocation-test-region') as HTMLSelectElement;
    expect(regionSelect.value).toBe('CA');
    expect(screen.getByRole('option', { name: /Texas \(TX\)/i })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /Ontario \(ON\)/i })).not.toBeInTheDocument();

    fireEvent.change(regionSelect, { target: { value: 'TX' } });
    fireEvent.change(screen.getByTestId('allocation-test-email'), {
      target: { value: 'us-buyer@example.com' },
    });
    fireEvent.click(screen.getByTestId('intent-option-dealer-match'));
    fireEvent.click(screen.getByTestId('allocation-test-submit'));

    await waitFor(() => {
      expect(screen.getByTestId('allocation-test-confirmation')).toBeInTheDocument();
    });

    expect(screen.getByTestId('allocation-test-confirmation')).toHaveTextContent(
      "Request logged! We'll reach out if an unreserved allocation matches your region."
    );
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/telemetry/allocation-intent',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          email: 'us-buyer@example.com',
          model: 'grand-highlander',
          region: 'TX',
          market: 'US',
          intent_type: 'dealer_match',
        }),
      })
    );
  });
});
