import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockHeaders = vi.fn();

vi.mock('next/headers', () => ({
  headers: () => mockHeaders(),
}));

import { generateMetadata, dynamic, instant } from '@/app/guides/toyota-rav4-vs-sienna/page';

describe('2026-2027 Toyota RAV4 vs. Sienna Guide Metadata', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockHeaders.mockRejectedValue(new Error('No active request headers'));
  });

  it('preserves Next.js 16 dynamic route segment exports', () => {
    expect(dynamic).toBe('force-dynamic');
    expect(instant).toBe(false);
  });

  it('renders sharpened title, description, and bidirectional hreflang alternates for CA and US', async () => {
    const caMeta = await generateMetadata();
    expect(caMeta.title).toBe(
      '2026–2027 Toyota RAV4 Hybrid vs. Sienna: Wait Times, Cargo & Real-World Cost'
    );
    expect(caMeta.description).toContain('cargo capacity');
    expect(caMeta.description).toContain('hybrid fuel economy');
    expect(caMeta.description).toContain('MSRP spread');
    expect(caMeta.description).toContain('wait times');
    expect(caMeta.alternates?.canonical).toBe(
      'https://www.toyotawaits.ca/guides/toyota-rav4-vs-sienna'
    );
    expect(caMeta.alternates?.languages).toEqual({
      'en-CA': 'https://www.toyotawaits.ca/guides/toyota-rav4-vs-sienna',
      'en-US': 'https://www.toyotawaits.com/guides/toyota-rav4-vs-sienna',
      'x-default': 'https://www.toyotawaits.ca/guides/toyota-rav4-vs-sienna',
    });

    mockHeaders.mockResolvedValue(new Headers({ host: 'www.toyotawaits.com' }));
    const usMeta = await generateMetadata();
    expect(usMeta.title).toBe(
      '2026–2027 Toyota RAV4 Hybrid vs. Sienna: Wait Times, Cargo & Real-World Cost'
    );
    expect(usMeta.description).toContain('U.S. MSRP spread');
    expect(usMeta.alternates?.canonical).toBe(
      'https://www.toyotawaits.com/guides/toyota-rav4-vs-sienna'
    );
  });
});
