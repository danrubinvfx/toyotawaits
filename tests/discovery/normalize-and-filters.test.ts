import { describe, it, expect } from 'vitest';
import {
  normalizeDrivetrain,
  normalizeModelName,
  normalizeTrimLabel,
} from '../../lib/discovery/normalize';
import { parseConvertusRecord } from '../../lib/discovery/adapters/convertus';

describe('Vehicle Model, Trim, and Drivetrain Normalization', () => {
  it('deduplicates hybrid-only and variant model names to canonical forms', () => {
    expect(normalizeModelName('Sienna Hybrid')).toBe('Sienna');
    expect(normalizeModelName('Sienna Mini Van')).toBe('Sienna');
    expect(normalizeModelName('Sienna')).toBe('Sienna');
    expect(normalizeModelName('Camry Hybrid')).toBe('Camry');
    expect(normalizeModelName('Camry Sedan')).toBe('Camry');
    expect(normalizeModelName('Camry')).toBe('Camry');
    expect(normalizeModelName('Crown Hybrid')).toBe('Crown');
    expect(normalizeModelName('Sequoia Hybrid')).toBe('Sequoia');
    expect(normalizeModelName('bZ')).toBe('bZ4X');
    expect(normalizeModelName('bZ Woodland')).toBe('bZ4X');
    expect(normalizeModelName('Prius Prime')).toBe('Prius Plug-in Hybrid');
    expect(normalizeModelName('Prius Plug-In Hybrid')).toBe('Prius Plug-in Hybrid');
    expect(normalizeModelName('RAV4 Prime')).toBe('RAV4 Plug-in Hybrid');
    expect(normalizeModelName('Corolla Sedan')).toBe('Corolla');
    expect(normalizeModelName('Tacoma Double Cab')).toBe('Tacoma');
  });

  it('normalizes drivetrain variants cleanly to FWD / AWD', () => {
    expect(normalizeDrivetrain('Front Wheel Drive')).toBe('FWD');
    expect(normalizeDrivetrain('FWD')).toBe('FWD');
    expect(normalizeDrivetrain('All Wheel Drive')).toBe('AWD');
    expect(normalizeDrivetrain('4WD')).toBe('AWD');
    expect(normalizeDrivetrain('4x4')).toBe('AWD');
    expect(normalizeDrivetrain(null, 'XSE FWD 7-PASS')).toBe('FWD');
    expect(normalizeDrivetrain(null, 'Limited AWD 7-Passenger')).toBe('AWD');
    expect(normalizeDrivetrain(null, 'TRD Off-Road 4x4 Double Cab')).toBe('AWD');
  });

  it('extracts clean trim labels from noisy strings and titles', () => {
    expect(normalizeTrimLabel('2026 Toyota Sienna XSE FWD 7-PASS', 'Sienna')).toBe('XSE');
    expect(normalizeTrimLabel('LE 8-Passenger FWD', 'Sienna')).toBe('LE');
    expect(normalizeTrimLabel('XLE AWD', 'Sienna')).toBe('XLE');
    expect(normalizeTrimLabel('TRD Off-Road 4x4 Double Cab', 'Tacoma')).toBe('TRD Off-Road');
    expect(normalizeTrimLabel('LE CVT', 'Corolla')).toBe('LE');
    expect(normalizeTrimLabel("Other/Don't Know", 'bZ4X')).toBeNull();
  });

  it('parses Convertus record with normalized model, trim, drivetrain, and preserved Hybrid powertrain', () => {
    const { record } = parseConvertusRecord(
      {
        vehicle_id: '12345',
        make: 'Toyota',
        model: 'Sienna Hybrid',
        trim: '2026 Toyota Sienna XSE FWD 7-PASS',
        year: 2026,
        sale_class: 'New',
        in_transit: 0,
      },
      0
    );

    expect(record).toBeDefined();
    expect(record?.vehicle.model).toBe('Sienna');
    expect(normalizeTrimLabel(record?.vehicle.trim, record?.vehicle.model)).toBe('XSE');
    expect(record?.vehicle.driveTrain).toBe('FWD');
    expect(record?.vehicle.powertrain).toBe('Hybrid');
  });
});
