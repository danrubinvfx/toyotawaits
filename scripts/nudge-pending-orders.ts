import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env.production' });
dotenv.config({ path: '.env' });

import { Resend } from 'resend';
import { generateNudgeEmail } from '../src/lib/email/nudge-template';

export interface PendingOrderRow {
  id: string;
  email: string | null;
  order_date: string | null;
  province: string | null;
  state: string | null;
  country: string | null;
  status: string | null;
  reminder_opt_in: boolean | null;
  edit_token: string | null;
  last_nudged_at: string | null;
  vehicle_models?:
    | { name?: string | null; slug?: string | null }
    | { name?: string | null; slug?: string | null }[]
    | null;
  vehicle_powertrains?:
    | { name?: string | null }
    | { name?: string | null }[]
    | null;
  vehicle_trims?:
    | { name?: string | null }
    | { name?: string | null }[]
    | null;
}

const NUDGE_COOLDOWN_DAYS = 30;
const NUDGE_COOLDOWN_MS = NUDGE_COOLDOWN_DAYS * 24 * 60 * 60 * 1000;
const DEFAULT_FROM_EMAIL = 'ToyotaWaits <hello@toyotawaits.ca>';

function firstJoined<T>(value: T | T[] | null | undefined): T | undefined {
  if (!value) return undefined;
  return Array.isArray(value) ? value[0] : value;
}

function sanitizeErrorMessage(message: string, sensitiveValues: string[]): string {
  let sanitized = message;
  for (const val of sensitiveValues) {
    if (val) {
      sanitized = sanitized.split(val).join('[REDACTED]');
    }
  }
  return sanitized;
}

/**
 * Filters candidate submission rows strictly on pending status, explicit
 * reminder_opt_in = true, non-empty email and edit_token, and 30-day nudge cooldown.
 */
export function filterEligiblePendingOrders(
  rows: PendingOrderRow[],
  now: Date = new Date()
): PendingOrderRow[] {
  const cutoffMs = now.getTime() - NUDGE_COOLDOWN_MS;

  return rows.filter((row) => {
    if (row.status !== 'pending') return false;
    if (row.reminder_opt_in !== true) return false;
    if (typeof row.email !== 'string' || row.email.trim().length === 0) return false;
    if (typeof row.edit_token !== 'string' || row.edit_token.trim().length === 0) return false;

    if (row.last_nudged_at) {
      const lastNudgedMs = Date.parse(row.last_nudged_at);
      if (Number.isFinite(lastNudgedMs) && lastNudgedMs >= cutoffMs) {
        return false;
      }
    }

    return true;
  });
}

