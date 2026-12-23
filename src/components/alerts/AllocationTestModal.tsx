'use client';

import React, { useEffect, useState } from 'react';
import { BellRing, CheckCircle2, Loader2, ShieldCheck, Zap } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useMarket } from '@/context/MarketContext';
import {
  getDefaultRegion,
  getRegionLabel,
  getRegionsForMarket,
  isValidRegionForMarket,
} from '@/lib/constants/regions';
import { isAnalyticsOptedOut, trackUserEvent } from '@/lib/analytics';

export type AllocationIntentChoice = 'priority_pass_29' | 'dealer_match';

export interface AllocationTestModalProps {
  isOpen: boolean;
  onClose: () => void;
  modelSlug: string;
  modelName: string;
  placement?: 'wait_times' | 'inventory';
  initialRegion?: string;
}

const CONFIRMATION_MESSAGES: Record<AllocationIntentChoice, string> = {
  priority_pass_29:
    "You're on the Priority Pass beta list (rate locked at $29). We won't charge you anything today—we'll email when your slot opens.",
  dealer_match:
    "Request logged! We'll reach out if an unreserved allocation matches your region.",
};

export function AllocationTestModal({
  isOpen,
  onClose,
  modelSlug,
  modelName,
  placement,
  initialRegion,
}: AllocationTestModalProps) {
  const { market } = useMarket();
  const regions = getRegionsForMarket(market);
  const regionLabel = getRegionLabel(market);

  const resolvePreferredRegion = () => {
    if (initialRegion && isValidRegionForMarket(initialRegion, market)) {
      return initialRegion;
    }
    return getDefaultRegion(market);
  };

  const [region, setRegion] = useState<string>(resolvePreferredRegion);
  const [email, setEmail] = useState('');
  const [intentType, setIntentType] = useState<AllocationIntentChoice>('priority_pass_29');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedIntent, setSubmittedIntent] = useState<AllocationIntentChoice | null>(null);

  // Keep region synchronized with active market (CA vs US isolation)
  useEffect(() => {
    if (!isValidRegionForMarket(region, market)) {
      setRegion(resolvePreferredRegion());
    }
  }, [market, region, initialRegion]);

  // Reset transient state and apply preferred region when modal opens
  useEffect(() => {
    if (isOpen) {
      setErrorMessage(null);
      setSubmittedIntent(null);
      setIsSubmitting(false);
      if (initialRegion && isValidRegionForMarket(initialRegion, market)) {
        setRegion(initialRegion);
      }
    }
  }, [isOpen, initialRegion, market]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    setIsSubmitting(true);
    try {
      const optedOut = isAnalyticsOptedOut();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (optedOut) {
        headers['x-admin-opt-out'] = 'true';
      }

      const res = await fetch('/api/telemetry/allocation-intent', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          email: trimmedEmail,
          model: modelSlug,
          region,
          market,
          intent_type: intentType,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMessage(
          typeof data?.error === 'string'
            ? data.error
            : 'Unable to submit your request. Please try again.'
        );
        return;
      }

      if (!optedOut) {
        trackUserEvent('allocation_intent_submitted', {
          model: modelSlug,
          market,
          region,
          intent_type: intentType,
          ...(placement ? { placement } : {}),
        });
      }

      setSubmittedIntent(intentType);
    } catch {
      setErrorMessage('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        data-testid="allocation-test-modal"
        className="max-w-lg border-zinc-800 bg-zinc-950 text-zinc-100 sm:rounded-2xl"
      >
        <DialogHeader>
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
            <BellRing className="h-4 w-4" aria-hidden="true" />
            <span>Allocation Alert Setup</span>
          </div>
          <DialogTitle className="text-xl font-black text-white">
            Set Up Priority Alert for {modelName}
          </DialogTitle>
          <DialogDescription className="text-zinc-400 text-xs sm:text-sm">
            Choose how you want to be notified when an unreserved {modelName} hits a dealer lot.
          </DialogDescription>
        </DialogHeader>

        {submittedIntent ? (
          <div
            data-testid="allocation-test-confirmation"
            className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-5 space-y-3 text-center"
          >
            <CheckCircle2 className="h-9 w-9 text-emerald-400 mx-auto" aria-hidden="true" />
            <p className="text-sm sm:text-base font-semibold text-white leading-relaxed">
              {CONFIRMATION_MESSAGES[submittedIntent]}
            </p>
            <button
              type="button"
              onClick={onClose}
              data-testid="allocation-test-done-button"
              className="mt-2 inline-flex items-center justify-center rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs sm:text-sm px-5 py-2.5 transition cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Pre-filled Model & Auto-selected Region */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="allocation-test-model"
                  className="text-xs font-semibold text-zinc-300 block"
                >
                  Model
                </label>
                <input
                  id="allocation-test-model"
                  data-testid="allocation-test-model"
                  type="text"
                  value={modelName}
                  readOnly
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 py-2 text-xs text-zinc-300 cursor-not-allowed focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="allocation-test-region"
                  className="text-xs font-semibold text-zinc-300 block"
                >
                  {regionLabel}
                </label>
                <select
                  id="allocation-test-region"
                  data-testid="allocation-test-region"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-zinc-100 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  {regions.map((r) => (
                    <option key={r.code} value={r.code}>
                      {r.name} ({r.code})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1">
              <label
                htmlFor="allocation-test-email"
                className="text-xs font-semibold text-zinc-300 block"
              >
                Email Address <span className="text-rose-400">*</span>
              </label>
              <input
                id="allocation-test-email"
                data-testid="allocation-test-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs sm:text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            {/* Two-Option Intent Selector */}
            <fieldset className="space-y-2">
              <legend className="text-xs font-semibold text-zinc-300 mb-1">
                Select Alert Option
              </legend>

              <label
                data-testid="intent-option-priority-pass"
                className={`flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition ${
                  intentType === 'priority_pass_29'
                    ? 'border-emerald-500 bg-emerald-500/10'
                    : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700'
                }`}
              >
                <input
                  type="radio"
                  name="allocation-intent"
                  value="priority_pass_29"
                  checked={intentType === 'priority_pass_29'}
                  onChange={() => setIntentType('priority_pass_29')}
                  className="mt-1 accent-emerald-500"
                />
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-white">
                    <Zap className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                    <span>$29 Priority Pass (One-Time, Until I Buy)</span>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Instant SMS/email pings within minutes of a lot drop.
                  </p>
                </div>
              </label>

              <label
                data-testid="intent-option-dealer-match"
                className={`flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition ${
                  intentType === 'dealer_match'
                    ? 'border-emerald-500 bg-emerald-500/10'
                    : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700'
                }`}
              >
                <input
                  type="radio"
                  name="allocation-intent"
                  value="dealer_match"
                  checked={intentType === 'dealer_match'}
                  onChange={() => setIntentType('dealer_match')}
                  className="mt-1 accent-emerald-500"
                />
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-white">
                    <ShieldCheck className="h-3.5 w-3.5 text-sky-400 shrink-0" aria-hidden="true" />
                    <span>Free Dealer Allocation Match</span>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Notify me if a transparent partner dealer has an unreserved incoming allocation.
                  </p>
                </div>
              </label>
            </fieldset>

            {errorMessage && (
              <p
                role="alert"
                data-testid="allocation-test-error"
                className="text-xs text-rose-400 font-medium"
              >
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              data-testid="allocation-test-submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-zinc-950 font-bold text-xs sm:text-sm px-5 py-2.5 transition cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Submitting...</span>
                </>
              ) : (
                <span>Continue →</span>
              )}
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
