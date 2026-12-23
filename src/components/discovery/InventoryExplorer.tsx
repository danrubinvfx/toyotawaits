'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AllocationTestBanner } from '@/components/alerts/AllocationTestBanner';
import {
  VehicleListingCard,
  VehicleListingCardProps,
} from './VehicleListingCard';
import {
  InventoryFilterBar,
  FilterState,
  DEFAULT_MODELS,
} from './InventoryFilterBar';
import { CoverageDisclosureBanner } from './CoverageDisclosureBanner';
import { InventoryGearCard } from './InventoryGearCard';
import { OntarioInsuranceCard } from './OntarioInsuranceCard';
import { OntarioAntiTheftCard, isOntarioHighTheftModel } from './OntarioAntiTheftCard';
import { InventoryAlertModal } from './InventoryAlertModal';
import { RequestDealershipModal } from './RequestDealershipModal';
import { getAccessoriesForModel } from '@/data/accessories';
import { DEALERS, getDealerCoordinates } from '@/config/dealers';
import {
  calculateDistanceKm,
  getLocationProvince,
  getPresetCoordinates,
} from '@/lib/geo/distance';
import { useDonationReminder } from '@/hooks/useDonationReminder';
import { NewsletterToast } from '@/components/newsletter/NewsletterToast';
import { Car, AlertCircle, Bell, AlertTriangle } from 'lucide-react';
import { useMarket } from '@/context/MarketContext';
import {
  MAPLETORQUE_FITMENT_ITEMS,
  resolveMapleTorqueModelKey,
  type MapleTorqueModelKey,
} from '@/config/affiliates';
import {
  trackMapleTorqueGearClick,
  isAnalyticsOptedOut,
} from '@/lib/analytics';
import { trackAffiliateClick } from '@/lib/gear';
import {
  normalizeDrivetrain,
  normalizeModelName,
  normalizeTrimLabel,
} from '../../../lib/discovery/normalize';

function resolveAllocationBannerTarget(modelFilter?: string): {
  modelSlug: string;
  modelName: string;
} {
  const clean = (modelFilter || '').toLowerCase().trim();
  if (clean && clean !== 'all') {
    if (clean.includes('grand highlander') || clean.includes('grand-highlander')) {
      return { modelSlug: 'grand-highlander', modelName: 'Grand Highlander' };
    }
    if (clean.includes('corolla cross') || clean.includes('corolla-cross')) {
      return { modelSlug: 'corolla-cross', modelName: 'Corolla Cross' };
    }
    if (clean.includes('rav4')) {
      return { modelSlug: 'rav4', modelName: 'RAV4' };
    }
    if (clean.includes('sienna')) {
      return { modelSlug: 'sienna', modelName: 'Sienna' };
    }
  }
  return { modelSlug: 'rav4', modelName: 'Toyota' };
}

function getListingProvince(item: VehicleListingCardProps): 'BC' | 'ON' | 'AB' {
  if (item.dealerProvince) {
    const prov = item.dealerProvince.toUpperCase().trim();
    if (prov === 'ON' || prov === 'ONTARIO') return 'ON';
    if (prov === 'BC' || prov === 'BRITISH COLUMBIA') return 'BC';
    if (prov === 'AB' || prov === 'ALBERTA') return 'AB';
  }
  const query = `${item.dealerName || ''} ${item.dealerCity || ''}`.toLowerCase();
  for (const d of Object.values(DEALERS)) {
    if (
      query.includes(d.name.toLowerCase()) ||
      (item.dealerCity && item.dealerCity.toLowerCase() === d.city.toLowerCase())
    ) {
      const p = d.province.toUpperCase();
      if (p === 'ON') return 'ON';
      if (p === 'AB') return 'AB';
      return 'BC';
    }
  }
  if (
    query.includes('calgary') ||
    query.includes('edmonton') ||
    query.includes('stampede') ||
    query.includes('country hills') ||
    query.includes('gateway') ||
    query.includes('mayfield') ||
    query.includes('alberta')
  ) {
    return 'AB';
  }
  if (
    query.includes('toronto') ||
    query.includes('mississauga') ||
    query.includes('brampton') ||
    query.includes('markham') ||
    query.includes('vaughan') ||
    query.includes('thornhill') ||
    query.includes('richmond hill') ||
    query.includes('richmond-hill') ||
    query.includes('oakville') ||
    query.includes('hamilton') ||
    query.includes('upper james') ||
    query.includes('pickering') ||
    query.includes('whitby') ||
    query.includes('don valley') ||
    query.includes('georgetown') ||
    query.includes('simcoe') ||
    query.includes('ken shaw') ||
    query.includes('attrell') ||
    query.includes('erin park') ||
    query.includes('downtown toyota') ||
    query.includes('ontario')
  ) {
    return 'ON';
  }
  return 'BC';
}

