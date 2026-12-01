import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env.production' });
dotenv.config({ path: '.env' });
import { Resend } from 'resend';
import {
  generateWeeklyPipelineBriefEmail,
  getWeeklyGearPicks,
  type CommunityDeliveryPulseItem,
  type FreshLotModelBreakdown,
  type NewsWireHeadline,
  type WaitTimeMover,
} from '../src/emails/WeeklyPipelineBriefEmail';
import { toCanonicalWaitTimeSlug } from '../src/lib/calculator-model-helpers';

interface SubscriberRow {
  id: string;
  email: string;
  country: 'CA' | 'US' | null;
  unsubscribe_token: string;
  last_sent_at?: string | null;
}

const COOLDOWN_DAYS = 5;
const COOLDOWN_MS = COOLDOWN_DAYS * 24 * 60 * 60 * 1000;

export function filterEligibleSubscribers(
  subscribers: SubscriberRow[],
  now: Date
): { eligible: SubscriberRow[]; skippedRecentCount: number } {
  const eligible: SubscriberRow[] = [];
  let skippedRecentCount = 0;

  for (const sub of subscribers) {
    if (sub.last_sent_at) {
      const lastSentMs = Date.parse(sub.last_sent_at);
      if (Number.isFinite(lastSentMs) && now.getTime() - lastSentMs < COOLDOWN_MS) {
        skippedRecentCount++;
        continue;
      }
    }
    eligible.push(sub);
  }

  return { eligible, skippedRecentCount };
}

interface SubmissionRow {
  wait_days: number | null;
  province: string | null;
  state: string | null;
  country_code?: string | null;
  delivery_date: string | null;
  created_at: string;
  vehicle_models?: { name?: string | null; slug?: string | null } | { name?: string | null; slug?: string | null }[] | null;
}

function computeMedian(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return Math.round((sorted[mid - 1] + sorted[mid]) / 2);
  }
  return Math.round(sorted[mid]);
}

function extractModelInfo(sub: SubmissionRow): { name: string; slug: string } {
  const vm = Array.isArray(sub.vehicle_models) ? sub.vehicle_models[0] : sub.vehicle_models;
  const rawName = vm?.name?.trim() || 'Toyota Hybrid';
  const rawSlug = vm?.slug?.trim() || rawName.toLowerCase().replace(/\s+/g, '-');
  return {
    name: rawName,
    slug: toCanonicalWaitTimeSlug(rawSlug) || rawSlug,
  };
}

async function fetchAccessoryPopularity30d(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  now: Date
): Promise<Record<string, number>> {
  const { data: viewData, error: viewError } = await supabase
    .from('view_accessory_popularity_30d')
    .select('accessory_id, click_count');

  if (!viewError && Array.isArray(viewData)) {
    const counts: Record<string, number> = {};
    for (const row of viewData as Array<{ accessory_id?: string | null; click_count?: unknown }>) {
      if (row.accessory_id) {
        counts[row.accessory_id] = Number(row.click_count) || 0;
      }
    }
    return counts;
  }

  const thirtyDaysAgoIso = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const { data: rawRows, error: rawError } = await supabase
    .from('telemetry_affiliate_clicks')
    .select('accessory_id')
    .gte('created_at', thirtyDaysAgoIso);

  if (rawError || !Array.isArray(rawRows)) {
    return {};
  }

  const counts: Record<string, number> = {};
  for (const row of rawRows as Array<{ accessory_id?: string | null }>) {
    if (row.accessory_id) {
      counts[row.accessory_id] = (counts[row.accessory_id] || 0) + 1;
    }
  }
  return counts;
}

const CORE_BENCHMARK_MODELS: Array<{
  slug: string;
  name: string;
  fallbackMedianDays: number;
}> = [
  { slug: 'rav4', name: 'RAV4', fallbackMedianDays: 145 },
  { slug: 'sienna', name: 'Sienna', fallbackMedianDays: 365 },
  { slug: 'grand-highlander', name: 'Grand Highlander', fallbackMedianDays: 180 },
  { slug: 'corolla-cross', name: 'Corolla Cross', fallbackMedianDays: 120 },
];

function classifyHighDemandModel(rawModel?: string | null): string | null {
  if (!rawModel) return null;
  const clean = rawModel.toLowerCase();
  if (clean.includes('grand highlander') || clean.includes('grand-highlander') || clean.includes('grand_highlander')) {
    return 'Grand Highlander';
  }
  if (clean.includes('corolla cross') || clean.includes('corolla-cross') || clean.includes('corolla_cross')) {
    return 'Corolla Cross';
  }
  if (clean.includes('sienna')) return 'Sienna';
  if (clean.includes('rav4')) return 'RAV4';
  return null;
}

