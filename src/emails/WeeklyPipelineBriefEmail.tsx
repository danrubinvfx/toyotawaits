import React from 'react';
import { GEAR_MARKET_CATALOG, type GearMarketConfig } from '@/data/gear/catalog';
import { buildAmazonAffiliateUrl } from '@/lib/gear/affiliate';
import { getCurrentPromoConfig, sortGearByPromotions } from '@/lib/gear/promotions';
import { AMAZON_ASSOCIATES_DISCLOSURE } from '@/lib/alerts/templates';

export interface WaitTimeMover {
  modelName: string;
  modelSlug: string;
  medianWaitDays: number;
  deltaDays?: number | null;
  sampleCount: number;
}

export interface CommunityDeliveryPulseItem {
  modelName: string;
  regionCode: string; // Province or State code (e.g., BC, ON, WA)
  waitDays: number;
}

export interface WeeklyGearPick {
  id: string;
  rank?: number;
  title: string;
  description: string;
  fitment?: string;
  category?: string;
  imageUrl?: string;
  url: string;
  badge?: string;
  discountCode?: string;
  discountText?: string;
  isPartnerDeal?: boolean;
  clicks30d?: number;
}

export interface FreshLotModelBreakdown {
  modelName: string;
  count: number;
}

export interface NewsWireHeadline {
  headline: string;
  url?: string | null;
  category?: string | null;
}

export interface WeeklyPipelineBriefInput {
  country: 'CA' | 'US';
  unsubscribeToken: string;
  waitTimeMovers: WaitTimeMover[];
  freshLotSightingsCount: number;
  freshLotSightingsBreakdown?: FreshLotModelBreakdown[];
  deliveryPulse: CommunityDeliveryPulseItem[];
  newsHeadlines?: NewsWireHeadline[];
  gearPicks?: WeeklyGearPick[];
  currentDate?: Date;
}

export interface GeneratedWeeklyPipelineBrief {
  subject: string;
  html: string;
  text: string;
}

const EMAIL_ASSET_BASE_URL = 'https://www.toyotawaits.ca';
const MAX_GEAR_ITEMS_PER_CATEGORY = 2;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatGearTitle(rawTitle: string, brand?: string): string {
  const cleanTitle = rawTitle.trim().replace(/^(\S+)\s+\1(?=\s|$)/i, '$1');
  const cleanBrand = brand?.trim();
  if (!cleanBrand) return cleanTitle;
  const escapedBrand = cleanBrand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const stripped = cleanTitle.replace(new RegExp(`^(?:${escapedBrand}(?:\\s+|$))+`, 'i'), '').trim();
  return stripped ? `${cleanBrand} ${stripped}` : cleanBrand;
}

export function resolveAbsoluteImageUrl(imageUrl?: string): string | undefined {
  const trimmed = imageUrl?.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) return `${EMAIL_ASSET_BASE_URL}${trimmed}`;
  return `${EMAIL_ASSET_BASE_URL}/${trimmed}`;
}

function resolveNewsUrl(baseUrl: string, rawUrl?: string | null): string {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return `${baseUrl}/guides`;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) return `${baseUrl}${trimmed}`;
  return `${baseUrl}/${trimmed}`;
}

function getClicksForCatalogItem(
  id: string,
  cfg: GearMarketConfig,
  clickCounts: Record<string, number>
): number {
  const candidates = [id, cfg.slug, cfg.proxySlug].filter(
    (k): k is string => typeof k === 'string' && k.trim().length > 0
  );
  let maxClicks = 0;
  for (const key of candidates) {
    const val = clickCounts[key];
    if (typeof val === 'number' && val > maxClicks) {
      maxClicks = val;
    }
  }
  return maxClicks;
}

function getCuratedTiebreakerScore(cfg: GearMarketConfig): number {
  let score = cfg.defaultPriorityWeight ?? 0;
  if (cfg.isHeroDeal) score += 100;
  if (cfg.discountCode) score += 60;
  if (cfg.isWinterPrepEssential) score += 40;
  if (cfg.isDeliveryDayEssential) score += 20;
  return score;
}

