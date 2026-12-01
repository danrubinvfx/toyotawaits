import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const mockEmailsSend = vi.fn();
const mockUpdateEq = vi.fn();
const mockUpdate = vi.fn(() => ({ eq: mockUpdateEq }));
const mockSubEqActive = vi.fn();
const mockSubEqVerified = vi.fn(() => ({ eq: mockSubEqActive }));
const mockSubSelect = vi.fn(() => ({ eq: mockSubEqVerified }));

const mockFrom = vi.fn((table: string) => {
  if (table === 'newsletter_subscriptions') {
    return {
      select: mockSubSelect,
      update: mockUpdate,
    };
  }
  if (table === 'view_accessory_popularity_30d') {
    return {
      select: vi.fn().mockResolvedValue({ data: [], error: null }),
    };
  }
  if (table === 'discovery_listings') {
    return {
      select: vi.fn(() => ({
        gte: vi.fn().mockResolvedValue({ count: 5, error: null }),
      })),
    };
  }
  if (table === 'submissions') {
    return {
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          eq: vi.fn(() => ({
            not: vi.fn(() => ({
              gte: vi.fn(() => ({
                order: vi.fn(() => ({
                  limit: vi.fn().mockResolvedValue({ data: [], error: null }),
                })),
              })),
              order: vi.fn(() => ({
                limit: vi.fn().mockResolvedValue({ data: [], error: null }),
              })),
            })),
          })),
        })),
      })),
    };
  }
  return {
    select: vi.fn().mockResolvedValue({ data: [], error: null }),
  };
});

vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({ from: mockFrom })),
}));

vi.mock('resend', () => ({
  Resend: vi.fn(function MockResend() {
    return {
      emails: {
        send: mockEmailsSend,
      },
    };
  }),
}));

import {
  fetchDigestMetrics,
  fetchFreshLotSightingsSummary,
  fetchLatestNewsHeadlines,
  filterEligibleSubscribers,
  main,
} from '../../scripts/send-weekly-newsletter';

