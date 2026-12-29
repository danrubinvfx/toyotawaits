import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Header } from '@/components/layout/header';
import { MarketProvider } from '@/context/MarketContext';

const mockRefresh = vi.fn();

vi.mock('next/navigation', () => ({
  usePathname: () => '/delivery-prep',
  useRouter: () => ({ push: vi.fn(), refresh: mockRefresh }),
}));

describe('Header CA | US Toggle Domain Sync', () => {
  const originalLocation = window.location;

  beforeEach(() => {
    localStorage.clear();
    document.cookie = 'toyotawaits_market=; path=/; max-age=0';
    mockRefresh.mockClear();
  });

  afterEach(() => {
    Object.defineProperty(window, 'location', {
      value: originalLocation,
      writable: true,
      configurable: true,
    });
    localStorage.clear();
    document.cookie = 'toyotawaits_market=; path=/; max-age=0';
  });

  it('highlights US active on toyotawaits.com/delivery-prep even when layout passes initialMarket="CA"', () => {
    Object.defineProperty(window, 'location', {
      value: new URL('https://www.toyotawaits.com/delivery-prep'),
      writable: true,
      configurable: true,
    });

    render(
      <MarketProvider initialMarket="CA">
        <Header initialRegion="CA" />
      </MarketProvider>
    );

    const caBtn = screen.getByTestId('market-toggle-ca');
    const usBtn = screen.getByTestId('market-toggle-us');

    expect(usBtn).toHaveAttribute('aria-pressed', 'true');
    expect(caBtn).toHaveAttribute('aria-pressed', 'false');
  });

  it('highlights CA active on toyotawaits.ca/delivery-prep', () => {
    Object.defineProperty(window, 'location', {
      value: new URL('https://www.toyotawaits.ca/delivery-prep'),
      writable: true,
      configurable: true,
    });

    render(
      <MarketProvider initialMarket="CA">
        <Header initialRegion="CA" />
      </MarketProvider>
    );

    const caBtn = screen.getByTestId('market-toggle-ca');
    const usBtn = screen.getByTestId('market-toggle-us');

    expect(caBtn).toHaveAttribute('aria-pressed', 'true');
    expect(usBtn).toHaveAttribute('aria-pressed', 'false');
  });

  it('switches active state and refreshes route when toggling CA | US on /delivery-prep', () => {
    Object.defineProperty(window, 'location', {
      value: new URL('https://www.toyotawaits.com/delivery-prep'),
      writable: true,
      configurable: true,
    });

    render(
      <MarketProvider initialMarket="CA">
        <Header initialRegion="CA" />
      </MarketProvider>
    );

    const caBtn = screen.getByTestId('market-toggle-ca');
    const usBtn = screen.getByTestId('market-toggle-us');

    expect(usBtn).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(caBtn);
    expect(caBtn).toHaveAttribute('aria-pressed', 'true');
    expect(usBtn).toHaveAttribute('aria-pressed', 'false');
    expect(mockRefresh).toHaveBeenCalledTimes(1);
  });
});