function buildOneLineBenefit(cfg: GearMarketConfig): string {
  const fitment = cfg.fitment?.trim() || cfg.compatibility?.trim();
  const desc = cfg.description?.trim() || cfg.whyBuy?.trim() || 'Community-vetted Toyota accessory.';
  if (fitment && !desc.toLowerCase().includes(fitment.toLowerCase())) {
    return `${fitment} — ${desc}`;
  }
  return desc;
}

export function getWeeklyGearPicks(
  country: 'CA' | 'US',
  currentDate: Date = new Date(),
  clickCounts: Record<string, number> = {}
): WeeklyGearPick[] {
  const promo = getCurrentPromoConfig(currentDate);
  const baseUrl = country === 'US' ? 'https://www.toyotawaits.com' : 'https://www.toyotawaits.ca';

  const catalogEntries = Object.entries(GEAR_MARKET_CATALOG).map(([id, cfg], index) => ({
    id,
    index,
    clicks30d: getClicksForCatalogItem(id, cfg, clickCounts),
    curatedScore: getCuratedTiebreakerScore(cfg),
    ...cfg,
  }));

  // Apply seasonal promotion boost first, then sort by 30-day telemetry clicks descending
  const promoSorted = sortGearByPromotions(catalogEntries, currentDate);
  const promoOrder = new Map<string, number>();
  promoSorted.forEach((item, idx) => promoOrder.set(item.id, idx));

  const ranked = [...catalogEntries].sort((a, b) => {
    if (b.clicks30d !== a.clicks30d) {
      return b.clicks30d - a.clicks30d;
    }
    if (b.curatedScore !== a.curatedScore) {
      return b.curatedScore - a.curatedScore;
    }
    return (promoOrder.get(a.id) ?? a.index) - (promoOrder.get(b.id) ?? b.index);
  });

  // Deduplicate by clean title and cap any single category to 2 items for Top 10 diversity
  const picked: WeeklyGearPick[] = [];
  const seenTitles = new Set<string>();
  const categoryCounts = new Map<string, number>();
  const skippedForDiversity: typeof ranked = [];

  const buildPick = (item: (typeof ranked)[number], rank: number, displayTitle: string): WeeklyGearPick => {
    const isDirectPartner =
      item.destinationType === 'direct_partner' &&
      typeof item.destinationUrl === 'string' &&
      item.destinationUrl.startsWith('/');

    const searchQuery =
      (country === 'US' ? item.searchKeywordsUS : item.searchKeywordsCA) ||
      item.searchQuery ||
      item.amazonFallbackQuery ||
      displayTitle;

    const url = isDirectPartner
      ? `${baseUrl}${item.destinationUrl}`
      : buildAmazonAffiliateUrl({
          query: searchQuery,
          asin_ca: item.asin_ca || item.asin,
          asin_us: item.asin_us || item.asin,
          market: country,
          dealFilter: promo.applyDealFilter,
        });

    return {
      id: item.id,
      rank,
      title: displayTitle,
      description: buildOneLineBenefit(item),
      fitment: item.fitment || item.compatibility,
      category: item.category,
      imageUrl: resolveAbsoluteImageUrl(item.imageUrl),
      url,
      badge: item.badge,
      discountCode: item.discountCode,
      discountText: item.discountText,
      isPartnerDeal: isDirectPartner || Boolean(item.discountCode),
      clicks30d: item.clicks30d,
    };
  };

  for (const item of ranked) {
    if (picked.length >= 10) break;
    const cleanTitle = (item.title || item.name || item.id).trim();
    const displayTitle = formatGearTitle(cleanTitle, item.brand);
    const dedupeKey = displayTitle.toLowerCase();
    if (seenTitles.has(dedupeKey)) continue;

    const categoryKey = (item.category || 'general').trim().toLowerCase();
    const currentCatCount = categoryCounts.get(categoryKey) ?? 0;
    if (currentCatCount >= MAX_GEAR_ITEMS_PER_CATEGORY) {
      skippedForDiversity.push(item);
      continue;
    }

    seenTitles.add(dedupeKey);
    categoryCounts.set(categoryKey, currentCatCount + 1);
    picked.push(buildPick(item, picked.length + 1, displayTitle));
  }

  // Safety backfill only if fewer than 10 distinct items exist across all categories
  for (const item of skippedForDiversity) {
    if (picked.length >= 10) break;
    const cleanTitle = (item.title || item.name || item.id).trim();
    const displayTitle = formatGearTitle(cleanTitle, item.brand);
    const dedupeKey = displayTitle.toLowerCase();
    if (seenTitles.has(dedupeKey)) continue;
    seenTitles.add(dedupeKey);
    picked.push(buildPick(item, picked.length + 1, displayTitle));
  }

  return picked;
}

