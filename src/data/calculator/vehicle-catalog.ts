/**
 * ToyotaWaits.ca - Structured Target Vehicle Catalog for Cascading Calculator Filters
 * Provides explicit Brand / Model / Year / Powertrain keys for 2025, 2026, and 2027
 * Toyota & Lexus models with NRCan/EPA ratings and CAD/USD MSRP estimates.
 */

import { Powertrain, VehiclePresetRecord } from '@/types/calculator';

export type CalculatorBrand = 'Toyota' | 'Lexus';

export type CalculatorModel =
  | 'RAV4'
  | 'Sienna'
  | 'Camry'
  | 'Prius'
  | 'Grand Highlander'
  | 'Crown Signia'
  | 'Corolla'
  | 'Corolla Cross'
  | 'Highlander'
  | 'Tacoma'
  | 'Tundra'
  | '4Runner'
  | 'Land Cruiser'
  | 'Sequoia'
  | 'GX'
  | 'TX'
  | 'NX'
  | 'RX';

export type CalculatorYear = 2025 | 2026 | 2027;

export type CalculatorPowertrain =
  | 'Hybrid (HEV)'
  | 'Hybrid MAX'
  | 'Plug-in Hybrid (PHEV)'
  | 'Gas'
  | 'i-FORCE MAX';

export interface CalculatorVehicleEntry {
  presetId: string;
  brand: CalculatorBrand;
  model: CalculatorModel;
  year: CalculatorYear;
  powertrain: CalculatorPowertrain;
  enginePowertrain: Powertrain;
  lPer100km: number;
  mpg: number;
  evRangeKm?: number;
  evRangeMiles?: number;
  mpge?: number;
  wallKwhPer100km?: number;
  kwhPer100Miles?: number;
  baseMsrpCad: number;
  baseMsrpUsd: number;
  provisional?: boolean;
  trim: string;
  name: string;
  typicalWaitDays: number;
  notes?: string;
}

const DATASET_VERSION = '2026.12-v3.2';
const VERIFIED_DATE = '2026-12-16';

