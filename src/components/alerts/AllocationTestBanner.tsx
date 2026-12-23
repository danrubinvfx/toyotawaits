'use client';

import React, { Suspense, useState } from 'react';
import { Radar } from 'lucide-react';
import { AllocationTestModal } from '@/components/alerts/AllocationTestModal';
import { isAnalyticsOptedOut, trackUserEvent } from '@/lib/analytics';

export interface AllocationTestBannerProps {
  modelSlug: string;
  modelName: string;
  placement?: 'wait_times' | 'inventory';
  initialRegion?: string;
  className?: string;
}

export function AllocationTestBanner({
  modelSlug,
  modelName,
  placement,
  initialRegion,
  className = '',
}: AllocationTestBannerProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpen = () => {
    if (!isAnalyticsOptedOut()) {
      trackUserEvent('allocation_test_banner_clicked', {
        model: modelSlug,
        ...(placement ? { placement } : {}),
      });
    }
    setIsModalOpen(true);
  };

  return (
    <>
      <section
        aria-label={`Priority Allocation Alert for ${modelName}`}
        data-testid="allocation-test-banner"
        className={`rounded-2xl border border-emerald-500/35 bg-gradient-to-r from-emerald-950/50 via-zinc-900 to-zinc-950 p-4 sm:p-5 my-4 shadow-lg text-white ${className}`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 p-2 text-emerald-400 shrink-0">
              <Radar className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            </div>
            <p className="text-xs sm:text-sm font-semibold text-zinc-100 leading-relaxed">
              Skip the waitlist: Get an instant alert the minute an unreserved {modelName} hits a lot in your region.
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpen}
            data-testid="allocation-test-cta-button"
            className="w-full sm:w-auto shrink-0 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold px-4 py-2.5 text-xs sm:text-sm transition-all active:scale-95 shadow-md cursor-pointer"
          >
            Set Up Priority Alert →
          </button>
        </div>
      </section>

      <Suspense fallback={null}>
        {isModalOpen && (
          <AllocationTestModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            modelSlug={modelSlug}
            modelName={modelName}
            placement={placement}
            initialRegion={initialRegion}
          />
        )}
      </Suspense>
    </>
  );
}
