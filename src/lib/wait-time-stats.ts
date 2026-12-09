import { clampWaitDays, MAX_WAIT_TIME_DAYS } from '@/lib/estimator';
import type { ModelRegistryEntry } from '@/lib/data/model-registry';

/** Minimum wait days required to treat a delivery as a factory allocation rather than an off-the-lot pickup. */
export const MIN_VALID_ALLOCATION_DAYS = 14;

/** Minimum valid allocation records required before overriding a model's baseline benchmark. */
export const MIN_CROWD_SAMPLE_THRESHOLD = 5;

/** Realistic lower-bound median wait time (days) for high-demand hybrid/PHEV models. */
export const HIGH_DEMAND_MIN_MEDIAN_DAYS = 30;

/** Realistic lower-bound median wait time (days) for standard models. */
export const STANDARD_MIN_MEDIAN_DAYS = 21;

const HIGH_DEMAND_HYBRID_PHEV_SLUGS = new Set([
  'rav4',
  'sienna',
  'grand-highlander',
  'corolla-cross',
  'prius',
  'prius-prime',
  'highlander',
  'crown-signia',
  'lexus-nx',
  'lexus-rx',
  'lexus-tx',
  'sequoia',
]);

export interface RawSubmissionRecord {
  id: string;
  created_at?: string;
  order_date?: string;
  delivery_date?: string | null;
  wait_days?: number | null;
  province?: string;
  city?: string;
  model?: string;
  powertrain?: string;
  trim?: string;
  pricing?: string;
  status?: string;
}

/**
 * Returns the realistic lower-bound median wait-time floor (in days) for a model.
 */
export function getMinimumWaitDaysFloor(
  modelConfig: Pick<ModelRegistryEntry, 'slug' | 'powertrains'>
): number {
  if (HIGH_DEMAND_HYBRID_PHEV_SLUGS.has(modelConfig.slug.toLowerCase())) {
    return HIGH_DEMAND_MIN_MEDIAN_DAYS;
  }
  return STANDARD_MIN_MEDIAN_DAYS;
}

/**
 * Formats a day count into a month value string without ever producing "0.0" for >= 14 day allocations.
 */
export function formatWaitMonthsValue(days: number): string {
  if (!Number.isFinite(days) || days < 30) {
    return '< 1';
  }
  return (days / 30.4).toFixed(1);
}

/**
 * Formats a day count into a full month label (e.g. "< 1 month" or "7.9 months").
 */
export function formatWaitMonthsLabel(days: number): string {
  if (!Number.isFinite(days) || days < 30) {
    return '< 1 month';
  }
  return `${(days / 30.4).toFixed(1)} months`;
}

/**
 * Formats a day count into a compact month label (e.g. "< 1 mo" or "7.9 mo").
 */
export function formatWaitMonthsShort(days: number): string {
  if (!Number.isFinite(days) || days < 30) {
    return '< 1 mo';
  }
  return `${(days / 30.4).toFixed(1)} mo`;
}

const PROVINCIAL_SPREAD_DEFINITIONS = [
  {
    code: 'BC',
    name: 'British Columbia',
    multiplier: 1.15,
    policyNote: 'High CleanBC ZEV rebate demand compounds waitlists on electrified allocations.',
  },
  {
    code: 'AB',
    name: 'Alberta',
    multiplier: 1.0,
    policyNote: 'Standard non-subsidized retail allocation; often fastest turnaround on gas and hybrid models.',
  },
  {
    code: 'ON',
    name: 'Ontario',
    multiplier: 1.05,
    policyNote: 'Largest allocation volume in Canada; steady dealership pipeline throughout the GTA.',
  },
  {
    code: 'QC',
    name: 'Quebec',
    multiplier: 1.15,
    policyNote: 'Heavy order backlogs due to provincial Roulez vert incentive and strong consumer EV demand.',
  },
] as const;

