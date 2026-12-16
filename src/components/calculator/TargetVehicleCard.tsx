'use client';

import React, { useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Sparkles, BatteryCharging, AlertCircle } from 'lucide-react';
import { NEW_VEHICLE_PRESETS, getVehiclePresetById } from '@/data/vehicle-presets';
import {
  CALCULATOR_BRANDS,
  CALCULATOR_VEHICLE_CATALOG,
  type CalculatorBrand,
  type CalculatorModel,
  type CalculatorPowertrain,
  type CalculatorVehicleEntry,
  type CalculatorYear,
  getCatalogEntryByPresetId,
  getModelsForBrand,
  getPowertrainsForModelYear,
  getYearsForModel,
  resolveCatalogEntry,
} from '@/data/calculator/vehicle-catalog';
import { TargetVehicleState } from '@/lib/hooks/useSavingsCalculator';
import { UnitSystem } from '@/types/calculator';

export interface TargetVehicleCardProps {
  targetVehicle: TargetVehicleState;
  onChange: (patch: Partial<TargetVehicleState>) => void;
  unitSystem?: UnitSystem;
  className?: string;
}

export function TargetVehicleCard({
  targetVehicle,
  onChange,
  unitSystem = 'METRIC',
  className,
}: TargetVehicleCardProps) {
  const selectedEntry = useMemo<CalculatorVehicleEntry>(() => {
    return (
      getCatalogEntryByPresetId(targetVehicle.presetId) ||
      CALCULATOR_VEHICLE_CATALOG.find((e) => e.presetId === '2026-toyota-rav4-hybrid') ||
      CALCULATOR_VEHICLE_CATALOG[0]
    );
  }, [targetVehicle.presetId]);

  const selectedPreset =
    getVehiclePresetById(targetVehicle.presetId) || NEW_VEHICLE_PRESETS[0];

  const availableModels = useMemo(
    () => getModelsForBrand(selectedEntry.brand),
    [selectedEntry.brand]
  );

  const availableYears = useMemo(
    () => getYearsForModel(selectedEntry.brand, selectedEntry.model),
    [selectedEntry.brand, selectedEntry.model]
  );

  const availablePowertrains = useMemo(
    () =>
      getPowertrainsForModelYear(
        selectedEntry.brand,
        selectedEntry.model,
        selectedEntry.year
      ),
    [selectedEntry.brand, selectedEntry.model, selectedEntry.year]
  );

  const emitEntryChange = (entry: CalculatorVehicleEntry | undefined) => {
    if (!entry) return;
    if (entry.enginePowertrain === 'PHEV') {
      onChange({
        presetId: entry.presetId,
        powertrain: 'PHEV',
        hasChargingAccess: true,
        electricShare: 0.65,
      });
    } else {
      onChange({
        presetId: entry.presetId,
        powertrain: entry.enginePowertrain,
        electricShare: 0.0,
      });
    }
  };

  const handleBrandChange = (brand: CalculatorBrand) => {
    if (brand === selectedEntry.brand) return;
    const models = getModelsForBrand(brand);
    const nextModel = models[0];
    if (!nextModel) return;
    const years = getYearsForModel(brand, nextModel);
    const latestYear = years[0];
    if (!latestYear) return;
    const powertrains = getPowertrainsForModelYear(brand, nextModel, latestYear);
    const nextPowertrain =
      powertrains.find((p) => p === 'Hybrid (HEV)') ?? powertrains[0];
    if (!nextPowertrain) return;
    emitEntryChange(resolveCatalogEntry(brand, nextModel, latestYear, nextPowertrain));
  };

  const handleModelChange = (model: CalculatorModel) => {
    const years = getYearsForModel(selectedEntry.brand, model);
    const latestYear = years[0];
    if (!latestYear) return;
    const powertrains = getPowertrainsForModelYear(
      selectedEntry.brand,
      model,
      latestYear
    );
    const nextPowertrain =
      powertrains.find((p) => p === 'Hybrid (HEV)') ?? powertrains[0];
    if (!nextPowertrain) return;
    emitEntryChange(
      resolveCatalogEntry(selectedEntry.brand, model, latestYear, nextPowertrain)
    );
  };

  const handleYearChange = (year: CalculatorYear) => {
    if (year === selectedEntry.year) return;
    const powertrains = getPowertrainsForModelYear(
      selectedEntry.brand,
      selectedEntry.model,
      year
    );
    const nextPowertrain = powertrains.includes(selectedEntry.powertrain)
      ? selectedEntry.powertrain
      : powertrains[0];
    if (!nextPowertrain) return;
    emitEntryChange(
      resolveCatalogEntry(
        selectedEntry.brand,
        selectedEntry.model,
        year,
        nextPowertrain
      )
    );
  };

  const handlePowertrainChange = (powertrain: CalculatorPowertrain) => {
    emitEntryChange(
      resolveCatalogEntry(
        selectedEntry.brand,
        selectedEntry.model,
        selectedEntry.year,
        powertrain
      )
    );
  };

  const isPhev = targetVehicle.powertrain === 'PHEV';

  const handleChargingAccessToggle = (hasAccess: boolean) => {
    onChange({
      hasChargingAccess: hasAccess,
      electricShare: hasAccess ? 0.65 : 0.0,
    });
  };

  const handleElectricShareChange = (pct: number) => {
    if (!Number.isFinite(pct)) return;
    const boundedPct = Math.min(100, Math.max(0, pct));
    onChange({ electricShare: boundedPct / 100 });
  };

  const isImperial = unitSystem === 'IMPERIAL';

  const ratingSummary = isPhev
    ? isImperial
      ? `${selectedEntry.evRangeMiles ?? selectedPreset.consumption.electricRangeMiles ?? 42} mi EV • ${selectedEntry.mpg} MPG • ${selectedEntry.mpge ?? selectedEntry.mpg} MPGe`
      : `${selectedEntry.evRangeKm ?? selectedPreset.consumption.electricRangeKm} km EV • ${selectedEntry.lPer100km.toFixed(1)} L/100km • ${selectedEntry.mpge ?? selectedEntry.mpg} MPGe`
    : `${selectedEntry.lPer100km.toFixed(1)} L/100km • ${selectedEntry.mpg} MPG`;

  const msrpDisplay = isImperial
    ? `$${selectedEntry.baseMsrpUsd.toLocaleString()} USD`
    : `$${selectedEntry.baseMsrpCad.toLocaleString()} CAD`;

  const isProvisional = Boolean(selectedEntry.provisional);
  const verificationBadgeText = isProvisional
    ? 'PROVISIONAL'
    : isImperial
    ? 'EPA VERIFIED'
    : 'NRCAN VERIFIED';

  return (
    <Card className={`border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm p-1.5 sm:p-4 ${className ?? ''}`}>
      <CardHeader className="p-0 pb-1 sm:pb-2.5 border-b border-zinc-100 dark:border-zinc-800/60">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-xs sm:text-base font-bold flex items-center gap-1.5 sm:gap-2 text-zinc-900 dark:text-zinc-100">
            <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-600 dark:text-red-500" />
            Target Toyota Vehicle
          </CardTitle>
          <Badge
            variant={isProvisional ? 'secondary' : 'default'}
            className="text-[10px] font-semibold py-0"
          >
            {verificationBadgeText}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-0 pt-1.5 sm:pt-3 space-y-1.5 sm:space-y-2.5">
        {/* Compact 2x2 Cascading Filter Grid */}
        <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
          {/* 1. Brand Toggle */}
          <div className="space-y-0.5">
            <span className="block text-[10px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Brand
            </span>
            <div
              role="group"
              aria-label="Target vehicle brand"
              className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 h-9"
            >
              {CALCULATOR_BRANDS.map((brand) => {
                const active = selectedEntry.brand === brand;
                return (
                  <button
                    key={brand}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleBrandChange(brand)}
                    className={`rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-zinc-800/70'
                    }`}
                  >
                    {brand}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Model Selector */}
          <div className="space-y-0.5">
            <label
              htmlFor="target-model-select"
              className="block text-[10px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
            >
              Model
            </label>
            <div className="relative">
              <select
                id="target-model-select"
                aria-label="Target Model"
                value={selectedEntry.model}
                onChange={(e) => handleModelChange(e.target.value as CalculatorModel)}
                className="w-full h-9 text-xs bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-lg px-2.5 font-medium focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition cursor-pointer appearance-none pr-7 truncate"
              >
                {availableModels.map((model) => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-zinc-400">
                ▾
              </div>
            </div>
          </div>

          {/* 3. Model Year Micro-Pills */}
          <div className="space-y-0.5">
            <span className="block text-[10px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Model Year
            </span>
            <div
              role="group"
              aria-label="Model year"
              className="flex items-center gap-1 p-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 h-9"
            >
              {availableYears.map((year) => {
                const active = selectedEntry.year === year;
                return (
                  <button
                    key={year}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleYearChange(year)}
                    className={`flex-1 h-full rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-xs'
                        : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-zinc-800/70'
                    }`}
                  >
                    {year}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Powertrain Selector */}
          <div className="space-y-0.5">
            <label
              htmlFor="target-powertrain-select"
              className="block text-[10px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
            >
              Powertrain
            </label>
            <div className="relative">
              <select
                id="target-powertrain-select"
                aria-label="Target Powertrain"
                value={selectedEntry.powertrain}
                onChange={(e) =>
                  handlePowertrainChange(e.target.value as CalculatorPowertrain)
                }
                className="w-full h-9 text-xs bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-lg px-2.5 font-medium focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition cursor-pointer appearance-none pr-7 truncate"
              >
                {availablePowertrains.map((pt) => (
                  <option key={pt} value={pt}>
                    {pt}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-zinc-400">
                ▾
              </div>
            </div>
          </div>
        </div>

        {/* Compact Spec Summary Pill */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 p-1.5 sm:p-2 rounded-lg bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-800 text-xs">
          <span className="font-semibold text-zinc-700 dark:text-zinc-200 text-[11px] truncate">
            {selectedPreset.name}
          </span>
          <span className="font-mono text-zinc-600 dark:text-zinc-300 shrink-0 font-medium text-[11px] sm:text-xs">
            {ratingSummary} • {msrpDisplay}
          </span>
        </div>

        {/* Tight Inline PHEV Controls */}
        {isPhev && (
          <div className="space-y-1.5 p-2 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/60 transition-all">
            <div className="flex items-center justify-between gap-2 text-emerald-900 dark:text-emerald-300 font-bold text-xs">
              <span className="flex items-center gap-1">
                <BatteryCharging className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Plug-in Hybrid EV Settings
              </span>
              <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-medium">
                {targetVehicle.hasChargingAccess ? 'Home Charging (65% EV)' : 'No Charging (0% EV)'}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <Label className="text-[11px] text-zinc-700 dark:text-zinc-300 truncate">
                Do you have regular home or workplace charging?
              </Label>
              <div className="flex gap-1 shrink-0" role="group" aria-label="Charging access options">
                <button
                  type="button"
                  onClick={() => handleChargingAccessToggle(true)}
                  className={`text-[10px] py-0.5 px-2 rounded-md border font-semibold transition-colors cursor-pointer ${
                    targetVehicle.hasChargingAccess
                      ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                      : 'border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  Yes (Level 1 or 2)
                </button>
                <button
                  type="button"
                  onClick={() => handleChargingAccessToggle(false)}
                  className={`text-[10px] py-0.5 px-2 rounded-md border font-semibold transition-colors cursor-pointer ${
                    !targetVehicle.hasChargingAccess
                      ? 'border-zinc-700 bg-zinc-800 text-white shadow-xs'
                      : 'border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  No Regular Charging
                </button>
              </div>
            </div>

            {targetVehicle.hasChargingAccess ? (
              <div className="flex items-center gap-2 pt-1 border-t border-emerald-100 dark:border-emerald-900/40">
                <Label htmlFor="electric-share-input" className="text-[11px] text-zinc-700 dark:text-zinc-300 w-24 shrink-0">
                  EV Share (%)
                </Label>
                <div className="flex-1 px-1">
                  <input
                    id="electric-share-slider"
                    aria-label="Electric driving share slider"
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round(targetVehicle.electricShare * 100)}
                    onChange={(e) => handleElectricShareChange(Number(e.target.value))}
                    className="w-full h-1.5 accent-emerald-600 cursor-pointer"
                  />
                </div>
                <div className="w-16 shrink-0">
                  <Input
                    id="electric-share-input"
                    aria-label="Electric driving share percentage"
                    type="number"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round(targetVehicle.electricShare * 100)}
                    onChange={(e) => handleElectricShareChange(Number(e.target.value))}
                    className="w-16 h-7 text-xs text-right font-mono font-semibold px-2 py-0.5"
                  />
                </div>
              </div>
            ) : (
              <div className="text-[10px] text-amber-800 dark:text-amber-300 pt-0.5 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>Without regular charging access, electric share is set to 0%.</span>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
