import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';

vi.mock('next/script', () => ({
  default: ({
    id,
    src,
    strategy,
    children,
  }: {
    id?: string;
    src?: string;
    strategy?: string;
    children?: React.ReactNode;
  }) => (
    <script
      data-testid={id ? `next-script-${id}` : 'next-script-loader'}
      data-src={src}
      data-strategy={strategy}
    >
      {children}
    </script>
  ),
}));

import { GoogleAnalytics } from '@/components/analytics/GoogleAnalytics';

describe('GoogleAnalytics', () => {
  const originalEnv = { ...process.env };
  const originalLocation = window.location;

  function setHostname(hostname: string) {
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { ...originalLocation, hostname },
    });
  }

  beforeEach(() => {
    vi.stubEnv('NODE_ENV', 'production');
    process.env.NEXT_PUBLIC_GA4_ID_CA = 'G-CA12345678';
    process.env.NEXT_PUBLIC_GA4_ID_US = 'G-US87654321';
    delete process.env.NEXT_PUBLIC_GA4_ID;
    setHostname('www.toyotawaits.ca');
    window.localStorage.clear();
    document.cookie = 'tw_admin_opt_out=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    process.env = { ...originalEnv };
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: originalLocation,
    });
    window.localStorage.clear();
    document.cookie = 'tw_admin_opt_out=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
  });

  it('resolves NEXT_PUBLIC_GA4_ID_CA on www.toyotawaits.ca in production', () => {
    setHostname('www.toyotawaits.ca');
    render(<GoogleAnalytics />);

    const loader = screen.getByTestId('next-script-loader');
    expect(loader).toHaveAttribute(
      'data-src',
      'https://www.googletagmanager.com/gtag/js?id=G-CA12345678'
    );
    expect(loader).toHaveAttribute('data-strategy', 'afterInteractive');

    const configScript = screen.getByTestId('next-script-google-analytics');
    expect(configScript).toHaveAttribute('data-strategy', 'afterInteractive');
    expect(configScript.textContent).toContain("gtag('config', 'G-CA12345678', { anonymize_ip: true })");
  });

  it('resolves NEXT_PUBLIC_GA4_ID_US on www.toyotawaits.com in production', () => {
    setHostname('www.toyotawaits.com');
    render(<GoogleAnalytics />);

    const loader = screen.getByTestId('next-script-loader');
    expect(loader).toHaveAttribute(
      'data-src',
      'https://www.googletagmanager.com/gtag/js?id=G-US87654321'
    );

    const configScript = screen.getByTestId('next-script-google-analytics');
    expect(configScript.textContent).toContain("gtag('config', 'G-US87654321', { anonymize_ip: true })");
  });

  it('falls back to G-XGP9RNS78S on www.toyotawaits.ca and toyotawaits.ca when env vars are unset', () => {
    delete process.env.NEXT_PUBLIC_GA4_ID_CA;
    delete process.env.NEXT_PUBLIC_GA4_ID_US;
    delete process.env.NEXT_PUBLIC_GA4_ID;

    for (const host of ['www.toyotawaits.ca', 'toyotawaits.ca']) {
      setHostname(host);
      render(<GoogleAnalytics />);
      const loader = screen.getByTestId('next-script-loader');
      expect(loader).toHaveAttribute(
        'data-src',
        'https://www.googletagmanager.com/gtag/js?id=G-XGP9RNS78S'
      );
      cleanup();
    }
  });

  it('falls back to G-HH7LQE0K9R on www.toyotawaits.com and toyotawaits.com when env vars are unset', () => {
    delete process.env.NEXT_PUBLIC_GA4_ID_CA;
    delete process.env.NEXT_PUBLIC_GA4_ID_US;
    delete process.env.NEXT_PUBLIC_GA4_ID;

    for (const host of ['www.toyotawaits.com', 'toyotawaits.com']) {
      setHostname(host);
      render(<GoogleAnalytics />);
      const loader = screen.getByTestId('next-script-loader');
      expect(loader).toHaveAttribute(
        'data-src',
        'https://www.googletagmanager.com/gtag/js?id=G-HH7LQE0K9R'
      );
      cleanup();
    }
  });

  it('renders null on non-production hosts such as localhost or preview deployments', () => {
    for (const host of ['localhost', 'toyotawaits-preview.vercel.app']) {
      setHostname(host);
      const { container } = render(<GoogleAnalytics />);
      expect(container).toBeEmptyDOMElement();
      cleanup();
    }
  });

  it('trims whitespace on resolved GA4 ID before validation', () => {
    process.env.NEXT_PUBLIC_GA4_ID_CA = '  G-XGP9RNS78S  ';
    setHostname('www.toyotawaits.ca');

    render(<GoogleAnalytics />);
    const loader = screen.getByTestId('next-script-loader');
    expect(loader).toHaveAttribute(
      'data-src',
      'https://www.googletagmanager.com/gtag/js?id=G-XGP9RNS78S'
    );
  });

  it('renders null when tw_admin_opt_out is active in localStorage', () => {
    window.localStorage.setItem('tw_admin_opt_out', 'true');
    const { container } = render(<GoogleAnalytics />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders null when tw_ignore_analytics is active in localStorage', () => {
    window.localStorage.setItem('tw_ignore_analytics', 'true');
    const { container } = render(<GoogleAnalytics />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders null when tw_admin_opt_out=true cookie is present', () => {
    document.cookie = 'tw_admin_opt_out=true; path=/';
    const { container } = render(<GoogleAnalytics />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders null when NODE_ENV is not production', () => {
    vi.stubEnv('NODE_ENV', 'development');
    const { container } = render(<GoogleAnalytics />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders null when GA4 env var is malformed', () => {
    process.env.NEXT_PUBLIC_GA4_ID_CA = 'UA-12345-1';
    setHostname('www.toyotawaits.ca');

    const { container } = render(<GoogleAnalytics />);
    expect(container).toBeEmptyDOMElement();
  });
});
