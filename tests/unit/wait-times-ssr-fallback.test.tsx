import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import ModelWaitTimePage from '@/app/wait-times/[model]/page';
import * as supabaseServer from '@/lib/supabase/server';
import * as submissionsDb from '@/lib/db/submissions';
import * as trimMetricsModule from '@/lib/data/trim-metrics';
import * as popularityModule from '@/lib/data/accessories-popularity';
import * as hostMetadataModule from '@/lib/seo/host-metadata';

vi.mock('@/components/wait-times/ModelSubmissionsTable', () => ({
  ModelSubmissionsTable: ({ modelName }: { modelName: string }) => (
    <div data-testid="mock-submissions-table">{modelName}</div>
  ),
}));

vi.mock('@/components/estimator/BenchmarkMyOrderWidget', () => ({
  BenchmarkMyOrderWidget: () => <div data-testid="mock-benchmark-widget" />,
}));

vi.mock('@/components/wait-times/ModelDropAlertBridge', () => ({
  ModelDropAlertBridge: () => <div data-testid="mock-drop-alert" />,
}));

vi.mock('@/components/calculators/OrderRolloverCalculator', () => ({
  OrderRolloverCalculator: () => <div data-testid="mock-rollover-calc" />,
}));

describe('/wait-times/[model] SSR Fallback on Supabase Failure', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders /wait-times/4runner with static baseline priors when Supabase throws', async () => {
    vi.spyOn(supabaseServer, 'isLiveSupabaseConfigured').mockReturnValue(true);
    vi.spyOn(supabaseServer, 'createServerClient').mockImplementation(() => {
      throw new Error('Supabase connection refused (500)');
    });
    vi.spyOn(submissionsDb, 'getCommunitySubmissions').mockRejectedValue(
      new Error('DB timeout')
    );
    vi.spyOn(trimMetricsModule, 'getTrimTransparencyMetrics').mockRejectedValue(
      new Error('Trim metrics DB error')
    );
    vi.spyOn(popularityModule, 'getPopularAccessoryWeights').mockRejectedValue(
      new Error('Popularity DB error')
    );

    const element = await ModelWaitTimePage({
      params: Promise.resolve({ model: '4runner' }),
    });

    render(element);
    expect(
      screen.getByRole('heading', { level: 1, name: /Toyota 4Runner/i })
    ).toBeInTheDocument();
  });

  it('renders /wait-times/sequoia with static baseline priors when Supabase throws', async () => {
    vi.spyOn(supabaseServer, 'isLiveSupabaseConfigured').mockReturnValue(true);
    vi.spyOn(supabaseServer, 'createServerClient').mockImplementation(() => {
      throw new Error('Supabase cold start timeout (504)');
    });
    vi.spyOn(submissionsDb, 'getCommunitySubmissions').mockRejectedValue(
      new Error('DB timeout')
    );
    vi.spyOn(trimMetricsModule, 'getTrimTransparencyMetrics').mockRejectedValue(
      new Error('Trim metrics DB error')
    );
    vi.spyOn(popularityModule, 'getPopularAccessoryWeights').mockRejectedValue(
      new Error('Popularity DB error')
    );

    const element = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'sequoia' }),
    });

    render(element);
    expect(
      screen.getByRole('heading', { level: 1, name: /Toyota Sequoia/i })
    ).toBeInTheDocument();
  });

  it('renders /wait-times/crown-signia on US host (toyotawaits.com) with static baseline priors when Supabase throws', async () => {
    vi.spyOn(hostMetadataModule, 'getRequestMarketMetadata').mockResolvedValue({
      market: 'US',
      isUS: true,
      baseUrl: 'https://www.toyotawaits.com',
      alternatesLanguages: {
        'en-CA': 'https://www.toyotawaits.ca/wait-times/crown-signia',
        'en-US': 'https://www.toyotawaits.com/wait-times/crown-signia',
        'x-default': 'https://www.toyotawaits.ca/wait-times/crown-signia',
      },
    });
    vi.spyOn(supabaseServer, 'isLiveSupabaseConfigured').mockReturnValue(true);
    vi.spyOn(supabaseServer, 'createServerClient').mockImplementation(() => {
      throw new Error('US Supabase connection error');
    });
    vi.spyOn(submissionsDb, 'getCommunitySubmissions').mockRejectedValue(
      new Error('US DB timeout')
    );
    vi.spyOn(trimMetricsModule, 'getTrimTransparencyMetrics').mockRejectedValue(
      new Error('US Trim metrics DB error')
    );
    vi.spyOn(popularityModule, 'getPopularAccessoryWeights').mockRejectedValue(
      new Error('US Popularity DB error')
    );

    const element = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'crown-signia' }),
    });

    render(element);
    expect(
      screen.getByRole('heading', { level: 1, name: /Toyota Crown Signia/i })
    ).toBeInTheDocument();
  });

  it('renders /wait-times/lexus-gx550 on US host (toyotawaits.com) with static baseline priors when Supabase throws', async () => {
    vi.spyOn(hostMetadataModule, 'getRequestMarketMetadata').mockResolvedValue({
      market: 'US',
      isUS: true,
      baseUrl: 'https://www.toyotawaits.com',
      alternatesLanguages: {
        'en-CA': 'https://www.toyotawaits.ca/wait-times/lexus-gx550',
        'en-US': 'https://www.toyotawaits.com/wait-times/lexus-gx550',
        'x-default': 'https://www.toyotawaits.ca/wait-times/lexus-gx550',
      },
    });
    vi.spyOn(supabaseServer, 'isLiveSupabaseConfigured').mockReturnValue(true);
    vi.spyOn(supabaseServer, 'createServerClient').mockImplementation(() => {
      throw new Error('US Supabase cold start 504');
    });
    vi.spyOn(submissionsDb, 'getCommunitySubmissions').mockRejectedValue(
      new Error('US DB timeout')
    );
    vi.spyOn(trimMetricsModule, 'getTrimTransparencyMetrics').mockRejectedValue(
      new Error('US Trim metrics DB error')
    );
    vi.spyOn(popularityModule, 'getPopularAccessoryWeights').mockRejectedValue(
      new Error('US Popularity DB error')
    );

    const element = await ModelWaitTimePage({
      params: Promise.resolve({ model: 'lexus-gx550' }),
    });

    render(element);
    expect(
      screen.getByRole('heading', { level: 1, name: /Lexus GX 550/i })
    ).toBeInTheDocument();
  });
});
