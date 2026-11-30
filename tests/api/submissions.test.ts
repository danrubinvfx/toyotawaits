import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/submissions/route';
import { _resetRateLimiter } from '@/lib/security/ratelimit';
import * as dbSubmissions from '@/lib/db/submissions';
import * as supabaseServer from '@/lib/supabase/server';

describe('POST /api/submissions - model_id resolution & Zero-PII alerts', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    _resetRateLimiter();
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it('resolves canonical and case-insensitive model slugs (including rav4 with model_year: 2027) to a valid model_id', async () => {
    const dbRav4Id = '179b7a6f-138f-437e-a89f-a4f6cc108660';
    vi.spyOn(supabaseServer, 'isLiveSupabaseConfigured').mockReturnValue(true);

    const mockSelectChain = (resolvedRow: any) => ({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          maybeSingle: vi.fn().mockResolvedValue({ data: resolvedRow, error: null }),
        }),
        ilike: vi.fn().mockReturnValue({
          limit: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({ data: resolvedRow, error: null }),
          }),
        }),
      }),
    });

    const mockSupabase: any = {
      from: vi.fn((table: string) => {
        if (table === 'vehicle_models') {
          return {
            select: vi.fn().mockReturnValue({
              eq: vi.fn().mockReturnValue({
                maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
              }),
              ilike: vi.fn((_col: string, val: string) => ({
                limit: vi.fn().mockReturnValue({
                  maybeSingle: vi.fn().mockResolvedValue({
                    data: val.toLowerCase() === 'rav4'
                      ? { id: dbRav4Id, slug: 'rav4', name: 'RAV4' }
                      : null,
                    error: null,
                  }),
                }),
              })),
            }),
          };
        }
        if (table === 'submissions') {
          return {
            select: vi.fn().mockReturnValue({
              eq: vi.fn().mockReturnValue({
                eq: vi.fn().mockReturnValue({
                  lte: vi.fn().mockResolvedValue({ count: 1, error: null }),
                }),
              }),
            }),
          };
        }
        return mockSelectChain(null);
      }),
    };

    vi.spyOn(supabaseServer, 'createAdminClient').mockReturnValue(mockSupabase);

    const insertSpy = vi.spyOn(dbSubmissions, 'insertSubmission').mockResolvedValue({
      id: 'sub-2027-rav4-1',
      status: 'pending',
      currentStage: 'deposit_placed',
      waitDays: null,
      isFlagged: false,
      editToken: '44444444-4444-4444-8444-444444444444',
    });

    for (const modelInput of ['rav4', 'RAV4', 'rav4-hybrid', 'rav4-phev']) {
      _resetRateLimiter();
      const req = new NextRequest('http://localhost:3000/api/submissions', {
        method: 'POST',
        body: JSON.stringify({
          model: modelInput,
          model_year: 2027,
          province: 'ON',
          dealershipCity: 'Mississauga',
          orderDate: '2026-10-15',
          status: 'pending',
          turnstileToken: 'mock-valid-turnstile-token',
        }),
        headers: {
          'Content-Type': 'application/json',
          'x-forwarded-for': '10.10.0.50',
        },
      });

      const res = await POST(req);
      expect(res.status).toBe(201);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(insertSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          modelId: dbRav4Id,
          modelSlug: 'rav4',
          modelYear: 2027,
        })
      );
    }
  });

  it('returns HTTP 400 (not 500) with Unknown vehicle model selected when an unresolvable model slug is submitted', async () => {
    vi.spyOn(supabaseServer, 'isLiveSupabaseConfigured').mockReturnValue(true);

    const mockSupabase: any = {
      from: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
          }),
          ilike: vi.fn().mockReturnValue({
            limit: vi.fn().mockReturnValue({
              maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
            }),
          }),
        }),
      }),
    };
    vi.spyOn(supabaseServer, 'createAdminClient').mockReturnValue(mockSupabase);
    const insertSpy = vi.spyOn(dbSubmissions, 'insertSubmission');

    const req = new NextRequest('http://localhost:3000/api/submissions', {
      method: 'POST',
      body: JSON.stringify({
        modelSlug: 'nonexistent-model-xyz',
        modelYear: 2027,
        province: 'ON',
        dealershipCity: 'Mississauga',
        orderDate: '2026-10-15',
        status: 'pending',
        turnstileToken: 'mock-valid-turnstile-token',
      }),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '10.10.0.51',
      },
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.success).toBe(false);
    expect(json.error.code).toBe('VALIDATION_ERROR');
    expect(json.error.message).toBe('Unknown vehicle model selected');
    expect(insertSpy).not.toHaveBeenCalled();
  });

  it('strips PII (email, secret_edit_key, ip_hash, failing row values) from admin 500 alert email body', async () => {
    process.env.RESEND_API_KEY = 're_test_zero_pii';
    process.env.RESEND_FROM_EMAIL = 'ToyotaWaits Alerts <hello@toyotawaits.ca>';

    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ id: 'email_zero_pii' }), { status: 200 })
    );

    const piiHash = 'a'.repeat(64);
    const dbError: any = new Error('null value in column "model_id" violates not-null constraint');
    dbError.code = '23502';
    dbError.details = `Failing row contains (uuid-1, null, buyer@example.com, secret_edit_key=supersecret123, ip_hash=${piiHash}).`;
    vi.spyOn(dbSubmissions, 'insertSubmission').mockRejectedValueOnce(dbError);

    const req = new NextRequest('http://localhost:3000/api/submissions', {
      method: 'POST',
      body: JSON.stringify({
        model: 'rav4',
        powertrain: 'hev',
        trim: 'XLE',
        province: 'ON',
        orderDate: '2026-11-01',
        status: 'pending',
        email: 'buyer@example.com',
        turnstileToken: 'mock-valid-turnstile-token',
      }),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '10.10.0.52',
      },
    });

    const res = await POST(req);
    expect(res.status).toBe(500);

    const resendCall = fetchSpy.mock.calls.find(
      (c) => c[0] === 'https://api.resend.com/emails'
    );
    expect(resendCall).toBeDefined();
    const emailPayload = JSON.parse(String(resendCall![1]?.body));
    expect(emailPayload.text).not.toContain('buyer@example.com');
    expect(emailPayload.text).not.toContain('supersecret123');
    expect(emailPayload.text).not.toContain(piiHash);
    expect(emailPayload.text).toContain('Failing row contains ([REDACTED_PII])');
  });
});
