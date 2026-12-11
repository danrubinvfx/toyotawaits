import { NextResponse } from 'next/server';
import { createServerClient, isLiveSupabaseConfigured } from '@/lib/supabase/server';
import { INITIAL_SAMPLE_LISTINGS } from '@/components/discovery/InventoryExplorer';
import { VehicleListingCardProps } from '@/components/discovery/VehicleListingCard';
import { evaluateListingLifecycle } from '../../../../lib/discovery/services/lifecycle-service';
import {
  normalizeDrivetrain,
  normalizeModelName,
  normalizeTrimLabel,
} from '../../../../lib/discovery/normalize';

export const dynamic = 'force-dynamic';

const EDGE_CACHE_HEADERS = {
  'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=86400',
  'CDN-Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=86400',
  'Vercel-CDN-Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=86400',
};

const ALLOWED_PARAM_MAP: Record<string, string> = {
  dealer: 'dealer',
  drivetrain: 'drivetrain',
  includestale: 'includeStale',
  model: 'model',
  powertrain: 'powertrain',
  province: 'province',
  region: 'region',
  status: 'status',
  summary: 'summary',
  trim: 'trim',
};

const STALE_STATUS_EXCLUSION =
  '("stale","removed","quarantined","No longer observed / stale","No longer observed")';

const LISTING_SELECT_CLAUSE = `
  id,
  current_status,
  posted_at,
  first_observed_at,
  last_observed_at,
  days_on_lot,
  is_likely_cancellation,
  lifecycle_status,
  vdp_url,
  listing_url,
  stock_number,
  image_url,
  has_real_photo,
  image_source,
  sold_at,
  vehicle:vehicles (
    make,
    model,
    trim,
    model_year,
    vin,
    provisional_id,
    powertrain,
    drive_train,
    exterior_color
  ),
  dealer:dealers (
    name,
    city,
    province,
    website_url
  ),
  observations (
    msrp,
    selling_price,
    mandatory_fees,
    has_unverified_fees,
    observed_at
  )
`;

export interface NormalizedInventoryParams {
  summary: boolean;
  includeStale: boolean;
  model: string | null;
  powertrain: string | null;
  trim: string | null;
  drivetrain: string | null;
  region: string | null;
  dealer: string | null;
  status: string | null;
  canonicalQuery: string;
}

