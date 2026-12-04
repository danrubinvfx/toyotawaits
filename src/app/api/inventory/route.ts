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

export async function GET(request?: Request) {
  let isSummary = false;
  let includeStale = false;
  let cancellationsOnly = false;
  let modelFilter: string | null = null;
  let trimFilter: string | null = null;
  let drivetrainFilter: string | null = null;
  let regionFilter: string | null = null;
  if (request) {
    try {
      const url = new URL(request.url);
      isSummary = url.searchParams.get('summary') === 'true';
      includeStale = url.searchParams.get('includeStale') === 'true';
      cancellationsOnly =
        url.searchParams.get('cancellationsOnly') === 'true' ||
        url.searchParams.get('cancellations') === 'true';
      modelFilter = url.searchParams.get('model');
      trimFilter = url.searchParams.get('trim');
      drivetrainFilter = url.searchParams.get('drivetrain');
      regionFilter = url.searchParams.get('region') || url.searchParams.get('province');
    } catch {
      // Ignored in non-standard request context
    }
  }

  const INVENTORY_CUTOFF_BUCKET_MS = 15 * 60 * 1000; const nowMs = Math.floor(Date.now() / INVENTORY_CUTOFF_BUCKET_MS) * INVENTORY_CUTOFF_BUCKET_MS;
  const cutoffTime = nowMs - 48 * 3600 * 1000;

  const applyQueryFilters = <
    T extends {
      model?: string | null;
      trim?: string | null;
      driveTrain?: string | null;
      powertrain?: string | null;
      dealerProvince?: string | null;
      dealer?: { province?: string | null } | null;
      lifecycleStatus?: string | null;
      lifecycle_status?: string | null;
      isLikelyCancellation?: boolean | null;
      is_likely_cancellation?: boolean | null;
      status?: string | null;
      daysOnLot?: number | null;
      days_on_lot?: number | null;
    }
  >(
    items: T[]
  ): T[] => {
    let result = items;
    if (modelFilter && modelFilter.trim()) {
      const normModel = normalizeModelName(modelFilter).toLowerCase();
      result = result.filter((item) => {
        const m = normalizeModelName(item.model).toLowerCase();
        return m === normModel || m.includes(normModel) || normModel.includes(m);
      });
    }
    if (trimFilter && trimFilter.trim()) {
      const normTrim = trimFilter.trim().toLowerCase();
      result = result.filter((item) => {
        const rawT = (item.trim || '').trim().toLowerCase();
        const cleanT = (normalizeTrimLabel(item.trim, item.model) || '').toLowerCase();
        return cleanT === normTrim || rawT === normTrim;
      });
    }
    if (drivetrainFilter && drivetrainFilter.trim()) {
      const targetDt = (normalizeDrivetrain(drivetrainFilter) || drivetrainFilter.trim()).toUpperCase();
      result = result.filter((item) => {
        const itemDt = normalizeDrivetrain(item.driveTrain, item.trim, item.model, item.powertrain);
        return itemDt === targetDt;
      });
    }
    if (regionFilter && regionFilter.trim()) {
      const normRegion = regionFilter.trim().toLowerCase();
      result = result.filter((item) => {
        const prov = (item.dealerProvince || item.dealer?.province || '').toLowerCase();
        return prov === normRegion || normRegion.includes(prov) || prov.includes(normRegion);
      });
    }
    if (cancellationsOnly) {
      result = result.filter((item) => {
        const lc = (item.lifecycleStatus || item.lifecycle_status || 'active').toLowerCase();
        if (lc !== 'active') return false;
        const isCancel = Boolean(item.isLikelyCancellation || item.is_likely_cancellation);
        const st = (item.status || '').toLowerCase();
        const days = item.daysOnLot ?? item.days_on_lot ?? 0;
        return (
          isCancel ||
          (st === 'on_lot' && days >= 5) ||
          ((st.includes('on_lot') || st.includes('on lot')) && days >= 5)
        );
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

  const getFallbackCounts = () => {
    const freshSampleListings = filterFreshListings(INITIAL_SAMPLE_LISTINGS);
    const counts: Record<string, number> = {};
    freshSampleListings.forEach((item) => {
      if (item.model) {
        counts[item.model] = (counts[item.model] || 0) + 1;
      }
    });
    return counts;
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

    const selectClause = isSummary
      ? `
      id,
      current_status,
      last_observed_at,
      lifecycle_status,
      vehicle:vehicles (model)
    `
      : `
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

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let query: any = supabase.from('dealer_listings').select(selectClause, { count: 'exact' });

    if (typeof query.eq === 'function') {
      query = query.eq('lifecycle_status', 'active');
    }

    // Strict 48h staleness cutoff: exclude older than 48h and stale/removed/quarantined unless includeStale=true
    if (!includeStale) {
      if (typeof query.gte === 'function') {
        query = query.gte('last_observed_at', cutoffIso);
      }
      if (typeof query.not === 'function') {
        query = query.not(
          'current_status',
          'in',
          '("stale","removed","quarantined","No longer observed / stale","No longer observed")'
        );
      }
    }

    if (typeof query.limit === 'function') {
      query = query.limit(1000);
    }

    const initialResult = await query.order('last_observed_at', { ascending: false });
    let data = initialResult.data;
    let totalCount = initialResult.count;
    const error = initialResult.error;
    let enforceTimeCutoff = true;

    // Paginate past PostgREST 1,000-row cap when live Supabase returns a full 1,000-row page
    if (!error && Array.isArray(data) && data.length === 1000 && typeof supabase.from === 'function') {
      let from = 1000;
      while (from < (totalCount ?? 10000)) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let pageQuery: any = supabase.from('dealer_listings').select(selectClause);
        if (typeof pageQuery.eq === 'function') pageQuery = pageQuery.eq('lifecycle_status', 'active');
        if (!includeStale) {
          if (typeof pageQuery.gte === 'function') pageQuery = pageQuery.gte('last_observed_at', cutoffIso);
          if (typeof pageQuery.not === 'function') {
            pageQuery = pageQuery.not(
              'current_status',
              'in',
              '("stale","removed","quarantined","No longer observed / stale","No longer observed")'
            );
          }
        }
        if (typeof pageQuery.order !== 'function' || typeof pageQuery.range !== 'function') break;
        const pageRes = await pageQuery.order('last_observed_at', { ascending: false }).range(from, from + 999);
        if (pageRes.error || !Array.isArray(pageRes.data) || pageRes.data.length === 0) break;
        data = data.concat(pageRes.data);
        if (pageRes.data.length < 1000) break;
        from += 1000;
      }
    }

    // If strict 48h window yielded 0 rows on live DB (e.g. between sweeps), query all active rows without 48h cutoff
    if (!includeStale && !error && (!data || data.length === 0)) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let fallbackActiveQuery: any = supabase
        .from('dealer_listings')
        .select(selectClause, { count: 'exact' });
      if (typeof fallbackActiveQuery.eq === 'function') {
        fallbackActiveQuery = fallbackActiveQuery.eq('lifecycle_status', 'active');
      }
      if (typeof fallbackActiveQuery.not === 'function') {
        fallbackActiveQuery = fallbackActiveQuery.not(
          'current_status',
          'in',
          '("stale","removed","quarantined","No longer observed / stale","No longer observed")'
        );
      }
      if (typeof fallbackActiveQuery.limit === 'function') {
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
        ...(isSummary ? {} : { listings: [] }),
        source: 'supabase_error',
      });
    }

    const activeRows = Array.isArray(data) ? data : [];

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let mappedListings: VehicleListingCardProps[] = activeRows.map((item: any) => {
      const obsList = Array.isArray(item.observations) ? item.observations : [];
      obsList.sort(
        (a: { observed_at?: string }, b: { observed_at?: string }) =>
          new Date(b.observed_at || 0).getTime() - new Date(a.observed_at || 0).getTime()
      );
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
        ...(isSummary ? {} : { listings: filteredListings }),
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
