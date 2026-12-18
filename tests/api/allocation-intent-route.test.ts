import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

const mockInsert = vi.fn();
const mockSelect = vi.fn();
const mockMaybeSingle = vi.fn();
const mockFrom = vi.fn(() => ({
  insert: mockInsert,
}));

vi.mock('@/lib/supabase/server', () => ({
  isLiveSupabaseConfigured: vi.fn(() => true),
  createServerClient: vi.fn(() => ({
    from: mockFrom,
  })),
}));

import { POST } from '@/app/api/telemetry/allocation-intent/route';

function makeRequest(
  body: Record<string, unknown>,
  options?: { headers?: Record<string, string> }
): NextRequest {
  return new NextRequest('http://localhost:3000/api/telemetry/allocation-intent', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    body: JSON.stringify(body),
  });
}

describe('POST /api/telemetry/allocation-intent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockMaybeSingle.mockResolvedValue({ data: { id: 'test-uuid-1' }, error: null });
    mockSelect.mockReturnValue({ maybeSingle: mockMaybeSingle });
    mockInsert.mockReturnValue({ select: mockSelect });
  });

  it('rejects invalid email format with 400', async () => {
    const res = await POST(
      makeRequest({
        email: 'not-an-email',
        model: 'rav4',
        region: 'BC',
        market: 'CA',
        intent_type: 'priority_pass_29',
      })
    );
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.success).toBe(false);
  });

  it('rejects invalid intent_type with 400', async () => {
    const res = await POST(
      makeRequest({
        email: 'buyer@example.com',
        model: 'rav4',
        region: 'BC',
        market: 'CA',
        intent_type: 'invalid_option',
      })
    );
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.success).toBe(false);
  });

  it('inserts valid priority_pass_29 payload into allocation_intent_tests', async () => {
    const res = await POST(
      makeRequest({
        email: 'Buyer@Example.com ',
        model: 'sienna',
        region: 'ON',
        market: 'CA',
        intent_type: 'priority_pass_29',
      })
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.id).toBe('test-uuid-1');

    expect(mockFrom).toHaveBeenCalledWith('allocation_intent_tests');
    expect(mockInsert).toHaveBeenCalledWith({
      email: 'buyer@example.com',
      model: 'sienna',
      region: 'ON',
      market: 'CA',
      intent_type: 'priority_pass_29',
    });
  });

  it('falls back cleanly to console.log and returns 200 OK if table is not yet migrated', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    mockMaybeSingle.mockResolvedValueOnce({
      data: null,
      error: { message: 'relation "public.allocation_intent_tests" does not exist' },
    });

    const res = await POST(
      makeRequest({
        email: 'driver@example.com',
        model: 'grand-highlander',
        region: 'TX',
        market: 'US',
        intent_type: 'dealer_match',
      })
    );

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.fallback).toBe(true);
    expect(logSpy).toHaveBeenCalledWith(
      '[allocation-intent]',
      expect.objectContaining({
        email: 'driver@example.com',
        model: 'grand-highlander',
        region: 'TX',
        market: 'US',
        intent_type: 'dealer_match',
      })
    );
    logSpy.mockRestore();
  });

  it('respects tw_admin_opt_out and skips DB insert', async () => {
    const res = await POST(
      makeRequest(
        {
          email: 'admin@example.com',
          model: 'rav4',
          region: 'BC',
          market: 'CA',
          intent_type: 'priority_pass_29',
        },
        { headers: { 'x-admin-opt-out': 'true' } }
      )
    );

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.ignored).toBe(true);
    expect(mockInsert).not.toHaveBeenCalled();
  });
});