const FACTORY_PLANT_MAP: Record<string, string> = {
  rav4: 'Cambridge & Woodstock, Ontario (TMMC) / Japan',
  sienna: 'Princeton, Indiana (TMMI)',
  'grand-highlander': 'Princeton, Indiana (TMMI)',
  highlander: 'Princeton, Indiana (TMMI)',
  'lexus-tx': 'Princeton, Indiana (TMMI)',
  'corolla-cross': 'Huntsville, Alabama (MTM)',
  camry: 'Georgetown, Kentucky (TMMK)',
  tacoma: 'Guanajuato / Baja California, Mexico',
  tundra: 'San Antonio, Texas (TMMTX)',
  sequoia: 'San Antonio, Texas (TMMTX)',
  'lexus-nx': 'Cambridge, Ontario (TMMC)',
  'lexus-rx': 'Cambridge, Ontario (TMMC)',
};

function getPowertrainMultiplier(ptName: string): number {
  const lower = ptName.toLowerCase();
  if (lower.includes('plug-in')) return 1.45;
  if (lower.includes('hybrid max')) return 1.25;
  if (lower.includes('i-force max')) return 1.15;
  if (lower.includes('hybrid')) return 1.1;
  if (lower.includes('gas') || lower.includes('i-force')) return 0.75;
  return 1.0;
}

/**
 * Computes national, provincial, and powertrain wait-time statistics for /wait-times/[model].
 * Filters out < 14-day off-the-lot pickups, requires >= 5 valid allocation records before
 * overriding the model's baseline benchmark, enforces realistic lower-bound floors,
 * clamps upper bounds to <= 420 days, and guarantees P25 <= P50 <= P75.
 */
