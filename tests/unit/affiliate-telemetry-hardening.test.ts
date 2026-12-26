import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';

const { mockTrack, mockInsert, mockFrom, mockSingle } = vi.hoisted(() => {
  const mockSingle = vi.fn().mockResolvedValue({
    data: { id: 'click-uuid-1' },
    error: null,
  });
  const mockInsert = vi.fn().mockReturnValue({
    select: vi.fn().mockReturnValue({
      single: mockSingle,
    }),
    then: vi.fn((cb?: () => void) => {
      if (cb) cb();
      return Promise.resolve({ data: null, error: null });
    }),
  });
  const mockFrom = vi.fn().mockReturnValue({
    insert: mockInsert,
  });
  return {
    mockTrack: vi.fn(),
    mockInsert,
    mockFrom,
    mockSingle,
  };
});

vi.mock('@vercel/analytics', () => ({
  track: mockTrack,
}));

vi.mock('@/lib/supabase/server', () => ({
  createServerClient: () => ({
    from: mockFrom,
  }),
}));

import { GET as outGet } from '@/app/out/[slug]/route';
import { POST as telemetryPost } from '@/app/api/telemetry/affiliate-click/route';
import {
  ADMIN_OPT_OUT_KEY,
  resetMapleTorqueClickCooldown,
  trackMapleTorqueGearClick,
} from '@/lib/analytics';
import {
  resetAffiliateClickCooldown,
  trackAffiliateClick,
  trackCrossShopClick,
} from '@/lib/gear/telemetry';
import {
  isBotUserAgent,
  isLikelyBotOrPrefetch,
  isPrefetchOrPreviewRequest,
  resetServerAffiliateClickCache,
  shouldSkipAffiliateTelemetry,
} from '@/lib/gear/telemetry-server';

