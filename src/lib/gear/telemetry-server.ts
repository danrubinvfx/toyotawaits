import { createHash } from 'node:crypto';

/**
 * Matches common search crawlers, link-preview fetchers, and headless/CLI clients
 * that should not be recorded as genuine human affiliate clicks.
 */
export const BOT_USER_AGENT_REGEX =
  /(bot|crawl|spider|slurp|facebookexternalhit|whatsapp|imessage|twitterbot|slackbot|discordbot|telegrambot|linkedinbot|preview|curl|wget|headless|lighthouse|pingdom|uptimerobot)/i;

const DEFAULT_SERVER_DEDUP_WINDOW_MS = 3000;
const MAX_CACHE_ENTRIES = 1000;
const recentServerClicks = new Map<string, number>();

export function isBotUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent) {
    return false;
  }
  return BOT_USER_AGENT_REGEX.test(userAgent);
}

export function isPrefetchOrPreviewRequest(headers: Headers): boolean {
  const secPurpose = (headers.get('sec-purpose') || '').toLowerCase();
  const purpose = (headers.get('purpose') || '').toLowerCase();
  const xMoz = (headers.get('x-moz') || '').trim().toLowerCase();

  return (
    secPurpose.includes('prefetch') ||
    secPurpose.includes('preview') ||
    purpose.includes('prefetch') ||
    purpose.includes('preview') ||
    xMoz === 'prefetch'
  );
}

export function isLikelyBotOrPrefetch(headers: Headers): boolean {
  const userAgent = headers.get('user-agent');
  if (!userAgent || userAgent.trim() === '') {
    return true;
  }
  return isPrefetchOrPreviewRequest(headers) || isBotUserAgent(userAgent);
}

export function shouldSkipAffiliateTelemetry(
  request: { method?: string; headers: Headers },
  allowedMethods: string[] = ['GET', 'POST']
): { skip: boolean; reason?: 'disallowed_method' | 'prefetch_or_preview' | 'bot_user_agent' } {
  const method = (request.method || 'GET').toUpperCase();
  if (method === 'HEAD' || method === 'OPTIONS' || !allowedMethods.includes(method)) {
    return { skip: true, reason: 'disallowed_method' };
  }

  if (isPrefetchOrPreviewRequest(request.headers)) {
    return { skip: true, reason: 'prefetch_or_preview' };
  }

  if (isBotUserAgent(request.headers.get('user-agent'))) {
    return { skip: true, reason: 'bot_user_agent' };
  }

  return { skip: false };
}

function getClientFingerprint(headers: Headers): string {
  const forwardedFor = headers.get('x-forwarded-for') || '';
  const ip = forwardedFor.split(',')[0]?.trim() || headers.get('x-real-ip') || 'unknown';
  const userAgent = headers.get('user-agent') || 'unknown';
  return createHash('sha256').update(`${ip}|${userAgent}`).digest('hex').slice(0, 16);
}

export function isDuplicateServerAffiliateClick(
  headers: Headers,
  accessoryId: string,
  placement: string,
  windowMs: number = DEFAULT_SERVER_DEDUP_WINDOW_MS
): boolean {
  const now = Date.now();

  if (recentServerClicks.size > MAX_CACHE_ENTRIES) {
    for (const [key, timestamp] of recentServerClicks.entries()) {
      if (now - timestamp >= windowMs) {
        recentServerClicks.delete(key);
      }
    }
  }

  const fingerprint = getClientFingerprint(headers);
  const key = `${accessoryId}:${placement}:${fingerprint}`;
  const lastSeen = recentServerClicks.get(key);

  if (lastSeen !== undefined && now - lastSeen < windowMs) {
    return true;
  }

  recentServerClicks.set(key, now);
  return false;
}

export function resetServerAffiliateClickCache(): void {
  recentServerClicks.clear();
}
