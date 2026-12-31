import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const CA_PROVINCE_SLUGS = new Set([
  'ab',
  'bc',
  'mb',
  'nb',
  'nl',
  'ns',
  'nt',
  'nu',
  'on',
  'pe',
  'qc',
  'sk',
  'yt',
]);

const NON_MODEL_PREFIXES = new Set([
  'api',
  '_next',
  'guides',
  'tools',
  'calculator',
  'wait-times',
  'camping',
  'legal',
  'edit',
  'orders',
  'update-status',
  'out',
  'us',
  'ig',
]);

export function middleware(request: NextRequest) {
  const rawHostHeader =
    request.headers.get('x-forwarded-host') || request.headers.get('host') || '';
  const rawHost = rawHostHeader.split(',')[0].trim().toLowerCase();
  const host = rawHost.split(':')[0];

  // Detect domain context:
  // - U.S. domain: toyotawaits.com (and *.toyotawaits.com) -> US
  // - Canadian domain: toyotawaits.ca (and *.toyotawaits.ca, local dev fallback default) -> CA
  const isUsDomain = host === 'toyotawaits.com' || host.endsWith('.toyotawaits.com');
  const region = isUsDomain ? 'US' : 'CA';
  const domain = isUsDomain ? 'toyotawaits.com' : 'toyotawaits.ca';

  // Enforce single-hop 301 canonical redirect for legacy prius-prime slugs, CA province slugs on .com, and apex/http domains
  const targetOrigin = isUsDomain
    ? 'https://www.toyotawaits.com'
    : 'https://www.toyotawaits.ca';
  const normalizedPathname = request.nextUrl.pathname.toLowerCase();

  // Redirect Canadian province/territory slugs requested on toyotawaits.com -> https://www.toyotawaits.ca/...
  if (isUsDomain) {
    const segments = normalizedPathname.split('/').filter(Boolean);
    if (segments.length === 3) {
      const [firstSegment, , regionSegment] = segments;
      if (!NON_MODEL_PREFIXES.has(firstSegment) && CA_PROVINCE_SLUGS.has(regionSegment)) {
        const redirectUrl = new URL(
          `${request.nextUrl.pathname}${request.nextUrl.search}`,
          'https://www.toyotawaits.ca'
        );
        const redirectResponse = NextResponse.redirect(redirectUrl, 301);
        redirectResponse.headers.set('x-region', 'CA');
        redirectResponse.headers.set('x-domain', 'toyotawaits.ca');
        return redirectResponse;
      }
    }
  }

  const isLegacyPriusPrime =
    normalizedPathname === '/prius-prime' ||
    normalizedPathname.startsWith('/prius-prime/') ||
    normalizedPathname === '/wait-times/prius-prime' ||
    normalizedPathname.startsWith('/wait-times/prius-prime/');

  if (isLegacyPriusPrime) {
    const redirectUrl = new URL(
      `/wait-times/prius${request.nextUrl.search}`,
      targetOrigin
    );
    const redirectResponse = NextResponse.redirect(redirectUrl, 301);
    redirectResponse.headers.set('x-region', region);
    redirectResponse.headers.set('x-domain', domain);
    return redirectResponse;
  }

  // Enforce 301 canonical redirect from apex domain or plain HTTP to https://www. within the same TLD
  // preserving pathname and query string without looping on /wait-times/*
  const forwardedProto = request.headers
    .get('x-forwarded-proto')
    ?.split(',')[0]
    .trim()
    .toLowerCase();
  const isHttpOnCanonicalWww =
    (forwardedProto === 'http' ||
      (!forwardedProto && request.nextUrl.protocol === 'http:')) &&
    (host === 'www.toyotawaits.ca' || host === 'www.toyotawaits.com');

  if (host === 'toyotawaits.com' || host === 'toyotawaits.ca' || isHttpOnCanonicalWww) {
    const redirectUrl = new URL(
      `${request.nextUrl.pathname}${request.nextUrl.search}`,
      targetOrigin
    );
    const redirectResponse = NextResponse.redirect(redirectUrl, 301);
    redirectResponse.headers.set('x-region', region);
    redirectResponse.headers.set('x-domain', domain);
    return redirectResponse;
  }

  // Ensure consistent per-visitor A/B bucketing seed across requests
  const existingSeed = request.cookies.get('tw_ab_seed')?.value;
  const abSeed = existingSeed || crypto.randomUUID();

  // Propagate custom headers to downstream Server Components and Route Handlers
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-region', region);
  requestHeaders.set('x-domain', domain);
  requestHeaders.set('x-tw-ab-seed', abSeed);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  // Also attach to response headers for edge / client inspection
  response.headers.set('x-region', region);
  response.headers.set('x-domain', domain);
  const existingVary = response.headers.get('Vary');
  const varyParts = new Set(
    (existingVary ? existingVary.split(',') : [])
      .map((v) => v.trim())
      .filter(Boolean)
  );
  varyParts.add('Host');
  varyParts.add('x-region');
  varyParts.add('x-domain');
  response.headers.set('Vary', Array.from(varyParts).join(', '));

  if (!existingSeed) {
    response.cookies.set('tw_ab_seed', abSeed, {
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
      sameSite: 'lax',
      httpOnly: true,
    });
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - api/export (explicitly excluded)
     * - static file extensions (.svg, .png, .jpg, .jpeg, .gif, .webp, .ico)
     */
    '/((?!_next/static|_next/image|favicon\\.ico|api/export|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