export const INITIAL_SAMPLE_LISTINGS: VehicleListingCardProps[] = [
  {
    id: 'jp-rav4-xse-01',
    make: 'Toyota',
    model: 'RAV4 Hybrid',
    trim: 'XSE Technology Package AWD',
    modelYear: 2026,
    vin: 'JTDACAAJ0T3038212',
    isProvisionalVin: false,
    dealerName: 'Jim Pattison Toyota Downtown',
    dealerCity: 'Vancouver',
    dealerProvince: 'BC',
    status: 'Advertised - availability unconfirmed',
    lastChecked: new Date().toISOString(),
    postedAt: new Date(Date.now() - 9 * 24 * 3600 * 1000).toISOString(),
    firstSeenAt: new Date(Date.now() - 9 * 24 * 3600 * 1000).toISOString(),
    daysOnLot: 9,
    days_on_lot: 9,
    isLikelyCancellation: true,
    is_likely_cancellation: true,
    lifecycleStatus: 'active',
    lifecycle_status: 'active',
    vdpUrl: 'https://www.jptoyota-downtown.com/vehicles/2026/Toyota/RAV4%20Hybrid/Vancouver/BC/69116486/?sale_class=New',
    msrp: 61285,
    sellingPrice: 63957,
    mandatoryFees: 895,
    hasUnverifiedFees: true,
    powertrain: 'Hybrid 2.5L 4-Cyl AWD',
    exteriorColor: 'Wind Chill Pearl / Black Roof',
    stockNumber: 'T26-1044',
    imageUrl: 'https://media.toyota.ca/image/2026-rav4-hybrid-xse.jpg',
    hasRealPhoto: true,
    imageSource: 'dealer_feed',
  },
  {
    id: 'jp-sienna-ltd-02',
    make: 'Toyota',
    model: 'Sienna',
    trim: 'Limited AWD 7-Passenger',
    modelYear: 2026,
    vin: null,
    provisionalId: 'PROV-SIENNA-881',
    isProvisionalVin: true,
    dealerName: 'Jim Pattison Toyota Downtown',
    dealerCity: 'Vancouver',
    dealerProvince: 'BC',
    status: 'Incoming availability unconfirmed',
    lastChecked: new Date(Date.now() - 3600000).toISOString(),
    postedAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
    firstSeenAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
    daysOnLot: 3,
    days_on_lot: 3,
    isLikelyCancellation: false,
    is_likely_cancellation: false,
    lifecycleStatus: 'active',
    lifecycle_status: 'active',
    vdpUrl: null,
    msrp: 68450,
    sellingPrice: 68450,
    mandatoryFees: null,
    hasUnverifiedFees: true,
    powertrain: 'Hybrid 2.5L e-AWD',
    exteriorColor: 'Blueprint',
    stockNumber: 'SI-9944',
    imageUrl: null,
    hasRealPhoto: false,
    imageSource: null,
  },
  {
    id: 'jp-grand-highlander-03',
    make: 'Toyota',
    model: 'Grand Highlander Hybrid',
    trim: 'Limited MAX AWD',
    modelYear: 2026,
    vin: '4T1B11HK5SU112233',
    isProvisionalVin: false,
    dealerName: 'Jim Pattison Toyota Downtown',
    dealerCity: 'Vancouver',
    dealerProvince: 'BC',
    status: 'Advertised - availability unconfirmed',
    lastChecked: new Date(Date.now() - 7200000).toISOString(),
    postedAt: new Date(Date.now() - 14 * 24 * 3600 * 1000).toISOString(),
    firstSeenAt: new Date(Date.now() - 14 * 24 * 3600 * 1000).toISOString(),
    daysOnLot: 14,
    days_on_lot: 14,
    isLikelyCancellation: true,
    is_likely_cancellation: true,
    lifecycleStatus: 'active',
    lifecycle_status: 'active',
    vdpUrl: 'https://www.jptoyota-downtown.com/vehicles/2026/Toyota/Grand%20Highlander%20Hybrid/Vancouver/BC/69116488/?sale_class=New',
    msrp: 66990,
    sellingPrice: 67885,
    mandatoryFees: 895,
    hasUnverifiedFees: true,
    powertrain: 'Hybrid MAX 2.4L Turbo AWD',
    exteriorColor: 'Storm Cloud',
    stockNumber: 'GH-2026',
    imageUrl: 'https://prod.pictures.autoscout24.net/listing-images/2026-grand-highlander-limited.jpg',
    hasRealPhoto: true,
    imageSource: 'dealer_feed',
  },
  {
    id: 'jp-tacoma-04',
    make: 'Toyota',
    model: 'Tacoma',
    trim: 'TRD Off-Road 4x4 Double Cab',
    modelYear: 2026,
    vin: '3TYLB5EN8RT009988',
    isProvisionalVin: false,
    dealerName: 'Jim Pattison Toyota Downtown',
    dealerCity: 'Vancouver',
    dealerProvince: 'BC',
    status: 'Incoming availability unconfirmed',
    lastChecked: new Date(Date.now() - 10800000).toISOString(),
    postedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
    firstSeenAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
    daysOnLot: 1,
    days_on_lot: 1,
    isLikelyCancellation: false,
    is_likely_cancellation: false,
    lifecycleStatus: 'active',
    lifecycle_status: 'active',
    vdpUrl: null,
    msrp: 54200,
    sellingPrice: 54200,
    mandatoryFees: null,
    hasUnverifiedFees: true,
    powertrain: 'i-FORCE 2.4L Turbo',
    exteriorColor: 'Underground',
    stockNumber: 'TAC-552',
    imageUrl: null,
    hasRealPhoto: false,
    imageSource: null,
  },
  {
    id: 'jp-surrey-rav4-01',
    make: 'Toyota',
    model: 'RAV4 Plug-in Hybrid',
    trim: 'SE AWD',
    modelYear: 2026,
    vin: '2T36CRAVXTW109453',
    isProvisionalVin: false,
    dealerName: 'Jim Pattison Toyota Surrey',
    dealerCity: 'Surrey',
    dealerProvince: 'BC',
    status: 'Advertised - availability unconfirmed',
    lastChecked: new Date().toISOString(),
    postedAt: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString(),
    firstSeenAt: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString(),
    daysOnLot: 7,
    days_on_lot: 7,
    isLikelyCancellation: true,
    is_likely_cancellation: true,
    lifecycleStatus: 'active',
    lifecycle_status: 'active',
    vdpUrl: 'https://www.jptoyota-surrey.com/vehicles/2026/Toyota/RAV4/Surrey/BC/71577607/?sale_class=New',
    msrp: 48750,
    sellingPrice: 48750,
    mandatoryFees: null,
    hasUnverifiedFees: true,
    powertrain: 'Plug-in Hybrid 2.5L 4-Cyl AWD',
    exteriorColor: 'Storm Cloud',
    stockNumber: 'N109453',
    imageUrl: 'https://pictures.dealerprocess.ca/inventory/2026-rav4-prime-se.jpg',
    hasRealPhoto: true,
    imageSource: 'dealer_feed',
  },
  {
    id: 'jp-surrey-sienna-02',
    make: 'Toyota',
    model: 'Sienna',
    trim: 'LE AWD 8-Passenger',
    modelYear: 2026,
    vin: '5TDGSKFC1TS289848',
    isProvisionalVin: false,
    dealerName: 'Jim Pattison Toyota Surrey',
    dealerCity: 'Surrey',
    dealerProvince: 'BC',
    status: 'Advertised - availability unconfirmed',
    lastChecked: new Date(Date.now() - 1800000).toISOString(),
    postedAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
    firstSeenAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
    daysOnLot: 5,
    days_on_lot: 5,
    isLikelyCancellation: true,
    is_likely_cancellation: true,
    lifecycleStatus: 'active',
    lifecycle_status: 'active',
    vdpUrl: 'https://www.jptoyota-surrey.com/vehicles/2026/Toyota/Sienna/Surrey/BC/71577608/?sale_class=New',
    msrp: 54928,
    sellingPrice: 54928,
    mandatoryFees: null,
    hasUnverifiedFees: true,
    powertrain: 'Hybrid 2.5L e-AWD',
    exteriorColor: 'White',
    stockNumber: 'N289848',
    imageUrl: null,
    hasRealPhoto: false,
    imageSource: null,
  },
  {
    id: 'wc-toyota-prius-01',
    make: 'Toyota',
    model: 'Prius Prime',
    trim: 'SE AWD',
    modelYear: 2026,
    vin: 'JTDACACU3V3084482',
    isProvisionalVin: false,
    dealerName: 'West Coast Toyota',
    dealerCity: 'Pitt Meadows',
    dealerProvince: 'BC',
    status: 'Advertised - availability unconfirmed',
    lastChecked: new Date(Date.now() - 3600000).toISOString(),
    postedAt: new Date(Date.now() - 12 * 24 * 3600 * 1000).toISOString(),
    firstSeenAt: new Date(Date.now() - 12 * 24 * 3600 * 1000).toISOString(),
    daysOnLot: 12,
    days_on_lot: 12,
    isLikelyCancellation: true,
    is_likely_cancellation: true,
    lifecycleStatus: 'active',
    lifecycle_status: 'active',
    vdpUrl: 'https://www.westcoasttoyota.com/vehicles/2026/Toyota/Prius%20Prime/Pitt%20Meadows/BC/71882001/?sale_class=New',
    msrp: 42150,
    sellingPrice: 42150,
    mandatoryFees: null,
    hasUnverifiedFees: true,
    powertrain: 'Plug-in Hybrid 2.0L 4-Cyl',
    exteriorColor: 'Guardian Gray',
    stockNumber: 'W10844',
    imageUrl: 'https://prod.pictures.autoscout24.net/listing-images/3802a880-08d5-4298-8edd-d837c0798a09_e6ef2092-9b54-4a0b-80e4-bf25b0858e1c.jpg/1024x786.webp',
    hasRealPhoto: true,
    imageSource: 'dealer_feed',
  },
  {
    id: 'jp-corolla-stale-01',
    make: 'Toyota',
    model: 'Corolla',
    trim: 'LE FWD',
    modelYear: 2026,
    vin: '2T1BURHE7TC998877',
    isProvisionalVin: false,
    dealerName: 'Jim Pattison Toyota Downtown',
    dealerCity: 'Vancouver',
    dealerProvince: 'BC',
    status: 'No longer observed / stale',
    lastChecked: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
    postedAt: new Date(Date.now() - 20 * 24 * 3600 * 1000).toISOString(),
    firstSeenAt: new Date(Date.now() - 20 * 24 * 3600 * 1000).toISOString(),
    daysOnLot: 20,
    days_on_lot: 20,
    isLikelyCancellation: false,
    is_likely_cancellation: false,
    lifecycleStatus: 'unlisted',
    lifecycle_status: 'unlisted',
    vdpUrl: null,
    msrp: 26500,
    sellingPrice: 26500,
    mandatoryFees: null,
    hasUnverifiedFees: true,
    powertrain: 'Gas 2.0L 4-Cyl',
    exteriorColor: 'Classic Silver',
    stockNumber: 'STALE-99',
    imageUrl: null,
    hasRealPhoto: false,
    imageSource: null,
  },
];

