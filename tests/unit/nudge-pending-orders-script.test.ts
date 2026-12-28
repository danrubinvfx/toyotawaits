import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const mockEmailsSend = vi.fn();
const mockUpdateEq = vi.fn();
const mockUpdate = vi.fn(() => ({ eq: mockUpdateEq }));

const mockOr = vi.fn();
const mockNeqToken = vi.fn(() => ({ or: mockOr }));
const mockNotToken = vi.fn(() => ({ neq: mockNeqToken }));
const mockNeqEmail = vi.fn(() => ({ not: mockNotToken }));
const mockNotEmail = vi.fn(() => ({ neq: mockNeqEmail }));
const mockEqOptIn = vi.fn(() => ({ not: mockNotEmail }));
const mockEqStatus = vi.fn(() => ({ eq: mockEqOptIn }));
const mockSelect = vi.fn(() => ({ eq: mockEqStatus }));

const mockFrom = vi.fn((table: string) => {
  if (table === 'submissions') {
    return {
      select: mockSelect,
      update: mockUpdate,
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

import { filterEligiblePendingOrders, main, type PendingOrderRow } from '../../scripts/nudge-pending-orders';

function makeRow(overrides: Partial<PendingOrderRow> = {}): PendingOrderRow {
  return {
    id: 'sub-optin-1',
    email: 'optedin.buyer@example.ca',
    order_date: '2026-08-01',
    province: 'ON',
    state: null,
    country: 'CA',
    status: 'pending',
    reminder_opt_in: true,
    edit_token: 'secret-edit-token-123',
    last_nudged_at: null,
    vehicle_models: { name: 'RAV4', slug: 'rav4' },
    vehicle_powertrains: { name: 'Hybrid' },
    vehicle_trims: { name: 'XLE' },
    ...overrides,
  };
}

describe('scripts/nudge-pending-orders.ts', () => {
  const originalEnv = { ...process.env };
  const originalArgv = [...process.argv];

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = {
      ...originalEnv,
      NEXT_PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_SERVICE_ROLE_KEY: 'service-role-test-key',
      RESEND_API_KEY: 're_test_12345',
    };
    delete process.env.DRY_RUN;
    delete process.env.RESEND_FROM_EMAIL;
    process.argv = ['node', 'vitest'];

    mockOr.mockResolvedValue({
      data: [makeRow()],
      error: null,
    });
    mockUpdateEq.mockResolvedValue({ error: null });
  });

  afterEach(() => {
    process.env = originalEnv;
    process.argv = originalArgv;
    vi.restoreAllMocks();
  });

  it('filters strictly on reminder_opt_in=true, pending status, non-empty email/edit_token, and 30-day cooldown', () => {
    const now = new Date('2026-12-28T12:00:00Z');
    const rows: PendingOrderRow[] = [
      makeRow({ id: 'eligible-null-nudge', last_nudged_at: null }),
      makeRow({ id: 'eligible-old-nudge', last_nudged_at: '2026-11-01T00:00:00Z' }),
      makeRow({ id: 'excluded-optout', reminder_opt_in: false }),
      makeRow({ id: 'excluded-delivered', status: 'delivered' }),
      makeRow({ id: 'excluded-no-email', email: '' }),
      makeRow({ id: 'excluded-no-token', edit_token: null }),
      makeRow({ id: 'excluded-recent-nudge', last_nudged_at: '2026-12-15T00:00:00Z' }),
    ];

    const eligible = filterEligiblePendingOrders(rows, now);
    expect(eligible.map((r) => r.id)).toEqual(['eligible-null-nudge', 'eligible-old-nudge']);
  });

  it('defaults to DRY_RUN=true, does not call Resend, and does not update last_nudged_at', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const exitSpy = vi.spyOn(process, 'exit').mockImplementation((() => {
      throw new Error('process.exit called');
    }) as never);

    await main();

    expect(mockEqStatus).toHaveBeenCalledWith('status', 'pending');
    expect(mockEqOptIn).toHaveBeenCalledWith('reminder_opt_in', true);
    expect(mockEmailsSend).not.toHaveBeenCalled();
    expect(mockUpdate).not.toHaveBeenCalled();
    expect(exitSpy).not.toHaveBeenCalled();

    const allLogs = [...logSpy.mock.calls, ...errSpy.mock.calls].flat().join(' ');
    expect(allLogs).toContain('Mode=DRY_RUN');
    expect(allLogs).toContain('submissionId=sub-optin-1');
    expect(allLogs).not.toContain('optedin.buyer@example.ca');
    expect(allLogs).not.toContain('secret-edit-token-123');
    expect(allLogs).not.toContain('status-action');
  });

  it('uses default sender ToyotaWaits <hello@toyotawaits.ca> and updates last_nudged_at only when DRY_RUN=false', async () => {
    process.env.DRY_RUN = 'false';
    mockEmailsSend.mockResolvedValue({ data: { id: 'msg-999' }, error: null });

    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await main();

    expect(mockEmailsSend).toHaveBeenCalledTimes(1);
    expect(mockEmailsSend).toHaveBeenCalledWith(
      expect.objectContaining({
        from: 'ToyotaWaits <hello@toyotawaits.ca>',
        to: ['optedin.buyer@example.ca'],
        headers: expect.objectContaining({
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
        }),
      })
    );
    expect(mockUpdate).toHaveBeenCalledTimes(1);
    expect(mockUpdateEq).toHaveBeenCalledWith('id', 'sub-optin-1');

    const allLogs = [...logSpy.mock.calls, ...errSpy.mock.calls].flat().join(' ');
    expect(allLogs).not.toContain('optedin.buyer@example.ca');
    expect(allLogs).not.toContain('secret-edit-token-123');
    expect(allLogs).not.toContain('status-action');
  });

  it('preserves Zero-PII logging and exits with code 1 when Resend returns an error', async () => {
    process.env.DRY_RUN = 'false';
    mockEmailsSend.mockResolvedValue({
      data: null,
      error: { message: 'Failed for optedin.buyer@example.ca token secret-edit-token-123' },
    });

    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const exitSpy = vi.spyOn(process, 'exit').mockImplementation((() => {
      throw new Error('process.exit called');
    }) as never);

    await expect(main()).rejects.toThrow('process.exit called');
    expect(exitSpy).toHaveBeenCalledWith(1);
    expect(mockUpdate).not.toHaveBeenCalled();

    const allLogs = [...logSpy.mock.calls, ...errSpy.mock.calls].flat().join(' ');
    expect(allLogs).toContain('submissionId=sub-optin-1');
    expect(allLogs).not.toContain('optedin.buyer@example.ca');
    expect(allLogs).not.toContain('secret-edit-token-123');
    expect(allLogs).not.toContain('status-action');
  });
});
