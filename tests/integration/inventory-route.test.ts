import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GET, normalizeInventorySearchParams } from '@/app/api/inventory/route';
import * as serverSupabase from '@/lib/supabase/server';

describe('GET /api/inventory Endpoint', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns fallback sample listings when live supabase is not configured', async () => {
    vi.spyOn(serverSupabase, 'isLiveSupabaseConfigured').mockReturnValue(false);

    const response = await GET();
    expect(response.status).toBe(200);

    const json = await response.json();
    expect(json.success).toBe(true);
    expect(json.source).toBe('sample_fallback');
    expect(Array.isArray(json.listings)).toBe(true);
    expect(json.count).toBeGreaterThan(0);
  });

  it('queries dealer_listings from Supabase and formats records with pricing when configured', async () => {
    vi.spyOn(serverSupabase, 'isLiveSupabaseConfigured').mockReturnValue(true);

    const recentTimestamp = new Date().toISOString();
    const mockData = [
      {
        id: 'mock-listing-01',
        stock_number: 'STK-9901',
        vdp_url: 'https://www.jptoyota-downtown.com/vehicles/2026/toyota/rav4/v123/',
        current_status: 'Advertised - availability unconfirmed',
        last_observed_at: recentTimestamp,
        vehicle: {
          make: 'Toyota',
          model: 'RAV4 Hybrid',
          trim: 'XSE AWD',
          model_year: 2026,
          vin: '2T3P1RFV5TC999999',
          provisional_id: null,
          powertrain: 'Hybrid 2.5L 4-Cyl',
          exteriorColor: 'Blueprint',
          drive_train: 'All Wheel Drive',
        },
        dealer: {
          name: 'Jim Pattison Toyota Downtown',
          city: 'Vancouver',
          province: 'BC',
        },
        observations: [
          {
            msrp: 47550,
            selling_price: 48995,
            mandatory_fees: 895,
            has_unverified_fees: false,
            observed_at: recentTimestamp,
          },
        ],
      },
    ];

    const mockOrder = vi.fn().mockResolvedValue({ data: mockData, error: null });
    const mockSelect = vi.fn().mockReturnValue({ order: mockOrder });

    vi.spyOn(serverSupabase, 'createServerClient').mockReturnValue({
      from: vi.fn((table: string) => {
        if (table === 'dealer_listings') {
          return { select: mockSelect };
        }
        return { select: vi.fn().mockReturnThis() };
      }),
    } as any);

    const response = await GET();
    expect(response.status).toBe(200);

    const json = await response.json();
    expect(json.success).toBe(true);
    expect(json.source).toBe('supabase_dealer_listings');
    expect(json.count).toBe(1);
    expect(json.listings[0].model).toBe('RAV4 Hybrid');
    expect(json.listings[0].trim).toBe('XSE AWD');
    expect(json.listings[0].sellingPrice).toBe(48995);
    expect(json.listings[0].hasUnverifiedFees).toBe(false);
  });

  it('uncaps inventory beyond 1,000 rows by requesting exact count from Supabase', async () => {
    vi.spyOn(serverSupabase, 'isLiveSupabaseConfigured').mockReturnValue(true);

    const mockOrder = vi.fn().mockResolvedValue({
      data: Array(1000).fill({
        id: 'mock-listing',
        current_status: 'Advertised',
        last_observed_at: new Date().toISOString(),
        vehicle: { model: 'RAV4' },
      }),
      count: 1642,
      error: null,
    });
    const mockEq = vi.fn().mockReturnValue({ order: mockOrder });
    const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });

    vi.spyOn(serverSupabase, 'createServerClient').mockReturnValue({
      from: vi.fn((table: string) => {
        if (table === 'dealer_listings') {
          return { select: mockSelect };
        }
        return { select: vi.fn().mockReturnThis() };
      }),
    } as any);

    const response = await GET();
    expect(response.status).toBe(200);

    const json = await response.json();
    expect(json.success).toBe(true);
    expect(json.totalCount).toBe(1642);
    expect(json.count).toBe(1000);

    expect(mockSelect).toHaveBeenCalledWith(expect.any(String), { count: 'exact' });
    expect(mockEq).toHaveBeenCalledWith('lifecycle_status', 'active');
  });

  it('returns totalCount when summary=true is requested with zero nested joins and edge cache headers', async () => {
    vi.spyOn(serverSupabase, 'isLiveSupabaseConfigured').mockReturnValue(true);

    const mockOrder = vi.fn().mockResolvedValue({
      data: [],
      count: 1642,
      error: null,
    });
    const mockEq = vi.fn().mockReturnValue({ order: mockOrder });
    const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });

    vi.spyOn(serverSupabase, 'createServerClient').mockReturnValue({
      from: vi.fn((table: string) => {
        if (table === 'dealer_listings') {
          return { select: mockSelect };
        }
        return { select: vi.fn().mockReturnThis() };
      }),
    } as any);

    const req = new Request('http://localhost:3000/api/inventory?summary=true');
    const response = await GET(req);
    expect(response.status).toBe(200);

    const json = await response.json();
    expect(json.success).toBe(true);
    expect(json.totalCount).toBe(1642);
    expect(json.listings).toBeUndefined();
    expect(mockSelect).toHaveBeenCalledWith('id', { count: 'exact', head: true });
    expect(serverSupabase.createServerClient).toHaveBeenCalledWith({
      revalidate: 1800,
      tags: ['inventory'],
    });
    expect(response.headers.get('Cache-Control')).toBe(
      'public, s-maxage=1800, stale-while-revalidate=86400'
    );
    expect(response.headers.get('CDN-Cache-Control')).toBe(
      'public, s-maxage=1800, stale-while-revalidate=86400'
    );
    expect(response.headers.get('Vercel-CDN-Cache-Control')).toBe(
      'public, s-maxage=1800, stale-while-revalidate=86400'
    );
  });

  it('whitelists, canonicalizes, and sorts query params while dropping tracking params', () => {
    const req = new Request(
      'http://localhost:3000/api/inventory?utm_source=google&fbclid=abc&_rsc=123&cb=9999&trim=%20XSE%20%20AWD%20&model=%20RAV4%20%20Hybrid&region=%20BC%20&summary=TRUE'
    );
    const normalized = normalizeInventorySearchParams(req);

    expect(normalized.model).toBe('rav4 hybrid');
    expect(normalized.trim).toBe('xse awd');
    expect(normalized.region).toBe('bc');
    expect(normalized.summary).toBe(true);
    expect(normalized.canonicalQuery).toBe(
      'model=rav4+hybrid&region=bc&summary=true&trim=xse+awd'
    );
  });
});
