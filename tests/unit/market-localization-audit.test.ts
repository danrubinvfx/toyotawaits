import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';

const mockHeaders = vi.fn();

vi.mock('next/headers', () => ({
  headers: () => mockHeaders(),
}));

import { generateMetadata as generateHomeMetadata } from '@/app/page';
import DeliveryPrepPage, {
  generateMetadata as generateDeliveryPrepMetadata,
} from '@/app/delivery-prep/page';
import FAQPage, { generateMetadata as generateFaqMetadata } from '@/app/faq/page';
import TiresPage, { generateMetadata as generateTiresMetadata } from '@/app/tires/page';
import WinterPrepPage, {
  generateMetadata as generateWinterPrepMetadata,
} from '@/app/winter-prep/page';
import { generateMetadata as generateCalculatorMetadata } from '@/app/calculator/page';
import { generateMetadata as generateInventoryMetadata } from '@/app/inventory/page';
import { generateMetadata as generateWaitTimesMetadata } from '@/app/wait-times/[model]/page';
import { generateMetadata as generateGuidesMetadata } from '@/app/guides/page';
import { generateMetadata as generateAboutMetadata } from '@/app/about/page';
import { generateMetadata as generatePrivacyMetadata } from '@/app/privacy/page';
import { generateMetadata as generateLegalMetadata } from '@/app/legal/page';
import { generateMetadata as generateTermsMetadata } from '@/app/terms/page';
import { generateMetadata as generateSubmitMetadata } from '@/app/submit/layout';
import { generateMetadata as generateQuoteAuditorMetadata } from '@/app/tools/quote-auditor/page';
import { buildAmazonAffiliateUrl } from '@/lib/gear/affiliate';
import * as popularityData from '@/lib/data/accessories-popularity';

function setUsHeaders() {
  mockHeaders.mockResolvedValue(new Headers({ host: 'www.toyotawaits.com', 'x-region': 'US' }));
}

describe('Site-Wide US Market Localization Guardrail (toyotawaits.com)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setUsHeaders();
    vi.spyOn(popularityData, 'getPopularAccessoryWeights').mockResolvedValue({});
  });

  it('routes buildAmazonAffiliateUrl to amazon.com + toyotawaits07-20 for US and amazon.ca + toyotawaits-20 for CA', () => {
    const usUrl = buildAmazonAffiliateUrl({ query: 'Toyota RAV4 floor mats', market: 'US' });
    expect(usUrl).toContain('https://www.amazon.com/s?k=');
    expect(usUrl).toContain('tag=toyotawaits07-20');
    expect(usUrl).not.toContain('amazon.ca');
    expect(usUrl).not.toContain('toyotawaits-20');

    const caUrl = buildAmazonAffiliateUrl({ query: 'Toyota RAV4 floor mats', market: 'CA' });
    expect(caUrl).toContain('https://www.amazon.ca/s?k=');
    expect(caUrl).toContain('tag=toyotawaits-20');
    expect(caUrl).not.toContain('amazon.com');
  });

  it('emits US-localized titles, toyotawaits.com canonicals, and ToyotaWaits siteName across key public routes', async () => {
    const routeChecks = [
      { name: '/', meta: await generateHomeMetadata(), expectedCanonical: 'https://www.toyotawaits.com/' },
      {
        name: '/delivery-prep',
        meta: await generateDeliveryPrepMetadata(),
        expectedCanonical: 'https://www.toyotawaits.com/delivery-prep',
      },
      { name: '/faq', meta: await generateFaqMetadata(), expectedCanonical: 'https://www.toyotawaits.com/faq' },
      { name: '/tires', meta: await generateTiresMetadata(), expectedCanonical: 'https://www.toyotawaits.com/tires' },
      {
        name: '/winter-prep',
        meta: await generateWinterPrepMetadata(),
        expectedCanonical: 'https://www.toyotawaits.com/winter-prep',
      },
      {
        name: '/calculator',
        meta: await generateCalculatorMetadata(),
        expectedCanonical: 'https://www.toyotawaits.com/calculator',
      },
      {
        name: '/inventory',
        meta: await generateInventoryMetadata(),
        expectedCanonical: 'https://www.toyotawaits.com/inventory',
      },
      {
        name: '/wait-times/rav4',
        meta: await generateWaitTimesMetadata({ params: Promise.resolve({ model: 'rav4' }) }),
        expectedCanonical: 'https://www.toyotawaits.com/wait-times/rav4',
      },
      {
        name: '/guides',
        meta: await generateGuidesMetadata(),
        expectedCanonical: 'https://www.toyotawaits.com/guides',
      },
      { name: '/about', meta: await generateAboutMetadata(), expectedCanonical: 'https://www.toyotawaits.com/about' },
      {
        name: '/privacy',
        meta: await generatePrivacyMetadata(),
        expectedCanonical: 'https://www.toyotawaits.com/privacy',
      },
      { name: '/legal', meta: await generateLegalMetadata(), expectedCanonical: 'https://www.toyotawaits.com/legal' },
      { name: '/terms', meta: await generateTermsMetadata(), expectedCanonical: 'https://www.toyotawaits.com/terms' },
      { name: '/submit', meta: await generateSubmitMetadata(), expectedCanonical: 'https://www.toyotawaits.com/submit' },
      {
        name: '/tools/quote-auditor',
        meta: await generateQuoteAuditorMetadata(),
        expectedCanonical: 'https://www.toyotawaits.com/tools/quote-auditor',
      },
    ];

    for (const { name, meta, expectedCanonical } of routeChecks) {
      const title = String(meta.title ?? '');
      const desc = String(meta.description ?? '');
      expect(title, `${name} title should not contain Canada`).not.toMatch(/Canada|Canadian|ToyotaWaits\.ca/i);
      expect(desc, `${name} description should not contain toyotawaits.ca`).not.toMatch(/toyotawaits\.ca/i);
      expect(meta.alternates?.canonical, `${name} canonical`).toBe(expectedCanonical);
      expect(meta.openGraph?.url, `${name} openGraph.url`).toBe(expectedCanonical);
      expect(meta.openGraph?.siteName, `${name} openGraph.siteName`).toBe('ToyotaWaits');
    }
  });

  it('renders /delivery-prep, /tires, /winter-prep, and /faq without Toyota Canada or amazon.ca leaks in US mode', async () => {
    const pages = [
      { name: '/delivery-prep', element: await DeliveryPrepPage() },
      { name: '/tires', element: await TiresPage() },
      { name: '/winter-prep', element: await WinterPrepPage() },
      { name: '/faq', element: await FAQPage() },
    ];

    for (const { name, element } of pages) {
      const { container, unmount } = render(element);
      const text = container.textContent || '';
      expect(text, `${name} should not contain Toyota Canada`).not.toMatch(/Toyota Canada/i);
      expect(text, `${name} should not contain toyotawaits.ca`).not.toMatch(/toyotawaits\.ca/i);
      expect(text, `${name} should not contain amazon.ca`).not.toMatch(/amazon\.ca/i);

      const amazonLinks = Array.from(container.querySelectorAll('a[href]')).filter((a) =>
        (a.getAttribute('href') || '').includes('amazon.')
      );
      for (const link of amazonLinks) {
        const href = link.getAttribute('href') || '';
        expect(href, `${name} affiliate link ${href}`).toContain('amazon.com');
        expect(href, `${name} affiliate link ${href}`).toContain('tag=toyotawaits07-20');
      }
      unmount();
    }
  });
});
