'use client';

import React, { useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  useSavingsCalculator,
  CalculatorInitialConfig,
  TargetVehicleState,
  CurrentVehicleState,
  DrivingInputsState,
} from '@/lib/hooks/useSavingsCalculator';
import { trackUserEvent } from '@/lib/analytics';
import { DrivingInputsCard } from './DrivingInputsCard';
import { CurrentVehicleCard } from './CurrentVehicleCard';
import { TargetVehicleCard } from './TargetVehicleCard';
import { EnergyResultsCard } from './EnergyResultsCard';
import { PurchaseOutlayCard } from './PurchaseOutlayCard';
import { PaybackSummaryCard } from './PaybackSummaryCard';
import { PaybackChart } from './PaybackChart';
import { AccessibleChartTable } from './AccessibleChartTable';
import { RotateCcw, TrendingUp, Car, Clock, Sparkles, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getVehiclePresetById } from '@/data/vehicle-presets';
import { useCalculatorContext } from '@/context/CalculatorContext';
import { useMarket } from '@/context/MarketContext';
import { getUsInsuranceAffiliateUrl } from '@/config/affiliates';
import {
  presetIdToModelSlug,
  presetIdToModelName,
  toCanonicalWaitTimeSlug,
} from '@/lib/calculator-model-helpers';

export type VehicleSavingsCalculatorProps = CalculatorInitialConfig;