export function computeModelStats(modelConfig: ModelRegistryEntry, records: RawSubmissionRecord[]) {
  const delivered = records.filter(
    (r) =>
      r.status === 'delivered' &&
      r.wait_days != null &&
      Number.isFinite(Number(r.wait_days)) &&
      Number(r.wait_days) > 0
  );
  const pending = records.filter((r) => r.status === 'pending');

  const nowMs = Date.now();
  const cutoff180dMs = nowMs - 180 * 24 * 60 * 60 * 1000;
  const recentDeliveries180d = delivered.filter((r) => {
    let deliveryMs = Number.NaN;
    if (r.delivery_date) {
      deliveryMs = Date.parse(r.delivery_date);
    } else if (r.order_date && r.wait_days != null) {
      const orderMs = Date.parse(r.order_date);
      if (!Number.isNaN(orderMs)) {
        deliveryMs = orderMs + Number(r.wait_days) * 24 * 60 * 60 * 1000;
      }
    } else if (r.created_at) {
      deliveryMs = Date.parse(r.created_at);
    }
    return !Number.isNaN(deliveryMs) && deliveryMs >= cutoff180dMs && deliveryMs <= nowMs + 24 * 60 * 60 * 1000;
  }).length;

  // Exclude off-the-lot / unallocated impulse pickups (< 14 days) from factory allocation stats
  const waitDaysArr = delivered
    .map((r) => Number(r.wait_days))
    .filter((days) => days >= MIN_VALID_ALLOCATION_DAYS)
    .sort((a, b) => a - b);

  const isBaselineFallback = waitDaysArr.length < MIN_CROWD_SAMPLE_THRESHOLD;

  let rawMedian: number;
  let rawP25: number;
  let rawP75: number;

  if (!isBaselineFallback) {
    const p25Idx = Math.floor(waitDaysArr.length * 0.25);
    const medIdx = Math.floor(waitDaysArr.length * 0.5);
    const p75Idx = Math.floor(waitDaysArr.length * 0.75);
    rawP25 = waitDaysArr[p25Idx];
    rawMedian = waitDaysArr[medIdx];
    rawP75 = waitDaysArr[p75Idx];
  } else {
    rawMedian = modelConfig.baseMedian;
    rawP25 = modelConfig.baseP25;
    rawP75 = modelConfig.baseP75;
  }

  const medianFloor = getMinimumWaitDaysFloor(modelConfig);

  // Enforce lower-bound floor, hard clamp <= 420 days, and P25 <= P50 <= P75 ordering
  const medianDays = clampWaitDays(Math.max(medianFloor, rawMedian), MAX_WAIT_TIME_DAYS);
  const p75Days = Math.max(medianDays, clampWaitDays(rawP75, MAX_WAIT_TIME_DAYS));
  const p25Days = Math.min(
    medianDays,
    Math.max(MIN_VALID_ALLOCATION_DAYS, clampWaitDays(rawP25, MAX_WAIT_TIME_DAYS))
  );
  const iqrDays = Math.max(15, p75Days - p25Days);

  const medianMonths = formatWaitMonthsValue(medianDays);
  const minWaitMonths = formatWaitMonthsValue(p25Days);
  const maxWaitMonths = formatWaitMonthsValue(p75Days);

  // Compute target delivery projection strictly capped before 2028
  const today = new Date();
  const projectedTargetMs = today.getTime() + medianDays * 24 * 60 * 60 * 1000;
  const projectedTargetDate = new Date(projectedTargetMs);
  if (projectedTargetDate.getFullYear() >= 2028) {
    projectedTargetDate.setFullYear(2027);
    projectedTargetDate.setMonth(11);
    projectedTargetDate.setDate(31);
  }
  const projectedDeliveryText = projectedTargetDate.toLocaleDateString('en-CA', {
    month: 'short',
    year: 'numeric',
  });

  // Provincial spreads: BC (1.15), AB (1.00), ON (1.05), QC (1.15)
  const provincialSpreads = PROVINCIAL_SPREAD_DEFINITIONS.map((prov) => {
    const days = clampWaitDays(Math.max(medianFloor, medianDays * prov.multiplier), MAX_WAIT_TIME_DAYS);
    return {
      code: prov.code,
      name: prov.name,
      multiplier: prov.multiplier,
      days,
      months: formatWaitMonthsValue(days),
      policyNote: prov.policyNote,
    };
  });

  // Fast summary grid: Powertrain | National Median | BC Lead Time | Ontario Lead Time
  const powertrainGrid = modelConfig.powertrains.map((ptName) => {
    const ptMultiplier = getPowertrainMultiplier(ptName);
    const ptMedian = clampWaitDays(
      Math.max(MIN_VALID_ALLOCATION_DAYS, medianDays * ptMultiplier),
      MAX_WAIT_TIME_DAYS
    );
    const ptBc = clampWaitDays(
      Math.max(MIN_VALID_ALLOCATION_DAYS, ptMedian * 1.15),
      MAX_WAIT_TIME_DAYS
    );
    const ptOn = clampWaitDays(
      Math.max(MIN_VALID_ALLOCATION_DAYS, ptMedian * 1.05),
      MAX_WAIT_TIME_DAYS
    );

    return {
      powertrain: ptName,
      nationalMedian: `${ptMedian} days (~${formatWaitMonthsShort(ptMedian)})`,
      bcLeadTime: `${ptBc} days (~${formatWaitMonthsShort(ptBc)})`,
      onLeadTime: `${ptOn} days (~${formatWaitMonthsShort(ptOn)})`,
    };
  });

  const sortedProvinces = [...provincialSpreads].sort((a, b) => a.days - b.days);
  const fastestProvince = sortedProvinces[0];
  const slowestProvince = sortedProvinces[sortedProvinces.length - 1];

  const backlogStatus =
    medianDays >= 210 ? 'High Allocation Backlog' : 'Moderate Allocation Backlog';
  const factoryPlant =
    FACTORY_PLANT_MAP[modelConfig.slug] || 'Toyota City / Tahara, Japan';

  return {
    sampleSize: records.length,
    deliveredCount: delivered.length,
    validAllocationCount: waitDaysArr.length,
    isBaselineFallback,
    recentDeliveries180d,
    pendingCount: pending.length,
    medianDays,
    medianMonths,
    p25Days,
    p75Days,
    iqrDays,
    minWaitMonths,
    maxWaitMonths,
    projectedDeliveryText,
    provincialSpreads,
    fastestProvince,
    slowestProvince,
    powertrainGrid,
    backlogStatus,
    factoryPlant,
  };
}