describe('scripts/send-weekly-newsletter.ts', () => {
  const originalEnv = { ...process.env };
  const originalArgv = [...process.argv];

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = {
      ...originalEnv,
      NEXT_PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_SERVICE_ROLE_KEY: 'service-role-test-key',
      RESEND_API_KEY: 're_test_12345',
      DRY_RUN: 'false',
    };
    delete process.env.RESEND_FROM_EMAIL;
    process.argv = ['node', 'vitest'];

    mockSubEqActive.mockResolvedValue({
      data: [
        {
          id: 'sub-1',
          email: 'secret.user1@example.ca',
          country: 'CA',
          unsubscribe_token: 'secret-token-1',
        },
        {
          id: 'sub-2',
          email: 'secret.user2@example.com',
          country: 'US',
          unsubscribe_token: 'secret-token-2',
        },
      ],
      error: null,
    });
    mockUpdateEq.mockResolvedValue({ error: null });
  });

  afterEach(() => {
    process.env = originalEnv;
    process.argv = originalArgv;
    vi.restoreAllMocks();
  });

  it('dispatches via Resend with default sender, checks data & error, and preserves Zero-PII logs', async () => {
    mockEmailsSend.mockResolvedValue({ data: { id: 'msg-123' }, error: null });

    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const exitSpy = vi.spyOn(process, 'exit').mockImplementation((() => {
      throw new Error('process.exit called');
    }) as never);

    await main();

    expect(mockSubSelect).toHaveBeenCalledWith('id, email, country, unsubscribe_token, last_sent_at');
    expect(mockSubEqVerified).toHaveBeenCalledWith('is_verified', true);
    expect(mockSubEqActive).toHaveBeenCalledWith('is_active', true);

    expect(mockEmailsSend).toHaveBeenCalledTimes(2);
    expect(mockEmailsSend).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        from: 'ToyotaWaits <hello@toyotawaits.ca>',
        to: ['secret.user1@example.ca'],
      })
    );
    expect(mockUpdate).toHaveBeenCalledTimes(2);
    expect(exitSpy).not.toHaveBeenCalled();

    const allLogs = [...logSpy.mock.calls, ...errSpy.mock.calls].flat().join(' ');
    expect(allLogs).toContain('Verified active subscribers=2');
    expect(allLogs).not.toContain('secret.user1@example.ca');
    expect(allLogs).not.toContain('secret.user2@example.com');
    expect(allLogs).not.toContain('secret-token-1');
    expect(allLogs).not.toContain('secret-token-2');
  });

  it('exits with code 1 if Resend returns an API error even on partial failure', async () => {
    process.env.RESEND_FROM_EMAIL = 'ToyotaWaits Custom <news@toyotawaits.ca>';
    mockEmailsSend
      .mockResolvedValueOnce({ data: { id: 'msg-1' }, error: null })
      .mockResolvedValueOnce({ data: null, error: { message: 'Domain not verified' } });

    vi.spyOn(console, 'log').mockImplementation(() => {});
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const exitSpy = vi.spyOn(process, 'exit').mockImplementation((() => {
      throw new Error('process.exit(1)');
    }) as never);

    await expect(main()).rejects.toThrow('process.exit(1)');
    expect(exitSpy).toHaveBeenCalledWith(1);
    expect(mockEmailsSend).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        from: 'ToyotaWaits Custom <news@toyotawaits.ca>',
      })
    );

    const errLogs = errSpy.mock.calls.flat().join(' ');
    expect(errLogs).toContain('Domain not verified');
    expect(errLogs).not.toContain('secret.user2@example.com');
  });

  it('exits with code 1 if Resend returns no message ID in data', async () => {
    mockEmailsSend.mockResolvedValue({ data: null, error: null });

    vi.spyOn(console, 'log').mockImplementation(() => {});
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const exitSpy = vi.spyOn(process, 'exit').mockImplementation((() => {
      throw new Error('process.exit(1)');
    }) as never);

    await expect(main()).rejects.toThrow('process.exit(1)');
    expect(exitSpy).toHaveBeenCalledWith(1);
    expect(errSpy.mock.calls.flat().join(' ')).toContain('Resend returned no message ID');
  });

  it('backfills Section 1 to 4 core models and Section 3 to 3 recent deliveries when 7-day data is sparse', async () => {
    const sevenDaysAgoIso = '2026-11-23T00:00:00.000Z';
    const recentRows = [
      {
        wait_days: 130,
        province: 'BC',
        state: null,
        country_code: 'CA',
        delivery_date: '2026-11-28',
        created_at: '2026-11-28T10:00:00Z',
        vehicle_models: { name: 'RAV4 Hybrid', slug: 'rav4-hybrid' },
      },
    ];
    const allTimeRows = [
      ...recentRows,
      {
        wait_days: 350,
        province: 'ON',
        state: null,
        country_code: 'CA',
        delivery_date: '2026-11-10',
        created_at: '2026-11-10T10:00:00Z',
        vehicle_models: { name: 'Sienna', slug: 'sienna' },
      },
      {
        wait_days: 175,
        province: 'AB',
        state: null,
        country_code: 'CA',
        delivery_date: '2026-11-05',
        created_at: '2026-11-05T10:00:00Z',
        vehicle_models: { name: 'Grand Highlander', slug: 'grand-highlander' },
      },
      {
        wait_days: 95,
        province: 'QC',
        state: null,
        country_code: 'CA',
        delivery_date: '2026-11-01',
        created_at: '2026-11-01T10:00:00Z',
        vehicle_models: { name: 'Corolla Cross', slug: 'corolla-cross' },
      },
    ];

    const mockSupabase = {
      from: vi.fn(() => ({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            eq: vi.fn(() => ({
              not: vi.fn(() => ({
                gte: vi.fn(() => ({
                  order: vi.fn(() => ({
                    limit: vi.fn().mockResolvedValue({ data: recentRows, error: null }),
                  })),
                })),
                order: vi.fn(() => ({
                  limit: vi.fn().mockResolvedValue({ data: allTimeRows, error: null }),
                })),
              })),
            })),
          })),
        })),
      })),
    };

    const metrics = await fetchDigestMetrics(mockSupabase, 'CA', sevenDaysAgoIso);
    expect(metrics.waitTimeMovers).toHaveLength(4);
    expect(metrics.waitTimeMovers.map((m) => m.modelSlug)).toEqual([
      'rav4',
      'sienna',
      'grand-highlander',
      'corolla-cross',
    ]);
    expect(metrics.waitTimeMovers[0].sampleCount).toBe(1);
    expect(metrics.waitTimeMovers[1].medianWaitDays).toBe(350);

    expect(metrics.deliveryPulse).toHaveLength(3);
    expect(metrics.deliveryPulse[0]).toEqual({ modelName: 'RAV4 Hybrid', regionCode: 'BC', waitDays: 130 });
    expect(metrics.deliveryPulse[1]).toEqual({ modelName: 'Sienna', regionCode: 'ON', waitDays: 350 });
    expect(metrics.deliveryPulse[2]).toEqual({
      modelName: 'Grand Highlander',
      regionCode: 'AB',
      waitDays: 175,
    });
  });

  it('aggregates Fresh Lot Sightings model breakdown and top 2027 news_wire headlines', async () => {
    const mockSupabase = {
      from: vi.fn((table: string) => {
        if (table === 'discovery_listings') {
          return {
            select: vi.fn(() => ({
              gte: vi.fn().mockResolvedValue({ count: 7, error: null }),
            })),
          };
        }
        if (table === 'dealer_listings') {
          return {
            select: vi.fn(() => ({
              gte: vi.fn(() => ({
                limit: vi.fn().mockResolvedValue({
                  data: [
                    { vehicle: { model: 'RAV4 Hybrid' } },
                    { vehicle: { model: 'RAV4' } },
                    { vehicle: { model: 'Sienna' } },
                    { vehicle: { model: 'Grand Highlander Hybrid' } },
                  ],
                  error: null,
                }),
              })),
            })),
          };
        }
        if (table === 'news_wire') {
          return {
            select: vi.fn(() => ({
              order: vi.fn(() => ({
                limit: vi.fn().mockResolvedValue({
                  data: [
                    {
                      headline: '2027 RAV4 Hybrid Production Allocation',
                      url: '/guides/rav4-2026-vs-2027',
                      category: 'MODEL_YEAR',
                    },
                    {
                      headline: 'Sienna Supply Chain Update',
                      url: '/guides/sienna-2026-vs-2027',
                      category: 'SUPPLY',
                    },
                  ],
                  error: null,
                }),
              })),
            })),
          };
        }
        return { select: vi.fn().mockResolvedValue({ data: [], error: null }) };
      }),
    };

    const lotSummary = await fetchFreshLotSightingsSummary(mockSupabase, '2026-11-23T00:00:00Z');
    expect(lotSummary.total).toBe(7);
    expect(lotSummary.breakdown).toEqual([
      { modelName: 'RAV4', count: 2 },
      { modelName: 'Sienna', count: 1 },
      { modelName: 'Grand Highlander', count: 1 },
    ]);

    const headlines = await fetchLatestNewsHeadlines(mockSupabase);
    expect(headlines).toHaveLength(2);
    expect(headlines[0].headline).toContain('2027 RAV4');
    expect(headlines[0].url).toBe('/guides/rav4-2026-vs-2027');
  });

  it('filters out subscribers emailed within the last 5 days while keeping null and >= 5-day rows', () => {
    const now = new Date('2026-12-01T16:00:00.000Z');
    const subscribers = [
      {
        id: 'sub-null',
        email: 'null@example.ca',
        country: 'CA' as const,
        unsubscribe_token: 'tok-null',
        last_sent_at: null,
      },
      {
        id: 'sub-recent',
        email: 'recent@example.ca',
        country: 'CA' as const,
        unsubscribe_token: 'tok-recent',
        last_sent_at: '2026-11-27T16:00:01.000Z', // 4 days ago (< 5 days)
      },
      {
        id: 'sub-exact-5d',
        email: 'exact5d@example.com',
        country: 'US' as const,
        unsubscribe_token: 'tok-5d',
        last_sent_at: '2026-11-26T16:00:00.000Z', // exactly 5 days ago
      },
      {
        id: 'sub-old',
        email: 'old@example.com',
        country: 'US' as const,
        unsubscribe_token: 'tok-old',
        last_sent_at: '2026-11-24T16:00:00.000Z', // 7 days ago
      },
    ];

    const { eligible, skippedRecentCount } = filterEligibleSubscribers(subscribers, now);

    expect(skippedRecentCount).toBe(1);
    expect(eligible.map((s) => s.id)).toEqual(['sub-null', 'sub-exact-5d', 'sub-old']);
  });

  it('skips recent subscribers in main(), logs skippedRecent without PII, and respects DRY_RUN', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-01T16:00:00.000Z'));

    try {
      mockSubEqActive.mockResolvedValue({
        data: [
          {
            id: 'sub-eligible-null',
            email: 'eligible.null@example.ca',
            country: 'CA',
            unsubscribe_token: 'secret-token-null',
            last_sent_at: null,
          },
          {
            id: 'sub-skipped-recent',
            email: 'skipped.recent@example.ca',
            country: 'CA',
            unsubscribe_token: 'secret-token-recent',
            last_sent_at: '2026-11-29T16:00:00.000Z', // 2 days ago
          },
          {
            id: 'sub-eligible-old',
            email: 'eligible.old@example.com',
            country: 'US',
            unsubscribe_token: 'secret-token-old',
            last_sent_at: '2026-11-24T16:00:00.000Z', // 7 days ago
          },
        ],
        error: null,
      });

      mockEmailsSend.mockResolvedValue({ data: { id: 'msg-ok' }, error: null });
      const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      await main();

      expect(mockEmailsSend).toHaveBeenCalledTimes(2);
      expect(mockEmailsSend).toHaveBeenNthCalledWith(
        1,
        expect.objectContaining({ to: ['eligible.null@example.ca'] })
      );
      expect(mockEmailsSend).toHaveBeenNthCalledWith(
        2,
        expect.objectContaining({ to: ['eligible.old@example.com'] })
      );
      expect(mockUpdate).toHaveBeenCalledTimes(2);

      const liveLogs = logSpy.mock.calls.flat().join(' ');
      expect(liveLogs).toContain('Verified active subscribers=3 | eligible=2 | skippedRecent=1');
      expect(liveLogs).toContain('sent=2 | failed=0 | skippedRecent=1');
      expect(liveLogs).not.toContain('skipped.recent@example.ca');
      expect(liveLogs).not.toContain('eligible.null@example.ca');
      expect(liveLogs).not.toContain('secret-token-recent');

      // Verify DRY_RUN=true simulates without sending or mutating last_sent_at
      vi.clearAllMocks();
      process.env.DRY_RUN = 'true';
      mockSubEqActive.mockResolvedValue({
        data: [
          {
            id: 'sub-eligible-null',
            email: 'eligible.null@example.ca',
            country: 'CA',
            unsubscribe_token: 'secret-token-null',
            last_sent_at: null,
          },
          {
            id: 'sub-skipped-recent',
            email: 'skipped.recent@example.ca',
            country: 'CA',
            unsubscribe_token: 'secret-token-recent',
            last_sent_at: '2026-11-29T16:00:00.000Z',
          },
        ],
        error: null,
      });
      const dryLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      await main();

      expect(mockEmailsSend).not.toHaveBeenCalled();
      expect(mockUpdate).not.toHaveBeenCalled();
      const dryLogs = dryLogSpy.mock.calls.flat().join(' ');
      expect(dryLogs).toContain('Mode=DRY_RUN | Verified active subscribers=2 | eligible=1 | skippedRecent=1');
      expect(dryLogs).toContain('sent=1 | failed=0 | skippedRecent=1');
      expect(dryLogs).not.toContain('skipped.recent@example.ca');
    } finally {
      vi.useRealTimers();
    }
  });
});