export const CALCULATOR_VEHICLE_CATALOG: CalculatorVehicleEntry[] = [
  // =========================================================================
  // TOYOTA — RAV4
  // =========================================================================
  {
    presetId: '2027-toyota-rav4-hybrid',
    brand: 'Toyota',
    model: 'RAV4',
    year: 2027,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 5.8,
    mpg: 40,
    baseMsrpCad: 38200,
    baseMsrpUsd: 32900,
    provisional: true,
    trim: 'LE AWD',
    name: '2027 Toyota RAV4 Hybrid AWD',
    typicalWaitDays: 180,
    notes: 'Provisional 2027 carry-over / 6th-gen Toyota RAV4 Hybrid AWD specifications.',
  },
  {
    presetId: '2027-toyota-rav4-phev',
    brand: 'Toyota',
    model: 'RAV4',
    year: 2027,
    powertrain: 'Plug-in Hybrid (PHEV)',
    enginePowertrain: 'PHEV',
    lPer100km: 6.0,
    mpg: 38,
    evRangeKm: 80,
    evRangeMiles: 42,
    mpge: 94,
    wallKwhPer100km: 21.5,
    kwhPer100Miles: 36,
    baseMsrpCad: 49500,
    baseMsrpUsd: 42800,
    provisional: true,
    trim: 'SE AWD',
    name: '2027 Toyota RAV4 PHEV AWD',
    typicalWaitDays: 330,
    notes: 'Provisional 2027 Toyota RAV4 PHEV AWD with 80 km EV range.',
  },
  {
    presetId: '2026-toyota-rav4-hybrid',
    brand: 'Toyota',
    model: 'RAV4',
    year: 2026,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 5.8,
    mpg: 40,
    baseMsrpCad: 37500,
    baseMsrpUsd: 32300,
    provisional: true,
    trim: 'LE AWD',
    name: '2026 Toyota RAV4 Hybrid AWD',
    typicalWaitDays: 180,
  },
  {
    presetId: '2026-toyota-rav4-phev',
    brand: 'Toyota',
    model: 'RAV4',
    year: 2026,
    powertrain: 'Plug-in Hybrid (PHEV)',
    enginePowertrain: 'PHEV',
    lPer100km: 6.0,
    mpg: 38,
    evRangeKm: 80,
    evRangeMiles: 42,
    mpge: 94,
    wallKwhPer100km: 21.5,
    kwhPer100Miles: 36,
    baseMsrpCad: 48750,
    baseMsrpUsd: 42100,
    provisional: true,
    trim: 'SE AWD',
    name: '2026 Toyota RAV4 PHEV AWD',
    typicalWaitDays: 365,
  },

  // =========================================================================
  // TOYOTA — SIENNA
  // =========================================================================
  {
    presetId: '2027-toyota-sienna-hybrid',
    brand: 'Toyota',
    model: 'Sienna',
    year: 2027,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 6.6,
    mpg: 36,
    baseMsrpCad: 49800,
    baseMsrpUsd: 40900,
    provisional: true,
    trim: 'LE AWD/FWD (6th-Gen 251 hp)',
    name: '2027 Toyota Sienna Hybrid AWD/FWD (6th-Gen 251 hp)',
    typicalWaitDays: 365,
    notes: 'Provisional 2027 6th-gen 251 hp refresh estimate; 6.6 L/100km / 36 MPG combined.',
  },
  {
    presetId: '2026-toyota-sienna-hybrid',
    brand: 'Toyota',
    model: 'Sienna',
    year: 2026,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 6.6,
    mpg: 36,
    baseMsrpCad: 48500,
    baseMsrpUsd: 39900,
    provisional: false,
    trim: 'LE AWD/FWD',
    name: '2026 Toyota Sienna Hybrid AWD/FWD',
    typicalWaitDays: 365,
  },
  {
    presetId: '2025-toyota-sienna-hybrid',
    brand: 'Toyota',
    model: 'Sienna',
    year: 2025,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 6.6,
    mpg: 36,
    baseMsrpCad: 47650,
    baseMsrpUsd: 39185,
    provisional: false,
    trim: 'LE AWD',
    name: '2025 Toyota Sienna Hybrid AWD',
    typicalWaitDays: 420,
  },

  // =========================================================================
  // TOYOTA — GRAND HIGHLANDER
  // =========================================================================
  {
    presetId: '2027-toyota-grand-highlander-hybrid',
    brand: 'Toyota',
    model: 'Grand Highlander',
    year: 2027,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 7.0,
    mpg: 36,
    baseMsrpCad: 55400,
    baseMsrpUsd: 46800,
    provisional: true,
    trim: 'XLE AWD',
    name: '2027 Toyota Grand Highlander Hybrid AWD',
    typicalWaitDays: 240,
  },
  {
    presetId: '2027-toyota-grand-highlander-hybrid-max',
    brand: 'Toyota',
    model: 'Grand Highlander',
    year: 2027,
    powertrain: 'Hybrid MAX',
    enginePowertrain: 'HEV',
    lPer100km: 8.8,
    mpg: 27,
    baseMsrpCad: 66800,
    baseMsrpUsd: 55500,
    provisional: true,
    trim: 'Platinum AWD',
    name: '2027 Toyota Grand Highlander Hybrid MAX AWD',
    typicalWaitDays: 210,
  },
  {
    presetId: '2027-toyota-grand-highlander-gas',
    brand: 'Toyota',
    model: 'Grand Highlander',
    year: 2027,
    powertrain: 'Gas',
    enginePowertrain: 'GAS',
    lPer100km: 10.3,
    mpg: 23,
    baseMsrpCad: 51700,
    baseMsrpUsd: 44300,
    provisional: true,
    trim: 'XLE AWD',
    name: '2027 Toyota Grand Highlander Gas AWD',
    typicalWaitDays: 120,
  },
  {
    presetId: '2026-toyota-grand-highlander-hybrid',
    brand: 'Toyota',
    model: 'Grand Highlander',
    year: 2026,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 7.0,
    mpg: 36,
    baseMsrpCad: 54600,
    baseMsrpUsd: 46100,
    provisional: false,
    trim: 'XLE AWD',
    name: '2026 Toyota Grand Highlander Hybrid AWD',
    typicalWaitDays: 240,
  },
  {
    presetId: '2026-toyota-grand-highlander-hybrid-max',
    brand: 'Toyota',
    model: 'Grand Highlander',
    year: 2026,
    powertrain: 'Hybrid MAX',
    enginePowertrain: 'HEV',
    lPer100km: 8.8,
    mpg: 27,
    baseMsrpCad: 65900,
    baseMsrpUsd: 54700,
    provisional: false,
    trim: 'Platinum AWD',
    name: '2026 Toyota Grand Highlander Hybrid MAX AWD',
    typicalWaitDays: 210,
  },
  {
    presetId: '2026-toyota-grand-highlander-gas',
    brand: 'Toyota',
    model: 'Grand Highlander',
    year: 2026,
    powertrain: 'Gas',
    enginePowertrain: 'GAS',
    lPer100km: 10.3,
    mpg: 23,
    baseMsrpCad: 50900,
    baseMsrpUsd: 43600,
    provisional: false,
    trim: 'XLE AWD',
    name: '2026 Toyota Grand Highlander Gas AWD',
    typicalWaitDays: 120,
  },
  {
    presetId: '2025-toyota-grand-highlander-hybrid',
    brand: 'Toyota',
    model: 'Grand Highlander',
    year: 2025,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 7.0,
    mpg: 36,
    baseMsrpCad: 53790,
    baseMsrpUsd: 45380,
    provisional: false,
    trim: 'XLE AWD',
    name: '2025 Toyota Grand Highlander Hybrid AWD',
    typicalWaitDays: 270,
  },

  // =========================================================================
  // TOYOTA — CAMRY
  // =========================================================================
  {
    presetId: '2027-toyota-camry-hybrid',
    brand: 'Toyota',
    model: 'Camry',
    year: 2027,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 4.6,
    mpg: 51,
    baseMsrpCad: 35600,
    baseMsrpUsd: 29700,
    provisional: true,
    trim: 'SE',
    name: '2027 Toyota Camry Hybrid',
    typicalWaitDays: 110,
  },
  {
    presetId: '2026-toyota-camry-hybrid',
    brand: 'Toyota',
    model: 'Camry',
    year: 2026,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 4.6,
    mpg: 51,
    baseMsrpCad: 34900,
    baseMsrpUsd: 29100,
    provisional: false,
    trim: 'SE',
    name: '2026 Toyota Camry Hybrid',
    typicalWaitDays: 110,
  },
  {
    presetId: '2025-toyota-camry-hybrid',
    brand: 'Toyota',
    model: 'Camry',
    year: 2025,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 4.6,
    mpg: 51,
    baseMsrpCad: 34300,
    baseMsrpUsd: 28400,
    provisional: false,
    trim: 'SE FWD',
    name: '2025 Toyota Camry Hybrid',
    typicalWaitDays: 120,
  },

  // =========================================================================
  // TOYOTA — PRIUS
  // =========================================================================
  {
    presetId: '2027-toyota-prius-hybrid',
    brand: 'Toyota',
    model: 'Prius',
    year: 2027,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 4.8,
    mpg: 49,
    baseMsrpCad: 38900,
    baseMsrpUsd: 30800,
    provisional: true,
    trim: 'XLE AWD',
    name: '2027 Toyota Prius Hybrid AWD',
    typicalWaitDays: 210,
  },
  {
    presetId: '2027-toyota-prius-phev',
    brand: 'Toyota',
    model: 'Prius',
    year: 2027,
    powertrain: 'Plug-in Hybrid (PHEV)',
    enginePowertrain: 'PHEV',
    lPer100km: 4.8,
    mpg: 48,
    evRangeKm: 72,
    evRangeMiles: 44,
    mpge: 127,
    wallKwhPer100km: 17.5,
    kwhPer100Miles: 28,
    baseMsrpCad: 41600,
    baseMsrpUsd: 34000,
    provisional: true,
    trim: 'SE',
    name: '2027 Toyota Prius Plug-in Hybrid (PHEV)',
    typicalWaitDays: 270,
  },
  {
    presetId: '2026-toyota-prius-hybrid',
    brand: 'Toyota',
    model: 'Prius',
    year: 2026,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 4.8,
    mpg: 49,
    baseMsrpCad: 38200,
    baseMsrpUsd: 30200,
    provisional: false,
    trim: 'XLE AWD',
    name: '2026 Toyota Prius Hybrid AWD',
    typicalWaitDays: 210,
  },
  {
    presetId: '2026-toyota-prius-phev',
    brand: 'Toyota',
    model: 'Prius',
    year: 2026,
    powertrain: 'Plug-in Hybrid (PHEV)',
    enginePowertrain: 'PHEV',
    lPer100km: 4.8,
    mpg: 48,
    evRangeKm: 72,
    evRangeMiles: 44,
    mpge: 127,
    wallKwhPer100km: 17.5,
    kwhPer100Miles: 28,
    baseMsrpCad: 40900,
    baseMsrpUsd: 33400,
    provisional: false,
    trim: 'SE',
    name: '2026 Toyota Prius Plug-in Hybrid (PHEV)',
    typicalWaitDays: 270,
  },
  {
    presetId: '2025-toyota-prius-hybrid',
    brand: 'Toyota',
    model: 'Prius',
    year: 2025,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 4.8,
    mpg: 57,
    baseMsrpCad: 37990,
    baseMsrpUsd: 27950,
    provisional: false,
    trim: 'XLE AWD',
    name: '2025 Toyota Prius Hybrid AWD',
    typicalWaitDays: 240,
  },

  // =========================================================================
  // TOYOTA — CROWN SIGNIA
  // =========================================================================
  {
    presetId: '2027-toyota-crown-signia-hybrid',
    brand: 'Toyota',
    model: 'Crown Signia',
    year: 2027,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 6.2,
    mpg: 38,
    baseMsrpCad: 59300,
    baseMsrpUsd: 44800,
    provisional: true,
    trim: 'Limited AWD',
    name: '2027 Toyota Crown Signia Hybrid AWD',
    typicalWaitDays: 150,
  },
  {
    presetId: '2026-toyota-crown-signia-hybrid',
    brand: 'Toyota',
    model: 'Crown Signia',
    year: 2026,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 6.2,
    mpg: 38,
    baseMsrpCad: 58450,
    baseMsrpUsd: 44100,
    provisional: false,
    trim: 'Limited AWD',
    name: '2026 Toyota Crown Signia Hybrid AWD',
    typicalWaitDays: 150,
  },
  {
    presetId: '2025-toyota-crown-signia-hybrid',
    brand: 'Toyota',
    model: 'Crown Signia',
    year: 2025,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 6.2,
    mpg: 38,
    baseMsrpCad: 57450,
    baseMsrpUsd: 43590,
    provisional: false,
    trim: 'Limited AWD',
    name: '2025 Toyota Crown Signia Hybrid AWD',
    typicalWaitDays: 180,
  },

  // =========================================================================
  // TOYOTA — COROLLA
  // =========================================================================
  {
    presetId: '2027-toyota-corolla-hybrid',
    brand: 'Toyota',
    model: 'Corolla',
    year: 2027,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 4.7,
    mpg: 50,
    baseMsrpCad: 28100,
    baseMsrpUsd: 25100,
    provisional: true,
    trim: 'LE Hybrid',
    name: '2027 Toyota Corolla Hybrid',
    typicalWaitDays: 150,
  },
  {
    presetId: '2027-toyota-corolla-gas',
    brand: 'Toyota',
    model: 'Corolla',
    year: 2027,
    powertrain: 'Gas',
    enginePowertrain: 'GAS',
    lPer100km: 6.7,
    mpg: 35,
    baseMsrpCad: 24500,
    baseMsrpUsd: 22800,
    provisional: true,
    trim: 'LE',
    name: '2027 Toyota Corolla Gas',
    typicalWaitDays: 90,
  },
  {
    presetId: '2026-toyota-corolla-hybrid',
    brand: 'Toyota',
    model: 'Corolla',
    year: 2026,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 4.7,
    mpg: 50,
    baseMsrpCad: 27490,
    baseMsrpUsd: 24575,
    provisional: false,
    trim: 'LE Hybrid',
    name: '2026 Toyota Corolla Hybrid',
    typicalWaitDays: 150,
  },
  {
    presetId: '2026-toyota-corolla-gas',
    brand: 'Toyota',
    model: 'Corolla',
    year: 2026,
    powertrain: 'Gas',
    enginePowertrain: 'GAS',
    lPer100km: 6.7,
    mpg: 35,
    baseMsrpCad: 23990,
    baseMsrpUsd: 22325,
    provisional: false,
    trim: 'LE',
    name: '2026 Toyota Corolla Gas',
    typicalWaitDays: 90,
  },

  // =========================================================================
  // TOYOTA — COROLLA CROSS
  // =========================================================================
  {
    presetId: '2027-toyota-corolla-cross-hybrid',
    brand: 'Toyota',
    model: 'Corolla Cross',
    year: 2027,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 5.3,
    mpg: 44,
    baseMsrpCad: 35600,
    baseMsrpUsd: 29100,
    provisional: true,
    trim: 'SE AWD',
    name: '2027 Toyota Corolla Cross Hybrid AWD',
    typicalWaitDays: 240,
  },
  {
    presetId: '2027-toyota-corolla-cross-gas',
    brand: 'Toyota',
    model: 'Corolla Cross',
    year: 2027,
    powertrain: 'Gas',
    enginePowertrain: 'GAS',
    lPer100km: 7.4,
    mpg: 32,
    baseMsrpCad: 30600,
    baseMsrpUsd: 25100,
    provisional: true,
    trim: 'L AWD',
    name: '2027 Toyota Corolla Cross AWD',
    typicalWaitDays: 90,
  },
  {
    presetId: 'corolla-cross-hybrid',
    brand: 'Toyota',
    model: 'Corolla Cross',
    year: 2026,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 5.3,
    mpg: 44,
    baseMsrpCad: 34500,
    baseMsrpUsd: 28500,
    provisional: false,
    trim: 'SE AWD',
    name: '2026 Toyota Corolla Cross Hybrid AWD',
    typicalWaitDays: 270,
  },
  {
    presetId: 'corolla-cross-gas',
    brand: 'Toyota',
    model: 'Corolla Cross',
    year: 2026,
    powertrain: 'Gas',
    enginePowertrain: 'GAS',
    lPer100km: 7.4,
    mpg: 32,
    baseMsrpCad: 28500,
    baseMsrpUsd: 24500,
    provisional: false,
    trim: 'L AWD',
    name: '2026 Toyota Corolla Cross AWD',
    typicalWaitDays: 90,
  },

  // =========================================================================
  // TOYOTA — HIGHLANDER
  // =========================================================================
  {
    presetId: '2027-toyota-highlander-hybrid',
    brand: 'Toyota',
    model: 'Highlander',
    year: 2027,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 6.7,
    mpg: 35,
    baseMsrpCad: 51800,
    baseMsrpUsd: 42900,
    provisional: true,
    trim: 'XLE AWD',
    name: '2027 Toyota Highlander Hybrid AWD',
    typicalWaitDays: 180,
  },
  {
    presetId: '2027-toyota-highlander-gas',
    brand: 'Toyota',
    model: 'Highlander',
    year: 2027,
    powertrain: 'Gas',
    enginePowertrain: 'GAS',
    lPer100km: 9.9,
    mpg: 24,
    baseMsrpCad: 48700,
    baseMsrpUsd: 40500,
    provisional: true,
    trim: 'XLE AWD',
    name: '2027 Toyota Highlander Gas AWD',
    typicalWaitDays: 90,
  },
  {
    presetId: '2026-toyota-highlander-hybrid',
    brand: 'Toyota',
    model: 'Highlander',
    year: 2026,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 6.7,
    mpg: 35,
    baseMsrpCad: 50950,
    baseMsrpUsd: 42100,
    provisional: false,
    trim: 'XLE AWD',
    name: '2026 Toyota Highlander Hybrid AWD',
    typicalWaitDays: 180,
  },
  {
    presetId: '2026-toyota-highlander-gas',
    brand: 'Toyota',
    model: 'Highlander',
    year: 2026,
    powertrain: 'Gas',
    enginePowertrain: 'GAS',
    lPer100km: 9.9,
    mpg: 24,
    baseMsrpCad: 47950,
    baseMsrpUsd: 39800,
    provisional: false,
    trim: 'XLE AWD',
    name: '2026 Toyota Highlander Gas AWD',
    typicalWaitDays: 90,
  },

  // =========================================================================
  // TOYOTA — TACOMA
  // =========================================================================
  {
    presetId: '2027-toyota-tacoma-iforce-max',
    brand: 'Toyota',
    model: 'Tacoma',
    year: 2027,
    powertrain: 'i-FORCE MAX',
    enginePowertrain: 'HEV',
    lPer100km: 10.1,
    mpg: 23,
    baseMsrpCad: 64900,
    baseMsrpUsd: 48600,
    provisional: true,
    trim: 'TRD Off-Road i-FORCE MAX',
    name: '2027 Toyota Tacoma i-FORCE MAX Hybrid',
    typicalWaitDays: 150,
  },
  {
    presetId: '2027-toyota-tacoma-gas',
    brand: 'Toyota',
    model: 'Tacoma',
    year: 2027,
    powertrain: 'Gas',
    enginePowertrain: 'GAS',
    lPer100km: 11.4,
    mpg: 21,
    baseMsrpCad: 48700,
    baseMsrpUsd: 33500,
    provisional: true,
    trim: 'SR5 4x4',
    name: '2027 Toyota Tacoma i-FORCE Gas',
    typicalWaitDays: 75,
  },
  {
    presetId: '2026-toyota-tacoma-iforce-max',
    brand: 'Toyota',
    model: 'Tacoma',
    year: 2026,
    powertrain: 'i-FORCE MAX',
    enginePowertrain: 'HEV',
    lPer100km: 10.1,
    mpg: 23,
    baseMsrpCad: 63950,
    baseMsrpUsd: 47800,
    provisional: false,
    trim: 'TRD Off-Road i-FORCE MAX',
    name: '2026 Toyota Tacoma i-FORCE MAX Hybrid',
    typicalWaitDays: 150,
  },
  {
    presetId: '2026-toyota-tacoma-gas',
    brand: 'Toyota',
    model: 'Tacoma',
    year: 2026,
    powertrain: 'Gas',
    enginePowertrain: 'GAS',
    lPer100km: 11.4,
    mpg: 21,
    baseMsrpCad: 47950,
    baseMsrpUsd: 32900,
    provisional: false,
    trim: 'SR5 4x4',
    name: '2026 Toyota Tacoma i-FORCE Gas',
    typicalWaitDays: 75,
  },

  // =========================================================================
  // TOYOTA — TUNDRA
  // =========================================================================
  {
    presetId: '2027-toyota-tundra-iforce-max',
    brand: 'Toyota',
    model: 'Tundra',
    year: 2027,
    powertrain: 'i-FORCE MAX',
    enginePowertrain: 'HEV',
    lPer100km: 11.7,
    mpg: 20,
    baseMsrpCad: 71100,
    baseMsrpUsd: 59800,
    provisional: true,
    trim: 'Limited i-FORCE MAX 4x4',
    name: '2027 Toyota Tundra i-FORCE MAX Hybrid',
    typicalWaitDays: 120,
  },
  {
    presetId: '2027-toyota-tundra-gas',
    brand: 'Toyota',
    model: 'Tundra',
    year: 2027,
    powertrain: 'Gas',
    enginePowertrain: 'GAS',
    lPer100km: 12.7,
    mpg: 19,
    baseMsrpCad: 54800,
    baseMsrpUsd: 41900,
    provisional: true,
    trim: 'SR5 4x4',
    name: '2027 Toyota Tundra i-FORCE Gas',
    typicalWaitDays: 60,
  },
  {
    presetId: '2026-toyota-tundra-iforce-max',
    brand: 'Toyota',
    model: 'Tundra',
    year: 2026,
    powertrain: 'i-FORCE MAX',
    enginePowertrain: 'HEV',
    lPer100km: 11.7,
    mpg: 20,
    baseMsrpCad: 69950,
    baseMsrpUsd: 58900,
    provisional: false,
    trim: 'Limited i-FORCE MAX 4x4',
    name: '2026 Toyota Tundra i-FORCE MAX Hybrid',
    typicalWaitDays: 120,
  },
  {
    presetId: '2026-toyota-tundra-gas',
    brand: 'Toyota',
    model: 'Tundra',
    year: 2026,
    powertrain: 'Gas',
    enginePowertrain: 'GAS',
    lPer100km: 12.7,
    mpg: 19,
    baseMsrpCad: 53950,
    baseMsrpUsd: 41200,
    provisional: false,
    trim: 'SR5 4x4',
    name: '2026 Toyota Tundra i-FORCE Gas',
    typicalWaitDays: 60,
  },

  // =========================================================================
  // TOYOTA — 4RUNNER
  // =========================================================================
  {
    presetId: '2027-toyota-4runner-iforce-max',
    brand: 'Toyota',
    model: '4Runner',
    year: 2027,
    powertrain: 'i-FORCE MAX',
    enginePowertrain: 'HEV',
    lPer100km: 10.2,
    mpg: 23,
    baseMsrpCad: 65900,
    baseMsrpUsd: 53300,
    provisional: true,
    trim: 'TRD Off-Road i-FORCE MAX',
    name: '2027 Toyota 4Runner i-FORCE MAX Hybrid',
    typicalWaitDays: 180,
  },
  {
    presetId: '2027-toyota-4runner-gas',
    brand: 'Toyota',
    model: '4Runner',
    year: 2027,
    powertrain: 'Gas',
    enginePowertrain: 'GAS',
    lPer100km: 11.2,
    mpg: 21,
    baseMsrpCad: 55800,
    baseMsrpUsd: 41900,
    provisional: true,
    trim: 'SR5 4WD',
    name: '2027 Toyota 4Runner i-FORCE Gas',
    typicalWaitDays: 120,
  },
  {
    presetId: '2026-toyota-4runner-iforce-max',
    brand: 'Toyota',
    model: '4Runner',
    year: 2026,
    powertrain: 'i-FORCE MAX',
    enginePowertrain: 'HEV',
    lPer100km: 10.2,
    mpg: 23,
    baseMsrpCad: 64950,
    baseMsrpUsd: 52500,
    provisional: false,
    trim: 'TRD Off-Road i-FORCE MAX',
    name: '2026 Toyota 4Runner i-FORCE MAX Hybrid',
    typicalWaitDays: 180,
  },
  {
    presetId: '2026-toyota-4runner-gas',
    brand: 'Toyota',
    model: '4Runner',
    year: 2026,
    powertrain: 'Gas',
    enginePowertrain: 'GAS',
    lPer100km: 11.2,
    mpg: 21,
    baseMsrpCad: 54950,
    baseMsrpUsd: 41200,
    provisional: false,
    trim: 'SR5 4WD',
    name: '2026 Toyota 4Runner i-FORCE Gas',
    typicalWaitDays: 120,
  },

  // =========================================================================
  // TOYOTA — LAND CRUISER
  // =========================================================================
  {
    presetId: '2027-toyota-land-cruiser-iforce-max',
    brand: 'Toyota',
    model: 'Land Cruiser',
    year: 2027,
    powertrain: 'i-FORCE MAX',
    enginePowertrain: 'HEV',
    lPer100km: 10.1,
    mpg: 23,
    baseMsrpCad: 70950,
    baseMsrpUsd: 57500,
    provisional: true,
    trim: '1958 / Land Cruiser 4WD',
    name: '2027 Toyota Land Cruiser i-FORCE MAX Hybrid',
    typicalWaitDays: 180,
  },
  {
    presetId: '2026-toyota-land-cruiser-iforce-max',
    brand: 'Toyota',
    model: 'Land Cruiser',
    year: 2026,
    powertrain: 'i-FORCE MAX',
    enginePowertrain: 'HEV',
    lPer100km: 10.1,
    mpg: 23,
    baseMsrpCad: 69950,
    baseMsrpUsd: 56700,
    provisional: false,
    trim: '1958 / Land Cruiser 4WD',
    name: '2026 Toyota Land Cruiser i-FORCE MAX Hybrid',
    typicalWaitDays: 180,
  },

  // =========================================================================
  // TOYOTA — SEQUOIA
  // =========================================================================
  {
    presetId: '2027-toyota-sequoia-iforce-max',
    brand: 'Toyota',
    model: 'Sequoia',
    year: 2027,
    powertrain: 'i-FORCE MAX',
    enginePowertrain: 'HEV',
    lPer100km: 11.7,
    mpg: 20,
    baseMsrpCad: 85100,
    baseMsrpUsd: 63800,
    provisional: true,
    trim: 'SR5 / Limited 4x4',
    name: '2027 Toyota Sequoia i-FORCE MAX Hybrid',
    typicalWaitDays: 180,
  },
  {
    presetId: '2026-toyota-sequoia-iforce-max',
    brand: 'Toyota',
    model: 'Sequoia',
    year: 2026,
    powertrain: 'i-FORCE MAX',
    enginePowertrain: 'HEV',
    lPer100km: 11.7,
    mpg: 20,
    baseMsrpCad: 83950,
    baseMsrpUsd: 62800,
    provisional: false,
    trim: 'SR5 / Limited 4x4',
    name: '2026 Toyota Sequoia i-FORCE MAX Hybrid',
    typicalWaitDays: 180,
  },

  // =========================================================================
  // LEXUS — GX, TX, NX, RX
  // =========================================================================
  {
    presetId: 'lexus-gx550',
    brand: 'Lexus',
    model: 'GX',
    year: 2026,
    powertrain: 'Gas',
    enginePowertrain: 'GAS',
    lPer100km: 13.5,
    mpg: 17,
    baseMsrpCad: 83500,
    baseMsrpUsd: 64250,
    provisional: false,
    trim: 'Signature / Overtrail',
    name: '2026 Lexus GX 550',
    typicalWaitDays: 270,
  },
  {
    presetId: 'lexus-tx-350',
    brand: 'Lexus',
    model: 'TX',
    year: 2026,
    powertrain: 'Gas',
    enginePowertrain: 'GAS',
    lPer100km: 10.3,
    mpg: 23,
    baseMsrpCad: 68500,
    baseMsrpUsd: 55050,
    provisional: false,
    trim: '350 AWD',
    name: '2026 Lexus TX 350 AWD',
    typicalWaitDays: 120,
  },
  {
    presetId: 'lexus-tx-500h',
    brand: 'Lexus',
    model: 'TX',
    year: 2026,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 8.6,
    mpg: 27,
    baseMsrpCad: 84200,
    baseMsrpUsd: 69350,
    provisional: false,
    trim: '500h F SPORT Performance',
    name: '2026 Lexus TX 500h',
    typicalWaitDays: 180,
  },
  {
    presetId: 'lexus-tx-550h-plus',
    brand: 'Lexus',
    model: 'TX',
    year: 2026,
    powertrain: 'Plug-in Hybrid (PHEV)',
    enginePowertrain: 'PHEV',
    lPer100km: 8.1,
    mpg: 29,
    evRangeKm: 53,
    evRangeMiles: 33,
    mpge: 76,
    wallKwhPer100km: 24.5,
    kwhPer100Miles: 39,
    baseMsrpCad: 95000,
    baseMsrpUsd: 78050,
    provisional: false,
    trim: '550h+ Luxury',
    name: '2026 Lexus TX 550h+',
    typicalWaitDays: 300,
  },
  {
    presetId: 'lexus-nx-350h',
    brand: 'Lexus',
    model: 'NX',
    year: 2026,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 6.0,
    mpg: 39,
    baseMsrpCad: 57100,
    baseMsrpUsd: 46075,
    provisional: false,
    trim: '350h AWD',
    name: '2026 Lexus NX 350h AWD',
    typicalWaitDays: 150,
  },
  {
    presetId: 'lexus-nx-450h-plus',
    brand: 'Lexus',
    model: 'NX',
    year: 2026,
    powertrain: 'Plug-in Hybrid (PHEV)',
    enginePowertrain: 'PHEV',
    lPer100km: 6.6,
    mpg: 36,
    evRangeKm: 60,
    evRangeMiles: 37,
    mpge: 84,
    wallKwhPer100km: 22.0,
    kwhPer100Miles: 35,
    baseMsrpCad: 69950,
    baseMsrpUsd: 62415,
    provisional: false,
    trim: '450h+ Executive',
    name: '2026 Lexus NX 450h+',
    typicalWaitDays: 240,
  },
  {
    presetId: 'lexus-rx-350h',
    brand: 'Lexus',
    model: 'RX',
    year: 2026,
    powertrain: 'Hybrid (HEV)',
    enginePowertrain: 'HEV',
    lPer100km: 6.5,
    mpg: 36,
    baseMsrpCad: 63800,
    baseMsrpUsd: 52775,
    provisional: false,
    trim: '350h AWD',
    name: '2026 Lexus RX 350h AWD',
    typicalWaitDays: 150,
  },
  {
    presetId: 'lexus-rx-450h-plus',
    brand: 'Lexus',
    model: 'RX',
    year: 2026,
    powertrain: 'Plug-in Hybrid (PHEV)',
    enginePowertrain: 'PHEV',
    lPer100km: 6.7,
    mpg: 35,
    evRangeKm: 60,
    evRangeMiles: 37,
    mpge: 83,
    wallKwhPer100km: 22.5,
    kwhPer100Miles: 36,
    baseMsrpCad: 87400,
    baseMsrpUsd: 72610,
    provisional: false,
    trim: '450h+ Executive',
    name: '2026 Lexus RX 450h+',
    typicalWaitDays: 240,
  },
];

