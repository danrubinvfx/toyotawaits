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

import { main } from '../../scripts/send-weekly-newsletter';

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

    expect(mockSubSelect).toHaveBeenCalledWith('id, email, country, unsubscribe_token');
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
});
