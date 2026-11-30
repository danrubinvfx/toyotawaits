import { NextRequest, NextResponse } from 'next/server';
import { createServerClient, isLiveSupabaseConfigured } from '@/lib/supabase/server';
import { checkRateLimit, consumeRateLimit } from '@/lib/security/ratelimit';

export const dynamic = 'force-dynamic';

const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_REPORTS_PER_HOUR = 15;

const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const PHONE_PATTERN = /(?:\+?\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/;
const VIN_PATTERN = /\b[A-HJ-NPR-Z0-9]{17}\b/i;

const FORBIDDEN_PII_KEYS = [
  'email',
  'userEmail',
  'user_email',
  'phone',
  'phoneNumber',
  'phone_number',
  'vin',
  'fullName',
  'full_name',
] as const;

const US_STATE_CODES = new Set([
  'AL', 'AK', 'AZ', 'AR', 'CA_US', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY', 'DC',
]);

export function containsPii(value: string): boolean {
  if (!value) return false;
  return (
    EMAIL_PATTERN.test(value) ||
    PHONE_PATTERN.test(value) ||
    VIN_PATTERN.test(value)
  );
}

export function sanitizeText(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(value)));
}

function parseOptionalNumeric(value: unknown, fallback: number): number | null {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) {
    return null;
  }
  return num;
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

export async function POST(request: NextRequest) {
  let clientIp = '127.0.0.1';
  try {
    const forwarded =
      request.headers.get('x-forwarded-for') || request.headers.get('cf-connecting-ip');
    clientIp = forwarded ? forwarded.split(',')[0].trim() : '127.0.0.1';

    let body: Record<string, unknown>;
    try {
      const parsed = await request.json();
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return NextResponse.json(
          { success: false, error: 'Request body must be a JSON object.' },
          { status: 400, headers: { 'Cache-Control': 'no-store' } }
        );
      }
      body = parsed as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { success: false, error: 'Malformed JSON payload in request body.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    // Reject explicit PII fields
    for (const key of FORBIDDEN_PII_KEYS) {
      const val = body[key];
      if (val !== undefined && val !== null && String(val).trim() !== '') {
        return NextResponse.json(
          {
            success: false,
            error: 'Personal information (emails, phone numbers, or VINs) is not accepted.',
          },
          { status: 400, headers: { 'Cache-Control': 'no-store' } }
        );
      }
    }

    const dealerName = sanitizeText(body.dealerName ?? body.dealer_name);
    if (!dealerName || dealerName.length > 80) {
      return NextResponse.json(
        {
          success: false,
          error: 'Dealership name is required and must be 80 characters or fewer.',
        },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const rawModel = sanitizeText(body.model);
    const model = rawModel ? rawModel.slice(0, 80) : null;

    if (containsPii(dealerName) || (model && containsPii(model))) {
      return NextResponse.json(
        {
          success: false,
          error: 'Dealership name and model must not contain emails, phone numbers, or VINs.',
        },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const rawProvince = sanitizeText(body.province ?? body.state).toUpperCase();
    const province = rawProvince.replace(/[^A-Z0-9_-]/g, '').slice(0, 10);
    if (!province || province.length < 2) {
      return NextResponse.json(
        {
          success: false,
          error: 'A valid province or state code is required.',
        },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const rawMarket = sanitizeText(body.market).toUpperCase();
    const market: 'CA' | 'US' =
      rawMarket === 'US' || (rawMarket !== 'CA' && US_STATE_CODES.has(province))
        ? 'US'
        : 'CA';

    const rawDocFee = parseOptionalNumeric(body.docFee ?? body.doc_fee, 0);
    const rawAddOns = parseOptionalNumeric(
      body.mandatoryAddOnsTotal ?? body.mandatory_addons_total ?? body.addOns ?? body.add_ons,
      0
    );
    const rawMarkup = parseOptionalNumeric(body.markupAmount ?? body.markup_amount, 0);

    if (rawDocFee === null || rawAddOns === null || rawMarkup === null) {
      return NextResponse.json(
        {
          success: false,
          error: 'Fee amounts must be valid numbers.',
        },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const docFee = clampNumber(rawDocFee, 0, 5000);
    const mandatoryAddOnsTotal = clampNumber(rawAddOns, 0, 25000);
    const markupAmount = clampNumber(rawMarkup, 0, 50000);
    const atMsrp = markupAmount <= 0 && mandatoryAddOnsTotal <= 0;

    // Rate-limit guard
    const rateLimit = await checkRateLimit(
      `dealer_fee_report:${clientIp}`,
      MAX_REPORTS_PER_HOUR,
      RATE_LIMIT_WINDOW_MS,
      false
    );

    if (!rateLimit.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Rate limit exceeded. Please wait before submitting another dealer fee report.',
        },
        { status: 429, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    await consumeRateLimit(
      `dealer_fee_report:${clientIp}`,
      RATE_LIMIT_WINDOW_MS
    );

    const sanitizedReport = {
      dealerName,
      province,
      model,
      market,
      docFee,
      mandatoryAddOnsTotal,
      markupAmount,
      atMsrp,
    };

    if (!isLiveSupabaseConfigured()) {
      return NextResponse.json(
        {
          success: true,
          persisted: false,
          fallback: true,
          report: sanitizedReport,
        },
        { status: 200, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    try {
      const supabase = createServerClient();
      const { error } = await supabase.from('dealer_fee_reports').insert({
        dealer_name: dealerName,
        province,
        model,
        market,
        doc_fee: docFee,
        mandatory_addons_total: mandatoryAddOnsTotal,
        markup_amount: markupAmount,
        at_msrp: atMsrp,
        verified: true,
      });

      if (error) {
        if (isMissingTableError(error)) {
          return NextResponse.json(
            {
              success: true,
              persisted: false,
              fallback: true,
              report: sanitizedReport,
            },
            { status: 200, headers: { 'Cache-Control': 'no-store' } }
          );
        }
        return NextResponse.json(
          {
            success: false,
            error: 'Unable to save dealer fee report right now.',
          },
          { status: 500, headers: { 'Cache-Control': 'no-store' } }
        );
      }

      return NextResponse.json(
        {
          success: true,
          persisted: true,
          fallback: false,
          report: sanitizedReport,
        },
        { status: 201, headers: { 'Cache-Control': 'no-store' } }
      );
    } catch {
      return NextResponse.json(
        {
          success: true,
          persisted: false,
          fallback: true,
          report: sanitizedReport,
        },
        { status: 200, headers: { 'Cache-Control': 'no-store' } }
      );
    }
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: 'Unexpected server error while logging dealer fees.',
      },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
