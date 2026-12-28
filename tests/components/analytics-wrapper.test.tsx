import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';

vi.mock('@vercel/analytics/react', () => ({
  Analytics: () => <div data-testid="vercel-analytics" />,
}));
vi.mock('@vercel/speed-insights/next', () => ({
  SpeedInsights: () => <div data-testid="vercel-speed-insights" />,
}));

import { AnalyticsWrapper, ADMIN_OPT_OUT_KEY } from '@/components/analytics/AnalyticsWrapper';

describe('AnalyticsWrapper', () => {
  afterEach(() => {
    cleanup();
    window.localStorage.clear();
    document.cookie = 'tw_admin_opt_out=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
  });

  it('renders Analytics and SpeedInsights for regular visitors', () => {
    render(<AnalyticsWrapper />);
    expect(screen.getByTestId('vercel-analytics')).toBeInTheDocument();
    expect(screen.getByTestId('vercel-speed-insights')).toBeInTheDocument();
  });

  it('renders nothing when the admin opt-out flag is set', () => {
    window.localStorage.setItem(ADMIN_OPT_OUT_KEY, 'true');
    const { container } = render(<AnalyticsWrapper />);
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByTestId('vercel-analytics')).not.toBeInTheDocument();
  });

  it('renders nothing when tw_ignore_analytics is set', () => {
    window.localStorage.setItem('tw_ignore_analytics', 'true');
    const { container } = render(<AnalyticsWrapper />);
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByTestId('vercel-analytics')).not.toBeInTheDocument();
  });

  it('renders nothing when tw_admin_opt_out=true cookie is set', () => {
    document.cookie = 'tw_admin_opt_out=true; path=/';
    const { container } = render(<AnalyticsWrapper />);
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByTestId('vercel-analytics')).not.toBeInTheDocument();
  });
});