export async function main(): Promise<void> {
  const isDryRun = process.argv.includes('--dry-run') || process.env.DRY_RUN !== 'false';

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;

  if (!supabaseUrl || !serviceRoleKey || supabaseUrl.includes('placeholder')) {
    console.error('[Nudge Pending Orders] Missing live Supabase credentials.');
    process.exit(1);
  }

  if (!isDryRun && (!resendApiKey || resendApiKey.includes('placeholder'))) {
    console.error('[Nudge Pending Orders] Missing RESEND_API_KEY for live dispatch.');
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const now = new Date();
  const thirtyDaysAgoIso = new Date(now.getTime() - NUDGE_COOLDOWN_MS).toISOString();

  const { data: rows, error: queryError } = await supabase
    .from('submissions')
    .select(
      `
      id,
      email,
      order_date,
      province,
      state,
      country,
      status,
      reminder_opt_in,
      edit_token,
      last_nudged_at,
      vehicle_models(name, slug),
      vehicle_powertrains(name),
      vehicle_trims(name)
    `
    )
    .eq('status', 'pending')
    .eq('reminder_opt_in', true)
    .not('email', 'is', null)
    .neq('email', '')
    .not('edit_token', 'is', null)
    .neq('edit_token', '')
    .or(`last_nudged_at.is.null,last_nudged_at.lt.${thirtyDaysAgoIso}`);

  if (queryError) {
    console.error('[Nudge Pending Orders] Failed to query submissions:', queryError.message);
    process.exit(1);
  }

  const rawRows: PendingOrderRow[] = Array.isArray(rows) ? rows : [];
  const eligibleRows = filterEligiblePendingOrders(rawRows, now);

  console.log(
    `[Nudge Pending Orders] Mode=${isDryRun ? 'DRY_RUN' : 'LIVE'} | fetched=${rawRows.length} | eligible=${eligibleRows.length}`
  );

  if (eligibleRows.length === 0) {
    console.log('[Nudge Pending Orders] No eligible opted-in pending orders to nudge.');
    return;
  }

  const resend = !isDryRun && resendApiKey ? new Resend(resendApiKey) : null;

  let sentCount = 0;
  let failedCount = 0;

  for (const row of eligibleRows) {
    const email = row.email!.trim();
    const editToken = row.edit_token!.trim();

    if (isDryRun) {
      console.log(`[Nudge Pending Orders] DRY_RUN eligible submissionId=${row.id}`);
      sentCount++;
      continue;
    }

    const modelInfo = firstJoined(row.vehicle_models);
    const powertrainInfo = firstJoined(row.vehicle_powertrains);
    const trimInfo = firstJoined(row.vehicle_trims);

    const modelName = modelInfo?.name?.trim() || 'Toyota';
    const modelSlug = modelInfo?.slug?.trim() || 'rav4';
    const region = row.province?.trim() || row.state?.trim() || (row.country === 'US' ? 'US' : 'CA');
    const orderDate = row.order_date || now.toISOString().slice(0, 10);
    const orderMs = Date.parse(orderDate);
    const daysWaited = Number.isFinite(orderMs)
      ? Math.max(0, Math.floor((now.getTime() - orderMs) / (1000 * 60 * 60 * 24)))
      : 0;

    const emailPayload = generateNudgeEmail({
      recipientEmail: email,
      model: modelName,
      modelSlug,
      powertrain: powertrainInfo?.name || undefined,
      trim: trimInfo?.name || undefined,
      province: region,
      orderDate,
      daysWaited,
      editToken,
      unsubscribeToken: editToken,
    });

    try {
      const { data: sendData, error: sendError } = await resend!.emails.send({
        from: fromEmail,
        to: [email],
        subject: emailPayload.subject,
        html: emailPayload.html,
        text: emailPayload.text,
        headers: emailPayload.headers,
      });

      if (sendError || !sendData?.id) {
        failedCount++;
        const rawReason = sendError?.message || 'Resend returned no message ID';
        const safeReason = sanitizeErrorMessage(rawReason, [email, editToken]);
        console.error(
          `[Nudge Pending Orders] Resend error for submissionId=${row.id}: ${safeReason}`
        );
        continue;
      }

      const { error: updateError } = await supabase
        .from('submissions')
        .update({ last_nudged_at: now.toISOString() })
        .eq('id', row.id);

      if (updateError) {
        console.warn(
          `[Nudge Pending Orders] Failed to update last_nudged_at for submissionId=${row.id}: ${updateError.message}`
        );
      }

      sentCount++;
    } catch (err) {
      failedCount++;
      const rawErr = err instanceof Error ? err.message : 'Unknown error';
      const safeErr = sanitizeErrorMessage(rawErr, [email, editToken]);
      console.error(
        `[Nudge Pending Orders] Unexpected error for submissionId=${row.id}: ${safeErr}`
      );
    }
  }

  console.log(
    `[Nudge Pending Orders] Complete | mode=${isDryRun ? 'DRY_RUN' : 'LIVE'} | sent=${sentCount} | failed=${failedCount}`
  );

  if (failedCount > 0) {
    process.exit(1);
  }
}

const isDirectExecution =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1]?.includes('nudge-pending-orders');

if (isDirectExecution) {
  main().catch((err) => {
    console.error(
      '[Nudge Pending Orders] Fatal error:',
      err instanceof Error ? err.message : 'Unknown error'
    );
    process.exit(1);
  });
}
