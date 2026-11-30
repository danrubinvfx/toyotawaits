import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { DealerFeeAuditor } from '@/components/compliance/DealerFeeAuditor';
import * as analytics from '@/lib/analytics';

describe('DealerFeeAuditor Inline Anonymous Fee Logging', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('toggles inline form, defaults province to selected region, and shows audited summary badge', () => {
    render(<DealerFeeAuditor />);

    // Select Ontario first
    fireEvent.click(screen.getByTestId('province-btn-on'));

    // Toggle inline logging drawer
    const toggleBtn = screen.getByTestId('toggle-log-dealer-fees-btn');
    expect(toggleBtn).toHaveTextContent(/Anonymously Log This Dealer's Fees/i);
    fireEvent.click(toggleBtn);

    const form = screen.getByTestId('log-dealer-fees-form');
    expect(form).toBeInTheDocument();

    const provinceSelect = screen.getByTestId('log-fees-province-select') as HTMLSelectElement;
    expect(provinceSelect.value).toBe('ON');

    const dealerInput = screen.getByTestId('log-fees-dealer-input') as HTMLInputElement;
    expect(dealerInput.getAttribute('list')).toBe('dealer-fee-suggestions');

    const summaryBadge = screen.getByTestId('log-fees-summary-badge');
    expect(summaryBadge).toHaveTextContent('$799 Doc Fee');
    expect(summaryBadge).toHaveTextContent('Add-ons');
  });

  it('validates empty dealership name before submitting', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    render(<DealerFeeAuditor />);

    fireEvent.click(screen.getByTestId('toggle-log-dealer-fees-btn'));
    fireEvent.click(screen.getByTestId('submit-dealer-fees-btn'));

    expect(screen.getByTestId('log-fees-error')).toHaveTextContent(
      /Please enter a dealership name/i
    );
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('disables submit while in-flight, tracks dealer_fee_logged, and shows confirmation badge', async () => {
    let resolveFetch: (val: Response) => void = () => {};
    const pendingPromise = new Promise<Response>((resolve) => {
      resolveFetch = resolve;
    });

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockReturnValue(pendingPromise);
    const trackSpy = vi.spyOn(analytics, 'trackUserEvent').mockImplementation(() => {});

    render(<DealerFeeAuditor />);

    fireEvent.click(screen.getByTestId('toggle-log-dealer-fees-btn'));
    fireEvent.change(screen.getByTestId('log-fees-dealer-input'), {
      target: { value: 'South Pointe Toyota' },
    });

    const submitBtn = screen.getByTestId('submit-dealer-fees-btn') as HTMLButtonElement;
    fireEvent.click(submitBtn);

    expect(submitBtn.disabled).toBe(true);
    expect(submitBtn).toHaveTextContent(/Submitting/i);

    resolveFetch(
      new Response(JSON.stringify({ success: true, persisted: true }), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    await waitFor(() => {
      expect(screen.getByTestId('log-fees-confirmation')).toHaveTextContent(
        'Logged to Dealer Transparency Leaderboard.'
      );
    });

    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/dealer-fees',
      expect.objectContaining({ method: 'POST' })
    );
    expect(trackSpy).toHaveBeenCalledWith(
      'dealer_fee_logged',
      expect.objectContaining({
        province: 'AB',
        docFee: 799,
      })
    );
    // Form is replaced by confirmation badge preventing duplicate submissions
    expect(screen.queryByTestId('log-dealer-fees-form')).not.toBeInTheDocument();
  });
});
