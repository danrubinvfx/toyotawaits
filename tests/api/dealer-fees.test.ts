import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/dealer-fees/route';
import { aggregateDealerScorecards } from '@/lib/data/dealer-scorecard';
import * as supabaseServer from '@/lib/supabase/server';

vi.mock('@/lib/security/ratelimit', () => ({
  checkRateLimit: vi.fn().mockResolvedValue({ success: true, remaining: 14, resetAt: Date.now() + 60000 }),
  consumeRateLimit: vi.fn().mockResolvedValue({ success: true, remaining: 13, resetAt: Date.now() + 60000 }),
}));

function makePostRequest(body: Record<string, unknown>, ip = '203.0.113.10') {
  return new NextRequest('http://localhost:3000/api/dealer-fees', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-forwarded-for': ip,
    },
    body: JSON.stringify(body),
  });
}

describe('POST /api/dealer-fees', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(supabaseServer, 'isLiveSupabaseConfigured').mockReturnValue(false);
  });

  it('sanitizes dealerName and clamps docFee, mandatoryAddOnsTotal, and markupAmount', async () => {
    const req = makePostRequest({
      province: 'ab',
      dealerName: '  <b>South   Pointe   Toyota</b>  ',
      docFee: 99999,
      mandatoryAddOnsTotal: -250,
      markupAmount: 120000,
      market: 'CA',
    });

    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.fallback).toBe(true);
    expect(json.report).toEqual({
      dealerName: 'South Pointe Toyota',
      province: 'AB',
      model: null,
      market: 'CA',
      docFee: 5000,
      mandatoryAddOnsTotal: 0,
      markupAmount: 50000,
      atMsrp: false,
    });
  });

  it('rejects requests containing explicit PII fields or embedded email/phone/VIN', async () => {
    const emailFieldReq = makePostRequest({
      province: 'ON',
      dealerName: 'Don Valley North Toyota',
      email: 'buyer@example.com',
      docFee: 599,
    });
    const emailFieldRes = await POST(emailFieldReq);
    expect(emailFieldRes.status).toBe(400);

    const embeddedEmailReq = makePostRequest({
      province: 'ON',
      dealerName: 'Toyota Dealer sales@dealer.ca',
      docFee: 599,
    });
    expect((await POST(embeddedEmailReq)).status).toBe(400);

    const embeddedPhoneReq = makePostRequest({
      province: 'BC',
      dealerName: 'Regency Toyota 604-555-0199',
      docFee: 599,
    });
    expect((await POST(embeddedPhoneReq)).status).toBe(400);

    const embeddedVinReq = makePostRequest({
      province: 'AB',
      dealerName: 'Stampede Toyota',
      model: '2T3RWRFV5RW123456',
      docFee: 599,
    });
    expect((await POST(embeddedVinReq)).status).toBe(400);
  });

  it('rejects empty or >80 char dealerName and invalid numeric payloads', async () => {
    const emptyDealerRes = await POST(
      makePostRequest({ province: 'ON', dealerName: '   ', docFee: 500 })
    );
    expect(emptyDealerRes.status).toBe(400);

    const longDealerRes = await POST(
      makePostRequest({ province: 'ON', dealerName: 'A'.repeat(81), docFee: 500 })
    );
    expect(longDealerRes.status).toBe(400);

    const invalidNumRes = await POST(
      makePostRequest({ province: 'ON', dealerName: 'Oakville Toyota', docFee: 'not-a-number' })
    );
    expect(invalidNumRes.status).toBe(400);
  });

  it('gracefully falls back when dealer_fee_reports table migration is not yet applied', async () => {
    vi.spyOn(supabaseServer, 'isLiveSupabaseConfigured').mockReturnValue(true);
    vi.spyOn(supabaseServer, 'createServerClient').mockReturnValue({
      from: () => ({
        insert: vi.fn().mockResolvedValue({
          error: { code: '42P01', message: 'relation "public.dealer_fee_reports" does not exist' },
        }),
      }),
    } as unknown as ReturnType<typeof supabaseServer.createServerClient>);

    const res = await POST(
      makePostRequest({
        province: 'ON',
        dealerName: 'Erin Park Toyota',
        docFee: 0,
        mandatoryAddOnsTotal: 0,
        markupAmount: 0,
      })
    );
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.persisted).toBe(false);
    expect(json.fallback).toBe(true);
    expect(json.report.atMsrp).toBe(true);
  });
});

describe('Dealer Transparency Aggregation with dealer_fee_reports', () => {
  it('combines submission records and anonymous dealer_fee_reports into scorecard averages', () => {
    const entries = aggregateDealerScorecards([
      {
        dealership_name: 'Erin Park Toyota',
        province: 'ON',
        pricing: 'at_msrp',
        doc_fee: 0,
        mandatory_addons_cad: 0,
      },
      {
        dealer_name: 'Erin Park Toyota',
        province: 'ON',
        at_msrp: true,
        doc_fee: 499,
        mandatory_addons_total: 0,
      },
    ]);

    expect(entries).toHaveLength(1);
    expect(entries[0].dealerName).toBe('Erin Park Toyota');
    expect(entries[0].verifiedReportsCount).toBe(2);
    expect(entries[0].straightMsrpPct).toBe(100);
    expect(entries[0].medianDocFee).toBe(250);
    expect(entries[0].isMsrpVerified).toBe(true);
  });
});