export async function fetchFreshLotSightingsSummary(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  sevenDaysAgoIso: string
): Promise<{ total: number; breakdown: FreshLotModelBreakdown[] }> {
  let total = 0;

  // Primary: discovery_listings over past 7 days (unreserved/active)
  try {
    const { count: discoveryCount, error: discoveryError } = await supabase
      .from('discovery_listings')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', sevenDaysAgoIso);

    if (!discoveryError && typeof discoveryCount === 'number') {
      total = discoveryCount;
    } else {
      const { count: dealerCount, error: dealerError } = await supabase
        .from('dealer_listings')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', sevenDaysAgoIso);

      if (!dealerError && typeof dealerCount === 'number') {
        total = dealerCount;
      }
    }
  } catch {
    total = 0;
  }

  // Model-level breakdown for high-demand hybrids/minivans
  const countsByModel = new Map<string, number>();
  try {
    const query = supabase
      .from('dealer_listings')
      .select('id, vehicle:vehicles(model)')
      .gte('created_at', sevenDaysAgoIso);

    const { data: listingRows, error: breakdownError } =
      typeof query?.limit === 'function' ? await query.limit(1000) : await query;

    if (!breakdownError && Array.isArray(listingRows)) {
      for (const row of listingRows as Array<{
        vehicle?: { model?: string | null } | Array<{ model?: string | null }> | null;
        model?: string | null;
      }>) {
        const veh = Array.isArray(row.vehicle) ? row.vehicle[0] : row.vehicle;
        const label = classifyHighDemandModel(veh?.model ?? row.model);
        if (label) {
          countsByModel.set(label, (countsByModel.get(label) || 0) + 1);
        }
      }
    }
  } catch {
    // Graceful fallback if dealer_listings breakdown query is unavailable
  }

  const orderedModels = ['RAV4', 'Sienna', 'Grand Highlander', 'Corolla Cross'];
  const breakdown: FreshLotModelBreakdown[] = orderedModels
    .map((modelName) => ({ modelName, count: countsByModel.get(modelName) || 0 }))
    .filter((entry) => entry.count > 0);

  return { total, breakdown };
}

export async function fetchLatestNewsHeadlines(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any
): Promise<NewsWireHeadline[]> {
  try {
    const query = supabase
      .from('news_wire')
      .select('id, created_at, url, headline, category');
    const ordered = typeof query?.order === 'function' ? query.order('created_at', { ascending: false }) : query;
    const { data, error } = typeof ordered?.limit === 'function' ? await ordered.limit(10) : await ordered;

    if (error || !Array.isArray(data)) {
      return [];
    }

    const filtered = (
      data as Array<{ headline?: string | null; url?: string | null; category?: string | null }>
    ).filter((item) => {
      const headline = item?.headline?.trim();
      if (!headline) return false;
      const cat = String(item?.category || '').toLowerCase();
      return cat !== 'delivery' && cat !== 'deliveries' && cat !== 'user_delivery';
    });

    const isPriority2027OrSupply = (item: { headline?: string | null; category?: string | null }) =>
      /(2027|model[- ]year|supply|allocation)/i.test(`${item.headline || ''} ${item.category || ''}`);

    const prioritized = [
      ...filtered.filter(isPriority2027OrSupply),
      ...filtered.filter((item) => !isPriority2027OrSupply(item)),
    ];

    return prioritized.slice(0, 3).map((item) => ({
      headline: item.headline!.trim(),
      url: item.url ?? null,
      category: item.category ?? null,
    }));
  } catch {
    return [];
  }
}

function buildDeliveryPulseItem(
  r: SubmissionRow,
  country: 'CA' | 'US'
): CommunityDeliveryPulseItem {
  const { name } = extractModelInfo(r);
  const regionCode =
    country === 'US' ? r.state || r.province || 'US' : r.province || r.state || 'CA';
  return {
    modelName: name,
    regionCode,
    waitDays: r.wait_days as number,
  };
}

