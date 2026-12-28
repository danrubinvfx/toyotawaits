'use client';

import { useSyncExternalStore } from 'react';
import Script from 'next/script';

const GA4_ID_REGEX = /^G-[A-Z0-9]+$/i;

export function isGaOptedOut(): boolean {
  if (typeof window === 'undefined') {
    return true;
  }

  try {
    if (
      window.localStorage.getItem('tw_admin_opt_out') === 'true' ||
      window.localStorage.getItem('tw_ignore_analytics') === 'true'
    ) {
      return true;
    }
  } catch {
    // Storage blocked (privacy mode / sandboxed iframe): continue to cookie check.
  }

  try {
    if (document.cookie.includes('tw_admin_opt_out=true')) {
      return true;
    }
  } catch {
    // Cookie access blocked: treat as not opted out.
  }

  return false;
}

export function resolveGa4MeasurementId(hostname: string): string | null {
  const normalizedHost = hostname.trim().toLowerCase();
  const US_GA4_ID = process.env.NEXT_PUBLIC_GA4_ID_US || 'G-HH7LQE0K9R';
  const CA_GA4_ID = process.env.NEXT_PUBLIC_GA4_ID_CA || 'G-XGP9RNS78S';

  let rawId: string;
  if (normalizedHost.endsWith('toyotawaits.com')) {
    rawId = US_GA4_ID;
  } else if (normalizedHost.endsWith('toyotawaits.ca')) {
    rawId = CA_GA4_ID;
  } else {
    return null;
  }

  const trimmed = rawId.trim();
  return GA4_ID_REGEX.test(trimmed) ? trimmed : null;
}

function readClientGaId(): string | null {
  if (process.env.NODE_ENV !== 'production') {
    return null;
  }

  if (isGaOptedOut()) {
    return null;
  }

  return resolveGa4MeasurementId(window.location.hostname);
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('storage', onChange);
  return () => window.removeEventListener('storage', onChange);
}

/**
 * Lightweight, host-aware Google Analytics 4 loader.
 *
 * Only injects gtag.js in production when no admin opt-out flag/cookie is set
 * and the resolved Measurement ID matches /^G-[A-Z0-9]+$/i.
 */
export function GoogleAnalytics() {
  const gaId = useSyncExternalStore(subscribe, readClientGaId, () => null);

  if (!gaId) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${gaId}', { anonymize_ip: true });
        `}
      </Script>
    </>
  );
}

export default GoogleAnalytics;