export const CALCULATOR_BRANDS: CalculatorBrand[] = ['Toyota', 'Lexus'];

export function getModelsForBrand(brand: CalculatorBrand): CalculatorModel[] {
  const seen = new Set<CalculatorModel>();
  for (const entry of CALCULATOR_VEHICLE_CATALOG) {
    if (entry.brand === brand) {
      seen.add(entry.model);
    }
  }
  return Array.from(seen);
}

export function getYearsForModel(
  brand: CalculatorBrand,
  model: CalculatorModel
): CalculatorYear[] {
  const years = new Set<CalculatorYear>();
  for (const entry of CALCULATOR_VEHICLE_CATALOG) {
    if (entry.brand === brand && entry.model === model) {
      years.add(entry.year);
    }
  }
  return Array.from(years).sort((a, b) => b - a);
}

export function getPowertrainsForModelYear(
  brand: CalculatorBrand,
  model: CalculatorModel,
  year: CalculatorYear
): CalculatorPowertrain[] {
  const powertrains: CalculatorPowertrain[] = [];
  for (const entry of CALCULATOR_VEHICLE_CATALOG) {
    if (
      entry.brand === brand &&
      entry.model === model &&
      entry.year === year &&
      !powertrains.includes(entry.powertrain)
    ) {
      powertrains.push(entry.powertrain);
    }
  }
  return powertrains;
}

