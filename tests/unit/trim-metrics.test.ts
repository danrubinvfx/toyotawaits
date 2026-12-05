import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockSelectCalls: Array<{ table: string; columns: string }> = [];
const mockEqCalls: Array<{ table: string; column: string; value: unknown }> = [];
const mockOrCalls: Array<{ table: string; filter: string }> = [];

let mockSubmissionRows: Array<Record<string, unknown>> = [];
let mockVehicleRows: Array<Record<string, unknown>> = [];

vi.mock('@/lib/supabase/server', () => ({
  isLiveSupabaseConfigured: () => true,
  createServerClient: () => ({
    from: (table: string) => {
      const builder: any = {
        select: (columns: string) => {
          mockSelectCalls.push({ table, columns });
          return builder;
        },
        eq: (column: string, value: unknown) => {
          mockEqCalls.push({ table, column, value });
          return builder;
        },
        or: (filter: string) => {
          mockOrCalls.push({ table, filter });
          return builder;
        },
        ilike: () => builder,
        limit: async () => {
          if (table === 'submissions') {
            return { data: mockSubmissionRows, error: null };
          }
          if (table === 'vehicles') {
            return { data: mockVehicleRows, error: null };
          }
          return { data: [], error: null };
        },
      };
      return builder;
    },
  }),
}));

vi.mock('@/lib/db/submissions', () => ({
  getCommunitySubmissions: vi.fn().mockResolvedValue([]),
}));

import { getTrimTransparencyMetrics } from '@/lib/data/trim-metrics';

describe('getTrimTransparencyMetrics', () => {
  beforeEach(() => {
    mockSelectCalls.length = 0;
    mockEqCalls.length = 0;
    mockOrCalls.length = 0;
    mockSubmissionRows = [];
    mockVehicleRows = [];
  });

  it('queries submissions via vehicle_trims(name) and never selects non-existent trim_name', async () => {
    mockSubmissionRows = [
      {
        pricing: 'msrp',
        doc_fee: 495,
        mandatory_addons: 0,
        mandatory_addons_cad: 0,
        adm_markup: 0,
        dealer_markup_adm: 0,
        vehicle_models: { slug: 'rav4' },
        vehicle_trims: { name: 'XLE AWD' },
      },
      {
        pricing: 'above_msrp',
        doc_fee: 695,
        mandatory_addons: 1200,
        mandatory_addons_cad: 1200,
        adm_markup: null,
        dealer_markup_adm: null,
        vehicle_models: { slug: 'rav4' },
        vehicle_trims: [{ name: 'XSE AWD' }],
      },
    ];

    const summary = await getTrimTransparencyMetrics('rav4', 'CA');

    const subSelect = mockSelectCalls.find((c) => c.table === 'submissions');
    expect(subSelect).toBeDefined();
    expect(subSelect!.columns).not.toContain('trim_name');
    expect(subSelect!.columns).toContain('vehicle_trims(name)');
    expect(subSelect!.columns).toContain('vehicle_models!inner(slug)');

    expect(mockEqCalls).toContainEqual({
      table: 'submissions',
      column: 'vehicle_models.slug',
      value: 'rav4',
    });
    expect(mockOrCalls).toContainEqual({
      table: 'submissions',
      filter: 'country_code.eq.CA,country_code.is.null',
    });

    const trimNames = summary.trims.map((t) => t.trim);
    expect(trimNames).toContain('XLE AWD');
    expect(trimNames).toContain('XSE AWD');
    expect(summary.totalVerifiedReports).toBe(2);
  });

  it('filters US market queries by country_code = US', async () => {
    mockSubmissionRows = [
      {
        pricing: 'above_msrp',
        doc_fee: 599,
        mandatory_addons: 0,
        mandatory_addons_cad: 0,
        adm_markup: 1500,
        dealer_markup_adm: 1500,
        vehicle_models: { slug: 'sienna' },
        vehicle_trims: { name: 'Limited' },
      },
    ];

    const summary = await getTrimTransparencyMetrics('sienna', 'US');

    expect(mockEqCalls).toContainEqual({
      table: 'submissions',
      column: 'country_code',
      value: 'US',
    });
    expect(summary.trims[0]?.trim).toBe('Limited');
    expect(summary.trims[0]?.medianAddons).toBe(1500);
  });
});
