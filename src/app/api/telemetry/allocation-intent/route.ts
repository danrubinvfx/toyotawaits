import { NextRequest, NextResponse } from 'next/server';
import { createServerClient, isLiveSupabaseConfigured } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const { instant } = { instant: false };

export type AllocationIntentType = 'priority_pass_29' | 'dealer_match';

interface AllocationIntentPayload {
  email?: string;
  model?: string;
  region?: string;
  market?: string;
  intent_type?: string;
}

const VALID_INTENT_TYPES: readonly AllocationIntentType[] = [
  'priority_pass_29',
  'dealer_match',
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  let sanitizedPayload: {
    email: string;
    model: string;
    region: string;
    market: 'CA' | 'US';
    intent_type: AllocationIntentType;
  } | null = null;

  try {
    let payload: AllocationIntentPayload = {};

    const contentType = request.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      payload = await request.json();
    } else {
      const rawText = await request.text();
      try {
        payload = JSON.parse(rawText);
      } catch {
        payload = {};
      }
    }

    // Guard against admin opt-out
    const isOptOut =
      request.cookies.get('tw_admin_opt_out')?.value === 'true' ||
      request.cookies.get('tw_ignore_analytics')?.value === 'true' ||
      request.nextUrl.searchParams.get('tw_admin_opt_out') === 'true' ||
      request.nextUrl.searchParams.get('tw_ignore_analytics') === 'true' ||
      request.headers.get('x-admin-opt-out') === 'true' ||
      request.headers.get('x-ignore-analytics') === 'true';

    const rawEmail = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
    if (!rawEmail || !EMAIL_REGEX.test(rawEmail)) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    const rawIntent = typeof payload.intent_type === 'string' ? payload.intent_type.trim() : '';
    if (!VALID_INTENT_TYPES.includes(rawIntent as AllocationIntentType)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid intent_type. Expected priority_pass_29 or dealer_match.',
        },
        { status: 400 }
      );
    }

    const rawModel = typeof payload.model === 'string' ? payload.model.trim() : '';
    if (!rawModel) {
      return NextResponse.json(
        { success: false, error: 'Missing or invalid model.' },
        { status: 400 }
      );
    }

    const rawRegion = typeof payload.region === 'string' ? payload.region.trim() : '';
    if (!rawRegion) {
      return NextResponse.json(
        { success: false, error: 'Missing or invalid region.' },
        { status: 400 }
      );
    }

    const normalizedMarket: 'CA' | 'US' =
      typeof payload.market === 'string' && payload.market.trim().toUpperCase() === 'US'
        ? 'US'
        : 'CA';

    if (isOptOut) {
      return NextResponse.json({ success: true, ignored: true });
    }

    sanitizedPayload = {
      email: rawEmail,
      model: rawModel,
      region: rawRegion,
      market: normalizedMarket,
      intent_type: rawIntent as AllocationIntentType,
    };

    if (!isLiveSupabaseConfigured()) {
      console.log('[allocation-intent]', sanitizedPayload);
      return NextResponse.json({ success: true, fallback: true });
    }

    const supabase = createServerClient();
    const { data, error } = await supabase
      .from('allocation_intent_tests')
      .insert(sanitizedPayload)
      .select('id')
      .maybeSingle();

    if (error) {
      console.log('[allocation-intent]', {
        ...sanitizedPayload,
        fallback_reason: error.message,
      });
      return NextResponse.json({ success: true, fallback: true });
    }

    return NextResponse.json({ success: true, id: data?.id });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.log('[allocation-intent]', {
      ...(sanitizedPayload ?? {}),
      fallback_reason: message,
    });
    return NextResponse.json({ success: true, fallback: true });
  }
}
