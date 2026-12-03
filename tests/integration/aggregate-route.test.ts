import { describe, it, expect } from 'vitest';
import { NextRequest } from 'next/server';
import { GET } from '@/app/api/aggregate/route';

describe('GET /api/aggregate', () => {
  it('returns 200 OK with summary statistics and percentiles for valid model', async () => {
    const request = new NextRequest(
      'http://localhost:3000/api/aggregate?model=rav4&powertrain=phev&province=BC'
    );

    const response = await GET(request);
    expect(response.status).toBe(200);

    const cacheHeader = response.headers.get('Cache-Control');
    expect(cacheHeader).toContain('public');
    expect(cacheHeader).toContain('s-maxage=1800');
    expect(cacheHeader).toContain('stale-while-revalidate=86400');
    expect(response.headers.get('CDN-Cache-Control')).toBe(
      'public, s-maxage=1800, stale-while-revalidate=86400'
    );
    expect(response.headers.get('Vercel-CDN-Cache-Control')).toBe(
      'public, s-maxage=1800, stale-while-revalidate=86400'
    );

    const json = await response.json();
    expect(json.success).toBe(true);
    expect(json.data.modelSlug).toBe('rav4');
    expect(json.data.powertrainSlug).toBe('phev');
    expect(json.data.province).toBe('BC');
    expect(json.data.waitStats).toBeDefined();
    expect(json.data.waitStats.p25).toBeGreaterThan(0);
    expect(json.data.waitStats.median).toBeGreaterThanOrEqual(json.data.waitStats.p25);
    expect(json.data.waitStats.p75).toBeGreaterThanOrEqual(json.data.waitStats.median);
    expect(json.data.sampleCounts.total).toBeGreaterThan(0);
    expect(json.data.pricingInsights.atMsrpPercent).toBeDefined();
  });

  it('returns 400 Bad Request when model parameter is missing', async () => {
    const request = new NextRequest('http://localhost:3000/api/aggregate');
    const response = await GET(request);
    expect(response.status).toBe(400);

    const json = await response.json();
    expect(json.success).toBe(false);
    expect(json.error.code).toBe('INVALID_QUERY_PARAMS');
  });

  it('returns 400 Bad Request when timeframe filter is invalid', async () => {
    const request = new NextRequest(
      'http://localhost:3000/api/aggregate?model=rav4&timeframe=invalid_period'
    );
    const response = await GET(request);
    expect(response.status).toBe(400);

    const json = await response.json();
    expect(json.success).toBe(false);
    expect(json.error.code).toBe('INVALID_QUERY_PARAMS');
  });

  it('returns trim-specific percentiles without fallback note when trim has >= 3 submissions', async () => {
    const request = new NextRequest(
      'http://localhost:3000/api/aggregate?model=rav4&powertrain=phev&province=BC&trim=se-awd'
    );
    const response = await GET(request);
    expect(response.status).toBe(200);

    const json = await response.json();
    expect(json.success).toBe(true);
    expect(json.data.trimSlug).toBe('se-awd');
    expect(json.data.isTrimFallback).toBe(false);
    expect(json.data.trimNote).toBeNull();
    expect(json.data.waitStats.median).toBe(250);
  });

  it('returns powertrain baseline with explanatory fallback note when trim has < 3 submissions', async () => {
    const request = new NextRequest(
      'http://localhost:3000/api/aggregate?model=rav4&powertrain=phev&province=BC&trim=gr-sport-awd'
    );
    const response = await GET(request);
    expect(response.status).toBe(200);

    const json = await response.json();
    expect(json.success).toBe(true);
    expect(json.data.trimSlug).toBe('gr-sport-awd');
    expect(json.data.isTrimFallback).toBe(true);
    expect(json.data.trimNote).toBe(
      'Displaying overall Plug-in Hybrid (PHEV) baseline due to limited trim-specific data.'
    );
  });

  it('reconciles All Trims query across all trims under model and powertrain without locking to a default trim', async () => {
    const request = new NextRequest(
      'http://localhost:3000/api/aggregate?model=RAV4&powertrain=PHEV&province=BC&trim=all'
    );
    const response = await GET(request);
    expect(response.status).toBe(200);

    const json = await response.json();
    expect(json.success).toBe(true);
    expect(json.data.modelSlug).toBe('rav4');
    expect(json.data.powertrainSlug).toBe('phev');
    expect(json.data.province).toBe('BC');
    expect(json.data.trimSlug).toBeNull();
    expect(json.data.trimName).toBeNull();
    expect(json.data.sampleCounts.delivered).toBe(3);
    expect(json.data.sampleCounts.pending).toBe(5);
    expect(json.data.sampleCounts.total).toBe(8);
    expect(json.data.delivered_count).toBe(3);
    expect(json.data.waiting_count).toBe(5);
    expect(json.data.delivered_median_days).toBe(401);
    expect(json.data.waitStats.median).toBe(401);
  });

  it('rejects unlisted or mock models like Tacoma with 400 MODEL_NOT_TRACKED', async () => {
    const request = new NextRequest('http://localhost:3000/api/aggregate?model=tacoma');
    const response = await GET(request);
    expect(response.status).toBe(400);

    const json = await response.json();
    expect(json.success).toBe(false);
    expect(json.error.code).toBe('MODEL_NOT_TRACKED');
  });

  it('returns National US Baseline fallback when unseeded US state is queried', async () => {
    const request = new NextRequest(
      'http://localhost:3000/api/aggregate?model=rav4&powertrain=hev&state=WY&country_code=US'
    );
    const response = await GET(request);
    expect(response.status).toBe(200);

    const json = await response.json();
    expect(json.success).toBe(true);
    expect(json.data.modelSlug).toBe('rav4');
    expect(json.data.powertrainSlug).toBe('hev');
    expect(json.data.state).toBe('WY');
    expect(json.data.isBaselineFallback).toBe(true);
    expect(json.data.trimNote).toBe('National US Baseline · Limited regional data for WY');
    expect(json.data.waitStats.median).toBeGreaterThan(0);
    expect(json.data.pricingInsights).toBeDefined();
    expect(json.data.pricingInsights.atMsrpPercent).toBeDefined();
  });
});
