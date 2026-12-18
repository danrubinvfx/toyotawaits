import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import {
  isDuplicateServerAffiliateClick,
  shouldSkipAffiliateTelemetry,
} from '@/lib/gear/telemetry-server';

export const dynamic = 'force-dynamic';

interface AffiliateClickPayload {
  accessory_id?: string;
  placement?: string;
  model_context?: string | null;
  target_url?: string;
}

export async function POST(request: NextRequest) {
  try {
    let payload: AffiliateClickPayload = {};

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

    if (isOptOut) {
      return NextResponse.json({ success: true, ignored: true });
    }

    const telemetryGuard = shouldSkipAffiliateTelemetry(request, ['POST']);
    if (telemetryGuard.skip) {
      return NextResponse.json({
        success: true,
        ignored: true,
        reason: telemetryGuard.reason,
      });
    }

    const { accessory_id, placement, model_context, target_url } = payload;

    if (!accessory_id || typeof accessory_id !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Missing or invalid accessory_id' },
        { status: 400 }
      );
    }

    const validPlacements = ['inventory_feed', 'submission_modal', 'donation_toast', 'guide_rav4_mods', 'while_you_wait'];
    if (!placement || !validPlacements.includes(placement)) {
      return NextResponse.json(
        { success: false, error: 'Invalid placement. Expected inventory_feed, submission_modal, donation_toast, guide_rav4_mods, or while_you_wait' },
        { status: 400 }
      );
    }

    if (!target_url || typeof target_url !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Missing or invalid target_url' },
        { status: 400 }
      );
    }

    const normalizedAccessoryId = accessory_id.trim();
    if (isDuplicateServerAffiliateClick(request.headers, normalizedAccessoryId, placement)) {
      return NextResponse.json({
        success: true,
        ignored: true,
        deduplicated: true,
      });
    }

    const supabase = createServerClient();
    const { data, error } = await supabase
      .from('telemetry_affiliate_clicks')
      .insert({
        accessory_id: normalizedAccessoryId,
        placement,
        model_context: model_context ? String(model_context).trim() : null,
        target_url: target_url.trim(),
      })
      .select('id')
      .single();

    if (error) {
      console.warn('Telemetry affiliate click insert error:', error.message);
      // Non-fatal, return response without failing consumer navigation
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, id: data?.id });
  } catch (err: any) {
    console.error('Unhandled affiliate telemetry exception:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