/**
 * Checks if the inventory explorer should be enabled based on environment flags,
 * Vercel preview deployment status, or URL query overrides.
 */
export function checkInventoryDiscoveryEnabled(
  overrideParam?: boolean | string | null
): boolean {
  if (process.env.NEXT_PUBLIC_ENABLE_INVENTORY_DISCOVERY === 'true') return true;
  if (process.env.ENABLE_INVENTORY_DISCOVERY === 'true') return true;
  if (
    process.env.VERCEL_ENV === 'preview' ||
    process.env.NEXT_PUBLIC_VERCEL_ENV === 'preview'
  ) {
    return true;
  }
  if (overrideParam === true || overrideParam === 'true') return true;
  return false;
}

export const PAGE_SIZE = 24;

export interface InventoryExplorerProps {
  initialListings?: VehicleListingCardProps[];
  previewOverride?: boolean;
  initialModel?: string;
  initialVins?: string[];
  popularityCounts?: Record<string, number>;
  totalFleetCount?: number;
  totalCount?: number;
}

export function InventoryExplorer({
  initialListings = INITIAL_SAMPLE_LISTINGS,
  previewOverride,
  initialModel,
  initialVins,
  popularityCounts,
  totalFleetCount: initialTotalFleetCount,
  totalCount: initialTotalCount,
}: InventoryExplorerProps) {
  const { market, isUs } = useMarket();
  const isCanadianMarket = market === 'CA' && !isUs;
  let isPreviewQuery = false;
  let queryModel = initialModel || '';
  let queryVins: string[] = initialVins || [];
  let isAlertVerifiedQuery = false;
  let isAlertUnsubscribedQuery = false;
  let isCancellationsOnlyQuery = false;
  let queryTrim = '';
  let queryDrivetrain = '';

  try {
    const sp = useSearchParams();
    if (sp?.get('preview') === 'true') {
      isPreviewQuery = true;
    }
    if (sp?.get('alert_verified') === 'true') {
      isAlertVerifiedQuery = true;
    }
    if (sp?.get('alert_unsubscribed') === 'true') {
      isAlertUnsubscribedQuery = true;
    }
    if (sp?.get('cancellationsOnly') === 'true' || sp?.get('cancellations') === 'true') {
      isCancellationsOnlyQuery = true;
    }
    const paramModel = sp?.get('model');
    if (paramModel && !queryModel) {
      queryModel = paramModel.trim();
    }
    const paramTrim = sp?.get('trim');
    if (paramTrim) {
      queryTrim = paramTrim.trim();
    }
    const paramDrivetrain = sp?.get('drivetrain');
    if (paramDrivetrain) {
      queryDrivetrain = normalizeDrivetrain(paramDrivetrain) || paramDrivetrain.trim().toUpperCase();
    }
    const paramVins = sp?.get('vins') || sp?.get('vin');
    if (paramVins) {
      queryVins = paramVins
        .split(',')
        .map((v) => v.trim().toUpperCase())
        .filter(Boolean);
    }
  } catch {
    // Graceful fallback when rendered without Next.js Navigation context
  }

  const [alertVins, setAlertVins] = useState<string[]>(queryVins);
  const [isVinFilterCleared, setIsVinFilterCleared] = useState(false);

  useEffect(() => {
    if (queryVins.length > 0) {
      setAlertVins(queryVins);
      setIsVinFilterCleared(false);
    }
  }, [queryVins.join(',')]);

  const [listings, setListings] = useState<VehicleListingCardProps[]>(initialListings);
  const [totalFleetCount, setTotalFleetCount] = useState<number | null>(
    initialTotalFleetCount ?? initialTotalCount ?? null
  );
  const [currentTime] = useState(() => Date.now());
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [dismissedBanner, setDismissedBanner] = useState(false);

  // Sync state if initialListings changes (e.g. tests or SSR)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setListings(initialListings);
  }, [initialListings]);

  // Client-side hydration from /api/inventory to display live observed inventory
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let isMounted = true;
    fetch('/api/inventory', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isMounted && data) {
          if (Array.isArray(data.listings) && data.listings.length > 0) {
            setListings(data.listings);
          }
          if (typeof data.totalCount === 'number') {
            setTotalFleetCount(data.totalCount);
          }
        }
      })
      .catch(() => {
        // Retain initial fallback listings
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const [filters, setFilters] = useState<FilterState>(() => {
    let initialM = queryModel || '';
    if (initialM && initialListings && initialListings.length > 0) {
      const clean = initialM.toLowerCase().trim();
      const cleanNoHyphen = clean.replace(/-/g, ' ');
      const matched = initialListings.find((l) => {
        const itemClean = l.model.toLowerCase().trim();
        const itemNoHyphen = itemClean.replace(/-/g, ' ');
        return (
          itemClean === clean ||
          itemNoHyphen === cleanNoHyphen ||
          itemNoHyphen.startsWith(cleanNoHyphen) ||
          cleanNoHyphen.startsWith(itemNoHyphen)
        );
      });
      if (matched) initialM = matched.model;
    }
    return {
      make: '',
      model: initialM,
      trim: queryTrim,
      drivetrain: queryDrivetrain,
      status: 'advertised',
      cancellationsOnly: isCancellationsOnlyQuery,
      dealer: '',
      location: '',
      minPrice: '',
      maxPrice: '',
      search: '',
      sortBy: 'newest',
    };
  });

  const cancellationsCount = useMemo(() => {
    return listings.filter((item) => {
      const lc = (item.lifecycleStatus || item.lifecycle_status || 'active').toLowerCase();
      if (lc === 'sold' || lc === 'unlisted') return false;
      const isCancel = Boolean(item.is_likely_cancellation || item.isLikelyCancellation);
      const days = item.days_on_lot ?? item.daysOnLot ?? 0;
      return isCancel || days >= 5;
    }).length;
  }, [listings]);

  const handleToggleCancellations = () => {
    setFilters((prev) => ({
      ...prev,
      cancellationsOnly: !prev.cancellationsOnly,
    }));
    setVisibleCount(PAGE_SIZE);
  };

  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters);
    setVisibleCount(PAGE_SIZE);
    if (typeof window !== 'undefined') {
      try {
        const url = new URL(window.location.href);
        if (newFilters.trim) url.searchParams.set('trim', newFilters.trim);
        else url.searchParams.delete('trim');
        if (newFilters.drivetrain) url.searchParams.set('drivetrain', newFilters.drivetrain);
        else url.searchParams.delete('drivetrain');
        window.history.replaceState({}, '', url.toString());
      } catch {
        // Ignore history errors in test/sandboxed environments
      }
    }
  };

  const { activeAlertMatches, soldCount } = useMemo(() => {
    if (isVinFilterCleared || alertVins.length === 0) {
      return { activeAlertMatches: [], soldCount: 0 };
    }
    const matches = listings.filter((item) => {
      const vin = (item.vin || '').toUpperCase();
      const provId = (item.provisionalId || '').toUpperCase();
      return alertVins.some((target) => (vin && vin === target) || (provId && provId === target));
    });
    const sold = Math.max(0, alertVins.length - matches.length);
    return { activeAlertMatches: matches, soldCount: sold };
  }, [listings, alertVins, isVinFilterCleared]);

  const matchedCount = activeAlertMatches.length;
  const isAlertVinFilterActive = alertVins.length > 0 && !isVinFilterCleared;

  const handleClearAlertVinFilter = () => {
    setIsVinFilterCleared(true);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('vins');
      url.searchParams.delete('vin');
      window.history.replaceState({}, '', url.toString());
    }
  };

  // Keep filter in sync if queryModel or searchParams update (case-insensitively normalizing e.g. 'sienna' -> 'Sienna')
  useEffect(() => {
    if (!queryModel) return;
    const clean = queryModel.toLowerCase().trim();
    const cleanNoHyphen = clean.replace(/-/g, ' ');
    const matched = listings.find((l) => {
      const itemClean = l.model.toLowerCase().trim();
      const itemNoHyphen = itemClean.replace(/-/g, ' ');
      return (
        itemClean === clean ||
        itemNoHyphen === cleanNoHyphen ||
        itemNoHyphen.startsWith(cleanNoHyphen) ||
        cleanNoHyphen.startsWith(itemNoHyphen)
      );
    });
    const targetModel = matched ? matched.model : queryModel;
    if (filters.model !== targetModel) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFilters((prev) => ({ ...prev, model: targetModel }));
      setVisibleCount(PAGE_SIZE);
    }
  }, [queryModel, listings, filters.model]);

  const availableModels = useMemo(() => {
    const set = new Set<string>();
    listings.forEach((item) => set.add(normalizeModelName(item.model)));
    DEFAULT_MODELS.forEach((m) => set.add(m));
    if (filters.model) {
      set.add(normalizeModelName(filters.model));
    }
    return Array.from(set).sort();
  }, [listings, filters.model]);

  const availableTrims = useMemo(() => {
    const set = new Set<string>();
    const targetMake = (filters.make || '').toLowerCase().trim();
    const targetModel = filters.model ? normalizeModelName(filters.model).toLowerCase() : '';
    listings.forEach((item) => {
      if (targetMake && (item.make || '').toLowerCase().trim() !== targetMake) {
        return;
      }
      const itemModelNorm = normalizeModelName(item.model).toLowerCase();
      if (targetModel && itemModelNorm !== targetModel) {
        return;
      }
      const cleanTrim = normalizeTrimLabel(item.trim, item.model);
      if (cleanTrim) {
        set.add(cleanTrim);
      }
    });
    if (filters.trim) {
      set.add(filters.trim);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [listings, filters.make, filters.model, filters.trim]);

  const availableLocations = useMemo(() => {
    const locMap = new Map<string, string>([
      ['Vancouver', 'Vancouver (Downtown)'],
      ['Burnaby', 'Burnaby'],
      ['Surrey', 'Surrey (Guildford)'],
      ['Richmond', 'Richmond'],
      ['Coquitlam', 'Coquitlam / Tri-Cities'],
      ['Port Moody', 'Port Moody (Tri-Cities)'],
      ['Pitt Meadows', 'Pitt Meadows (West Coast)'],
      ['Langley', 'Langley'],
      ['Abbotsford', 'Abbotsford'],
      ['Chilliwack', 'Chilliwack'],
      ['Victoria', 'Victoria (Vancouver Island)'],
      ['Duncan', 'Duncan (Vancouver Island)'],
      ['Vancouver Island', 'Vancouver Island'],
      ['New Westminster', 'New Westminster'],
      ['Kelowna', 'Kelowna (Interior BC / Okanagan)'],
      ['Vernon', 'Vernon (North Okanagan / Interior BC)'],
      ['Interior BC', 'Interior BC'],
      ['Toronto', 'Toronto (GTA / Ontario)'],
      ['Mississauga', 'Mississauga (GTA / Ontario)'],
      ['Brampton', 'Brampton (GTA / Ontario)'],
      ['Markham', 'Markham (GTA / Ontario)'],
      ['Vaughan', 'Vaughan (GTA / Ontario)'],
      ['Richmond Hill', 'Richmond Hill (GTA / Ontario)'],
      ['Oakville', 'Oakville (GTA / Ontario)'],
      ['Hamilton', 'Hamilton (Golden Horseshoe / Ontario)'],
      ['Pickering', 'Pickering (Durham / Ontario)'],
      ['Whitby', 'Whitby (Durham / Ontario)'],
      ['Georgetown', 'Georgetown (Halton Hills / Ontario)'],
      ['Simcoe', 'Simcoe (Southwestern Ontario)'],
      ['GTA / Ontario', 'GTA / Ontario'],
    ]);
    listings.forEach((item) => {
      const lowerDealer = item.dealerName.toLowerCase();
      const city =
        item.dealerCity ||
        (lowerDealer.includes('peace arch') || lowerDealer.includes('white rock')
          ? 'South Surrey / White Rock'
          : lowerDealer.includes('surrey')
          ? 'Surrey'
          : lowerDealer.includes('west coast')
          ? 'Pitt Meadows'
          : lowerDealer.includes('port moody') || lowerDealer.includes('port-moody')
          ? 'Port Moody'
          : lowerDealer.includes('langley')
          ? 'Langley'
          : lowerDealer.includes('nanaimo')
          ? 'Nanaimo'
          : lowerDealer.includes('richmond hill') || lowerDealer.includes('richmond-hill')
          ? 'Richmond Hill'
          : lowerDealer.includes('richmond') || lowerDealer.includes('openroad')
          ? 'Richmond'
          : lowerDealer.includes('valley') || lowerDealer.includes('chilliwack')
          ? 'Chilliwack'
          : lowerDealer.includes('abbotsford')
          ? 'Abbotsford'
          : lowerDealer.includes('duncan')
          ? 'Duncan'
          : lowerDealer.includes('victoria')
          ? 'Victoria'
          : lowerDealer.includes('kelowna')
          ? 'Kelowna'
          : lowerDealer.includes('vernon')
          ? 'Vernon'
          : lowerDealer.includes('westminster')
          ? 'New Westminster'
          : lowerDealer.includes('ken shaw') || lowerDealer.includes('downtown toyota') || lowerDealer.includes('toronto')
          ? 'Toronto'
          : lowerDealer.includes('erin park') || lowerDealer.includes('mississauga')
          ? 'Mississauga'
          : lowerDealer.includes('attrell') || lowerDealer.includes('brampton')
          ? 'Brampton'
          : lowerDealer.includes('don valley') || lowerDealer.includes('markham')
          ? 'Markham'
          : lowerDealer.includes('thornhill') || lowerDealer.includes('vaughan')
          ? 'Vaughan'
          : lowerDealer.includes('oakville')
          ? 'Oakville'
          : lowerDealer.includes('upper james') || lowerDealer.includes('hamilton')
          ? 'Hamilton'
          : lowerDealer.includes('pickering')
          ? 'Pickering'
          : lowerDealer.includes('whitby')
          ? 'Whitby'
          : lowerDealer.includes('georgetown')
          ? 'Georgetown'
          : lowerDealer.includes('simcoe')
          ? 'Simcoe'
          : 'Vancouver');

      if (city.toLowerCase() === 'vancouver') {
        locMap.set('Vancouver', 'Vancouver (Downtown)');
      } else if (city.toLowerCase().includes('white rock') || city.toLowerCase().includes('peace arch')) {
        locMap.set('South Surrey / White Rock', 'South Surrey / White Rock');
      } else if (city.toLowerCase() === 'surrey') {
        locMap.set('Surrey', 'Surrey (Guildford)');
      } else if (city.toLowerCase() === 'langley') {
        locMap.set('Langley', 'Langley');
      } else if (city.toLowerCase() === 'nanaimo') {
        locMap.set('Nanaimo', 'Nanaimo (Vancouver Island)');
      } else if (city.toLowerCase() === 'richmond') {
        locMap.set('Richmond', 'Richmond');
      } else if (city.toLowerCase() === 'pitt meadows' || city.toLowerCase().includes('pitt')) {
        locMap.set('Pitt Meadows', 'Pitt Meadows (West Coast)');
      } else if (city.toLowerCase() === 'duncan') {
        locMap.set('Duncan', 'Duncan (Vancouver Island)');
      } else if (city.toLowerCase() === 'victoria' || city.toLowerCase().includes('island')) {
        locMap.set('Victoria', 'Victoria (Vancouver Island)');
      } else if (city.toLowerCase() === 'kelowna') {
        locMap.set('Kelowna', 'Kelowna (Interior BC / Okanagan)');
      } else if (city.toLowerCase() === 'vernon') {
        locMap.set('Vernon', 'Vernon (North Okanagan / Interior BC)');
      } else if (city.toLowerCase() === 'new westminster' || city.toLowerCase().includes('westminster')) {
        locMap.set('New Westminster', 'New Westminster');
      } else if (city.toLowerCase().includes('okanagan') || city.toLowerCase().includes('interior')) {
        locMap.set('Interior BC', 'Interior BC');
      } else if (city.toLowerCase() === 'toronto') {
        locMap.set('Toronto', 'Toronto (GTA / Ontario)');
      } else if (city.toLowerCase() === 'mississauga') {
        locMap.set('Mississauga', 'Mississauga (GTA / Ontario)');
      } else if (city.toLowerCase() === 'brampton') {
        locMap.set('Brampton', 'Brampton (GTA / Ontario)');
      } else if (city.toLowerCase() === 'georgetown') {
        locMap.set('Georgetown', 'Georgetown (Halton Hills / Ontario)');
      } else if (city.toLowerCase() === 'simcoe') {
        locMap.set('Simcoe', 'Simcoe (Southwestern Ontario)');
      } else if (!locMap.has(city)) {
        locMap.set(city, city);
      }
    });

    return Array.from(locMap.entries()).map(([value, label]) => ({ value, label }));
  }, [listings]);

  const availableDealers = useMemo(() => {
    const set = new Set<string>();
    Object.values(DEALERS).forEach((d) => set.add(d.name));
    listings.forEach((item) => set.add(item.dealerName));
    return Array.from(set).sort();
  }, [listings]);

  const userCoordinates = useMemo(() => {
    if (filters.userCoordinates) return filters.userCoordinates;
    if (filters.location) {
      return getPresetCoordinates(filters.location);
    }
    return null;
  }, [filters.userCoordinates, filters.location]);

  const activeRegion = useMemo<'BC' | 'ON' | 'AB' | null>(() => {
    const fromLocation = getLocationProvince(filters.location);
    if (fromLocation) return fromLocation;
    if (userCoordinates) {
      if (userCoordinates.lng > -95) return 'ON';
      if (userCoordinates.lng > -114.5 && userCoordinates.lng <= -110) return 'AB';
      return 'BC';
    }
    return null;
  }, [filters.location, userCoordinates]);

  const filteredListings = useMemo(() => {
    // 1. Calculate distance for each listing if user location coordinates are present
    const withDistance = listings.map((item) => {
      let distanceKm: number | null = null;
      if (userCoordinates) {
        const dealerCoords = getDealerCoordinates(item.dealerName, item.dealerCity);
        if (dealerCoords) {
          distanceKm = calculateDistanceKm(
            userCoordinates.lat,
            userCoordinates.lng,
            dealerCoords.lat,
            dealerCoords.lng
          );
        }
      }
      return {
        ...item,
        distanceKm,
      };
    });

    const hasRecentObservation = withDistance.some((item) => {
      const st = (item.status || '').toLowerCase();
      const lc = (item.lifecycleStatus || item.lifecycle_status || 'active').toLowerCase();
      if (
        lc === 'sold' ||
        lc === 'unlisted' ||
        st.includes('stale') ||
        st.includes('no longer') ||
        st.includes('removed') ||
        st.includes('quarantined') ||
        st.includes('sold')
      ) {
        return false;
      }
      const checkTime = new Date(item.lastChecked).getTime();
      return !isNaN(checkTime) && currentTime - checkTime <= 48 * 3600 * 1000;
    });

    // 2. Filter listings based on active facets
    const filtered = withDistance.filter((item) => {
      // Alert VIN deep-link isolation: filter down to matching alerted records when active
      if (isAlertVinFilterActive && matchedCount > 0) {
        const itemVin = (item.vin || '').toUpperCase();
        const itemProv = (item.provisionalId || '').toUpperCase();
        const matchesAlertVin = alertVins.some(
          (target) => (itemVin && itemVin === target) || (itemProv && itemProv === target)
        );
        if (!matchesAlertVin) {
          return false;
        }
      }

      // Make facet
      if (filters.make) {
        const filterMake = filters.make.toLowerCase().trim();
        const itemMake = (item.make || '').toLowerCase().trim();
        if (itemMake !== filterMake) {
          return false;
        }
      }

      // Model facet
      if (filters.model) {
        const filterModel = filters.model.toLowerCase().trim();
        const itemModel = item.model.toLowerCase().trim();
        const cleanFilter = filterModel.replace(/^lexus\s+/, '');
        const cleanItem = itemModel.replace(/^lexus\s+/, '');
        const itemPowertrain = (item.powertrain || '').toLowerCase().trim();
        const itemTrim = (item.trim || '').toLowerCase().trim();

        const matchesExact =
          itemModel === filterModel ||
          cleanItem === cleanFilter ||
          (filterModel === 'sienna' && /^sienna\b/i.test(itemModel));
        const isTargetPhev =
          filterModel.includes('plug-in') ||
          filterModel.includes('prime') ||
          filterModel.includes('phev');
        const isItemPhev =
          itemModel.includes('prime') ||
          itemModel.includes('plug-in') ||
          itemPowertrain.includes('plug-in') ||
          itemTrim.includes('prime');

        let matchesModel = matchesExact;
        if (!matchesModel) {
          if (isTargetPhev) {
            matchesModel =
              (filterModel.includes('rav4') && itemModel.includes('rav4') && isItemPhev) ||
              (filterModel.includes('prius') && itemModel.includes('prius') && isItemPhev) ||
              (isItemPhev && itemModel.includes(filterModel));
          } else {
            const isTargetHev = filterModel.includes('hybrid') || filterModel.includes('hev');
            const isItemHev =
              itemModel.includes('hybrid') ||
              itemPowertrain.includes('hybrid') ||
              itemTrim.includes('hybrid');
            if (isTargetHev) {
              matchesModel =
                itemModel === filterModel ||
                (itemModel.includes(filterModel) && !isItemPhev) ||
                (filterModel.split(' ')[0] === itemModel.split(' ')[0] && isItemHev && !isItemPhev);
            } else {
              matchesModel =
                itemModel === filterModel ||
                (!isItemPhev && !isItemHev && (itemModel.includes(filterModel) || filterModel.includes(itemModel)));
            }
          }
        }

        if (!matchesModel) {
          return false;
        }
      }

      // Trim facet
      if (filters.trim) {
        const targetTrim = filters.trim.toLowerCase().trim();
        const itemCleanTrim = (normalizeTrimLabel(item.trim, item.model) || item.trim || '').toLowerCase().trim();
        if (itemCleanTrim !== targetTrim) {
          return false;
        }
      }

      // Drivetrain facet (FWD / AWD)
      if (filters.drivetrain) {
        const targetDt = (normalizeDrivetrain(filters.drivetrain) || filters.drivetrain).toUpperCase();
        const itemDt = normalizeDrivetrain(item.driveTrain, item.trim, item.model, item.powertrain);
        if (itemDt !== targetDt) {
          return false;
        }
      }

      // Status facet: Default state is "Active / Verified Live" ('advertised')
      const statusFilter = (filters.status ?? 'advertised').toLowerCase().trim();
      if (statusFilter === 'advertised' || statusFilter === 'active') {
        const itemStatus = item.status.toLowerCase();
        const lcStatus = (item.lifecycleStatus || item.lifecycle_status || 'active').toLowerCase();
        if (lcStatus === 'sold' || lcStatus === 'unlisted') {
          return false;
        }
        // Exclude stale, no longer observed, removed, quarantined, sold
        if (
          itemStatus.includes('stale') ||
          itemStatus.includes('no longer') ||
          itemStatus.includes('removed') ||
          itemStatus.includes('quarantined') ||
          itemStatus.includes('sold')
        ) {
          return false;
        }
        // Exclude anything older than 48 hours when recent sweep data is present
        if (hasRecentObservation) {
          const checkTime = new Date(item.lastChecked).getTime();
          if (!isNaN(checkTime) && currentTime - checkTime > 48 * 3600 * 1000) {
            return false;
          }
        }
      } else if (statusFilter !== 'all' && statusFilter !== '') {
        if (item.status.toLowerCase() !== filters.status.toLowerCase()) {
          return false;
        }
      }

      // Province / Regional group facet
      const targetProvince = getLocationProvince(filters.location);
      if (targetProvince) {
        if (getListingProvince(item) !== targetProvince) {
          return false;
        }
      }

      // Explicit Dealer facet (if separate from location preset)
      if (
        filters.dealer &&
        filters.dealer !== filters.location &&
        !userCoordinates &&
        !targetProvince
      ) {
        const dQuery = filters.dealer.toLowerCase().trim();
        if (!item.dealerName.toLowerCase().includes(dQuery)) {
          return false;
        }
      }

      // Max Distance radius filter (only applied when point coordinates are active)
      if (filters.maxDistance && userCoordinates) {
        const maxDist = parseFloat(filters.maxDistance);
        if (!isNaN(maxDist)) {
          if (item.distanceKm == null || item.distanceKm > maxDist) {
            return false;
          }
        }
      }

      // Min Price
      if (filters.minPrice) {
        const min = parseFloat(filters.minPrice);
        const price = item.sellingPrice ?? item.msrp ?? 0;
        if (!isNaN(min) && price < min) return false;
      }

      // Max Price
      if (filters.maxPrice) {
        const max = parseFloat(filters.maxPrice);
        const price = item.sellingPrice ?? item.msrp ?? 0;
        if (!isNaN(max) && price > max) return false;
      }

      // Search keyword
      if (filters.search) {
        const q = filters.search.toLowerCase().trim();
        const fullSpec = `${item.modelYear} ${item.make} ${item.model} ${item.trim || ''} ${item.vin || ''} ${item.provisionalId || ''} ${item.exteriorColor || ''}`.toLowerCase();
        if (!fullSpec.includes(q)) return false;
      }

      // Cancellations-only filter
      if (filters.cancellationsOnly) {
        const isCancel = Boolean(item.is_likely_cancellation || item.isLikelyCancellation);
        const days = item.days_on_lot ?? item.daysOnLot ?? 0;
        if (!isCancel && days < 5) return false;
      }

      return true;
    });

    // 3. Sorting Engine
    const shouldSortNearest = filters.sortNearest ?? Boolean(userCoordinates);
    const activeSort =
      filters.sortBy || (shouldSortNearest && userCoordinates ? 'distance_asc' : 'newest');

    filtered.sort((a, b) => {
      if (activeSort === 'cancellations') {
        const cancelA = Boolean(a.is_likely_cancellation || a.isLikelyCancellation);
        const cancelB = Boolean(b.is_likely_cancellation || b.isLikelyCancellation);
        if (cancelA !== cancelB) {
          return cancelB ? 1 : -1;
        }
        const daysA = a.days_on_lot ?? a.daysOnLot ?? 0;
        const daysB = b.days_on_lot ?? b.daysOnLot ?? 0;
        if (daysB !== daysA) {
          return daysB - daysA;
        }
        return a.id.localeCompare(b.id);
      }

      if (activeSort === 'newest') {
        const dateA = new Date(a.postedAt || a.firstSeenAt || a.lastChecked || 0).getTime();
        const dateB = new Date(b.postedAt || b.firstSeenAt || b.lastChecked || 0).getTime();
        if (dateB !== dateA) return dateB - dateA;
        return a.id.localeCompare(b.id);
      }

      if (activeSort === 'price_asc') {
        const priceA = a.sellingPrice != null ? a.sellingPrice : (a.msrp != null ? a.msrp : null);
        const priceB = b.sellingPrice != null ? b.sellingPrice : (b.msrp != null ? b.msrp : null);
        if (priceA == null && priceB == null) return 0;
        if (priceA == null) return 1;
        if (priceB == null) return -1;
        if (priceA !== priceB) return priceA - priceB;
        return a.id.localeCompare(b.id);
      }

      if (activeSort === 'price_desc') {
        const priceA = a.sellingPrice != null ? a.sellingPrice : (a.msrp != null ? a.msrp : null);
        const priceB = b.sellingPrice != null ? b.sellingPrice : (b.msrp != null ? b.msrp : null);
        if (priceA == null && priceB == null) return 0;
        if (priceA == null) return 1;
        if (priceB == null) return -1;
        if (priceA !== priceB) return priceB - priceA;
        return a.id.localeCompare(b.id);
      }

      if (activeSort === 'distance_asc') {
        const distA = a.distanceKm != null ? a.distanceKm : Infinity;
        const distB = b.distanceKm != null ? b.distanceKm : Infinity;
        if (distA !== distB) return distA - distB;
        return a.id.localeCompare(b.id);
      }

      if (activeSort === 'status') {
        const getStatusRank = (status?: string | null) => {
          const s = (status || '').toLowerCase();
          // On lot units ('advertised') first
          if (s.includes('advertised') || s.includes('on lot') || s.includes('on_lot')) return 0;
          // In transit units ('incoming') second
          if (s.includes('incoming') || s.includes('transit') || s.includes('order')) return 1;
          return 2;
        };
        const rankA = getStatusRank(a.status);
        const rankB = getStatusRank(b.status);
        if (rankA !== rankB) return rankA - rankB;
        // Tie-breaker: newest
        const dateA = new Date(a.postedAt || a.firstSeenAt || a.lastChecked || 0).getTime();
        const dateB = new Date(b.postedAt || b.firstSeenAt || b.lastChecked || 0).getTime();
        return dateB - dateA;
      }

      return 0;
    });

    return filtered;
  }, [
    listings,
    filters,
    userCoordinates,
    currentTime,
    isAlertVinFilterActive,
    matchedCount,
    alertVins,
  ]);

  const [fetchedGearCounts, setFetchedGearCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    if (popularityCounts) return;
    let isMounted = true;
    fetch('/api/accessories/popular')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isMounted && data?.counts && typeof data.counts === 'object') {
          setFetchedGearCounts(data.counts);
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, [popularityCounts]);

  const effectiveGearCounts = popularityCounts || fetchedGearCounts;
  const gearModelContext = filters.model || (filters.make === 'Lexus' ? 'Lexus' : undefined);
  const gearItems = useMemo(() => {
    const raw = getAccessoriesForModel(gearModelContext, effectiveGearCounts);
    return raw.filter(
      (item) =>
        !/speaker|audio|amplifier|subwoofer|beat-sonic|tweeter/i.test(
          `${item.id} ${item.title} ${item.category}`
        )
    );
  }, [gearModelContext, effectiveGearCounts]);

  const displayedListings = useMemo(
    () => filteredListings.slice(0, visibleCount),
    [filteredListings, visibleCount]
  );

  const { showReminder, recordListingClick, dismissReminder } = useDonationReminder();

  const isEnabled = checkInventoryDiscoveryEnabled(
    previewOverride !== undefined ? previewOverride : isPreviewQuery
  );

  if (!isEnabled) {
    return (
      <div
        data-testid="inventory-disabled-screen"
        className="max-w-md w-full mx-auto rounded-2xl border border-zinc-800 bg-zinc-900/90 p-8 text-center space-y-4 shadow-xl backdrop-blur-md"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-950/80 text-amber-400 border border-amber-900/60">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="text-xl font-bold text-white tracking-tight">
          Inventory Discovery (Private Pilot)
        </h2>
        <p className="text-xs text-zinc-400 leading-relaxed">
          The ToyotaWaits.ca public inventory explorer is currently in private trial mode under Master Plan V3.2. Automated polite sweeps are validating dealer endpoints.
        </p>
      </div>
    );
  }

  const isFiltered = Boolean(
    filters.make ||
    (filters.model && filters.model.toLowerCase() !== 'all') ||
    (filters.status && filters.status !== 'advertised' && filters.status !== 'active') ||
    filters.location ||
    filters.dealer ||
    filters.minPrice ||
    filters.maxPrice ||
    filters.search
  );

  const displayCount =
    !isFiltered && totalFleetCount != null
      ? totalFleetCount
      : filteredListings.length >= 1000 && totalFleetCount != null
      ? totalFleetCount
      : filteredListings.length;

  return (
    <div className="space-y-3 sm:space-y-4" data-testid="inventory-explorer">
      {!dismissedBanner && isAlertVerifiedQuery && (
        <div
          data-testid="alert-verified-banner"
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/40 bg-emerald-950/40 px-4 py-3 text-xs sm:text-sm text-emerald-200 shadow-sm"
        >
          <span>
            ✅ <strong>180-Day Free Allocation Pass Activated!</strong> Your email is verified and we are now monitoring Lower Mainland dealer drops for your vehicle.
          </span>
          <button
            type="button"
            onClick={() => setDismissedBanner(true)}
            aria-label="Dismiss confirmation banner"
            className="text-emerald-300/80 hover:text-white text-xs font-semibold shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {!dismissedBanner && isAlertUnsubscribedQuery && (
        <div
          data-testid="alert-unsubscribed-banner"
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-zinc-700 bg-zinc-900/80 px-4 py-3 text-xs sm:text-sm text-zinc-300 shadow-sm"
        >
          <span>
            You have been unsubscribed from your 180-day allocation drop alert pass.
          </span>
          <button
            type="button"
            onClick={() => setDismissedBanner(true)}
            aria-label="Dismiss unsubscribed banner"
            className="text-zinc-400 hover:text-white text-xs font-semibold shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Alert VIN Context Banner & Advisory Notes */}
      {isAlertVinFilterActive && (
        <div
          data-testid="alert-vin-context-banner"
          role="status"
          className="rounded-xl border border-blue-500/30 bg-blue-950/40 p-3 sm:p-4 text-xs sm:text-sm text-blue-200 shadow-md space-y-2 backdrop-blur-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="flex h-2.5 w-2.5 rounded-full bg-blue-400 animate-pulse shrink-0"
                aria-hidden="true"
              />
              <span className="font-semibold text-white">
                {matchedCount > 0
                  ? `Showing ${matchedCount} matching ${
                      matchedCount === 1 ? 'allocation' : 'allocations'
                    } from your alert`
                  : `Showing active inventory below`}
              </span>
            </div>
            <button
              type="button"
              data-testid="clear-vin-filter-btn"
              onClick={handleClearAlertVinFilter}
              className="inline-flex items-center gap-1 rounded-lg bg-blue-900/60 hover:bg-blue-800/80 border border-blue-700/50 px-2.5 py-1 text-xs font-semibold text-blue-200 hover:text-white transition cursor-pointer shrink-0"
            >
              Clear Filter / View All
            </button>
          </div>

          {soldCount > 0 && (
            <div
              data-testid="alert-vin-sold-advisory"
              className="flex items-center gap-1.5 text-xs text-amber-300 pt-1.5 border-t border-blue-900/40"
            >
              <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0" aria-hidden="true" />
              <span>
                {soldCount} of your alerted allocations was spoken for today. Showing active units below.
              </span>
            </div>
          )}
        </div>
      )}

      {/* Search & Filter Bar (Elevated immediately below header) */}
      <InventoryFilterBar
        filters={filters}
        onFilterChange={handleFilterChange}
        availableModels={availableModels}
        availableTrims={availableTrims}
        availableLocations={availableLocations}
        availableDealers={availableDealers}
        totalResults={displayCount}
        totalFleetCount={totalFleetCount ?? undefined}
        totalCount={totalFleetCount ?? undefined}
        onOpenAlertModal={() => setIsAlertModalOpen(true)}
        onRequestDealership={() => setIsRequestModalOpen(true)}
        cancellationsCount={cancellationsCount}
        onToggleCancellations={handleToggleCancellations}
      />

      {/* Allocation Priority Pass Validation Banner (CA Active Inventory only) */}
      {isCanadianMarket && (() => {
        const allocationTarget = resolveAllocationBannerTarget(filters.model);
        return (
          <Suspense fallback={null}>
            <AllocationTestBanner
              modelSlug={allocationTarget.modelSlug}
              modelName={allocationTarget.modelName}
              placement="inventory"
              initialRegion={activeRegion ?? undefined}
              className="my-2"
            />
          </Suspense>
        );
      })()}

      {/* Contextual In-Feed Drop Alert Prompt for Specific Searches */}
      {filters.model && filters.model.toLowerCase() !== 'all' && filteredListings.length > 0 && (
        <div
          data-testid="in-feed-alert-subbar"
          className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-zinc-300"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Bell className="h-3.5 w-3.5 text-amber-400 shrink-0" aria-hidden="true" />
            <span className="truncate">
              Want an alert when a new {filters.model} drops?{' '}
            </span>
          </div>
          <button
            type="button"
            data-testid="in-feed-alert-btn"
            onClick={() => setIsAlertModalOpen(true)}
            className="text-amber-400 hover:text-amber-300 font-semibold underline underline-offset-2 shrink-0 transition-colors"
          >
            Set Drop Alert
          </button>
        </div>
      )}

      {/* Ontario OMVIC All-In Price Checker Contextual Banner */}
      {(activeRegion === 'ON' ||
        displayedListings.some((item) => getListingProvince(item) === 'ON')) && (
        <div
          data-testid="ontario-omvic-banner"
          className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-zinc-900/90 border border-amber-500/30 text-xs text-zinc-200"
        >
          <Link
            href="/tools/omvic-checker"
            className="text-amber-300 hover:text-amber-200 font-medium transition-colors"
          >
            📋 Verifying an Ontario quote? Audit your bill of sale with our free OMVIC All-In Price Checker →
          </Link>
        </div>
      )}

      {/* Listings Grid (Rendered immediately below filter bar for mobile visibility above the fold) */}
      {filteredListings.length > 0 ? (
        <>
          <section
            data-testid="listings-grid"
            aria-label="Observed inventory listings"
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4"
          >
            {displayedListings.map((listing, index) => {
              const shouldInsertGear = (index + 1) % 2 === 0 && gearItems.length > 0;
              const gearItem = shouldInsertGear
                ? gearItems[Math.floor(index / 2) % gearItems.length]
                : null;
              const isOntarioListingOrRegion =
                activeRegion === 'ON' || getListingProvince(listing) === 'ON';
              const shouldInsertOntarioInsurance =
                (index + 1) % 8 === 0 && isOntarioListingOrRegion;
              const isHighTheftOntario =
                isOntarioListingOrRegion &&
                isOntarioHighTheftModel(filters.model || listing.model);
              const firstHighTheftIndex = displayedListings.findIndex(
                (item) =>
                  (activeRegion === 'ON' || getListingProvince(item) === 'ON') &&
                  isOntarioHighTheftModel(filters.model || item.model)
              );
              const shouldInsertOntarioAntiTheft =
                isHighTheftOntario && index === firstHighTheftIndex;

              const mapleModelKey: MapleTorqueModelKey | null =
                isCanadianMarket && (index + 1) % 10 === 4
                  ? resolveMapleTorqueModelKey(
                      filters.model && filters.model !== 'all' ? filters.model : listing.model
                    ) ||
                    displayedListings
                      .map((item) => resolveMapleTorqueModelKey(item.model))
                      .find((key): key is MapleTorqueModelKey => Boolean(key)) ||
                    null
                  : null;
              const mapleOption = mapleModelKey
                ? MAPLETORQUE_FITMENT_ITEMS.find(
                    (entry) => entry.modelKey === mapleModelKey && entry.isPrimary
                  ) ||
                  MAPLETORQUE_FITMENT_ITEMS.find(
                    (entry) => entry.modelKey === mapleModelKey
                  ) ||
                  null
                : null;
              const mapleModelDisplay =
                mapleModelKey === 'grand-highlander'
                  ? 'Grand Highlander'
                  : mapleModelKey === 'sienna'
                  ? 'Sienna'
                  : 'RAV4';

              return (
                <React.Fragment key={listing.id}>
                  <VehicleListingCard
                    {...listing}
                    onListingClick={recordListingClick}
                  />
                  {shouldInsertOntarioAntiTheft && (
                    <OntarioAntiTheftCard
                      key={`ontario-anti-theft-${index}`}
                      province="ON"
                      model={filters.model || listing.model}
                    />
                  )}
                  {shouldInsertGear && gearItem && (
                    <InventoryGearCard
                      key={`gear-strip-${gearItem.id}-${index}`}
                      item={gearItem}
                      modelContext={gearModelContext}
                    />
                  )}
                  {shouldInsertOntarioInsurance && (
                    <OntarioInsuranceCard
                      key={`ontario-insurance-${index}`}
                      region="ON"
                      modelContext={filters.model || listing.model}
                    />
                  )}
                  {mapleOption && (
                    <aside
                      key={`mapletorque-inventory-strip-${index}`}
                      data-testid="mapletorque-inventory-strip"
                      aria-label={`Sponsored MapleTorque ${mapleModelDisplay} floor liners`}
                      className="md:col-span-2 xl:col-span-3 rounded-xl border border-amber-500/40 bg-zinc-950/90 p-3.5 sm:p-4 text-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                          SPONSORED · CANADIAN RETAILER (CAMBRIDGE, ON)
                        </div>
                        <p className="text-xs sm:text-sm font-bold text-white">
                          Picking up a {mapleModelDisplay}? Protect your carpet in CAD with zero duties.
                        </p>
                        <p className="text-xs text-zinc-300">
                          In-stock Husky WeatherBeater custom floor &amp; cargo liners from MapleTorque.
                        </p>
                      </div>
                      <a
                        href={mapleOption.href}
                        target="_blank"
                        rel="sponsored noopener noreferrer nofollow"
                        onClick={(e) => {
                          e.stopPropagation();
                          trackMapleTorqueGearClick({
                            accessoryId: mapleOption.slug,
                            model: mapleOption.modelKey,
                            placement: 'inventory_feed',
                          });
                          if (!isAnalyticsOptedOut()) {
                            trackAffiliateClick({
                              accessory_id: mapleOption.slug,
                              placement: 'inventory_feed',
                              model_context: mapleOption.modelKey,
                              target_url: mapleOption.href,
                            });
                          }
                        }}
                        className="inline-flex shrink-0 items-center justify-center rounded-lg border border-amber-500/50 bg-amber-500/15 hover:bg-amber-500/25 px-3.5 py-2 text-xs font-bold text-amber-300 hover:text-amber-200 transition-colors"
                      >
                        Check {mapleModelDisplay} CAD Fitment →
                      </a>
                    </aside>
                  )}
                </React.Fragment>
              );
            })}
          </section>

          {/* Load More / Showing All Footer Control */}
          <div className="pt-2 pb-1 text-center" data-testid="pagination-footer">
            {visibleCount < filteredListings.length ? (
              <div data-testid="load-more-section" className="flex flex-col items-center">
                <p
                  data-testid="load-more-counter"
                  className="text-xs text-neutral-400 mb-3"
                >
                  Showing {displayedListings.length} of {filteredListings.length} vehicles
                </p>
                <button
                  type="button"
                  data-testid="load-more-btn"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="px-6 py-2.5 rounded-xl border border-neutral-700 bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-sm transition-colors shadow-sm"
                >
                  Load 24 More Vehicles ({filteredListings.length - displayedListings.length} remaining)
                </button>
              </div>
            ) : (
              <p
                data-testid="showing-all-message"
                className="text-xs text-neutral-400"
              >
                Showing all {filteredListings.length.toLocaleString('en-CA')} observed vehicles
              </p>
            )}
          </div>
        </>
      ) : (
        <div
          data-testid="no-results-message"
          className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-8 text-center space-y-4"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-zinc-800 text-zinc-400">
            <Car className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="text-sm font-semibold text-zinc-200">No matching listings observed</h3>
          {filters.model && filters.model.toLowerCase() !== 'all' && (
            <div className="space-y-3 max-w-md mx-auto">
              <p className="text-xs text-zinc-300 leading-relaxed">
                No active allocations found for this model right now. Be the first to know when a dealer lists one:
              </p>
              <div>
                <button
                  type="button"
                  data-testid="empty-state-alert-btn"
                  onClick={() => setIsAlertModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20 active:scale-95 transition-all shadow-sm"
                >
                  <Bell className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Set Drop Alert for {filters.model}</span>
                </button>
              </div>
            </div>
          )}

          {/* Dealership Request Zero-Results Prompt */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-4 max-w-md mx-auto space-y-3">
            <p className="text-xs text-zinc-400 leading-relaxed">
              We currently sweep select dealerships across BC and Ontario. If your local store is missing, let us know and we&apos;ll configure its lot feed.
            </p>
            <div>
              <button
                type="button"
                data-testid="request-dealership-btn"
                onClick={() => setIsRequestModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-500 text-white active:scale-95 transition-all shadow-sm"
              >
                <span>📍 Request We Add Your Dealership</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pilot Coverage Disclosure (Positioned beneath listings grid) */}
      <CoverageDisclosureBanner />

      {/* Allocation Drop Alerts Modal */}
      <InventoryAlertModal
        isOpen={isAlertModalOpen}
        onClose={() => setIsAlertModalOpen(false)}
        initialModel={filters.model}
        initialTrim={filters.search || 'ALL'}
        initialRegion={
          filters.location && filters.location !== 'Near Me (GPS)'
            ? `${filters.location}, ${getLocationProvince(filters.location) || 'BC'}`
            : 'Lower Mainland, BC'
        }
        availableModels={availableModels}
      />

      {/* Intake Modal: Request Dealership */}
      <RequestDealershipModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        initialCity={
          filters.location && filters.location !== 'Near Me (GPS)' && filters.location !== 'all'
            ? filters.location
            : ''
        }
        initialProvince={
          (filters.location && getLocationProvince(filters.location)) || activeRegion || 'BC'
        }
        sourceFilterState={filters}
      />

      {/* Non-intrusive Weekly Pipeline Brief Reminder after 3 listing views */}
      <NewsletterToast
        isOpen={showReminder}
        onDismiss={dismissReminder}
      />
    </div>
  );
}
