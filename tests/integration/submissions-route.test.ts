import { describe, it, expect, beforeEach, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/submissions/route';
import { PATCH } from '@/app/api/submissions/[id]/route';
import { _resetRateLimiter } from '@/lib/security/ratelimit';
import * as dbSubmissions from '@/lib/db/submissions';
import * as turnstileLib from '@/lib/security/turnstile';
import { CANADIAN_VEHICLE_CATALOG } from '@/lib/data/vehicles';

describe('POST /api/submissions', () => {
  const validUuid1 = '11111111-1111-4111-8111-111111111111';
  const validUuid2 = '22222222-2222-4222-8222-222222222222';
  const validUuid3 = '33333333-3333-4333-8333-333333333333';

  beforeEach(() => {
    _resetRateLimiter();
  });

  it('successfully persists a Lexus GX 550 Overtrail submission with make: Lexus', async () => {
    const payload = {
      make: 'Lexus',
      modelSlug: 'lexus-gx550',
      powertrainSlug: 'gas',
      trimSlug: 'overtrail',
      province: 'BC',
      dealershipCity: 'Richmond',
      dealershipName: 'OpenRoad Lexus Richmond',
      modelYear: 2026,
      orderDate: '2026-02-01',
      status: 'pending',
      pricing: 'at_msrp',
      mandatoryAddonsCad: 0,
      turnstileToken: 'mock-valid-turnstile-token',
    };

    const request = new NextRequest('http://localhost:3000/api/submissions', {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '192.168.1.189',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(201);

    const data = await response.json();
    expect(data.success).toBe(true);
    expect(data.data.id).toBeDefined();
    expect(data.data.status).toBe('pending');
  });

  it('successfully creates an anonymous pending submission (201 Created)', async () => {
    const payload = {
      modelId: validUuid1,
      powertrainId: validUuid2,
      trimId: validUuid3,
      province: 'BC',
      dealershipCity: 'Vancouver',
      modelYear: 2024,
      orderDate: '2024-01-15',
      status: 'pending',
      pricing: 'at_msrp',
      mandatoryAddonsCad: 0,
      tradeInRequired: false,
      notes: 'No markup reported at dealership.',
      turnstileToken: 'mock-valid-turnstile-token',
    };

    const request = new NextRequest('http://localhost:3000/api/submissions', {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '192.168.1.10',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(201);

    const data = await response.json();
    expect(data.success).toBe(true);
    expect(data.data.id).toBeDefined();
    expect(data.data.editKey).toBeDefined();
    expect(data.data.status).toBe('pending');
    expect(data.data.isFlagged).toBe(false);
    expect(response.headers.get('Cache-Control')).toContain('no-store');
  });

  it('successfully creates a delivered submission with wait days calculated', async () => {
    const payload = {
      modelId: validUuid1,
      powertrainId: validUuid2,
      trimId: validUuid3,
      province: 'ON',
      dealershipCity: 'Toronto',
      modelYear: 2024,
      orderDate: '2023-06-01',
      deliveryDate: '2024-01-15',
      status: 'delivered',
      pricing: 'at_msrp',
      mandatoryAddonsCad: 350,
      tradeInRequired: false,
      notes: 'Smooth delivery.',
      turnstileToken: 'mock-valid-turnstile-token',
    };

    const request = new NextRequest('http://localhost:3000/api/submissions', {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '192.168.1.11',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(201);

    const data = await response.json();
    expect(data.success).toBe(true);
    expect(data.data.status).toBe('delivered');
    expect(data.data.waitDays).toBe(228);
    expect(data.data.isFlagged).toBe(false);
  });

  it('triggers outlier quarantine for suspicious 2-day wait time (isFlagged = true)', async () => {
    const payload = {
      modelId: validUuid1,
      powertrainId: validUuid2,
      trimId: validUuid3,
      province: 'QC',
      dealershipCity: 'Montreal',
      modelYear: 2024,
      orderDate: '2024-05-01',
      deliveryDate: '2024-05-03', // 2-day impossible wait for factory order
      status: 'delivered',
      turnstileToken: 'mock-valid-turnstile-token',
    };

    const request = new NextRequest('http://localhost:3000/api/submissions', {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '192.168.1.12',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(201);

    const data = await response.json();
    expect(data.success).toBe(true);
    expect(data.data.isFlagged).toBe(true); // Quarantined for review!
  });

  it('returns 400 Bad Request for malformed request body', async () => {
    const request = new NextRequest('http://localhost:3000/api/submissions', {
      method: 'POST',
      body: 'this-is-not-json',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.success).toBe(false);
    expect(data.error.code).toBe('INVALID_JSON');
  });

  it('returns 400 Bad Request when validation constraints fail', async () => {
    const invalidPayload = {
      modelId: 'not-uuid',
      province: 'INVALID_PROVINCE',
      orderDate: '2099-01-01', // Future date
      status: 'pending',
      turnstileToken: 'mock-token',
    };

    const request = new NextRequest('http://localhost:3000/api/submissions', {
      method: 'POST',
      body: JSON.stringify(invalidPayload),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '192.168.1.13',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.success).toBe(false);
    expect(data.error.code).toBe('VALIDATION_ERROR');
    expect(data.error.details).toBeDefined();
  });

  it('returns 403 Forbidden when Turnstile token verification fails', async () => {
    const payload = {
      modelId: validUuid1,
      powertrainId: validUuid2,
      trimId: validUuid3,
      province: 'AB',
      modelYear: 2024,
      orderDate: '2024-01-01',
      status: 'pending',
      turnstileToken: 'mock-invalid-turnstile-token',
    };

    const request = new NextRequest('http://localhost:3000/api/submissions', {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '192.168.1.14',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(403);

    const data = await response.json();
    expect(data.success).toBe(false);
    expect(data.error.code).toBe('BOT_VERIFICATION_FAILED');
  });

  it('silently absorbs honeypot submission with 200 OK without inserting', async () => {
    const honeypotPayload = {
      modelId: validUuid1,
      powertrainId: validUuid2,
      trimId: validUuid3,
      province: 'BC',
      modelYear: 2024,
      orderDate: '2024-01-01',
      status: 'pending',
      turnstileToken: 'mock-valid-turnstile-token',
      honeypot: 'http://spam-link.com',
    };

    const request = new NextRequest('http://localhost:3000/api/submissions', {
      method: 'POST',
      body: JSON.stringify(honeypotPayload),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '192.168.1.15',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data.success).toBe(true);
    expect(data.data.message).toBe('Submission received.');
  });

  it('returns 403 RLS_PERMISSION_DENIED when database rejects insert due to RLS security policy', async () => {
    const rlsError: any = new Error('new row violates row-level security policy for table "submissions"');
    rlsError.code = '42501';
    const spy = vi.spyOn(dbSubmissions, 'insertSubmission').mockRejectedValueOnce(rlsError);

    const payload = {
      modelId: validUuid1,
      powertrainId: validUuid2,
      trimId: validUuid3,
      province: 'BC',
      dealershipCity: 'Vancouver',
      modelYear: 2024,
      orderDate: '2024-01-15',
      status: 'pending',
      turnstileToken: 'mock-valid-turnstile-token',
    };

    const request = new NextRequest('http://localhost:3000/api/submissions', {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '192.168.1.16',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(403);

    const data = await response.json();
    expect(data.success).toBe(false);
    expect(data.error.code).toBe('RLS_PERMISSION_DENIED');
    spy.mockRestore();
  });

  it('returns 500 INTERNAL_SERVER_ERROR when database insert throws an unexpected error', async () => {
    const dbError: any = new Error('Connection refused to database pool');
    dbError.code = 'CONNECTION_FAILURE';
    const spy = vi.spyOn(dbSubmissions, 'insertSubmission').mockRejectedValueOnce(dbError);

    const payload = {
      modelId: validUuid1,
      powertrainId: validUuid2,
      trimId: validUuid3,
      province: 'BC',
      dealershipCity: 'Vancouver',
      modelYear: 2024,
      orderDate: '2024-01-15',
      status: 'pending',
      turnstileToken: 'mock-valid-turnstile-token',
    };

    const request = new NextRequest('http://localhost:3000/api/submissions', {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '192.168.1.17',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(500);

    const data = await response.json();
    expect(data.success).toBe(false);
    expect(data.error.code).toBe('INTERNAL_SERVER_ERROR');
    expect(data.error.message).toContain('Connection refused');
    spy.mockRestore();
  });

  it('creates a new submission with milestone 2 (vin_assigned) successfully', async () => {
    const payload = {
      modelId: validUuid1,
      powertrainId: validUuid2,
      trimId: validUuid3,
      province: 'AB',
      dealershipCity: 'Calgary',
      modelYear: 2026,
      orderDate: '2025-01-10',
      status: 'pending',
      stage: 'vin_assigned',
      pricing: 'at_msrp',
      mandatoryAddonsCad: 0,
      tradeInRequired: false,
      turnstileToken: 'mock-valid-turnstile-token',
    };

    const request = new NextRequest('http://localhost:3000/api/submissions', {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '192.168.1.18',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(201);

    const data = await response.json();
    expect(data.success).toBe(true);
    expect(data.data.currentStage).toBe('vin_assigned');
  });

  it('creates a new submission with milestone 3 (in_transit) successfully without enum failure', async () => {
    const payload = {
      modelId: validUuid1,
      powertrainId: validUuid2,
      trimId: validUuid3,
      province: 'BC',
      dealershipCity: 'Richmond',
      modelYear: 2026,
      orderDate: '2025-01-10',
      status: 'pending',
      stage: 'in_transit',
      pricing: 'at_msrp',
      mandatoryAddonsCad: 0,
      tradeInRequired: false,
      turnstileToken: 'mock-valid-turnstile-token',
    };

    const request = new NextRequest('http://localhost:3000/api/submissions', {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '192.168.1.19',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(201);

    const data = await response.json();
    expect(data.success).toBe(true);
    expect(data.data.currentStage).toBe('in_transit');
  });

  it('does not count failed requests toward daily rate limit quota', async () => {
    const testIp = '192.168.1.77';

    // 1. Send 6 failed validation requests
    for (let i = 0; i < 6; i++) {
      const invalidReq = new NextRequest('http://localhost:3000/api/submissions', {
        method: 'POST',
        body: JSON.stringify({
          modelId: 'invalid-uuid',
          orderDate: 'invalid-date',
          turnstileToken: 'mock-valid-turnstile-token',
        }),
        headers: {
          'Content-Type': 'application/json',
          'x-forwarded-for': testIp,
        },
      });
      const res = await POST(invalidReq);
      expect(res.status).toBe(400);
    }

    // 2. Now send a valid request: must succeed (not be blocked by 429)
    const validReq = new NextRequest('http://localhost:3000/api/submissions', {
      method: 'POST',
      body: JSON.stringify({
        modelId: validUuid1,
        powertrainId: validUuid2,
        trimId: validUuid3,
        province: 'ON',
        dealershipCity: 'Ottawa',
        modelYear: 2026,
        orderDate: '2025-02-01',
        status: 'pending',
        stage: 'in_transit',
        pricing: 'at_msrp',
        mandatoryAddonsCad: 0,
        tradeInRequired: false,
        turnstileToken: 'mock-valid-turnstile-token',
      }),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': testIp,
      },
    });

    const validRes = await POST(validReq);
    expect(validRes.status).toBe(201);
    const validData = await validRes.json();
    expect(validData.success).toBe(true);
  });

  it('enforces 429 RATE_LIMIT_EXCEEDED only after 5 successful submissions', async () => {
    const testIp = '192.168.1.88';

    // 5 successful submissions
    for (let i = 0; i < 5; i++) {
      const req = new NextRequest('http://localhost:3000/api/submissions', {
        method: 'POST',
        body: JSON.stringify({
          modelId: validUuid1,
          powertrainId: validUuid2,
          trimId: validUuid3,
          province: 'BC',
          dealershipCity: 'Vancouver',
          modelYear: 2026,
          orderDate: '2025-02-01',
          status: 'pending',
          stage: 'deposit_placed',
          pricing: 'at_msrp',
          mandatoryAddonsCad: 0,
          tradeInRequired: false,
          turnstileToken: 'mock-valid-turnstile-token',
        }),
        headers: {
          'Content-Type': 'application/json',
          'x-forwarded-for': testIp,
        },
      });
      const res = await POST(req);
      expect(res.status).toBe(201);
    }

    // 6th attempt should be blocked with 429
    const blockedReq = new NextRequest('http://localhost:3000/api/submissions', {
      method: 'POST',
      body: JSON.stringify({
        modelId: validUuid1,
        powertrainId: validUuid2,
        trimId: validUuid3,
        province: 'BC',
        dealershipCity: 'Vancouver',
        modelYear: 2026,
        orderDate: '2025-02-01',
        status: 'pending',
        stage: 'deposit_placed',
        pricing: 'at_msrp',
        mandatoryAddonsCad: 0,
        tradeInRequired: false,
        turnstileToken: 'mock-valid-turnstile-token',
      }),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': testIp,
      },
    });
    const blockedRes = await POST(blockedReq);
    expect(blockedRes.status).toBe(429);
    const blockedData = await blockedRes.json();
    expect(blockedData.error.code).toBe('RATE_LIMIT_EXCEEDED');
  });
});

describe('PATCH /api/submissions/[id]', () => {
  const validUuid1 = '11111111-1111-4111-8111-111111111111';
  const validUuid2 = '22222222-2222-4222-8222-222222222222';
  const validUuid3 = '33333333-3333-4333-8333-333333333333';

  it('updates a pending submission to delivered with valid secret edit key', async () => {
    // 1. Create submission
    const createReq = new NextRequest('http://localhost:3000/api/submissions', {
      method: 'POST',
      body: JSON.stringify({
        modelId: validUuid1,
        powertrainId: validUuid2,
        trimId: validUuid3,
        province: 'AB',
        modelYear: 2024,
        orderDate: '2024-01-01',
        status: 'pending',
        turnstileToken: 'mock-valid-turnstile-token',
      }),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '192.168.1.20',
      },
    });

    const createRes = await POST(createReq);
    const created = (await createRes.json()).data;

    // 2. Update with secret key
    const patchReq = new NextRequest(`http://localhost:3000/api/submissions/${created.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        editKey: created.editKey,
        status: 'delivered',
        deliveryDate: '2024-06-01',
        notes: 'Car was delivered on June 1st!',
      }),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const patchRes = await PATCH(patchReq, {
      params: Promise.resolve({ id: created.id }),
    });

    expect(patchRes.status).toBe(200);
    const patchData = await patchRes.json();
    expect(patchData.success).toBe(true);
    expect(patchData.data.status).toBe('delivered');
    expect(patchData.data.waitDays).toBe(152);
  });

  it('rejects update with 401 Unauthorized when invalid edit key is used', async () => {
    const patchReq = new NextRequest('http://localhost:3000/api/submissions/a1000000-0000-4000-8000-000000000003', {
      method: 'PATCH',
      body: JSON.stringify({
        editKey: 'wrong-edit-key-that-does-not-match',
        status: 'delivered',
        deliveryDate: '2024-06-01',
      }),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const patchRes = await PATCH(patchReq, {
      params: Promise.resolve({ id: 'a1000000-0000-4000-8000-000000000003' }),
    });

    expect(patchRes.status).toBe(401);
    const patchData = await patchRes.json();
    expect(patchData.success).toBe(false);
    expect(patchData.error.code).toBe('UNAUTHORIZED');
  });

  it('advances order lifecycle stage through x-edit-key header', async () => {
    // 1. Create submission
    const createReq = new NextRequest('http://localhost:3000/api/submissions', {
      method: 'POST',
      body: JSON.stringify({
        modelId: validUuid1,
        powertrainId: validUuid2,
        trimId: validUuid3,
        province: 'BC',
        modelYear: 2025,
        orderDate: '2025-01-15',
        status: 'pending',
        stage: 'deposit_placed',
        turnstileToken: 'mock-valid-turnstile-token',
      }),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '192.168.1.25',
      },
    });

    const createRes = await POST(createReq);
    const created = (await createRes.json()).data;
    expect(created.currentStage).toBe('deposit_placed');

    // 2. Advance to allocation_confirmed using x-edit-key header
    const patchStageReq = new NextRequest(`http://localhost:3000/api/submissions/${created.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        stage: 'allocation_confirmed',
        notes: 'Dealership confirmed build sheet allocation.',
      }),
      headers: {
        'Content-Type': 'application/json',
        'x-edit-key': created.editKey,
      },
    });

    const patchStageRes = await PATCH(patchStageReq, {
      params: Promise.resolve({ id: created.id }),
    });

    expect(patchStageRes.status).toBe(200);
    const stageData = await patchStageRes.json();
    expect(stageData.success).toBe(true);
    expect(stageData.data.currentStage).toBe('allocation_confirmed');

    // 3. Advance to freight_transit
    const patchTransitReq = new NextRequest(`http://localhost:3000/api/submissions/${created.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        stage: 'freight_transit',
      }),
      headers: {
        'Content-Type': 'application/json',
        'x-edit-key': created.editKey,
      },
    });

    const patchTransitRes = await PATCH(patchTransitReq, {
      params: Promise.resolve({ id: created.id }),
    });

    expect(patchTransitRes.status).toBe(200);
    const transitData = await patchTransitRes.json();
    expect(transitData.data.currentStage).toBe('freight_transit');
  });

  it('successfully creates a submission for Tacoma using catalog UUIDs without foreign key errors', async () => {
    const payload = {
      modelId: '10000000-0000-4000-8000-000000000007',
      powertrainId: '20000000-0000-4000-8000-000000000070',
      trimId: '30000000-0000-4000-8000-000000000091',
      province: 'AB',
      dealershipCity: 'Calgary',
      modelYear: 2024,
      orderDate: '2024-03-01',
      status: 'pending',
      stage: 'deposit_placed',
      pricing: 'at_msrp',
      mandatoryAddonsCad: 0,
      tradeInRequired: false,
      notes: 'Tacoma TRD Off-Road ordered.',
      turnstileToken: 'mock-valid-turnstile-token',
    };

    const request = new NextRequest('http://localhost:3000/api/submissions', {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '192.168.1.99',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(201);
    const data = await response.json();
    expect(data.success).toBe(true);
    expect(data.data.id).toBeDefined();
    expect(data.data.status).toBe('pending');
  });

  it('normalizes model name string "Tacoma" to valid catalog UUID and succeeds', async () => {
    const payload = {
      model: 'Tacoma',
      province: 'BC',
      dealershipCity: 'Kelowna',
      modelYear: 2024,
      orderDate: '2024-02-15',
      status: 'pending',
      stage: 'deposit_placed',
      pricing: 'at_msrp',
      mandatoryAddonsCad: 0,
      tradeInRequired: false,
      notes: 'Tacoma i-FORCE MAX hybrid submission.',
      turnstileToken: 'mock-valid-turnstile-token',
    };

    const request = new NextRequest('http://localhost:3000/api/submissions', {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '192.168.1.100',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(201);
    const data = await response.json();
    expect(data.success).toBe(true);
    expect(data.data.id).toBeDefined();
    expect(data.data.status).toBe('pending');
  });

  it('handles US market submission with country, currency, adm_markup, and pricing_type', async () => {
    const payload = {
      modelId: validUuid1,
      powertrainId: validUuid2,
      trimId: validUuid3,
      country: 'US',
      currency: 'USD',
      province: 'WA',
      adm_markup: 2500,
      pricing_type: 'markup',
      dealershipCity: 'Seattle',
      modelYear: 2026,
      orderDate: '2026-02-15',
      status: 'pending',
      stage: 'deposit_placed',
      turnstileToken: 'mock-valid-turnstile-token',
    };

    const request = new NextRequest('http://localhost:3000/api/submissions', {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '192.168.1.99',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(201);
    const data = await response.json();
    expect(data.success).toBe(true);
    expect(data.data.id).toBeDefined();
  });

  it('persists optional email, sets reminder_opt_in to true, and generates edit_token', async () => {
    const payload = {
      modelId: validUuid1,
      powertrainId: validUuid2,
      trimId: validUuid3,
      province: 'AB',
      dealershipCity: 'Calgary',
      modelYear: 2026,
      orderDate: '2026-03-01',
      status: 'pending',
      stage: 'deposit_placed',
      email: 'tracker@example.com',
      turnstileToken: 'mock-valid-turnstile-token',
    };

    const request = new NextRequest('http://localhost:3000/api/submissions', {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '192.168.1.101',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(201);
    const data = await response.json();
    expect(data.success).toBe(true);
    expect(data.data.editToken).toBeDefined();
    expect(data.data.editToken.length).toBeGreaterThanOrEqual(32);
    expect(data.data.email).toBe('tracker@example.com');
    expect(data.data.reminder_opt_in).toBe(true);
    expect(data.data.updateStatusUrl).toBe(`/update-status/${data.data.editToken}`);
  });

  it('rejects malformed email format with 400 validation error', async () => {
    const payload = {
      modelId: validUuid1,
      powertrainId: validUuid2,
      trimId: validUuid3,
      province: 'AB',
      dealershipCity: 'Calgary',
      modelYear: 2026,
      orderDate: '2026-03-01',
      status: 'pending',
      email: 'invalid-email-format',
      turnstileToken: 'mock-valid-turnstile-token',
    };

    const request = new NextRequest('http://localhost:3000/api/submissions', {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '192.168.1.102',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.success).toBe(false);
    expect(data.error.code).toBe('VALIDATION_ERROR');
    expect(data.error.details.email).toBeDefined();
  });

  it('logs detailed error codes via console.error("[POST /api/submissions]", ...) on insert failure', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const dbError: any = new Error('Column mismatch in submissions insert');
    dbError.code = 'PGRST204';
    dbError.details = 'Could not find column in schema cache';
    const insertSpy = vi.spyOn(dbSubmissions, 'insertSubmission').mockRejectedValueOnce(dbError);

    const request = new NextRequest('http://localhost:3000/api/submissions', {
      method: 'POST',
      body: JSON.stringify({
        modelId: validUuid1,
        powertrainId: validUuid2,
        trimId: validUuid3,
        province: 'ON',
        modelYear: 2026,
        orderDate: '2026-03-01',
        status: 'pending',
        turnstileToken: 'mock-valid-turnstile-token',
      }),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '192.168.1.103',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(500);
    expect(errSpy).toHaveBeenCalledWith(
      '[POST /api/submissions]',
      expect.objectContaining({
        code: 'PGRST204',
        message: 'Column mismatch in submissions insert',
        details: 'Could not find column in schema cache',
      })
    );

    insertSpy.mockRestore();
    errSpy.mockRestore();
  });

  it('logs a warning rather than hard-blocking legitimate users when Turnstile returns a timeout/network error', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const turnstileSpy = vi
      .spyOn(turnstileLib, 'verifyTurnstileToken')
      .mockResolvedValueOnce({ success: false, errorCodes: ['timeout-or-duplicate'] } as any);

    const request = new NextRequest('http://localhost:3000/api/submissions', {
      method: 'POST',
      body: JSON.stringify({
        modelId: validUuid1,
        powertrainId: validUuid2,
        trimId: validUuid3,
        province: 'BC',
        modelYear: 2026,
        orderDate: '2026-03-01',
        status: 'pending',
        turnstileToken: 'real-cf-turnstile-token-that-timed-out',
      }),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '192.168.1.104',
      },
    });

    const response = await POST(request);
    expect(response.status).toBe(201);
    expect(warnSpy).toHaveBeenCalled();

    turnstileSpy.mockRestore();
    warnSpy.mockRestore();
  });

  it('accepts every model, powertrain, and trim combination in CANADIAN_VEHICLE_CATALOG', async () => {
    let ipCounter = 1;
    for (const model of CANADIAN_VEHICLE_CATALOG) {
      for (const pt of model.powertrains) {
        for (const trim of pt.trims) {
          _resetRateLimiter();
          const payload = {
            make: model.make || (model.slug.startsWith('lexus-') ? 'Lexus' : 'Toyota'),
            modelId: model.id,
            modelSlug: model.slug,
            model: model.name,
            powertrainId: pt.id,
            powertrainSlug: pt.slug,
            trimId: trim.id,
            trimSlug: trim.slug,
            country: 'CA',
            countryCode: 'CA',
            currency: 'CAD',
            province: 'ON',
            modelYear: 2026,
            orderDate: '2026-03-01',
            status: 'pending',
            stage: 'deposit_placed',
            pricing: 'undisclosed',
            mandatoryAddonsCad: 0,
            tradeInRequired: false,
            turnstileToken: 'mock-valid-turnstile-token',
          };

          const req = new NextRequest('http://localhost:3000/api/submissions', {
            method: 'POST',
            body: JSON.stringify(payload),
            headers: {
              'Content-Type': 'application/json',
              'x-forwarded-for': `10.10.${Math.floor(ipCounter / 250)}.${(ipCounter % 250) + 1}`,
            },
          });
          ipCounter++;

          const res = await POST(req);
          expect(res.status, `Failed for ${model.slug} / ${pt.slug} / ${trim.slug}`).toBe(201);
        }
      }
    }
  });
});

describe('GET /api/submissions', () => {
  it('returns community submissions including pending submissions with null delivery dates', async () => {
    const { GET } = await import('@/app/api/submissions/route');
    const response = await GET();

    expect(response.headers.get('Cache-Control')).toBe(
      'public, s-maxage=1800, stale-while-revalidate=86400'
    );
    expect(response.headers.get('CDN-Cache-Control')).toBe(
      'public, s-maxage=1800, stale-while-revalidate=86400'
    );
    expect(response.headers.get('Vercel-CDN-Cache-Control')).toBe(
      'public, s-maxage=1800, stale-while-revalidate=86400'
    );

    const json = await response.json();
    expect(json.success).toBe(true);
    expect(Array.isArray(json.data)).toBe(true);
    expect(json.data.length).toBeGreaterThan(0);

    // Ensure pending records exist in response with deliveryDate: null
    const pendingRecords = json.data.filter((r: any) => r.status === 'pending');
    expect(pendingRecords.length).toBeGreaterThan(0);
    expect(pendingRecords[0].deliveryDate).toBeNull();
    expect(pendingRecords[0].waitDays).toBeNull();
  });
});
