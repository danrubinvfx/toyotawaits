import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { NewsletterSignup } from '@/components/newsletter/NewsletterSignup';
import { NewsletterHeaderPill } from '@/components/newsletter/NewsletterHeaderPill';
import { NewsletterToast } from '@/components/newsletter/NewsletterToast';
import {
  NewsletterFloatingPill,
  NEWSLETTER_PILL_DISMISSED_KEY,
} from '@/components/newsletter/NewsletterFloatingPill';
import {
  formatGearTitle,
  generateWeeklyPipelineBriefEmail,
  getWeeklyGearPicks,
} from '@/emails/WeeklyPipelineBriefEmail';
import { POST as subscribePost } from '@/app/api/newsletter/subscribe/route';
import { GET as verifyGet } from '@/app/api/newsletter/verify/route';
import { GET as unsubscribeGet } from '@/app/api/newsletter/unsubscribe/route';

describe('Weekly Pipeline Brief Newsletter', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  describe('<NewsletterSignup /> component', () => {
    it('renders dark charcoal/amber card with required micro-disclaimer and button', () => {
      render(<NewsletterSignup />);
      expect(screen.getByText('The ToyotaWaits Weekly Pipeline Brief')).toBeInTheDocument();
      expect(
        screen.getByText(
          /1 email every Monday\. Wait-time shifts, fresh lot sightings & gear deals\. 1-click unsubscribe anytime\./i
        )
      ).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Join Weekly Brief/i })).toBeInTheDocument();
    });

    it('validates email client-side and submits valid email to /api/newsletter/subscribe', async () => {
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          message: 'Check your inbox to confirm your Weekly Pipeline Brief subscription.',
        }),
      });
      global.fetch = fetchMock as unknown as typeof fetch;

      render(<NewsletterSignup />);
      const input = screen.getByTestId('newsletter-email-input');
      const btn = screen.getByTestId('newsletter-submit-btn');

      fireEvent.change(input, { target: { value: 'invalid-email' } });
      fireEvent.click(btn);
      expect(screen.getByRole('alert')).toHaveTextContent(/valid email/i);
      expect(fetchMock).not.toHaveBeenCalled();

      fireEvent.change(input, { target: { value: 'driver@example.ca' } });
      fireEvent.click(btn);

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          '/api/newsletter/subscribe',
          expect.objectContaining({
            method: 'POST',
            body: JSON.stringify({ email: 'driver@example.ca', country: 'CA' }),
          })
        );
      });

      expect(await screen.findByRole('status')).toHaveTextContent(/Check your inbox/i);
    });
  });

  describe('<NewsletterHeaderPill /> and <NewsletterToast />', () => {
    it('NewsletterHeaderPill renders Weekly Brief pill linking to /#newsletter-signup', () => {
      render(<NewsletterHeaderPill />);
      const pill = screen.getByTestId('newsletter-header-pill');
      expect(pill).toHaveAttribute('href', '/#newsletter-signup');
      expect(pill).toHaveTextContent(/Weekly Brief/i);
    });

    it('NewsletterToast validates email, submits to /api/newsletter/subscribe, and dismisses', async () => {
      const onDismiss = vi.fn();
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, message: 'Check your inbox!' }),
      });
      global.fetch = fetchMock as unknown as typeof fetch;

      render(<NewsletterToast isOpen onDismiss={onDismiss} />);
      fireEvent.change(screen.getByTestId('newsletter-toast-email'), {
        target: { value: 'toast@example.ca' },
      });
      fireEvent.click(screen.getByTestId('newsletter-toast-submit'));

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          '/api/newsletter/subscribe',
          expect.objectContaining({
            method: 'POST',
            body: JSON.stringify({ email: 'toast@example.ca', country: 'CA' }),
          })
        );
      });

      expect(await screen.findByTestId('newsletter-toast-feedback')).toHaveTextContent(/Check your inbox/i);
      fireEvent.click(screen.getByTestId('newsletter-toast-dismiss'));
      expect(onDismiss).toHaveBeenCalledTimes(1);
    });

    it('NewsletterToast uses bottom-20 on mobile to clear the bottom navigation dock', () => {
      render(<NewsletterToast isOpen onDismiss={vi.fn()} />);
      const toast = screen.getByTestId('newsletter-toast');
      expect(toast.className).toContain('bottom-20');
      expect(toast.className).toContain('md:bottom-4');
    });

    it('NewsletterHeaderPill includes compact mobile Brief label alongside Weekly Brief', () => {
      render(<NewsletterHeaderPill />);
      const pill = screen.getByTestId('newsletter-header-pill');
      expect(pill).toHaveTextContent(/📧 Brief/i);
      expect(pill).toHaveTextContent(/📧 Weekly Brief/i);
    });
  });

  describe('<NewsletterFloatingPill />', () => {
    it('renders floating pill above bottom dock, opens modal with NewsletterSignup, and closes on close button', () => {
      render(<NewsletterFloatingPill />);

      const pill = screen.getByTestId('newsletter-floating-pill');
      expect(pill).toBeInTheDocument();
      expect(pill.className).toContain('bottom-20');
      expect(pill.className).toContain('right-4');
      expect(pill.className).toContain('z-40');
      expect(pill.className).toContain('md:hidden');

      const trigger = screen.getByTestId('newsletter-floating-pill-trigger');
      expect(trigger).toHaveTextContent(/📧 Weekly Brief/i);

      expect(screen.queryByTestId('newsletter-floating-modal')).not.toBeInTheDocument();

      fireEvent.click(trigger);
      expect(screen.getByTestId('newsletter-floating-modal')).toBeInTheDocument();
      expect(screen.getByTestId('newsletter-signup')).toBeInTheDocument();

      fireEvent.click(screen.getByTestId('newsletter-floating-modal-close'));
      expect(screen.queryByTestId('newsletter-floating-modal')).not.toBeInTheDocument();
    });

    it('dismisses floating pill and persists 14-day cooldown in localStorage', () => {
      render(<NewsletterFloatingPill />);

      const dismissBtn = screen.getByTestId('newsletter-floating-pill-dismiss');
      fireEvent.click(dismissBtn);

      expect(screen.queryByTestId('newsletter-floating-pill')).not.toBeInTheDocument();
      const storedTs = Number(window.localStorage.getItem(NEWSLETTER_PILL_DISMISSED_KEY));
      expect(storedTs).toBeGreaterThan(0);
    });

    it('stays hidden within 14-day cooldown and re-appears after 14 days', () => {
      const threeDaysAgo = Date.now() - 3 * 24 * 60 * 60 * 1000;
      window.localStorage.setItem(NEWSLETTER_PILL_DISMISSED_KEY, String(threeDaysAgo));

      const { unmount } = render(<NewsletterFloatingPill />);
      expect(screen.queryByTestId('newsletter-floating-pill')).not.toBeInTheDocument();
      unmount();

      const fifteenDaysAgo = Date.now() - 15 * 24 * 60 * 60 * 1000;
      window.localStorage.setItem(NEWSLETTER_PILL_DISMISSED_KEY, String(fifteenDaysAgo));

      render(<NewsletterFloatingPill />);
      expect(screen.getByTestId('newsletter-floating-pill')).toBeInTheDocument();
    });
  });

  describe('Newsletter API Routes', () => {
    it('POST /api/newsletter/subscribe rejects invalid email and invalid country', async () => {
      const badEmailReq = new Request('http://localhost:3000/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'bad', country: 'CA' }),
      });
      const badEmailRes = await subscribePost(badEmailReq);
      expect(badEmailRes.status).toBe(400);

      const badCountryReq = new Request('http://localhost:3000/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'driver@example.com', country: 'UK' }),
      });
      const badCountryRes = await subscribePost(badCountryReq);
      expect(badCountryRes.status).toBe(400);
    });

    it('POST /api/newsletter/subscribe succeeds for valid CA/US payload', async () => {
      const req = new Request('http://localhost:3000/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'buyer@example.ca', country: 'CA' }),
      });
      const res = await subscribePost(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
    });

    it('GET /api/newsletter/verify requires token and redirects when present', async () => {
      const missingRes = await verifyGet(new Request('http://localhost:3000/api/newsletter/verify'));
      expect(missingRes.status).toBe(400);

      const validRes = await verifyGet(
        new Request('http://localhost:3000/api/newsletter/verify?token=abc123')
      );
      expect(validRes.status).toBe(302);
      expect(validRes.headers.get('location')).toContain('/?newsletter=verified');
    });

    it('GET /api/newsletter/unsubscribe requires token and redirects when present', async () => {
      const missingRes = await unsubscribeGet(
        new Request('http://localhost:3000/api/newsletter/unsubscribe')
      );
      expect(missingRes.status).toBe(400);

      const validRes = await unsubscribeGet(
        new Request('http://localhost:3000/api/newsletter/unsubscribe?token=unsub123')
      );
      expect(validRes.status).toBe(302);
      expect(validRes.headers.get('location')).toContain('/?newsletter=unsubscribed');
    });
  });

  describe('WeeklyPipelineBriefEmail generator', () => {
    it('ranks Top 10 gear by 30-day click telemetry and localizes CA vs US affiliate URLs', () => {
      const clickCounts = {
        'muslogy-rav4-organizer': 142,
        'noco-genius5': 95,
      };
      const caPicks = getWeeklyGearPicks('CA', new Date('2026-11-23T16:00:00Z'), clickCounts);
      const usPicks = getWeeklyGearPicks('US', new Date('2026-11-23T16:00:00Z'), clickCounts);

      expect(caPicks).toHaveLength(10);
      expect(usPicks).toHaveLength(10);
      expect(caPicks[0].id).toBe('muslogy-rav4-organizer');
      expect(caPicks[0].rank).toBe(1);
      expect(caPicks[0].discountCode).toBe('Toyotawaits');

      const amazonCaItem = caPicks.find((p) => p.url.includes('amazon.ca'));
      const amazonUsItem = usPicks.find((p) => p.url.includes('amazon.com'));
      expect(amazonCaItem?.url).toContain('tag=toyotawaits-20');
      expect(amazonUsItem?.url).toContain('tag=toyotawaits07-20');
    });

    it('generates CA and US localized HTML + text with Top 10 ranked gear, CASL footer, and affiliate tags', () => {
      const caPicks = getWeeklyGearPicks('CA', new Date('2026-11-23T16:00:00Z'), {
        'muslogy-rav4-organizer': 200,
      });
      const caEmail = generateWeeklyPipelineBriefEmail({
        country: 'CA',
        unsubscribeToken: 'unsub-ca-123',
        waitTimeMovers: [
          { modelName: 'RAV4 Hybrid', modelSlug: 'rav4-hybrid', medianWaitDays: 145, sampleCount: 12 },
        ],
        freshLotSightingsCount: 18,
        deliveryPulse: [{ modelName: 'Sienna', regionCode: 'BC', waitDays: 390 }],
        gearPicks: caPicks,
        currentDate: new Date('2026-11-23T16:00:00Z'),
      });

      expect(caEmail.subject).toContain('Canada');
      expect(caEmail.html).toContain('RAV4 Hybrid');
      expect(caEmail.html).toContain('https://www.toyotawaits.ca/wait-times/rav4-hybrid');
      expect(caEmail.html).toContain('https://www.toyotawaits.ca/inventory');
      expect(caEmail.html).toContain('4. Top 10 Most Popular Gear This Week');
      expect(caEmail.html).toContain('🔥 #1 Most Popular');
      expect(caEmail.html).toContain('Code: Toyotawaits');
      expect(caEmail.html).toContain('#10');
      expect(caEmail.html).toContain('Burnaby, BC, Canada');
      expect(caEmail.html).toContain('hello@toyotawaits.ca');
      expect(caEmail.html).toContain('As an Amazon Associate, ToyotaWaits earns from qualifying purchases.');
      expect(caEmail.html).toContain(
        'https://www.toyotawaits.ca/api/newsletter/unsubscribe?token=unsub-ca-123'
      );
      expect(caEmail.text).toContain('4. TOP 10 MOST POPULAR GEAR THIS WEEK');
      expect(caEmail.text).toContain('#1 ');
      expect(caEmail.text).toContain('#10 ');
      expect(caEmail.text).toContain('1-Click Unsubscribe');

      const usEmail = generateWeeklyPipelineBriefEmail({
        country: 'US',
        unsubscribeToken: 'unsub-us-456',
        waitTimeMovers: [],
        freshLotSightingsCount: 9,
        deliveryPulse: [],
        currentDate: new Date('2026-11-23T16:00:00Z'),
      });

      expect(usEmail.subject).toContain('United States');
      expect(usEmail.html).toContain('tag=toyotawaits07-20');
      expect(usEmail.html).toContain(
        'https://www.toyotawaits.com/api/newsletter/unsubscribe?token=unsub-us-456'
      );
    });

    it('strips duplicate leading brand prefixes and renders 56x56 absolute product thumbnails', () => {
      expect(formatGearTitle('Muslogy Padded Console Cover', 'Muslogy')).toBe(
        'Muslogy Padded Console Cover'
      );
      expect(formatGearTitle('Muslogy Muslogy Padded Console Cover')).toBe(
        'Muslogy Padded Console Cover'
      );

      const picks = getWeeklyGearPicks('CA', new Date('2026-11-30T16:00:00Z'));
      for (const pick of picks) {
        expect(pick.title).not.toMatch(/\bMuslogy\s+Muslogy\b/i);
      }

      const email = generateWeeklyPipelineBriefEmail({
        country: 'CA',
        unsubscribeToken: 'unsub-thumb-1',
        waitTimeMovers: [],
        freshLotSightingsCount: 4,
        deliveryPulse: [],
        gearPicks: [
          {
            id: 'test-thumb',
            rank: 1,
            title: 'Muslogy Muslogy Console Cover',
            description: 'Custom fit cover.',
            imageUrl: '/images/gear/muslogy-cover.webp',
            url: 'https://www.toyotawaits.ca/out/muslogy-rav4',
          },
        ],
        currentDate: new Date('2026-11-30T16:00:00Z'),
      });

      expect(email.html).not.toContain('Muslogy Muslogy');
      expect(email.html).toContain('Muslogy Console Cover');
      expect(email.html).toContain('https://www.toyotawaits.ca/images/gear/muslogy-cover.webp');
      expect(email.html).toContain('width="56" height="56"');
    });

    it('caps any single category (e.g. Audio & Electronics) to at most 2 items in Top 10 gear', () => {
      const audioFloodClicks = {
        'beatsonic-rav4-amp': 500,
        'kicker-rav4-674-front-door': 450,
        'kicker-rav4-350-dash': 400,
        'kicker-rav4-674-rear-door': 350,
      };
      const picks = getWeeklyGearPicks('CA', new Date('2026-11-30T16:00:00Z'), audioFloodClicks);
      expect(picks).toHaveLength(10);

      const audioCount = picks.filter(
        (p) => (p.category || '').toLowerCase() === 'audio & electronics'
      ).length;
      expect(audioCount).toBeLessThanOrEqual(2);
    });

    it('uses singular/plural report labels, renders 4 wait-time cards, lot breakdown, 3 pulse items, and 2027 news', () => {
      const email = generateWeeklyPipelineBriefEmail({
        country: 'CA',
        unsubscribeToken: 'unsub-plural-1',
        waitTimeMovers: [
          { modelName: 'RAV4', modelSlug: 'rav4', medianWaitDays: 140, sampleCount: 1 },
          { modelName: 'Sienna', modelSlug: 'sienna', medianWaitDays: 360, sampleCount: 2 },
          { modelName: 'Grand Highlander', modelSlug: 'grand-highlander', medianWaitDays: 185, sampleCount: 4 },
          { modelName: 'Corolla Cross', modelSlug: 'corolla-cross', medianWaitDays: 110, sampleCount: 3 },
        ],
        freshLotSightingsCount: 19,
        freshLotSightingsBreakdown: [
          { modelName: 'RAV4', count: 11 },
          { modelName: 'Sienna', count: 5 },
          { modelName: 'Grand Highlander', count: 3 },
        ],
        deliveryPulse: [
          { modelName: 'RAV4', regionCode: 'ON', waitDays: 135 },
          { modelName: 'Sienna', regionCode: 'BC', waitDays: 380 },
          { modelName: 'Grand Highlander', regionCode: 'AB', waitDays: 190 },
        ],
        newsHeadlines: [
          {
            headline: '2027 RAV4 Hybrid Allocation & Pricing Outlook',
            url: '/guides/rav4-2026-vs-2027',
            category: 'MODEL_YEAR',
          },
          {
            headline: 'Sienna Hybrid Plant Supply Update',
            url: '/guides/sienna-2026-vs-2027',
            category: 'SUPPLY',
          },
        ],
        currentDate: new Date('2026-11-30T16:00:00Z'),
      });

      expect(email.html).toContain('1 report');
      expect(email.html).not.toContain('1 reports');
      expect(email.html).toContain('2 reports');
      expect(email.text).toContain('(1 report)');
      expect(email.text).toContain('(2 reports)');

      expect(email.html).toContain('/wait-times/corolla-cross');
      expect(email.html).toContain('RAV4: <span style="color: #fbbf24;">11</span>');
      expect(email.html).toContain('Sienna: <span style="color: #fbbf24;">5</span>');
      expect(email.html).toContain('Grand Highlander: <span style="color: #fbbf24;">3</span>');

      expect(email.html).toContain('Latest 2027 Model-Year &amp; Supply Updates');
      expect(email.html).toContain('https://www.toyotawaits.ca/guides/rav4-2026-vs-2027');
      expect(email.html).toContain('Grand Highlander</strong> delivered in <strong>AB</strong>');
    });
  });
});