export async function fetchDigestMetrics(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  country: 'CA' | 'US',
  sevenDaysAgoIso: string
): Promise<{
  waitTimeMovers: WaitTimeMover[];
  deliveryPulse: CommunityDeliveryPulseItem[];
}> {
  // Fetch recent delivered submissions (last 7 days)
  const { data: recentSubs } = await supabase
    .from('submissions')
    .select(
      'wait_days, province, state, country_code, delivery_date, created_at, vehicle_models(name, slug)'
    )
    .eq('status', 'delivered')
    .eq('is_flagged', false)
    .not('wait_days', 'is', null)
    .gte('created_at', sevenDaysAgoIso)
    .order('delivery_date', { ascending: false })
    .limit(200);

  let recentRows: SubmissionRow[] = Array.isArray(recentSubs) ? recentSubs : [];
  const recentCountryFiltered = recentRows.filter(
    (r) => !r.country_code || r.country_code === country
  );
  if (recentCountryFiltered.length > 0) {
    recentRows = recentCountryFiltered;
  }

  // Group 7-day wait days by canonical model slug (up to 4)
  const byModelRecent = new Map<string, { name: string; slug: string; waits: number[] }>();
  for (const row of recentRows) {
    if (typeof row.wait_days !== 'number' || row.wait_days < 0) continue;
    const { name, slug } = extractModelInfo(row);
    const existing = byModelRecent.get(slug) || { name, slug, waits: [] };
    existing.waits.push(row.wait_days);
    byModelRecent.set(slug, existing);
  }

  const waitTimeMovers: WaitTimeMover[] = Array.from(byModelRecent.values())
    .sort((a, b) => b.waits.length - a.waits.length)
    .slice(0, 4)
    .map((m) => ({
      modelName: m.name,
      modelSlug: m.slug,
      medianWaitDays: computeMedian(m.waits),
      sampleCount: m.waits.length,
    }));

  // Initial Community Delivery Pulse from past 7 days (up to 3)
  const validRecentDeliveries = recentRows.filter(
    (r) => typeof r.wait_days === 'number' && r.wait_days >= 0
  );
  const deliveryPulse: CommunityDeliveryPulseItem[] = validRecentDeliveries
    .slice(0, 3)
    .map((r) => buildDeliveryPulseItem(r, country));

  // Graceful all-time backfill when < 4 benchmark models OR < 3 recent deliveries
  if (waitTimeMovers.length < 4 || deliveryPulse.length < 3) {
    const { data: allTimeSubs } = await supabase
      .from('submissions')
      .select(
        'wait_days, province, state, country_code, delivery_date, created_at, vehicle_models(name, slug)'
      )
      .eq('status', 'delivered')
      .eq('is_flagged', false)
      .not('wait_days', 'is', null)
      .order('delivery_date', { ascending: false })
      .limit(500);

    const rawAllTime: SubmissionRow[] = Array.isArray(allTimeSubs) ? allTimeSubs : [];
    const filteredAllTime = rawAllTime.filter(
      (r) => !r.country_code || r.country_code === country
    );
    const allTimeRows = filteredAllTime.length > 0 ? filteredAllTime : rawAllTime;

    if (waitTimeMovers.length < 4) {
      const byModelAllTime = new Map<string, { name: string; slug: string; waits: number[] }>();
      for (const row of allTimeRows) {
        if (typeof row.wait_days !== 'number' || row.wait_days < 0) continue;
        const { name, slug } = extractModelInfo(row);
        const existing = byModelAllTime.get(slug) || { name, slug, waits: [] };
        existing.waits.push(row.wait_days);
        byModelAllTime.set(slug, existing);
      }

      const existingSlugs = new Set(waitTimeMovers.map((m) => m.modelSlug));
      for (const core of CORE_BENCHMARK_MODELS) {
        if (waitTimeMovers.length >= 4) break;
        if (existingSlugs.has(core.slug)) continue;
        const live = byModelAllTime.get(core.slug);
        if (live && live.waits.length > 0) {
          waitTimeMovers.push({
            modelName: core.name,
            modelSlug: core.slug,
            medianWaitDays: computeMedian(live.waits),
            sampleCount: live.waits.length,
          });
        } else {
          waitTimeMovers.push({
            modelName: core.name,
            modelSlug: core.slug,
            medianWaitDays: core.fallbackMedianDays,
            sampleCount: 0,
          });
        }
        existingSlugs.add(core.slug);
      }
    }

    if (deliveryPulse.length < 3) {
      const seenPulseKeys = new Set(
        validRecentDeliveries.slice(0, 3).map((r) => {
          const item = buildDeliveryPulseItem(r, country);
          return `${item.modelName}|${item.regionCode}|${item.waitDays}|${r.delivery_date || r.created_at}`;
        })
      );

      for (const row of allTimeRows) {
        if (deliveryPulse.length >= 3) break;
        if (typeof row.wait_days !== 'number' || row.wait_days < 0) continue;
        const item = buildDeliveryPulseItem(row, country);
        const key = `${item.modelName}|${item.regionCode}|${item.waitDays}|${row.delivery_date || row.created_at}`;
        if (seenPulseKeys.has(key)) continue;
        seenPulseKeys.add(key);
        deliveryPulse.push(item);
      }
    }
  }

  return { waitTimeMovers, deliveryPulse };
}

