import { NextRequest, NextResponse } from 'next/server';
import { createServerClient, isLiveSupabaseConfigured } from '@/lib/supabase/server';
import { checkRateLimit, consumeRateLimit } from '@/lib/security/ratelimit';

export const dynamic = 'force-dynamic';

const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_QUOTES_PER_HOUR = 20;
const COMMUNITY_MIN_THRESHOLD = 5;

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function isMissingTableError(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  const code = error.code || '';
  const msg = (error.message || '').toLowerCase();
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    msg.includes('does not exist') ||
    msg.includes('schema cache') ||
    msg.includes('could not find the table')
  );
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const country = searchParams.get('country')?.toUpperCase() === 'US' ? 'US' : 'CA';
  const region = sanitizeText(searchParams.get('region') || '', 10).toUpperCase();
  const model = sanitizeText(searchParams.get('model') || '', 80);

  if (!region || !model) {
    return NextResponse.json(
      {
        count: 0,
        threshold: COMMUNITY_MIN_THRESHOLD,
        averageOtd: null,
        averageImpliedSellingPrice: null,
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  if (!isLiveSupabaseConfigured()) {
    return NextResponse.json(
      {
        count: 0,
        threshold: COMMUNITY_MIN_THRESHOLD,
        averageOtd: null,
        averageImpliedSellingPrice: null,
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from('otd_quotes')
      .select('quoted_otd, selling_price_implied')
      .eq('country', country)
      .eq('region', region)
      .eq('model', model);

    if (error) {
      if (isMissingTableError(error)) {
        return NextResponse.json(
          {
            count: 0,
            threshold: COMMUNITY_MIN_THRESHOLD,
            averageOtd: null,
            averageImpliedSellingPrice: null,
          },
          { status: 200, headers: { 'Cache-Control': 'no-store' } }
        );
      }
      return NextResponse.json(
        {
          count: 0,
          threshold: COMMUNITY_MIN_THRESHOLD,
          averageOtd: null,
          averageImpliedSellingPrice: null,
        },
        { status: 200, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const rows = data || [];
    const count = rows.length;

    if (count < COMMUNITY_MIN_THRESHOLD) {
      return NextResponse.json(
        {
          count,
          threshold: COMMUNITY_MIN_THRESHOLD,
          averageOtd: null,
          averageImpliedSellingPrice: null,
        },
        { status: 200, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const totalOtd = rows.reduce((sum, r) => sum + Number(r.quoted_otd || 0), 0);
    const totalSelling = rows.reduce((sum, r) => sum + Number(r.selling_price_implied || 0), 0);

    return NextResponse.json(
      {
        count,
        threshold: COMMUNITY_MIN_THRESHOLD,
        averageOtd: Math.round(totalOtd / count),
        averageImpliedSellingPrice: Math.round(totalSelling / count),
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return NextResponse.json(
      {
        count: 0,
        threshold: COMMUNITY_MIN_THRESHOLD,
        averageOtd: null,
        averageImpliedSellingPrice: null,
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const forwarded =
      request.headers.get('x-forwarded-for') || request.headers.get('cf-connecting-ip');
    const clientIp = forwarded ? forwarded.split(',')[0].trim() : '127.0.0.1';

    const rateStatus = await checkRateLimit(
      `otd-quote:${clientIp}`,
      MAX_QUOTES_PER_HOUR,
      RATE_LIMIT_WINDOW_MS
    );

    if (!rateStatus.success) {
      return NextResponse.json(
        { success: false, error: 'Too many submissions. Please try again later.' },
        { status: 429, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    let body: Record<string, unknown>;
    try {
      const parsed = await request.json();
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return NextResponse.json(
          { success: false, error: 'Invalid JSON payload.' },
          { status: 400, headers: { 'Cache-Control': 'no-store' } }
        );
      }
      body = parsed as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { success: false, error: 'Malformed JSON payload.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const country = body.country === 'US' ? 'US' : body.country === 'CA' ? 'CA' : null;
    const region = sanitizeText(body.region, 10).toUpperCase();
    const model = sanitizeText(body.model, 80);
    const trim = sanitizeText(body.trim, 120);
    const quotedOtd = Math.round(Number(body.quoted_otd));
    const sellingPriceImplied = Math.round(Number(body.selling_price_implied));
    const addOnsFlag = Boolean(body.add_ons_flag);

    if (
      !country ||
      region.length < 2 ||
      !model ||
      !trim ||
      !Number.isFinite(quotedOtd) ||
      quotedOtd < 10000 ||
      quotedOtd > 250000 ||
      !Number.isFinite(sellingPriceImplied) ||
      sellingPriceImplied < 5000 ||
      sellingPriceImplied > 250000
    ) {
      return NextResponse.json(
        { success: false, error: 'Invalid quote parameters.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    if (!isLiveSupabaseConfigured()) {
      return NextResponse.json(
        { success: true, stored: false },
        { status: 201, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const supabase = createServerClient();
    const { error } = await supabase.from('otd_quotes').insert({
      country,
      region,
      model,
      trim,
      quoted_otd: quotedOtd,
      selling_price_implied: sellingPriceImplied,
      add_ons_flag: addOnsFlag,
    });

    if (error && !isMissingTableError(error)) {
      return NextResponse.json(
        { success: false, error: 'Failed to save anonymous quote.' },
        { status: 500, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    await consumeRateLimit(`otd-quote:${clientIp}`, RATE_LIMIT_WINDOW_MS);

    return NextResponse.json(
      { success: true, stored: !error },
      { status: 201, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: 'Unexpected server error.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
