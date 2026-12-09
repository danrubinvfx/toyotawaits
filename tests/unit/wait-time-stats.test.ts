import { describe, it, expect } from 'vitest';
import {
  computeModelStats,
  formatWaitMonthsLabel,
  formatWaitMonthsShort,
  formatWaitMonthsValue,
  MIN_CROWD_SAMPLE_THRESHOLD,
  MIN_VALID_ALLOCATION_DAYS,
  type RawSubmissionRecord,
} from '@/lib/wait-time-stats';
import { getModelConfig } from '@/lib/data/model-registry';
import { MAX_WAIT_TIME_DAYS } from '@/lib/estimator';

function makeDeliveredRecord(id: string, waitDays: number): RawSubmissionRecord {
  return {
    id,
    status: 'delivered',
    wait_days: waitDays,
    province: 'ON',
    model: 'Toyota RAV4',
  };
}

describe('Model & Provincial Wait-Time Aggregation (src/lib/wait-time-stats.ts)', () => {
  const rav4Config = getModelConfig('rav4')!;
  const corollaConfig = getModelConfig('corolla')!;
  const siennaConfig = getModelConfig('sienna')!;

  it('prevents a single 1-day RAV4 lot pickup from collapsing national or provincial medians to 1 day / 0.0 months', () => {
    const records: RawSubmissionRecord[] = [makeDeliveredRecord('lot-1', 1)];
    const stats = computeModelStats(rav4Config, records);

    expect(stats.validAllocationCount).toBe(0);
    expect(stats.isBaselineFallback).toBe(true);
    expect(stats.medianDays).toBe(rav4Config.baseMedian);
    expect(stats.p25Days).toBe(rav4Config.baseP25);
    expect(stats.p75Days).toBe(rav4Config.baseP75);
    expect(stats.medianMonths).not.toBe('0.0');
    expect(Number(stats.medianMonths)).toBeGreaterThanOrEqual(7);

    for (const prov of stats.provincialSpreads) {
      expect(prov.days).toBeGreaterThanOrEqual(rav4Config.baseMedian);
      expect(prov.days).toBeLessThanOrEqual(MAX_WAIT_TIME_DAYS);
      expect(prov.months).not.toBe('0.0');
    }
  });

  it('excludes < 14-day off-the-lot pickups even when mixed with >= 5 valid allocation records', () => {
    const records: RawSubmissionRecord[] = [
      makeDeliveredRecord('lot-1', 1),
      makeDeliveredRecord('lot-2', 3),
      makeDeliveredRecord('lot-3', 7),
      makeDeliveredRecord('lot-4', 13),
      makeDeliveredRecord('alloc-1', 150),
      makeDeliveredRecord('alloc-2', 180),
      makeDeliveredRecord('alloc-3', 210),
      makeDeliveredRecord('alloc-4', 240),
      makeDeliveredRecord('alloc-5', 270),
    ];

    const stats = computeModelStats(rav4Config, records);

    expect(stats.validAllocationCount).toBe(5);
    expect(stats.isBaselineFallback).toBe(false);
    expect(stats.p25Days).toBe(180);
    expect(stats.medianDays).toBe(210);
    expect(stats.p75Days).toBe(240);
    expect(stats.p25Days).toBeLessThanOrEqual(stats.medianDays);
    expect(stats.medianDays).toBeLessThanOrEqual(stats.p75Days);
  });

  it('falls back cleanly to model empirical baseline benchmark when fewer than 5 valid allocation records exist', () => {
    const records: RawSubmissionRecord[] = [
      makeDeliveredRecord('alloc-1', 35),
      makeDeliveredRecord('alloc-2', 40),
      makeDeliveredRecord('alloc-3', 45),
      makeDeliveredRecord('alloc-4', 50),
      makeDeliveredRecord('lot-outlier', 1),
    ];

    expect(records.filter((r) => (r.wait_days ?? 0) >= MIN_VALID_ALLOCATION_DAYS).length).toBeLessThan(
      MIN_CROWD_SAMPLE_THRESHOLD
    );

    const stats = computeModelStats(rav4Config, records);

    expect(stats.isBaselineFallback).toBe(true);
    expect(stats.medianDays).toBe(rav4Config.baseMedian);
    expect(stats.p25Days).toBe(rav4Config.baseP25);
    expect(stats.p75Days).toBe(rav4Config.baseP75);
  });

  it('enforces >= 30-day floor for high-demand hybrid/PHEV models and >= 21-day floor for standard models', () => {
    const lowRav4Records = Array.from({ length: 5 }, (_, i) =>
      makeDeliveredRecord(`rav4-low-${i}`, 14 + i)
    );
    const rav4Stats = computeModelStats(rav4Config, lowRav4Records);

    expect(rav4Stats.isBaselineFallback).toBe(false);
    expect(rav4Stats.medianDays).toBe(30);
    expect(rav4Stats.p25Days).toBeLessThanOrEqual(rav4Stats.medianDays);
    expect(rav4Stats.medianDays).toBeLessThanOrEqual(rav4Stats.p75Days);
    for (const prov of rav4Stats.provincialSpreads) {
      expect(prov.days).toBeGreaterThanOrEqual(30);
    }

    const lowCorollaRecords = Array.from({ length: 5 }, (_, i) =>
      makeDeliveredRecord(`corolla-low-${i}`, 14 + i)
    );
    const corollaStats = computeModelStats(corollaConfig, lowCorollaRecords);

    expect(corollaStats.isBaselineFallback).toBe(false);
    expect(corollaStats.medianDays).toBe(21);
    expect(corollaStats.medianMonths).toBe('< 1');
    expect(corollaStats.minWaitMonths).toBe('< 1');
    expect(corollaStats.p25Days).toBeLessThanOrEqual(corollaStats.medianDays);
    expect(corollaStats.medianDays).toBeLessThanOrEqual(corollaStats.p75Days);
    for (const prov of corollaStats.provincialSpreads) {
      expect(prov.days).toBeGreaterThanOrEqual(21);
      expect(prov.months).not.toBe('0.0');
    }
  });

  it('enforces upper-bound clamping (<= 420 days), P25 <= P50 <= P75 ordering, and <= 2027 year cap', () => {
    const extremeRecords = Array.from({ length: 6 }, (_, i) =>
      makeDeliveredRecord(`sienna-extreme-${i}`, 480 + i * 30)
    );
    const stats = computeModelStats(siennaConfig, extremeRecords);

    expect(stats.medianDays).toBeLessThanOrEqual(MAX_WAIT_TIME_DAYS);
    expect(stats.p25Days).toBeLessThanOrEqual(MAX_WAIT_TIME_DAYS);
    expect(stats.p75Days).toBeLessThanOrEqual(MAX_WAIT_TIME_DAYS);
    expect(stats.p25Days).toBeLessThanOrEqual(stats.medianDays);
    expect(stats.medianDays).toBeLessThanOrEqual(stats.p75Days);

    for (const prov of stats.provincialSpreads) {
      expect(prov.days).toBeLessThanOrEqual(MAX_WAIT_TIME_DAYS);
    }

    const projectedYearMatch = stats.projectedDeliveryText.match(/\d{4}/);
    expect(projectedYearMatch).not.toBeNull();
    expect(Number(projectedYearMatch![0])).toBeLessThanOrEqual(2027);
  });

  it('never formats >= 14 day windows as 0.0 months', () => {
    expect(formatWaitMonthsValue(14)).toBe('< 1');
    expect(formatWaitMonthsValue(21)).toBe('< 1');
    expect(formatWaitMonthsValue(29)).toBe('< 1');
    expect(formatWaitMonthsValue(30)).toBe('1.0');
    expect(formatWaitMonthsLabel(21)).toBe('< 1 month');
    expect(formatWaitMonthsLabel(45)).toBe('1.5 months');
    expect(formatWaitMonthsShort(21)).toBe('< 1 mo');
    expect(formatWaitMonthsShort(45)).toBe('1.5 mo');
  });
});