export function resolveCatalogEntry(
  brand: CalculatorBrand,
  model: CalculatorModel,
  year: CalculatorYear,
  powertrain: CalculatorPowertrain
): CalculatorVehicleEntry | undefined {
  return CALCULATOR_VEHICLE_CATALOG.find(
    (entry) =>
      entry.brand === brand &&
      entry.model === model &&
      entry.year === year &&
      entry.powertrain === powertrain
  );
}

export function getCatalogEntryByPresetId(
  presetId: string
): CalculatorVehicleEntry | undefined {
  if (!presetId) return undefined;
  const clean = presetId.toLowerCase().trim();
  return CALCULATOR_VEHICLE_CATALOG.find(
    (entry) => entry.presetId.toLowerCase() === clean
  );
}

export function buildPresetRecordFromCatalogEntry(
  entry: CalculatorVehicleEntry
): VehiclePresetRecord {
  const identity = {
    make: entry.brand,
    model: entry.model,
    year: entry.year,
    trim: entry.trim,
    powertrain: entry.enginePowertrain,
  };
  const status = entry.provisional ? ('PROVISIONAL' as const) : ('VERIFIED' as const);
  const sourceUrl =
    entry.brand === 'Lexus'
      ? 'https://www.lexus.ca/lexus/en'
      : 'https://natural-resources.canada.ca/energy-efficiency/transportation-alternative-fuels/personal-vehicles/fuel-consumption-ratings';

  return {
    id: entry.presetId,
    name: entry.name,
    category: 'NEW_VEHICLE',
    isTradeInArchetype: false,
    typicalWaitDays: entry.typicalWaitDays,
    identity,
    consumption: {
      identity,
      combinedL100km: entry.lPer100km,
      combinedMpg: entry.mpg,
      ...(entry.enginePowertrain === 'PHEV'
        ? {
            electricRangeKm: entry.evRangeKm,
            electricRangeMiles: entry.evRangeMiles,
            wallKwhPer100km: entry.wallKwhPer100km ?? 20.0,
            kwhPer100Miles: entry.kwhPer100Miles ?? 33,
            mpge: entry.mpge,
            gasModeL100km: entry.lPer100km,
            gasModeMpg: entry.mpg,
            electricityMeasurementBasis: 'WALL_TO_WHEEL' as const,
          }
        : {}),
      sourceUrl,
      verifiedAtDate: VERIFIED_DATE,
      datasetVersion: DATASET_VERSION,
      status,
    },
    pricing: {
      identity,
      msrpCad: entry.baseMsrpCad,
      msrpUsd: entry.baseMsrpUsd,
      freightPdiCad: entry.brand === 'Lexus' ? 2205 : 1930,
      dealerAdminFeeCad: 499,
      estimatedDeliveryDays: entry.typicalWaitDays,
      sourceUrl,
      verifiedAtDate: VERIFIED_DATE,
      datasetVersion: DATASET_VERSION,
      status,
    },
    notes: entry.notes,
  };
}