function canonicalizeParamValue(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function normalizeInventorySearchParams(request?: Request): NormalizedInventoryParams {
  const normalizedMap: Record<string, string> = {};

  if (request?.url) {
    try {
      const url = new URL(request.url);
      url.searchParams.forEach((rawValue, rawKey) => {
        const canonicalKey = ALLOWED_PARAM_MAP[rawKey.trim().toLowerCase()];
        if (!canonicalKey) return;
        const cleanVal = canonicalizeParamValue(rawValue);
        if (!cleanVal) return;
        normalizedMap[canonicalKey] = cleanVal;
      });
    } catch {
      // Ignored in non-standard request context
    }
  }

  const sortedParams = new URLSearchParams();
  Object.keys(normalizedMap)
    .sort()
    .forEach((key) => {
      sortedParams.set(key, normalizedMap[key]);
    });

  return {
    summary: normalizedMap.summary === 'true',
    includeStale: normalizedMap.includeStale === 'true',
    model: normalizedMap.model ?? null,
    powertrain: normalizedMap.powertrain ?? null,
    trim: normalizedMap.trim ?? null,
    drivetrain: normalizedMap.drivetrain ?? null,
    region: normalizedMap.region ?? normalizedMap.province ?? null,
    dealer: normalizedMap.dealer ?? null,
    status: normalizedMap.status ?? null,
    canonicalQuery: sortedParams.toString(),
  };
}

export async function GET(request?: Request) {
  const {
    summary: isSummary,
    includeStale,
    model: modelFilter,
    powertrain: powertrainFilter,
    trim: trimFilter,
    drivetrain: drivetrainFilter,
    region: regionFilter,
    dealer: dealerFilter,
    status: statusFilter,
  } = normalizeInventorySearchParams(request);

  // 15-minute time bucket prevents timestamp drift from busting Next.js Data Cache / CDN keys
  const INVENTORY_CUTOFF_BUCKET_MS = 15 * 60 * 1000;
  const nowMs = Math.floor(Date.now() / INVENTORY_CUTOFF_BUCKET_MS) * INVENTORY_CUTOFF_BUCKET_MS;
  const cutoffTime = nowMs - 48 * 3600 * 1000;

  const applyQueryFilters = <
    T extends {
      model?: string | null;
      trim?: string | null;
      driveTrain?: string | null;
      powertrain?: string | null;
      dealerName?: string | null;
      dealerProvince?: string | null;
      dealer?: { name?: string | null; province?: string | null } | null;
      status?: string | null;
    }
  >(
    items: T[]
  ): T[] => {
    let result = items;
    if (modelFilter) {
      const normModel = normalizeModelName(modelFilter).toLowerCase();
      result = result.filter((item) => {
        const m = normalizeModelName(item.model).toLowerCase();
        return m === normModel || m.includes(normModel) || normModel.includes(m);
      });
    }
    if (powertrainFilter) {
      result = result.filter((item) => {
        const pt = (item.powertrain || '').trim().toLowerCase();
        return pt === powertrainFilter || pt.includes(powertrainFilter);
      });
    }
    if (trimFilter) {
      result = result.filter((item) => {
        const rawT = (item.trim || '').trim().toLowerCase();
        const cleanT = (normalizeTrimLabel(item.trim, item.model) || '').toLowerCase();
        return cleanT === trimFilter || rawT === trimFilter;
      });
    }
    if (drivetrainFilter) {
      const targetDt = (normalizeDrivetrain(drivetrainFilter) || drivetrainFilter).toUpperCase();
      result = result.filter((item) => {
        const itemDt = normalizeDrivetrain(item.driveTrain, item.trim, item.model, item.powertrain);
        return itemDt === targetDt;
      });
    }
    if (regionFilter) {
      result = result.filter((item) => {
        const prov = (item.dealerProvince || item.dealer?.province || '').toLowerCase();
        return prov === regionFilter || regionFilter.includes(prov) || prov.includes(regionFilter);
      });
    }
    if (dealerFilter) {
      result = result.filter((item) => {
        const name = (item.dealerName || item.dealer?.name || '').toLowerCase();
        return name === dealerFilter || name.includes(dealerFilter);
      });
    }
    if (statusFilter) {
      result = result.filter((item) => {
        const st = (item.status || '').toLowerCase();
        return st === statusFilter || st.includes(statusFilter);
      });
    }
    return result;
  };

  const filterFreshListings = <
    T extends {
      lastChecked?: string;
      status?: string;
      lifecycleStatus?: string | null;
      lifecycle_status?: string | null;
    }
  >(
    items: T[],
    enforceTimeCutoff = true
  ): T[] => {
    if (includeStale) return items;
    return items.filter((item) => {
      if (enforceTimeCutoff && item.lastChecked) {
        const checkTime = new Date(item.lastChecked).getTime();
        if (!isNaN(checkTime) && checkTime < cutoffTime) {
          return false;
        }
      }
      const lc = (item.lifecycleStatus || item.lifecycle_status || 'active').toLowerCase();
      if (lc === 'sold' || lc === 'unlisted') {
        return false;
      }
      const st = (item.status || '').toLowerCase();
      if (
        st === 'stale' ||
        st === 'removed' ||
        st === 'quarantined' ||
        st === 'sold' ||
        st.includes('no longer observed') ||
        st.includes('stale')
      ) {
        return false;
      }
      return true;
    });
  };

  if (!isLiveSupabaseConfigured()) {
    const freshSampleListings = filterFreshListings(INITIAL_SAMPLE_LISTINGS);
    const filteredListings = applyQueryFilters(freshSampleListings);
    const countsByModel: Record<string, number> = {};
    filteredListings.forEach((item) => {
      if (item.model) {
        countsByModel[item.model] = (countsByModel[item.model] || 0) + 1;
      }
    });

    return NextResponse.json(
      {
        success: true,
        count: filteredListings.length,
        totalCount: filteredListings.length,
        countsByModel,
        ...(isSummary ? {} : { listings: filteredListings }),
        source: 'sample_fallback',
      },
      { headers: EDGE_CACHE_HEADERS }
    );
  }

  try {
    const supabase = createServerClient({ revalidate: 1800, tags: ['inventory'] });
    const cutoffIso = new Date(cutoffTime).toISOString();

    if (isSummary) {
      // Fast head/exact count query on dealer_listings with zero nested joins
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let summaryQuery: any = supabase
        .from('dealer_listings')
        .select('id', { count: 'exact', head: true });

      if (typeof summaryQuery.eq === 'function') {
        summaryQuery = summaryQuery.eq('lifecycle_status', 'active');
      }
      if (!includeStale) {
        if (typeof summaryQuery.gte === 'function') {
          summaryQuery = summaryQuery.gte('last_observed_at', cutoffIso);
        }
        if (typeof summaryQuery.not === 'function') {
          summaryQuery = summaryQuery.not('current_status', 'in', STALE_STATUS_EXCLUSION);
        }
      }
      if (statusFilter && typeof summaryQuery.ilike === 'function') {
        summaryQuery = summaryQuery.ilike('current_status', `%${statusFilter}%`);
      }

      const summaryResult =
        typeof summaryQuery.order === 'function'
          ? await summaryQuery.order('last_observed_at', { ascending: false })
          : await summaryQuery;

      if (summaryResult.error) {
        console.error('[/api/inventory] Database summary query error:', summaryResult.error);
        return NextResponse.json({
          success: false,
          count: 0,
          totalCount: 0,
          countsByModel: {},
          source: 'supabase_error',
        });
      }

      const resolvedTotalCount = summaryResult.count ?? 0;
      return NextResponse.json(
        {
          success: true,
          count: resolvedTotalCount,
          totalCount: resolvedTotalCount,
          countsByModel: {},
          source: 'supabase_dealer_listings',
        },
        { headers: EDGE_CACHE_HEADERS }
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let query: any = supabase
      .from('dealer_listings')
      .select(LISTING_SELECT_CLAUSE, { count: 'exact' });

    if (typeof query.eq === 'function') {
      query = query.eq('lifecycle_status', 'active');
    }

    // Strict 48h staleness cutoff: exclude older than 48h and stale/removed/quarantined unless includeStale=true
    if (!includeStale) {
      if (typeof query.gte === 'function') {
        query = query.gte('last_observed_at', cutoffIso);
      }
      if (typeof query.not === 'function') {
        query = query.not('current_status', 'in', STALE_STATUS_EXCLUSION);
      }
    }

    if (typeof query.range === 'function' && typeof query.limit === 'function') {
      query = query
        .order('observed_at', { referencedTable: 'observations', ascending: false })
        .limit(1, { referencedTable: 'observations' })
        .limit(1000);
    } else if (typeof query.limit === 'function') {
      query = query.limit(1000);
    }

    const initialResult = await query.order('last_observed_at', { ascending: false });
    let data = initialResult.data;
    let totalCount = initialResult.count;
    const error = initialResult.error;
    let enforceTimeCutoff = true;

    // If strict 48h window yielded 0 rows on live DB (e.g. between sweeps), query active rows without 48h cutoff
    if (!includeStale && !error && (!data || data.length === 0)) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let fallbackActiveQuery: any = supabase
        .from('dealer_listings')
        .select(LISTING_SELECT_CLAUSE, { count: 'exact' });
      if (typeof fallbackActiveQuery.eq === 'function') {
        fallbackActiveQuery = fallbackActiveQuery.eq('lifecycle_status', 'active');
      }
      if (typeof fallbackActiveQuery.not === 'function') {
        fallbackActiveQuery = fallbackActiveQuery.not(
          'current_status',
          'in',
          STALE_STATUS_EXCLUSION
        );
      }
      if (
        typeof fallbackActiveQuery.range === 'function' &&
        typeof fallbackActiveQuery.limit === 'function'
      ) {
        fallbackActiveQuery = fallbackActiveQuery
          .order('observed_at', { referencedTable: 'observations', ascending: false })
          .limit(1, { referencedTable: 'observations' })
          .limit(1000);
      } else if (typeof fallbackActiveQuery.limit === 'function') {
        fallbackActiveQuery = fallbackActiveQuery.limit(1000);
      }
      if (typeof fallbackActiveQuery.order === 'function') {
        const fallbackResult = await fallbackActiveQuery.order('last_observed_at', {
          ascending: false,
        });
        if (!fallbackResult.error && Array.isArray(fallbackResult.data) && fallbackResult.data.length > 0) {
          data = fallbackResult.data;
          totalCount = fallbackResult.count;
          enforceTimeCutoff = false;
        }
      }
    }

    if (error) {
      console.error('[/api/inventory] Database query error:', error);
      return NextResponse.json({
        success: false,
        count: 0,
        totalCount: 0,
        countsByModel: {},
        listings: [],
        source: 'supabase_error',
      });
    }

    const activeRows = Array.isArray(data) ? data : [];

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let mappedListings: VehicleListingCardProps[] = activeRows.map((item: any) => {
      const obsList = Array.isArray(item.observations) ? item.observations : [];
      if (obsList.length > 1) {
        obsList.sort(
          (a: { observed_at?: string }, b: { observed_at?: string }) =>
            new Date(b.observed_at || 0).getTime() - new Date(a.observed_at || 0).getTime()
        );
      }
      const latestObs = obsList[0] || {};

      const veh = item.vehicle || {};
      const dlr = item.dealer || {};

      const lifecycle = evaluateListingLifecycle({
        status: item.current_status,
        postedAt: item.posted_at,
        firstSeenAt: item.first_observed_at,
        existingDaysOnLot: item.days_on_lot,
      });

      const resolvedDaysOnLot =
        typeof item.days_on_lot === 'number' && item.days_on_lot > 0
          ? item.days_on_lot
          : lifecycle.daysOnLot;

      const resolvedLikelyCancellation =
        typeof item.is_likely_cancellation === 'boolean'
          ? item.is_likely_cancellation
          : lifecycle.isLikelyCancellation;

      const resolvedLifecycleStatus = item.lifecycle_status || lifecycle.lifecycleStatus;

      return {
        id: item.id,
        make: veh.make || 'Toyota',
        model: normalizeModelName(veh.model || 'Unknown'),
        trim: veh.trim || null,
        modelYear: veh.model_year || 2026,
        vin: veh.vin || null,
        provisionalId: veh.provisional_id || null,
        isProvisionalVin: !veh.vin,
        dealerName: dlr.name || 'Jim Pattison Toyota Downtown',
        dealerCity: dlr.city || 'Vancouver',
        dealerProvince: dlr.province || 'BC',
        dealerBaseUrl: dlr.website_url || null,
        status: item.current_status,
        lastChecked: item.last_observed_at,
        postedAt: item.posted_at || item.first_observed_at || null,
        firstSeenAt: item.first_observed_at || null,
        vdpUrl: item.vdp_url || item.listing_url || null,
        listingUrl: item.listing_url || item.vdp_url || null,
        msrp: latestObs.msrp != null ? Number(latestObs.msrp) : null,
        sellingPrice:
          latestObs.selling_price != null
            ? Number(latestObs.selling_price)
            : latestObs.msrp != null
            ? Number(latestObs.msrp)
            : null,
        mandatoryFees:
          latestObs.mandatory_fees != null ? Number(latestObs.mandatory_fees) : null,
        hasUnverifiedFees: latestObs.has_unverified_fees ?? true,
        powertrain: veh.powertrain || null,
        driveTrain: normalizeDrivetrain(veh.drive_train, veh.trim, veh.model, veh.powertrain),
        exteriorColor: veh.exterior_color || null,
        stockNumber: item.stock_number || null,
        imageUrl: item.image_url || null,
        hasRealPhoto: Boolean(item.has_real_photo),
        imageSource: item.image_source || null,
        daysOnLot: resolvedDaysOnLot,
        days_on_lot: resolvedDaysOnLot,
        isLikelyCancellation: resolvedLikelyCancellation,
        is_likely_cancellation: resolvedLikelyCancellation,
        lifecycleStatus: resolvedLifecycleStatus,
        lifecycle_status: resolvedLifecycleStatus,
        soldAt: item.sold_at || null,
        sold_at: item.sold_at || null,
      };
    });

    if (!includeStale) {
      mappedListings = filterFreshListings(mappedListings, enforceTimeCutoff);
    }

    const filteredListings = applyQueryFilters(mappedListings);

    const countsByModel: Record<string, number> = {};
    filteredListings.forEach((item) => {
      if (item.model) {
        countsByModel[item.model] = (countsByModel[item.model] || 0) + 1;
      }
    });

    const resolvedTotalCount = totalCount ?? (Array.isArray(data) ? data.length : 0);

    return NextResponse.json(
      {
        success: true,
        count: filteredListings.length,
        totalCount: resolvedTotalCount,
        countsByModel,
        listings: filteredListings,
        source: 'supabase_dealer_listings',
      },
      { headers: EDGE_CACHE_HEADERS }
    );
  } catch (err) {
    console.error('[/api/inventory] Unexpected catch error:', err);
    return NextResponse.json({
      success: false,
      count: 0,
      totalCount: 0,
      countsByModel: {},
      ...(isSummary ? {} : { listings: [] }),
      source: 'supabase_catch_error',
    });
  }
}
