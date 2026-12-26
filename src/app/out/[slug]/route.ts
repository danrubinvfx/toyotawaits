import { NextRequest, NextResponse } from 'next/server';
import { affiliateSlugSchema } from '@/lib/validations/schemas';
import { getAffiliateRedirect } from '@/lib/db/affiliates';
import { createServerClient } from '@/lib/supabase/server';
import { buildAmazonDeepLinks, buildAmazonAffiliateUrl } from '@/lib/gear/affiliate';
import {
  isLikelyBotOrPrefetch,
  shouldSkipAffiliateTelemetry,
} from '@/lib/gear/telemetry-server';
import {
  getInsuranceAffiliateUrl,
  getUsInsuranceAffiliateUrl,
  getTradeInAffiliateUrl,
  getTireRetailerAffiliateUrl,
  getDirectBrandPartnerUrl,
  MAPLETORQUE_DIRECT_URLS,
} from '@/config/affiliates';

export { MAPLETORQUE_DIRECT_URLS };

export const dynamic = 'force-dynamic';

export const MUSLOGY_DIRECT_URLS: Record<string, string> = {
  'muslogy-rav4':
    'https://muslogy.net/discount/Toyotawaits?redirect=/products/muslogy-center-console-organizer-for-2026-toyota-rav4-accessories-black&rs_ref=3f6lkniA',
  'muslogy-armrest-cover':
    'https://muslogy.net/discount/Toyotawaits?redirect=/products/muslogy-center-console-armrest-cover-compatible-with-toyota-rav4-2019-2025-comfort-armrest-pad-arm-rest-cushion-vegan-leather-protector-1-inch-extra-thick&rs_ref=3f6lkniA',
  'muslogy-sienna':
    'https://muslogy.net/discount/Toyotawaits?redirect=/products/muslogy-hidden-storage-compartment-for-2021-2025-2026-toyota-sienna-2pcs&rs_ref=3f6lkniA',
  'muslogy-console':
    'https://muslogy.net/discount/Toyotawaits?redirect=/products/muslogy-hidden-storage-compartment-for-2021-2025-2026-toyota-sienna-2pcs&rs_ref=3f6lkniA',
  'muslogy-grand-highlander':
    'https://muslogy.net/discount/Toyotawaits?redirect=/collections/highlander&rs_ref=3f6lkniA',
  'muslogy-rav4-cargo-net':
    'https://muslogy.net/discount/Toyotawaits?redirect=/collections/cargo-net&rs_ref=3f6lkniA',
  'muslogy-sienna-cargo-net':
    'https://muslogy.net/discount/Toyotawaits?redirect=/collections/cargo-net&rs_ref=3f6lkniA',
  'muslogy-cargo-net':
    'https://muslogy.net/discount/Toyotawaits?redirect=/collections/cargo-net&rs_ref=3f6lkniA',
  'muslogy-grand-highlander-cargo-net':
    'https://muslogy.net/discount/Toyotawaits?redirect=/collections/cargo-net&rs_ref=3f6lkniA',
};