export function VehicleSavingsCalculator(props: VehicleSavingsCalculatorProps = {}) {
  const calculatorContext = useCalculatorContext();
  const { isUs } = useMarket();

  const {
    drivingInputs,
    setDrivingInputs,
    currentVehicle,
    setCurrentVehicle,
    targetVehicle,
    setTargetVehicle,
    comparisonMode,
    setComparisonMode,
    mode2Outlay,
    setMode2Outlay,
    mode3Outlay,
    setMode3Outlay,
    waitDays,
    unitSystem,
    setUnitSystem,
    resetToDefaults,
    targetPreset,
    results,
  } = useSavingsCalculator(props);

  const initializedFromContext = React.useRef(false);

  // Synchronize initialTargetPresetId prop with CalculatorContext on mount
  useEffect(() => {
    if (props.initialTargetPresetId && calculatorContext) {
      calculatorContext.setActivePresetId(props.initialTargetPresetId);
    }
  }, [props.initialTargetPresetId]);

  // Synchronize with external context (URL param / route change / tracker state) once on mount if no initial target was given
  useEffect(() => {
    if (
      !initializedFromContext.current &&
      !props.initialTargetPresetId &&
      calculatorContext?.activePresetId &&
      calculatorContext.activePresetId !== targetVehicle.presetId
    ) {
      initializedFromContext.current = true;
      const preset = getVehiclePresetById(calculatorContext.activePresetId);
      if (preset) {
        setTargetVehicle({
          presetId: preset.id,
          powertrain: preset.identity.powertrain,
          hasChargingAccess: true,
          electricShare: preset.identity.powertrain === 'PHEV' ? 0.65 : 0.0,
        });
      }
    }
  }, [calculatorContext?.activePresetId, props.initialTargetPresetId, targetVehicle.presetId, setTargetVehicle]);

  // Handle Target Vehicle dropdown changes
  const handleTargetVehicleChange = useCallback(
    (patch: Partial<TargetVehicleState>) => {
      setTargetVehicle(patch);
      if (patch.presetId && calculatorContext) {
        calculatorContext.setActivePresetId(patch.presetId);
      }
      const nextPresetId = patch.presetId || targetVehicle.presetId;
      const nextPreset = getVehiclePresetById(nextPresetId);
      const nextModel = presetIdToModelSlug(nextPresetId);
      const nextPowertrain =
        patch.powertrain || nextPreset?.identity.powertrain || targetVehicle.powertrain;
      trackUserEvent(
        'calculator_computed',
        {
          model: nextModel,
          powertrain: nextPowertrain,
          province: unitSystem === 'IMPERIAL' ? 'US' : 'CA',
        },
        { flags: ['calculator-bridge-framing'] }
      );
    },
    [calculatorContext, setTargetVehicle, targetVehicle.presetId, targetVehicle.powertrain, unitSystem]
  );

  const handleCurrentVehicleChange = useCallback(
    (patch: Partial<CurrentVehicleState>) => {
      setCurrentVehicle(patch);
      trackUserEvent(
        'calculator_computed',
        {
          model: calculatorContext?.activeModelSlug || presetIdToModelSlug(targetVehicle.presetId),
          powertrain: targetVehicle.powertrain,
          province: unitSystem === 'IMPERIAL' ? 'US' : 'CA',
        },
        { flags: ['calculator-bridge-framing'] }
      );
    },
    [setCurrentVehicle, calculatorContext?.activeModelSlug, targetVehicle.presetId, targetVehicle.powertrain, unitSystem]
  );

  const handleDrivingInputsChange = useCallback(
    (patch: Partial<DrivingInputsState>) => {
      setDrivingInputs(patch);
      trackUserEvent(
        'calculator_computed',
        {
          model: calculatorContext?.activeModelSlug || presetIdToModelSlug(targetVehicle.presetId),
          powertrain: targetVehicle.powertrain,
          province: unitSystem === 'IMPERIAL' ? 'US' : 'CA',
        },
        { flags: ['calculator-bridge-framing'] }
      );
    },
    [setDrivingInputs, calculatorContext?.activeModelSlug, targetVehicle.presetId, targetVehicle.powertrain, unitSystem]
  );

  const activeModelSlug =
    calculatorContext?.activeModelSlug || presetIdToModelSlug(targetVehicle.presetId);
  const activeModelName =
    calculatorContext?.activeModelName || presetIdToModelName(targetVehicle.presetId);

  const refVehicleName =
    comparisonMode === 'NEW_A_VS_NEW_B'
      ? getVehiclePresetById(mode3Outlay.vehicleAPresetId)?.name ?? 'Vehicle A'
      : 'Current Vehicle';

  const targetVehicleName =
    comparisonMode === 'NEW_A_VS_NEW_B'
      ? getVehiclePresetById(mode3Outlay.vehicleBPresetId)?.name ?? 'Vehicle B'
      : targetPreset?.name ?? 'Target Vehicle';

  const isTargetPhev = targetVehicle.powertrain === 'PHEV';

  return (
    <div className="w-full space-y-2 sm:space-y-6">
      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 pb-1.5 sm:pb-2 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <span className="text-[10px] sm:text-xs uppercase font-bold tracking-wider text-red-600 dark:text-red-500 block">
            Interactive Calculator
          </span>
          <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 leading-tight">
            Configure Your Vehicle Comparison
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {/* Unit Switcher */}
          <div className="inline-flex items-center rounded-lg border border-zinc-200 dark:border-zinc-800 p-0.5 bg-zinc-100 dark:bg-zinc-800/80" role="group" aria-label="Unit system selection">
            <button
              type="button"
              onClick={() => setUnitSystem('METRIC')}
              className={`text-xs px-2.5 py-1 rounded-md font-medium transition-all cursor-pointer ${
                unitSystem === 'METRIC'
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-xs font-semibold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              🇨🇦 Metric
            </button>
            <button
              type="button"
              onClick={() => setUnitSystem('IMPERIAL')}
              className={`text-xs px-2.5 py-1 rounded-md font-medium transition-all cursor-pointer ${
                unitSystem === 'IMPERIAL'
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-xs font-semibold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              🇺🇸 US
            </button>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={resetToDefaults}
            className="min-h-[44px] sm:min-h-0 px-2.5 sm:px-3 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </Button>
        </div>
      </div>

      {/* Main 2-Column Desktop Grid (Left/Top: User Inputs Elevated, Right/Bottom: Visuals & Projections) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 sm:gap-4 lg:gap-5 items-start">
        {/* User Inputs Column (5 cols on desktop, elevated immediately under heading on mobile) */}
        <div className="lg:col-span-5 flex flex-col gap-2 sm:gap-3.5">
          {/* 1. Target Toyota Selection */}
          {comparisonMode !== 'NEW_A_VS_NEW_B' ? (
            <TargetVehicleCard
              targetVehicle={targetVehicle}
              onChange={handleTargetVehicleChange}
              unitSystem={unitSystem}
            />
          ) : (
            <div className="p-3 sm:p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-500">
              <span className="font-semibold text-zinc-900 dark:text-zinc-100 block mb-1">
                Vehicle B Configured Below
              </span>
              In New A vs. New B mode, Vehicle B serves as the comparison target and is selected in the comparison drawer below.
            </div>
          )}

          {/* 2. Your Current Ride Baseline */}
          {comparisonMode !== 'NEW_A_VS_NEW_B' ? (
            <CurrentVehicleCard
              currentVehicle={currentVehicle}
              onChange={handleCurrentVehicleChange}
              unitSystem={unitSystem}
            />
          ) : (
            <div className="p-3 sm:p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-500">
              <span className="font-semibold text-zinc-900 dark:text-zinc-100 block mb-1">
                Vehicle A Configured Below
              </span>
              In New A vs. New B mode, Vehicle A serves as the baseline reference and is selected in the comparison drawer below.
            </div>
          )}

          {/* 3. Driving Distance & Gas Price (Power Rate hidden for HEVs) */}
          <DrivingInputsCard
            inputs={drivingInputs}
            onChange={handleDrivingInputsChange}
            isPhev={isTargetPhev}
            unitSystem={unitSystem}
          />
        </div>

        {/* Visuals & Projections Column (7 cols on desktop) */}
        <div className="lg:col-span-7 flex flex-col gap-2 sm:gap-4">
          {comparisonMode !== 'ENERGY_COMPARISON' && (
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-red-600 dark:text-red-500" />
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                Payback Analysis & 7-Year Timeline
              </h3>
            </div>
          )}

          {results.timelineResult ? (
            <PaybackChart
              timeline={results.timelineResult}
              isRecovered={results.isRecovered ?? false}
              recoveryYear={results.recoveryYear ?? null}
              recoveryDay={results.recoveryDay ?? null}
              refVehicleName={refVehicleName}
              targetVehicleName={targetVehicleName}
              currencyCode={results.currencyCode}
            />
          ) : null}

          {/* Accessible Table for Screen Readers (when Mode 2 or 3 is active) */}
          {comparisonMode !== 'ENERGY_COMPARISON' && results.timelineResult && (
            <AccessibleChartTable
              points={results.timelineResult.points}
              refVehicleName={refVehicleName}
              targetVehicleName={targetVehicleName}
              currencyCode={results.currencyCode}
            />
          )}

          {/* Annual Projection / Energy Results Card directly underneath the graph */}
          <EnergyResultsCard
            results={results}
            model={activeModelSlug}
            powertrain={targetVehicle.powertrain}
            targetVehicleName={targetVehicleName}
            annualDistance={drivingInputs.annualKm}
            gasPrice={drivingInputs.gasPricePerL}
          />

          {/* Contextual Action Bridges: Wait Times & Live Inventory */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="flex-1 h-9 min-h-[36px] text-xs font-semibold border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-900 dark:text-zinc-100 cursor-pointer"
            >
              <Link href={`/wait-times/${toCanonicalWaitTimeSlug(activeModelSlug)}`} className="flex items-center justify-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-zinc-500" />
                <span>Check {activeModelName} Wait Times</span>
              </Link>
            </Button>

            <Button
              asChild
              size="sm"
              className="flex-1 h-9 min-h-[36px] text-xs font-semibold bg-red-600 hover:bg-red-700 text-white cursor-pointer shadow-xs"
            >
              <Link
                href={`/inventory?model=${encodeURIComponent(activeModelName)}`}
                onClick={() =>
                  trackUserEvent('cant_wait_clicked', {
                    model: activeModelSlug,
                    source: 'calculator',
                  })
                }
                className="flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Skip the Wait / View Live Stock</span>
              </Link>
            </Button>
          </div>

          {/* Sienna Trailer Hitch Guide Badge */}
          {activeModelSlug === 'sienna' && (
            <div className="pt-0.5">
              <Link
                href="/guides/toyota-sienna-trailer-hitch-guide"
                className="inline-flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400 hover:underline bg-amber-500/10 dark:bg-amber-500/20 px-2.5 py-1 rounded-full border border-amber-500/30 transition-colors"
              >
                <span>🚚 Toyota Sienna Trailer Hitch & Towing Guide</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          )}

          {/* Payback Summary Card (when Mode 2 or 3 is active) */}
          {comparisonMode !== 'ENERGY_COMPARISON' && results.paybackResult && (
            <PaybackSummaryCard
              payback={results.paybackResult}
              comparisonMode={comparisonMode}
              waitDays={waitDays}
            />
          )}
        </div>
      </div>

      {/* Advanced Comparison Outlays Drawer (Keep vs. Replace / New A vs. B) & Scope Notice at Bottom */}
      <details
        className="mt-6 sm:mt-8 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 sm:p-4 bg-zinc-50/50 dark:bg-zinc-900/30"
        open={comparisonMode !== 'ENERGY_COMPARISON'}
      >
        <summary className="cursor-pointer font-medium text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 flex items-center justify-between select-none">
          <span className="flex items-center gap-2">
            <Car className="w-4 h-4 text-zinc-500" />
            <span>🚗 Factor in Vehicle Purchase Price & Trade-in (Keep vs. Replace / New A vs. B)</span>
          </span>
          <span className="text-zinc-500 group-open:rotate-180 transition-transform">▾</span>
        </summary>
        <div className="mt-4 pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-4">
          <PurchaseOutlayCard
            comparisonMode={comparisonMode}
            onComparisonModeChange={setComparisonMode}
            mode2Outlay={mode2Outlay}
            onMode2OutlayChange={setMode2Outlay}
            mode3Outlay={mode3Outlay}
            onMode3OutlayChange={setMode3Outlay}
            calculatedNetOutlay={results.calculatedNetOutlay ?? 0}
            effectiveNetOutlay={results.effectiveNetOutlay ?? 0}
            currencyCode={results.currencyCode}
          />

          {/* Collapsible Scope Disclosure */}
          <details className="group text-xs text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800 rounded-lg p-2.5 bg-zinc-100/50 dark:bg-zinc-900/40">
            <summary className="cursor-pointer select-none font-medium text-zinc-700 dark:text-zinc-300 flex items-center justify-between">
              <span>Methodology & Scope Exclusions</span>
              <span className="text-zinc-500 group-open:rotate-180 transition-transform">▾</span>
            </summary>
            <p className="mt-2 text-zinc-500 dark:text-zinc-400 leading-relaxed border-t border-zinc-200 dark:border-zinc-800/60 pt-2 text-[11px]">
              Models direct fuel & wall-to-wheel electricity consumption only. Excludes vehicle purchase cost, provincial/federal taxes, insurance premiums, maintenance, and wait-time depreciation.
            </p>
          </details>
        </div>
      </details>

      {isUs && Boolean(getUsInsuranceAffiliateUrl()) && (
        <article
          data-testid="calculator-us-insurance-card"
          aria-label="Compare New-Vehicle Auto Insurance Quotes Before Pickup"
          className="mt-6 w-full rounded-xl border border-sky-500/30 bg-gradient-to-r from-zinc-900 via-zinc-900/95 to-sky-950/30 p-3.5 sm:p-4 shadow-sm transition-all hover:border-sky-500/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/20 shrink-0">
                US HYBRID SAVINGS CHECK
              </span>
              {targetPreset?.name && (
                <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-400 truncate">
                  {targetPreset.name}
                </span>
              )}
            </div>
            <h4 className="text-sm sm:text-base font-bold text-white tracking-tight">
              Compare New-Vehicle Auto Insurance Quotes Before Pickup
            </h4>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Fuel savings are only half the ownership equation—compare U.S. auto insurance rates for your target Toyota before delivery day.
            </p>
          </div>

          <div className="shrink-0 flex flex-col items-start sm:items-end gap-1">
            <a
              href="/out/insurance"
              target="_blank"
              rel="nofollow sponsored noopener"
              data-testid="calculator-us-insurance-cta"
              className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 active:scale-95 text-zinc-950 font-bold text-xs shadow inline-flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer"
            >
              <span>Compare Auto Rates ↗</span>
            </a>
            <span className="text-[10px] text-zinc-400 tracking-tight">
              Sponsored referral · Free 3-minute rate check
            </span>
          </div>
        </article>
      )}
    </div>
  );
}


export { CalculatorSkeleton } from './CalculatorSkeleton';
export default VehicleSavingsCalculator;