export function generateWeeklyPipelineBriefEmail(
  input: WeeklyPipelineBriefInput
): GeneratedWeeklyPipelineBrief {
  const {
    country,
    unsubscribeToken,
    waitTimeMovers,
    freshLotSightingsCount,
    freshLotSightingsBreakdown = [],
    deliveryPulse,
    newsHeadlines = [],
    currentDate = new Date(),
  } = input;

  const baseUrl = country === 'US' ? 'https://www.toyotawaits.com' : 'https://www.toyotawaits.ca';
  const regionLabel = country === 'US' ? 'United States' : 'Canada';
  const gearPicks = (
    input.gearPicks && input.gearPicks.length > 0
      ? input.gearPicks.slice(0, 10)
      : getWeeklyGearPicks(country, currentDate)
  ).map((item, idx) => ({
    ...item,
    rank: item.rank ?? idx + 1,
  }));

  const dateLabel = currentDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });

  const unsubscribeUrl = `${baseUrl}/api/newsletter/unsubscribe?token=${encodeURIComponent(
    unsubscribeToken
  )}`;

  const subject = `ToyotaWaits Weekly Pipeline Brief (${regionLabel}) — ${dateLabel}`;

  // 1. Wait-Time Movers & Benchmarks HTML (up to 4 core models)
  const moversHtml =
    waitTimeMovers.length > 0
      ? waitTimeMovers
          .slice(0, 4)
          .map((m) => {
            const reportLabel = m.sampleCount === 1 ? 'report' : 'reports';
            const deltaBadge =
              typeof m.deltaDays === 'number' && m.deltaDays !== 0
                ? `<span style="font-size: 11px; font-weight: 700; color: ${
                    m.deltaDays < 0 ? '#34d399' : '#fbbf24'
                  }; margin-left: 6px;">(${m.deltaDays > 0 ? `+${m.deltaDays}` : m.deltaDays}d vs prior)</span>`
                : '';
            return `
              <tr>
                <td style="padding: 10px 12px; border-bottom: 1px solid #27272a;">
                  <a href="${baseUrl}/wait-times/${encodeURIComponent(
                    m.modelSlug
                  )}" style="color: #fbbf24; font-weight: 700; text-decoration: none; font-size: 14px;">
                    ${escapeHtml(m.modelName)} &rarr;
                  </a>
                  <div style="color: #a1a1aa; font-size: 12px; margin-top: 2px;">
                    Median wait: <strong style="color: #f4f4f5;">${m.medianWaitDays} days</strong>${deltaBadge} &bull; ${m.sampleCount} ${reportLabel}
                  </div>
                </td>
              </tr>
            `;
          })
          .join('')
      : `
          <tr>
            <td style="padding: 10px 12px; color: #a1a1aa; font-size: 13px;">
              Wait-time benchmarks held steady over the past 7 days.
              <a href="${baseUrl}/#estimator" style="color: #fbbf24; text-decoration: underline;">Check live estimator &rarr;</a>
            </td>
          </tr>
        `;

  // 2. Fresh Lot Sightings Breakdown HTML
  const validBreakdown = freshLotSightingsBreakdown.filter((b) => b.count > 0);
  const breakdownHtml =
    validBreakdown.length > 0
      ? `<div style="margin: 0 0 12px 0; font-size: 12px; color: #e4e4e7; line-height: 1.6;">
          ${validBreakdown
            .map(
              (b) =>
                `<a href="${baseUrl}/inventory" style="display: inline-block; margin-right: 6px; margin-bottom: 4px; padding: 3px 8px; border-radius: 6px; background-color: #27272a; color: #f4f4f5; text-decoration: none; font-weight: 600;">${escapeHtml(
                  b.modelName
                )}: <span style="color: #fbbf24;">${b.count}</span></a>`
            )
            .join('')}
        </div>`
      : '';

  // 3. Community Delivery Pulse HTML (up to 3 most recent verified deliveries)
  const pulseHtml =
    deliveryPulse.length > 0
      ? deliveryPulse
          .slice(0, 3)
          .map(
            (d) => `
              <li style="margin-bottom: 6px; color: #e4e4e7; font-size: 13px; line-height: 1.5;">
                <strong>${escapeHtml(d.modelName)}</strong> delivered in <strong>${escapeHtml(
                  d.regionCode
                )}</strong> after <strong>${d.waitDays} ${d.waitDays === 1 ? 'day' : 'days'}</strong>
              </li>
            `
          )
          .join('')
      : `<li style="color: #a1a1aa; font-size: 13px;">New verified deliveries are logged daily — <a href="${baseUrl}/submit" style="color: #fbbf24; text-decoration: underline;">share your timeline</a>.</li>`;

  // Compact Latest 2027 Model-Year & Supply Updates HTML
  const topNews = newsHeadlines.filter((h) => h.headline?.trim()).slice(0, 3);
  const newsSectionHtml =
    topNews.length > 0
      ? `
      <!-- Latest 2027 Model-Year & Supply Updates -->
      <div style="padding: 12px 14px; border: 1px solid #27272a; border-radius: 8px; background-color: #18181b; margin-bottom: 20px;">
        <h2 style="margin: 0 0 8px 0; font-size: 14px; color: #ffffff;">Latest 2027 Model-Year &amp; Supply Updates</h2>
        <ul style="margin: 0; padding-left: 18px;">
          ${topNews
            .map((item) => {
              const href = resolveNewsUrl(baseUrl, item.url);
              return `
                <li style="margin-bottom: 6px; color: #e4e4e7; font-size: 12px; line-height: 1.45;">
                  <a href="${escapeHtml(href)}" style="color: #fbbf24; text-decoration: none; font-weight: 600;">
                    ${escapeHtml(item.headline.trim())} &rarr;
                  </a>
                </li>
              `;
            })
            .join('')}
        </ul>
      </div>
      `
      : '';

  // 4. Top 10 Most Popular Gear This Week HTML
  const gearHtml = gearPicks
    .map((g, idx) => {
      const rank = g.rank ?? idx + 1;
      const isTopOne = rank === 1;
      const displayTitle = formatGearTitle(g.title);
      const absoluteImageUrl = resolveAbsoluteImageUrl(g.imageUrl);
      const thumbnailCell = absoluteImageUrl
        ? `
                <td style="width: 68px; vertical-align: middle; padding-right: 12px;">
                  <img src="${escapeHtml(absoluteImageUrl)}" alt="${escapeHtml(
                    displayTitle
                  )}" width="56" height="56" style="display: block; width: 56px; height: 56px; object-fit: cover; border-radius: 8px; border: 1px solid #27272a; background-color: #09090b;" />
                </td>`
        : '';
      const topBadge = isTopOne
        ? `<span style="display: inline-block; margin-left: 6px; font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 999px; background-color: #f59e0b26; border: 1px solid #f59e0b66; color: #fbbf24;">🔥 #1 Most Popular</span>`
        : '';
      const partnerBadge = g.discountCode
        ? `<span style="display: inline-block; margin-left: 6px; font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 999px; background-color: #064e3b; border: 1px solid #10b98166; color: #34d399;">${escapeHtml(
            g.discountText ? `${g.discountText} • ` : '2% Off • '
          )}Code: ${escapeHtml(g.discountCode)}</span>`
        : '';
      const actionLabel = g.isPartnerDeal ? 'Claim Deal &rarr;' : 'View on Amazon &rarr;';

      return `
        <tr>
          <td style="padding: 10px 12px; border-bottom: 1px solid #27272a; vertical-align: middle;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse: collapse;">
              <tr>${thumbnailCell}
                <td style="vertical-align: top; padding-right: 10px;">
                  <div style="font-size: 13px; font-weight: 700; color: #ffffff; line-height: 1.4;">
                    <span style="color: ${isTopOne ? '#fbbf24' : '#a1a1aa'}; font-family: ui-monospace, SFMono-Regular, monospace; margin-right: 6px;">#${rank}</span>${escapeHtml(displayTitle)}${topBadge}${partnerBadge}
                  </div>
                  <div style="font-size: 12px; color: #a1a1aa; line-height: 1.4; margin-top: 2px;">
                    ${escapeHtml(g.description)}
                  </div>
                </td>
                <td style="vertical-align: middle; text-align: right; white-space: nowrap; width: 125px;">
                  <a href="${g.url}" style="display: inline-block; font-size: 12px; font-weight: 700; color: #fbbf24; text-decoration: none; padding: 6px 10px; border-radius: 6px; border: 1px solid #3f3f46; background-color: #09090b;">
                    ${actionLabel}
                  </a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      `;
    })
    .join('');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background-color: #09090b; color: #f4f4f5; border-radius: 12px; border: 1px solid #27272a;">
      <p style="margin: 0 0 6px 0; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #f59e0b;">
        ToyotaWaits Weekly Pipeline Brief &bull; ${escapeHtml(regionLabel)}
      </p>
      <h1 style="margin: 0 0 8px 0; font-size: 22px; color: #ffffff;">Monday Allocation &amp; Wait-Time Pulse</h1>
      <p style="margin: 0 0 20px 0; font-size: 13px; color: #a1a1aa; line-height: 1.5;">
        7-day snapshot as of ${escapeHtml(dateLabel)}.
      </p>

      <!-- 1. Wait-Time Movers -->
      <h2 style="margin: 0 0 8px 0; font-size: 15px; color: #ffffff;">1. Wait-Time Movers (Past 7 Days)</h2>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse: collapse; border: 1px solid #27272a; border-radius: 8px; background-color: #18181b; margin-bottom: 20px;">
        ${moversHtml}
      </table>

      <!-- 2. Fresh Lot Sightings Summary -->
      <div style="padding: 14px 16px; border: 1px solid #f59e0b40; border-radius: 10px; background-color: #18181b; margin-bottom: 20px;">
        <h2 style="margin: 0 0 6px 0; font-size: 15px; color: #ffffff;">2. Fresh Lot Sightings Summary</h2>
        <p style="margin: 0 0 10px 0; font-size: 13px; color: #d4d4d8; line-height: 1.5;">
          <strong style="color: #fbbf24; font-size: 16px;">${freshLotSightingsCount}</strong> unreserved units were spotted across tracked dealer feeds over the past 7 days.
        </p>
        ${breakdownHtml}
        <a href="${baseUrl}/inventory" style="display: inline-block; background-color: #f59e0b; color: #09090b; text-decoration: none; font-weight: 700; font-size: 13px; padding: 9px 16px; border-radius: 8px;">
          Browse Live Unreserved Inventory &rarr;
        </a>
      </div>

      <!-- 3. Community Delivery Pulse -->
      <h2 style="margin: 0 0 8px 0; font-size: 15px; color: #ffffff;">3. Community Delivery Pulse</h2>
      <ul style="margin: 0 0 20px 0; padding-left: 18px;">
        ${pulseHtml}
      </ul>

      ${newsSectionHtml}

      <!-- 4. Top 10 Most Popular Gear This Week -->
      <h2 style="margin: 0 0 8px 0; font-size: 15px; color: #ffffff;">4. Top 10 Most Popular Gear This Week</h2>
      <p style="margin: 0 0 10px 0; font-size: 12px; color: #a1a1aa; line-height: 1.4;">
        Ranked by live 30-day Toyota &amp; Lexus owner clicks across ${escapeHtml(regionLabel)}.
      </p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse: collapse; border: 1px solid #27272a; border-radius: 8px; background-color: #18181b;">
        ${gearHtml}
      </table>

      <!-- 5. CASL Compliance Footer -->
      <hr style="border: 0; border-top: 1px solid #27272a; margin: 24px 0 16px 0;" />
      <p style="color: #71717a; font-size: 11px; line-height: 1.5; margin: 0 0 8px 0;">
        <strong>Disclosure:</strong> ${escapeHtml(AMAZON_ASSOCIATES_DISCLOSURE)}
      </p>
      <p style="color: #71717a; font-size: 11px; line-height: 1.5; margin: 0 0 8px 0;">
        Follow <a href="https://www.instagram.com/toyotawaits" target="_blank" rel="noopener noreferrer" style="color: #fbbf24; text-decoration: underline;">@toyotawaits</a> on Instagram for daily lot sightings &amp; delivery-day gear tips.
      </p>
      <p style="color: #71717a; font-size: 11px; line-height: 1.5; margin: 0;">
        Sent by <strong>ToyotaWaits</strong> &lt;hello@toyotawaits.ca&gt; &bull; Burnaby, BC, Canada.<br />
        Independent automotive research tracker — not affiliated with Toyota Canada Inc., Toyota Motor Sales, U.S.A., Inc., or any dealership.<br />
        <a href="${unsubscribeUrl}" style="color: #fbbf24; text-decoration: underline;">1-Click Unsubscribe</a>
      </p>
    </div>
  `.trim();

  const moversText =
    waitTimeMovers.length > 0
      ? waitTimeMovers
          .slice(0, 4)
          .map(
            (m) =>
              `- ${m.modelName}: ${m.medianWaitDays} days median (${m.sampleCount} ${
                m.sampleCount === 1 ? 'report' : 'reports'
              }) -> ${baseUrl}/wait-times/${m.modelSlug}`
          )
          .join('\n')
      : `- Benchmarks held steady. Check live estimator: ${baseUrl}/#estimator`;

  const breakdownText =
    validBreakdown.length > 0
      ? `Model breakdown: ${validBreakdown.map((b) => `${b.modelName}: ${b.count}`).join(' | ')}\n`
      : '';

  const pulseText =
    deliveryPulse.length > 0
      ? deliveryPulse
          .slice(0, 3)
          .map(
            (d) =>
              `- ${d.modelName} delivered in ${d.regionCode} after ${d.waitDays} ${
                d.waitDays === 1 ? 'day' : 'days'
              }`
          )
          .join('\n')
      : `- Log your delivery timeline: ${baseUrl}/submit`;

  const newsTextLines =
    topNews.length > 0
      ? [
          '',
          'LATEST 2027 MODEL-YEAR & SUPPLY UPDATES',
          ...topNews.map((item) => `- ${item.headline.trim()} -> ${resolveNewsUrl(baseUrl, item.url)}`),
        ]
      : [];

  const gearText = gearPicks
    .map((g, idx) => {
      const rank = g.rank ?? idx + 1;
      const displayTitle = formatGearTitle(g.title);
      const tag = rank === 1 ? ' [🔥 #1 Most Popular]' : '';
      const code = g.discountCode
        ? ` [${g.discountText ? `${g.discountText} • ` : '2% Off • '}Code: ${g.discountCode}]`
        : '';
      return `#${rank} ${displayTitle}${tag}${code} — ${g.description}\n   ${g.url}`;
    })
    .join('\n');

  const text = [
    `ToyotaWaits Weekly Pipeline Brief (${regionLabel}) — ${dateLabel}`,
    '',
    '1. WAIT-TIME MOVERS (PAST 7 DAYS)',
    moversText,
    '',
    '2. FRESH LOT SIGHTINGS SUMMARY',
    `${breakdownText}${freshLotSightingsCount} unreserved units spotted over the past 7 days. Browse live inventory: ${baseUrl}/inventory`,
    '',
    '3. COMMUNITY DELIVERY PULSE',
    pulseText,
    ...newsTextLines,
    '',
    '4. TOP 10 MOST POPULAR GEAR THIS WEEK',
    gearText,
    '',
    '---',
    AMAZON_ASSOCIATES_DISCLOSURE,
    'Follow @toyotawaits on Instagram for daily lot sightings & delivery-day gear tips. Instagram: https://www.instagram.com/toyotawaits',
    'Sent by ToyotaWaits <hello@toyotawaits.ca>, Burnaby, BC, Canada.',
    'Not affiliated with Toyota Canada Inc., Toyota Motor Sales, U.S.A., Inc., or any dealership.',
    `1-Click Unsubscribe: ${unsubscribeUrl}`,
  ].join('\n');

  return { subject, html, text };
}

export function WeeklyPipelineBriefEmail(props: WeeklyPipelineBriefInput) {
  const email = generateWeeklyPipelineBriefEmail(props);
  return <div dangerouslySetInnerHTML={{ __html: email.html }} />;
}

export default WeeklyPipelineBriefEmail;