export const OUT_PROXY_URLS: Record<string, string> = {
  'lexus-tuxmat': buildAmazonAffiliateUrl(
    'Lexus GX 550 all weather floor mats TuxMat',
    'CA'
  ),
  'fitcamx-lexus': buildAmazonAffiliateUrl(
    'Fitcamx dash cam Lexus RX NX TX GX',
    'CA'
  ),
  'lexus-14in-screen': buildAmazonAffiliateUrl(
    'Spigen 14 inch screen protector Lexus TX GX',
    'CA'
  ),
  'spigen-screen-protector': buildAmazonAffiliateUrl(
    'Toyota tempered glass screen protector matte 9H',
    'CA'
  ),
  'spigen-toyota-screen-protector': buildAmazonAffiliateUrl(
    'Toyota tempered glass screen protector matte 9H',
    'CA'
  ),
  'faraday-key-pouch': buildAmazonAffiliateUrl(
    'Faraday pouch for car keys signal blocker 2-pack',
    'CA'
  ),
  'faraday-key-fob-pouch': buildAmazonAffiliateUrl(
    'Faraday pouch for car keys signal blocker 2-pack',
    'CA'
  ),
  'advanced-wheel-locks': buildAmazonAffiliateUrl(
    'Advanced Wheel Locks free spinning lug nuts Toyota M12x1.5',
    'CA'
  ),
  'portable-tire-inflator': buildAmazonAffiliateUrl(
    'portable cordless tire inflator 150 PSI auto shut off',
    'CA'
  ),
  'fanttik-cordless-tire-inflator': buildAmazonAffiliateUrl(
    'portable cordless tire inflator 150 PSI auto shut off',
    'CA'
  ),
  'beatsonic-ena-3t3-amp': buildAmazonAffiliateUrl(
    'Beat-Sonic ENA-3T3 Toyota RAV4 amplifier',
    'CA'
  ),
  'kicker-ksc3504-dash-speakers': buildAmazonAffiliateUrl(
    'Kicker KSC3504 3.5 speakers Metra 72-8110 Toyota',
    'CA'
  ),
  'kicker-cs-65-door-speakers': buildAmazonAffiliateUrl(
    'Kicker 46CSC654 6.5 speakers Metra 82-8148 Toyota RAV4',
    'CA'
  ),
  'alpine-pwe-s800-subwoofer': buildAmazonAffiliateUrl(
    'Alpine PWE-S800 compact powered subwoofer',
    'CA'
  ),
  'rav4-rear-trash-can': buildAmazonAffiliateUrl(
    '2026 Toyota RAV4 rear center console trash can',
    'CA'
  ),
  'rav4-glove-box-light': buildAmazonAffiliateUrl(
    'mini USB rechargeable magnetic LED glove box light car',
    'CA'
  ),
  'sienna-cup-holder-swigzy': buildAmazonAffiliateUrl(
    'Swigzy car cup holder expander offset base',
    'CA'
  ),
  'sienna-cup-holder-seven-sparta': buildAmazonAffiliateUrl(
    'Seven Sparta car cup holder expander offset base',
    'CA'
  ),
  'sienna-cup-holder-etsy-3d':
    'https://www.etsy.com/market/toyota_sienna_cup_holder',
  'sienna-cup-holder-amazon-basics': buildAmazonAffiliateUrl(
    'Amazon Basics car cup holder expander adjustable base',
    'CA'
  ),
};

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;

    // 1. Sanitize & validate slug format (reject path traversal, upper cases, symbols)
    const validation = affiliateSlugSchema.safeParse({ slug });
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_SLUG',
            message: 'Invalid affiliate slug format.',
          },
        },
        { status: 400 }
      );
    }

    const validatedSlug = validation.data.slug;
    const searchParams = request.nextUrl.searchParams;

    // Detect market context from URL param, cookie, or hostname
    const marketParam = searchParams.get('market')?.toUpperCase();
    const cookieMarket = request.cookies.get('toyotawaits_market')?.value?.toUpperCase();
    const host = (
      request.headers.get('x-forwarded-host') ||
      request.headers.get('host') ||
      ''
    ).toLowerCase();
    const isUS =
      marketParam === 'US' ||
      cookieMarket === 'US' ||
      request.headers.get('x-region') === 'US' ||
      host.includes('toyotawaits.com');
    const market: 'CA' | 'US' = isUS ? 'US' : 'CA';

    // 2. Query target redirect URL (including centralized CPA, tire, and direct brand partners)
    let destinationUrl: string | null = null;
    if (validatedSlug === 'insurance') {
      if (isUS) {
        const usInsuranceUrl = getUsInsuranceAffiliateUrl();
        if (!usInsuranceUrl) {
          const fallbackResponse = NextResponse.redirect(
            new URL('/delivery-prep', request.url),
            { status: 302 }
          );
          fallbackResponse.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
          fallbackResponse.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
          return fallbackResponse;
        }
        destinationUrl = usInsuranceUrl;
      } else {
        destinationUrl = getInsuranceAffiliateUrl('ON');
      }
    } else if (validatedSlug === 'trade-in-quote') {
      destinationUrl = getTradeInAffiliateUrl(market);
    } else if (validatedSlug === 'tire-retailer-ca') {
      destinationUrl = getTireRetailerAffiliateUrl('CA');
    } else if (validatedSlug === 'tire-retailer-us') {
      destinationUrl = getTireRetailerAffiliateUrl('US');
    } else if (validatedSlug === 'tuxmat-direct') {
      destinationUrl = getDirectBrandPartnerUrl('tuxmat', market);
    } else if (validatedSlug === 'fitcamx-direct') {
      destinationUrl = getDirectBrandPartnerUrl('fitcamx', market);
    } else if (validatedSlug === 'muslogy-direct') {
      destinationUrl = getDirectBrandPartnerUrl('muslogy', market);
    } else if (MUSLOGY_DIRECT_URLS[validatedSlug]) {
      destinationUrl = MUSLOGY_DIRECT_URLS[validatedSlug];
    } else if (
      Object.prototype.hasOwnProperty.call(MAPLETORQUE_DIRECT_URLS, validatedSlug)
    ) {
      destinationUrl =
        MAPLETORQUE_DIRECT_URLS[validatedSlug as keyof typeof MAPLETORQUE_DIRECT_URLS];
    } else if (OUT_PROXY_URLS[validatedSlug]) {
      destinationUrl = OUT_PROXY_URLS[validatedSlug];
    } else {
      destinationUrl = await getAffiliateRedirect(validatedSlug);
    }

    if (!destinationUrl) {
      // Safe fallback for unmapped or unknown slugs:
      // 1. If a referring page is present and same-origin, redirect safely back to it
      const referer = request.headers.get('referer');
      if (referer) {
        try {
          const refererUrl = new URL(referer);
          if (refererUrl.origin === new URL(request.url).origin) {
            return NextResponse.redirect(refererUrl, 307);
          }
        } catch {
          // Ignore invalid referer URL and fallback
        }
      }

      // 2. Safe proxy fallback: Do NOT call notFound(). Safe redirect to /winter-prep
      return NextResponse.redirect(new URL('/winter-prep', request.url), 307);
    }

    // Detect admin opt-out flag from query params, cookies, or headers
    const isOptOut =
      searchParams.get('opt_out') === 'true' ||
      searchParams.get('tw_admin_opt_out') === 'true' ||
      searchParams.get('tw_ignore_analytics') === 'true' ||
      request.cookies.get('opt_out')?.value === 'true' ||
      request.cookies.get('tw_admin_opt_out')?.value === 'true' ||
      request.cookies.get('tw_ignore_analytics')?.value === 'true' ||
      request.headers.get('x-admin-opt-out') === 'true' ||
      request.headers.get('x-ignore-analytics') === 'true';

    // Telemetry click logging: skip if admin opt-out, bot UA, prefetch/preview header, or HEAD/OPTIONS
    const telemetryGuard = shouldSkipAffiliateTelemetry(request, ['GET']);
    if (!isOptOut && !isLikelyBotOrPrefetch(request.headers) && !telemetryGuard.skip) {
      try {
        const placementParam = searchParams.get('placement');
        const validPlacements = ['inventory_feed', 'submission_modal', 'donation_toast', 'guide_rav4_mods', 'guide_sienna_mods', 'while_you_wait', 'guide_ecp_warranty', 'guide_warranty'];
        const effectivePlacement = (placementParam && validPlacements.includes(placementParam)) ? placementParam : 'while_you_wait';
        const modelContext = searchParams.get('model') || null;

        console.info('[out] affiliate_click', {
          slug: validatedSlug,
          market,
          placement: effectivePlacement,
        });

        const supabase = createServerClient();
        supabase
          .from('telemetry_affiliate_clicks')
          .insert({
            accessory_id: validatedSlug,
            placement: effectivePlacement,
            model_context: modelContext,
            target_url: destinationUrl,
          })
          .then();
      } catch {
        // Non-blocking telemetry delivery
      }
    }

    // Eliminate any Google Search wrapping on destination URL
    if (destinationUrl.includes('google.com/search')) {
      try {
        const parsedGoogle = new URL(destinationUrl);
        const q = parsedGoogle.searchParams.get('q');
        if (q && (q.startsWith('http://') || q.startsWith('https://'))) {
          destinationUrl = q;
        }
      } catch {
        // ignore parsing error
      }
    }

    // 3. Safe Outbound Link Handler & Geolocation Strategy:
    // Route to Amazon.com with US tag (toyotawaits07-20) for US visitors,
    // Amazon.ca with CA tag (toyotawaits-20) for CA visitors.
    // If admin opt-out is present, strip affiliate tracking tags completely.
    if (destinationUrl.includes('amazon.')) {
      try {
        const urlObj = new URL(destinationUrl);
        urlObj.hostname = isUS ? 'www.amazon.com' : 'www.amazon.ca';

        if (isOptOut) {
          urlObj.searchParams.delete('tag');
          urlObj.searchParams.delete('linkCode');
          urlObj.searchParams.delete('ascsubtag');
        } else {
          const marketTag = isUS
            ? process.env.NEXT_PUBLIC_AMAZON_US_TAG ||
              process.env.NEXT_PUBLIC_AMAZON_US_AFFILIATE_TAG ||
              'toyotawaits07-20'
            : process.env.NEXT_PUBLIC_AMAZON_CA_TAG ||
              process.env.NEXT_PUBLIC_AMAZON_AFFILIATE_TAG ||
              process.env.AMAZON_AFFILIATE_TAG ||
              'toyotawaits-20';

          urlObj.searchParams.set('tag', marketTag);
        }
        destinationUrl = urlObj.toString();
      } catch {
        // preserve original URL if parsing fails
      }
    } else if (isOptOut) {
      try {
        const urlObj = new URL(destinationUrl);
        urlObj.searchParams.delete('tag');
        urlObj.searchParams.delete('linkCode');
        urlObj.searchParams.delete('ascsubtag');
        destinationUrl = urlObj.toString();
      } catch {
        // preserve original URL if parsing fails
      }
    }

    // 4. Mobile OS-aware deep-link dispatching for Amazon affiliate destinations
    const userAgent = request.headers.get('user-agent') || '';
    const isAndroid = /android/i.test(userAgent);
    const isIOS = /iPad|iPhone|iPod/.test(userAgent) && !userAgent.includes('MSStream');

    if (destinationUrl.includes('amazon.')) {
      const deepLinks = buildAmazonDeepLinks(destinationUrl);

      // Android: Redirect to intent URI with 307 (native app launch or fallback)
      if (isAndroid) {
        const androidResponse = NextResponse.redirect(deepLinks.androidIntentUrl, {
          status: 307,
        });
        androidResponse.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
        androidResponse.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
        return androidResponse;
      }

      // iOS: Handle iOS scheme bounce with mobile web fallback
      if (isIOS) {
        const acceptHeader = request.headers.get('accept') || '';
        const shouldBounce =
          searchParams.get('bounce') !== 'false' &&
          searchParams.get('direct') !== 'true' &&
          !acceptHeader.includes('application/json');

        if (shouldBounce) {
          const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Opening Amazon Shopping...</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="refresh" content="2;url=${deepLinks.webUrl}">
</head>
<body style="background:#09090b;color:#fff;font-family:-apple-system,BlinkMacSystemFont,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;padding:20px;text-align:center;">
  <div>
    <p style="font-size:15px;color:#a1a1aa;margin-bottom:12px;">Opening Amazon Shopping app...</p>
    <a href="${deepLinks.webUrl}" style="color:#f59e0b;font-size:13px;text-decoration:none;">Tap here if you are not redirected</a>
  </div>
  <script>
    var start = Date.now();
    window.location.href = ${JSON.stringify(deepLinks.iosSchemeUrl)};
    setTimeout(function() {
      if (Date.now() - start < 1500) {
        window.location.href = ${JSON.stringify(deepLinks.webUrl)};
      }
    }, 1200);
  </script>
</body>
</html>`;

          return new NextResponse(html, {
            status: 200,
            headers: {
              'Content-Type': 'text/html; charset=utf-8',
              'Cache-Control': 'no-store, no-cache, must-revalidate',
              'Referrer-Policy': 'strict-origin-when-cross-origin',
            },
          });
        }
      }
    }

    // 5. Return 307 Temporary Redirect with strict privacy headers (desktop & fallback)
    const redirectResponse = NextResponse.redirect(destinationUrl, {
      status: 307,
    });

    redirectResponse.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
    redirectResponse.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

    return redirectResponse;
  } catch (error: any) {
    if (error?.digest?.startsWith('NEXT_')) {
      throw error;
    }
    console.error('Error handling affiliate redirect:', error);
    return NextResponse.redirect(new URL('/winter-prep', request.url), 307);
  }
}
