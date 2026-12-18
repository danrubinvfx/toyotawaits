/**
 * src/lib/gear/telemetry.ts
 *
 * Lightweight client-side telemetry tracking for outbound affiliate link clicks.
 * Uses navigator.sendBeacon where available for non-blocking beacon delivery,
 * falling back to fire-and-forget fetch with keepalive.
 */

import {
  CLIENT_CLICK_COOLDOWN_MS,
  isAnalyticsOptedOut,
  isDuplicateClientClick,
} from '@/lib/analytics';

export interface AffiliateClickEvent {
  accessory_id: string;
  placement: 'inventory_feed' | 'submission_modal' | 'donation_toast' | 'guide_rav4_mods' | 'while_you_wait' | string;
  model_context?: string | null;
  target_url: string;
}

const affiliateClickTimestamps = new Map<string, number>();

export function resetAffiliateClickCooldown(): void {
  affiliateClickTimestamps.clear();
}

export function trackAffiliateClick(payload: AffiliateClickEvent): void {
  if (typeof window === 'undefined') return;
  if (isAnalyticsOptedOut()) return;

  const dedupKey = `${payload.accessory_id}:${payload.placement}`;
  if (isDuplicateClientClick(affiliateClickTimestamps, dedupKey, CLIENT_CLICK_COOLDOWN_MS)) {
    return;
  }

  const endpoint = '/api/telemetry/affiliate-click';
  const serialized = JSON.stringify(payload);

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([serialized], { type: 'application/json' });
      const sent = navigator.sendBeacon(endpoint, blob);
      if (sent) return;
    }
  } catch {
    // Fall back to fetch below
  }

  try {
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: serialized,
      keepalive: true,
    }).catch(() => {
      // Silently swallow network errors during telemetry delivery
    });
  } catch {
    // Silently ignore
  }
}

export interface CrossShopClickEvent {
  source_model: string;
  target_model: string;
  timestamp?: string;
}

export function trackCrossShopClick(sourceModel: string, targetModel: string): void {
  if (typeof window === 'undefined') return;
  if (isAnalyticsOptedOut()) return;

  const endpoint = '/api/telemetry/cross-shop-click';
  const payload: CrossShopClickEvent = {
    source_model: sourceModel,
    target_model: targetModel,
    timestamp: new Date().toISOString(),
  };
  const serialized = JSON.stringify(payload);

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([serialized], { type: 'application/json' });
      const sent = navigator.sendBeacon(endpoint, blob);
      if (sent) return;
    }
  } catch {
    // Fall back to fetch below
  }

  try {
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: serialized,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Silently ignore
  }
}