describe('Affiliate Telemetry Hardening (Bot/Prefetch Filtering & Deduplication)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetMapleTorqueClickCooldown();
    resetAffiliateClickCooldown();
    resetServerAffiliateClickCache();
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  describe('1. Server-side Bot & Prefetch Filtering (/out/[slug] & API)', () => {
    it.each([
      'Googlebot/2.1 (+http://www.google.com/bot.html)',
      'Mozilla/5.0 (compatible; Bingbot/2.0; +http://www.bing.com/bingbot.htm)',
      'Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)',
      'Twitterbot/1.0',
      'Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)',
      'WhatsApp/2.23.20.0 A',
      'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 HeadlessChrome/120.0.0.0 Safari/537.36',
      'curl/8.4.0',
      'Wget/1.21.4',
      'CustomCrawler/1.0',
      'MySpider/0.1',
      'LinkPreviewFetcher/1.0',
      'Mozilla/5.0 (compatible; Yahoo! Slurp; http://help.yahoo.com/help/us/ysearch/slurp)',
      'com.apple.iMessage/1.0',
      'TelegramBot (like TwitterBot)',
      'LinkedInBot/1.0 (compatible; Mozilla/5.0; Apache-HttpClient +http://www.linkedin.com)',
      'Mozilla/5.0 (X11; Linux x86_64) Chrome/120.0.0.0 Chrome-Lighthouse',
      'Pingdom.com_bot_version_1.4',
      'UptimeRobot/2.0',
      '',
    ])('identifies bot User-Agent %s and skips /out/[slug] telemetry insert', async (ua) => {
      if (ua) {
        expect(isBotUserAgent(ua)).toBe(true);
      }

      const slug = 'muslogy-rav4';
      const req = new NextRequest(`https://www.toyotawaits.ca/out/${slug}?model=rav4`, {
        headers: ua ? { 'user-agent': ua } : {},
      });

      expect(isLikelyBotOrPrefetch(req.headers)).toBe(true);

      const res = await outGet(req, { params: Promise.resolve({ slug }) });
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toBe(
        'https://muslogy.net/discount/Toyotawaits?redirect=/products/muslogy-center-console-organizer-for-2026-toyota-rav4-accessories-black&rs_ref=3f6lkniA'
      );
      expect(mockInsert).not.toHaveBeenCalled();
    });

    it.each([
      {
        label: 'iOS Safari',
        ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
      },
      {
        label: 'Desktop Chrome',
        ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
    ])('returns HTTP 307 and logs telemetry_affiliate_clicks for normal browser ($label)', async ({ ua }) => {
      const slug = 'muslogy-rav4';
      const req = new NextRequest(`https://www.toyotawaits.ca/out/${slug}?model=rav4`, {
        headers: { 'user-agent': ua },
      });

      expect(isLikelyBotOrPrefetch(req.headers)).toBe(false);

      const res = await outGet(req, { params: Promise.resolve({ slug }) });
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toBe(
        'https://muslogy.net/discount/Toyotawaits?redirect=/products/muslogy-center-console-organizer-for-2026-toyota-rav4-accessories-black&rs_ref=3f6lkniA'
      );
      expect(mockFrom).toHaveBeenCalledWith('telemetry_affiliate_clicks');
      expect(mockInsert).toHaveBeenCalledTimes(1);
      expect(mockInsert).toHaveBeenCalledWith({
        accessory_id: 'muslogy-rav4',
        placement: 'while_you_wait',
        model_context: 'rav4',
        target_url:
          'https://muslogy.net/discount/Toyotawaits?redirect=/products/muslogy-center-console-organizer-for-2026-toyota-rav4-accessories-black&rs_ref=3f6lkniA',
      });
    });

    it('rejects sec-purpose: prefetch, purpose: preview, and x-moz: prefetch on /out/[slug] while still redirecting', async () => {
      const slug = 'mapletorque-rav4-hybrid-liners';

      const prefetchReq = new NextRequest(`https://www.toyotawaits.ca/out/${slug}`, {
        headers: {
          'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0',
          'sec-purpose': 'prefetch',
        },
      });
      const res1 = await outGet(prefetchReq, { params: Promise.resolve({ slug }) });
      expect(res1.status).toBe(307);
      expect(mockInsert).not.toHaveBeenCalled();

      const previewReq = new NextRequest(`https://www.toyotawaits.ca/out/${slug}`, {
        headers: {
          'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
          purpose: 'preview',
        },
      });
      const res2 = await outGet(previewReq, { params: Promise.resolve({ slug }) });
      expect(res2.status).toBe(307);
      expect(mockInsert).not.toHaveBeenCalled();

      const mozReq = new NextRequest(`https://www.toyotawaits.ca/out/${slug}`, {
        headers: {
          'user-agent': 'Mozilla/5.0 (X11; Linux x86_64; rv:130.0) Gecko/20100101 Firefox/130.0',
          'x-moz': 'prefetch',
        },
      });
      expect(isPrefetchOrPreviewRequest(mozReq.headers)).toBe(true);
      const res3 = await outGet(mozReq, { params: Promise.resolve({ slug }) });
      expect(res3.status).toBe(307);
      expect(mockInsert).not.toHaveBeenCalled();
    });

    it('ignores HEAD and OPTIONS methods', () => {
      const headers = new Headers({
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0',
      });

      expect(shouldSkipAffiliateTelemetry({ method: 'HEAD', headers }, ['GET'])).toEqual({
        skip: true,
        reason: 'disallowed_method',
      });
      expect(shouldSkipAffiliateTelemetry({ method: 'OPTIONS', headers }, ['GET', 'POST'])).toEqual({
        skip: true,
        reason: 'disallowed_method',
      });
      expect(shouldSkipAffiliateTelemetry({ method: 'GET', headers }, ['GET'])).toEqual({
        skip: false,
      });
    });

    it('skips Supabase insert in POST /api/telemetry/affiliate-click for bots, prefetches, and 3s duplicates', async () => {
      const botReq = new NextRequest('http://localhost:3000/api/telemetry/affiliate-click', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-agent': 'Slackbot-LinkExpanding 1.0',
        },
        body: JSON.stringify({
          accessory_id: 'mapletorque-rav4-hybrid-liners',
          placement: 'inventory_feed',
          target_url: '/out/mapletorque-rav4-hybrid-liners',
        }),
      });
      const botRes = await telemetryPost(botReq);
      expect(botRes.status).toBe(200);
      expect(await botRes.json()).toMatchObject({ success: true, ignored: true, reason: 'bot_user_agent' });
      expect(mockInsert).not.toHaveBeenCalled();

      const prefetchReq = new NextRequest('http://localhost:3000/api/telemetry/affiliate-click', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'sec-purpose': 'prefetch',
        },
        body: JSON.stringify({
          accessory_id: 'mapletorque-rav4-hybrid-liners',
          placement: 'inventory_feed',
          target_url: '/out/mapletorque-rav4-hybrid-liners',
        }),
      });
      const prefetchRes = await telemetryPost(prefetchReq);
      expect(prefetchRes.status).toBe(200);
      expect(await prefetchRes.json()).toMatchObject({
        success: true,
        ignored: true,
        reason: 'prefetch_or_preview',
      });
      expect(mockInsert).not.toHaveBeenCalled();

      // Valid human click followed by rapid duplicate within 3s from same IP/UA
      const makeHumanReq = () =>
        new NextRequest('http://localhost:3000/api/telemetry/affiliate-click', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-forwarded-for': '203.0.113.42',
            'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15',
          },
          body: JSON.stringify({
            accessory_id: 'mapletorque-rav4-hybrid-liners',
            placement: 'inventory_feed',
            target_url: '/out/mapletorque-rav4-hybrid-liners',
          }),
        });

      const firstRes = await telemetryPost(makeHumanReq());
      expect(firstRes.status).toBe(200);
      expect(mockInsert).toHaveBeenCalledTimes(1);

      const dupRes = await telemetryPost(makeHumanReq());
      expect(dupRes.status).toBe(200);
      expect(await dupRes.json()).toMatchObject({
        success: true,
        ignored: true,
        deduplicated: true,
      });
      expect(mockInsert).toHaveBeenCalledTimes(1);
    });
  });

  describe('2. Client-side 2-Second Deduplication & tw_admin_opt_out', () => {
    it('deduplicates rapid trackAffiliateClick fires within 2000ms for the same accessory_id + placement', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-12-18T12:00:00.000Z'));

      const sendBeaconMock = vi.fn().mockReturnValue(true);
      Object.defineProperty(navigator, 'sendBeacon', {
        value: sendBeaconMock,
        configurable: true,
      });

      const payload = {
        accessory_id: 'mapletorque-rav4-hybrid-liners',
        placement: 'inventory_feed',
        model_context: 'rav4',
        target_url: '/out/mapletorque-rav4-hybrid-liners',
      };

      trackAffiliateClick(payload);
      expect(sendBeaconMock).toHaveBeenCalledTimes(1);

      // 49ms later — same accessory_id + placement must be ignored
      vi.advanceTimersByTime(49);
      trackAffiliateClick(payload);
      expect(sendBeaconMock).toHaveBeenCalledTimes(1);

      // Different placement on same accessory_id should still fire
      trackAffiliateClick({ ...payload, placement: 'while_you_wait' });
      expect(sendBeaconMock).toHaveBeenCalledTimes(2);

      // After 2000ms cooldown expires, original placement can fire again
      vi.advanceTimersByTime(2000);
      trackAffiliateClick(payload);
      expect(sendBeaconMock).toHaveBeenCalledTimes(3);
    });

    it('deduplicates rapid trackMapleTorqueGearClick fires within 2000ms', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-12-18T12:00:00.000Z'));

      trackMapleTorqueGearClick({
        accessoryId: 'mapletorque-rav4-hybrid-liners',
        model: 'rav4',
        placement: 'while_you_wait',
      });
      expect(mockTrack).toHaveBeenCalledTimes(2); // affiliate_gear_clicked + sponsored_retailer_clicked

      vi.advanceTimersByTime(67);
      trackMapleTorqueGearClick({
        accessoryId: 'mapletorque-rav4-hybrid-liners',
        model: 'rav4',
        placement: 'while_you_wait',
      });
      expect(mockTrack).toHaveBeenCalledTimes(2);

      vi.advanceTimersByTime(2000);
      trackMapleTorqueGearClick({
        accessoryId: 'mapletorque-rav4-hybrid-liners',
        model: 'rav4',
        placement: 'while_you_wait',
      });
      expect(mockTrack).toHaveBeenCalledTimes(4);
    });

    it('skips trackAffiliateClick, trackCrossShopClick, and trackMapleTorqueGearClick when tw_admin_opt_out is true', () => {
      const sendBeaconMock = vi.fn().mockReturnValue(true);
      Object.defineProperty(navigator, 'sendBeacon', {
        value: sendBeaconMock,
        configurable: true,
      });

      window.localStorage.setItem(ADMIN_OPT_OUT_KEY, 'true');

      trackAffiliateClick({
        accessory_id: 'mapletorque-rav4-hybrid-liners',
        placement: 'inventory_feed',
        target_url: '/out/mapletorque-rav4-hybrid-liners',
      });
      trackCrossShopClick('rav4', 'sienna');
      trackMapleTorqueGearClick({
        accessoryId: 'mapletorque-rav4-hybrid-liners',
        model: 'rav4',
        placement: 'while_you_wait',
      });

      expect(sendBeaconMock).not.toHaveBeenCalled();
      expect(mockTrack).not.toHaveBeenCalled();
    });
  });
});