export async function main() {
  const isDryRun =
    process.argv.includes('--dry-run') || process.env.DRY_RUN === 'true';

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() || 'ToyotaWaits <hello@toyotawaits.ca>';

  if (!supabaseUrl || !serviceRoleKey || supabaseUrl.includes('placeholder')) {
    console.error('[Weekly Newsletter] Missing live Supabase credentials.');
    process.exit(1);
  }

  if (!isDryRun && (!resendApiKey || resendApiKey.includes('placeholder'))) {
    console.error('[Weekly Newsletter] Missing RESEND_API_KEY for live dispatch.');
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const now = new Date();
  const sevenDaysAgoIso = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();

  // 1. Fetch verified, active subscribers
  const { data: subscribers, error: subError } = await supabase
    .from('newsletter_subscriptions')
    .select('id, email, country, unsubscribe_token, last_sent_at')
    .eq('is_verified', true)
    .eq('is_active', true);

  if (subError) {
    console.error('[Weekly Newsletter] Failed to fetch subscribers:', subError.message);
    process.exit(1);
  }

  const allActiveSubscribers: SubscriberRow[] = Array.isArray(subscribers) ? subscribers : [];
  const { eligible: activeSubscribers, skippedRecentCount } = filterEligibleSubscribers(
    allActiveSubscribers,
    now
  );
  console.log(
    `[Weekly Newsletter] Mode=${isDryRun ? 'DRY_RUN' : 'LIVE'} | Verified active subscribers=${allActiveSubscribers.length} | eligible=${activeSubscribers.length} | skippedRecent=${skippedRecentCount}`
  );

  if (activeSubscribers.length === 0) {
    console.log(
      `[Weekly Newsletter] No eligible subscribers to notify (skippedRecent=${skippedRecentCount}). Exiting cleanly.`
    );
    return;
  }

  // 2. Aggregate 7-day metrics, news wire headlines, & 30-day accessory popularity once per market
  const [freshLotSummary, caMetrics, usMetrics, popularityCounts, newsHeadlines] = await Promise.all([
    fetchFreshLotSightingsSummary(supabase, sevenDaysAgoIso),
    fetchDigestMetrics(supabase, 'CA', sevenDaysAgoIso),
    fetchDigestMetrics(supabase, 'US', sevenDaysAgoIso),
    fetchAccessoryPopularity30d(supabase, now),
    fetchLatestNewsHeadlines(supabase),
  ]);

  const topGearCA = getWeeklyGearPicks('CA', now, popularityCounts).slice(0, 10);
  const topGearUS = getWeeklyGearPicks('US', now, popularityCounts).slice(0, 10);

  const resend = resendApiKey ? new Resend(resendApiKey) : null;

  let sentCount = 0;
  let failedCount = 0;

  for (const sub of activeSubscribers) {
    const country: 'CA' | 'US' = sub.country === 'US' ? 'US' : 'CA';
    const metrics = country === 'US' ? usMetrics : caMetrics;

    const emailPayload = generateWeeklyPipelineBriefEmail({
      country,
      unsubscribeToken: sub.unsubscribe_token,
      waitTimeMovers: metrics.waitTimeMovers,
      freshLotSightingsCount: freshLotSummary.total,
      freshLotSightingsBreakdown: freshLotSummary.breakdown,
      deliveryPulse: metrics.deliveryPulse,
      newsHeadlines,
      gearPicks: country === 'US' ? topGearUS : topGearCA,
      currentDate: now,
    });

    if (isDryRun) {
      sentCount++;
      continue;
    }

    try {
      const { data: sendData, error: sendError } = await resend!.emails.send({
        from: fromEmail,
        to: [sub.email],
        subject: emailPayload.subject,
        html: emailPayload.html,
        text: emailPayload.text,
      });

      if (sendError || !sendData?.id) {
        failedCount++;
        const reason = sendError?.message || 'Resend returned no message ID';
        console.error(`[Weekly Newsletter] Resend error for subscriber ${sub.id}: ${reason}`);
        continue;
      }

      const { error: updateError } = await supabase
        .from('newsletter_subscriptions')
        .update({ last_sent_at: now.toISOString() })
        .eq('id', sub.id);

      if (updateError) {
        console.warn(
          `[Weekly Newsletter] Failed to update last_sent_at for subscriber ${sub.id}: ${updateError.message}`
        );
      }

      sentCount++;
    } catch (err) {
      failedCount++;
      console.error(
        `[Weekly Newsletter] Unexpected error for subscriber ${sub.id}:`,
        err instanceof Error ? err.message : 'Unknown error'
      );
    }
  }

  console.log(
    `[Weekly Newsletter] Complete | sent=${sentCount} | failed=${failedCount} | skippedRecent=${skippedRecentCount} | freshLotSightings=${freshLotSummary.total} | newsHeadlines=${newsHeadlines.length} | popularityKeys=${Object.keys(popularityCounts).length}`
  );

  if (failedCount > 0) {
    process.exit(1);
  }
}

const isDirectExecution =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1]?.includes('send-weekly-newsletter');

if (isDirectExecution) {
  main().catch((err) => {
    console.error('[Weekly Newsletter] Fatal error:', err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
