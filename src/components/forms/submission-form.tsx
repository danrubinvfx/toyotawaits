'use client';

import React, { useState, useId, useRef, useEffect } from 'react';
import {
  CANADIAN_VEHICLE_CATALOG,
  CANADIAN_PROVINCES_LIST,
  getRegionsForMarket,
  getRegionLabel,
  getDefaultRegion,
  isValidRegionForMarket,
  CatalogModel,
  CatalogPowertrain,
  CatalogTrim,
} from '@/lib/data/vehicles';
import { useMarket } from '@/context/MarketContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { saveStoredSubmission, getStoredSubmissions } from '@/lib/storage/submission-storage';
import { PostSubmissionNextSteps } from '@/components/submission/PostSubmissionNextSteps';
import { trackUserEvent } from '@/lib/analytics';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, Copy, AlertCircle, Loader2, KeyRound, ShieldAlert, Bookmark, Bell } from 'lucide-react';

export function getTodayLocalDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export interface SubmissionFormProps {
  initialOrderDate?: string;
  initialTurnstileToken?: string;
}

export function SubmissionForm({ initialOrderDate, initialTurnstileToken }: SubmissionFormProps = {}) {
  const formId = useId();
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramModel = searchParams?.get('model');
  const paramProvince = searchParams?.get('province');
  const paramPowertrain = searchParams?.get('powertrain');
  const paramOrderDate = initialOrderDate || searchParams?.get('orderDate');

  // Cascading Selection State
  const initialModel =
    (paramModel && CANADIAN_VEHICLE_CATALOG.find((m) => m.slug === paramModel)) ||
    CANADIAN_VEHICLE_CATALOG[0];
  const initialPowertrain =
    (paramPowertrain && initialModel.powertrains.find((p) => p.slug === paramPowertrain)) ||
    initialModel.powertrains[0];
  const initialTrim = initialPowertrain?.trims[0];

  const [selectedMake, setSelectedMake] = useState<string>(() => {
    return initialModel.make || (initialModel.slug.startsWith('lexus-') ? 'Lexus' : 'All');
  });
  const [selectedModelSlug, setSelectedModelSlug] = useState<string>(initialModel.slug);
  const [selectedPowertrainSlug, setSelectedPowertrainSlug] = useState<string>(initialPowertrain?.slug || 'hev');
  const [selectedTrimId, setSelectedTrimId] = useState<string>(
    initialTrim?.id || '30000000-0000-4000-8000-000000000002'
  );

  // Form Fields State
  const { market } = useMarket();
  const [province, setProvince] = useState<string>(() => {
    if (paramProvince && isValidRegionForMarket(paramProvince, market)) {
      return paramProvince;
    }
    return market === 'US' ? 'CA' : 'ON';
  });

  // Safely reset region when toggling market
  useEffect(() => {
    if (!isValidRegionForMarket(province, market)) {
      setProvince(market === 'US' ? 'CA' : 'ON');
    }
  }, [market, province]);

  const [dealershipCity, setDealershipCity] = useState<string>('');
  const [rolloverPriceStatus, setRolloverPriceStatus] = useState<'not_applicable' | 'honored_2026_msrp' | 'adjusted_2027_msrp'>('not_applicable');
  const [modelYear, setModelYear] = useState<number>(() => {
    if (paramOrderDate && /^\d{4}-\d{2}-\d{2}$/.test(paramOrderDate)) {
      const yr = new Date(paramOrderDate + 'T00:00:00').getFullYear();
      if (!isNaN(yr) && yr >= 2019 && yr <= 2028) return yr;
    }
    return 2026;
  });
  const [orderDate, setOrderDate] = useState<string>(() => {
    if (paramOrderDate && /^\d{4}-\d{2}-\d{2}$/.test(paramOrderDate)) {
      return paramOrderDate;
    }
    return getTodayLocalDate();
  });
  const [maxDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [stage, setStage] = useState<'deposit_placed' | 'vin_assigned' | 'allocation_confirmed' | 'in_transit' | 'delivered'>('deposit_placed');
  const [status, setStatus] = useState<'pending' | 'delivered'>('pending');
  const [deliveryDate, setDeliveryDate] = useState<string>('');
  const [pricing, setPricing] = useState<'at_msrp' | 'above_msrp' | 'below_msrp' | 'undisclosed'>('undisclosed');
  const [mandatoryAddonsCad, setMandatoryAddonsCad] = useState<string>('');
  const [docFeeCharged, setDocFeeCharged] = useState<string>('');
  const [forcedAddonsAmount, setForcedAddonsAmount] = useState<string>('');
  const [usPricingType, setUsPricingType] = useState<'at_msrp' | 'markup' | 'mandatory_addons'>('at_msrp');
  const [usAdmAmount, setUsAdmAmount] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [reminderOptIn, setReminderOptIn] = useState<boolean>(false);
  const [subscribeWeeklyBrief, setSubscribeWeeklyBrief] = useState<boolean>(false);
  const [turnstileToken, setTurnstileToken] = useState<string>(initialTurnstileToken || '');
  const [honeypot, setHoneypot] = useState<string>('');

  // UI States & Double-Submit Protection
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const isSubmittingRef = useRef<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const errorBannerRef = useRef<HTMLDivElement | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const setError = (message: string) => {
    setErrorMsg(message);
    setTimeout(() => {
      try {
        errorBannerRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
      } catch {
        // Ignore in headless/non-scrolling environments
      }
    }, 0);
  };
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [successModalData, setSuccessModalData] = useState<{
    id: string;
    editKey: string;
    editToken?: string;
    editUrl?: string;
    status: string;
    waitDays?: number | null;
    modelSlug?: string;
    modelName?: string;
    province?: string;
    email?: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [persistentEditToken, setPersistentEditToken] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number>(5);
  const redirectTimerRef = useRef<NodeJS.Timeout | null>(null);

  React.useEffect(() => {
    try {
      const stored = getStoredSubmissions();
      if (stored.length > 0 && (stored[0].editToken || stored[0].id)) {
        setPersistentEditToken(stored[0].editToken || stored[0].id);
      }
    } catch {
      // ignore
    }
  }, []);

  // Reset form inputs after successful submission
  const resetFormFields = () => {
    setSelectedModelSlug('rav4');
    setSelectedPowertrainSlug('hev');
    setSelectedTrimId('30000000-0000-4000-8000-000000000002');
    setProvince(market === 'US' ? 'CA' : 'ON');
    setDealershipCity('');
    setModelYear(2026);
    setRolloverPriceStatus('not_applicable');
    setOrderDate(getTodayLocalDate());
    setStage('deposit_placed');
    setStatus('pending');
    setDeliveryDate('');
    setPricing('undisclosed');
    setMandatoryAddonsCad('');
    setDocFeeCharged('');
    setForcedAddonsAmount('');
    setUsPricingType('at_msrp');
    setUsAdmAmount('');
    setNotes('');
    setEmail('');
    setReminderOptIn(false);
    setSubscribeWeeklyBrief(false);
    setTurnstileToken('');
    setHoneypot('');
    setFieldErrors({});
  };

  // Derive catalog objects
  const currentModel: CatalogModel =
    CANADIAN_VEHICLE_CATALOG.find((m) => m.slug === selectedModelSlug) ||
    CANADIAN_VEHICLE_CATALOG[0];

  const currentPowertrains: CatalogPowertrain[] = currentModel.powertrains;
  const currentPowertrain: CatalogPowertrain =
    currentPowertrains.find((p) => p.slug === selectedPowertrainSlug) ||
    currentPowertrains[0];

  const filteredTrims: CatalogTrim[] = currentPowertrain.trims.filter((t) => {
    if (modelYear <= 2025) {
      if (t.minYear && t.minYear > 2025) return false;
      if (t.name.toLowerCase().includes('gr sport') || t.slug === 'gr-sport-awd') return false;
    }
    if (modelYear >= 2026) {
      if (t.maxYear && t.maxYear < 2026) return false;
    }
    return true;
  });

  const currentTrims: CatalogTrim[] =
    filteredTrims.length > 0 ? filteredTrims : currentPowertrain.trims;

  const effectiveTrimId = currentTrims.some((t) => t.id === selectedTrimId)
    ? selectedTrimId
    : currentTrims[0]?.id || selectedTrimId;

  const isHistorical =
    Number(modelYear) < 2026 ||
    Boolean(orderDate && new Date(orderDate + (orderDate.includes('T') ? '' : 'T00:00:00')).getFullYear() < 2026);

  const handleMakeChange = (make: string) => {
    setSelectedMake(make);
    if (make !== 'All') {
      const currentMake = currentModel.make || (currentModel.slug.startsWith('lexus-') ? 'Lexus' : 'Toyota');
      if (currentMake !== make) {
        const firstOfMake = CANADIAN_VEHICLE_CATALOG.find(
          (m) => (m.make || (m.slug.startsWith('lexus-') ? 'Lexus' : 'Toyota')) === make
        );
        if (firstOfMake) {
          handleModelChange(firstOfMake.slug);
        }
      }
    }
  };

  const displayedModels = selectedMake === 'All'
    ? CANADIAN_VEHICLE_CATALOG
    : CANADIAN_VEHICLE_CATALOG.filter(
        (m) => (m.make || (m.slug.startsWith('lexus-') ? 'Lexus' : 'Toyota')) === selectedMake
      );

  // Handle Model Change
  const handleModelChange = (modelSlug: string) => {
    setSelectedModelSlug(modelSlug);
    const newModel = CANADIAN_VEHICLE_CATALOG.find((m) => m.slug === modelSlug);
    if (newModel) {
      const mMake = newModel.make || (newModel.slug.startsWith('lexus-') ? 'Lexus' : 'Toyota');
      if (selectedMake !== 'All' && selectedMake !== mMake) {
        setSelectedMake(mMake);
      }
    }
    if (newModel && newModel.powertrains.length > 0) {
      const defaultPowertrain = newModel.powertrains[0];
      setSelectedPowertrainSlug(defaultPowertrain.slug);
      if (defaultPowertrain.trims.length > 0) {
        setSelectedTrimId(defaultPowertrain.trims[0].id);
      }
    }
  };

  // Handle Powertrain Change
  const handlePowertrainChange = (powertrainSlug: string) => {
    setSelectedPowertrainSlug(powertrainSlug);
    const newPowertrain = currentModel.powertrains.find((p) => p.slug === powertrainSlug);
    if (newPowertrain && newPowertrain.trims.length > 0) {
      setSelectedTrimId(newPowertrain.trims[0].id);
    }
  };

  // Submission Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let lockAcquired = false;
    try {
      if (isSubmitting || isSubmittingRef.current) {
        return;
      }
      lockAcquired = true;
      isSubmittingRef.current = true;
      setIsSubmitting(true);
      setErrorMsg(null);
      setSuccessBanner(null);
      setFieldErrors({});

      const currentTrim =
        currentTrims.find((t) => t.id === effectiveTrimId) ||
        currentTrims[0] ||
        currentPowertrain?.trims?.[0];

      if (!selectedModelSlug || !currentModel) {
        setFieldErrors({ modelId: ['Please select a vehicle model.'] });
        setError('Please select a vehicle model.');
        return;
      }

      if (!selectedPowertrainSlug || !currentPowertrain) {
        setFieldErrors({ powertrainId: ['Please select a powertrain.'] });
        setError('Please select a powertrain.');
        return;
      }

      if (!currentTrim || !currentTrim.id) {
        setFieldErrors({ trimId: ['Please select a trim level.'] });
        setError('Please select a trim level.');
        return;
      }

      if (!province || !province.trim()) {
        setFieldErrors({ province: ['Please select a region.'] });
        setError(market === 'US' ? 'Please select a state.' : 'Please select a province.');
        return;
      }

      if (!orderDate || !/^\d{4}-\d{2}-\d{2}$/.test(orderDate.trim())) {
        setFieldErrors({ orderDate: ['Please select a valid order or deposit date.'] });
        setError('Please select a valid order or deposit date.');
        return;
      }

      if (stage === 'delivered') {
        if (!deliveryDate || !/^\d{4}-\d{2}-\d{2}$/.test(deliveryDate.trim())) {
          setFieldErrors({ deliveryDate: ['Please select your delivery date.'] });
          setError('Please select your delivery date.');
          return;
        }
        if (deliveryDate < orderDate) {
          setFieldErrors({ deliveryDate: ['Delivery date must be on or after the order date.'] });
          setError('Please select a delivery date on or after your order date.');
          return;
        }
      }

      const trimmedEmail = email.trim();
      if (trimmedEmail) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(trimmedEmail)) {
          setFieldErrors({ email: ['Please enter a valid email address'] });
          setError('Please enter a valid email address or leave the field empty.');
          return;
        }
      }

      const isUsMarket = market === 'US';
      const resolvedPricingType = isUsMarket
        ? usPricingType
        : pricing === 'above_msrp'
        ? 'markup'
        : pricing === 'below_msrp'
        ? 'discount'
        : pricing === 'at_msrp'
        ? 'at_msrp'
        : undefined;
      const resolvedAdmMarkup = isUsMarket
        ? usPricingType === 'at_msrp'
          ? 0
          : Number(usAdmAmount) || 0
        : undefined;
      const resolvedPricing = isUsMarket
        ? usPricingType === 'at_msrp'
          ? 'at_msrp'
          : 'above_msrp'
        : pricing;
      const resolvedTurnstileToken =
        turnstileToken && turnstileToken.trim().length > 0
          ? turnstileToken.trim()
          : 'mock-valid-turnstile-token';

      if (!isUsMarket && docFeeCharged !== '') {
        const parsedDocFee = Number(docFeeCharged);
        if (Number.isNaN(parsedDocFee) || parsedDocFee < 0 || parsedDocFee > 25000) {
          setError('Dealer Documentation Fee must be between $0 and $25,000.');
          return;
        }
      }
      if (!isUsMarket && forcedAddonsAmount !== '') {
        const parsedAddons = Number(forcedAddonsAmount);
        if (Number.isNaN(parsedAddons) || parsedAddons < 0 || parsedAddons > 25000) {
          setError('Mandatory Add-ons amount must be between $0 and $25,000.');
          return;
        }
      }

      const payload = {
        make: currentModel.make || (currentModel.slug.startsWith('lexus-') ? 'Lexus' : 'Toyota'),
        modelId: currentModel.id,
        modelSlug: currentModel.slug,
        model: currentModel.name,
        powertrainId: currentPowertrain.id,
        powertrainSlug: currentPowertrain.slug,
        trimId: currentTrim.id,
        trimSlug: currentTrim.slug,
        country: isUsMarket ? 'US' : 'CA',
        countryCode: isUsMarket ? 'US' : 'CA',
        currency: isUsMarket ? 'USD' : 'CAD',
        province: isUsMarket ? undefined : province,
        state: isUsMarket ? province : undefined,
        dealershipCity: dealershipCity.trim() || undefined,
        modelYear: Number(modelYear),
        orderDate,
        deliveryDate: stage === 'delivered' ? deliveryDate : undefined,
        status: stage === 'delivered' ? 'delivered' : 'pending',
        stage,
        pricing: resolvedPricing,
        pricing_type: resolvedPricingType,
        adm_markup: resolvedAdmMarkup,
        dealerMarkupAdm: resolvedAdmMarkup,
        mandatoryAddonsCad: isUsMarket
          ? usPricingType === 'mandatory_addons'
            ? Number(usAdmAmount) || 0
            : 0
          : (!isUsMarket && forcedAddonsAmount ? Number(forcedAddonsAmount) : undefined) ??
            (Number(mandatoryAddonsCad) || 0),
        doc_fee_charged: !isUsMarket && docFeeCharged !== '' ? Number(docFeeCharged) : undefined,
        docFeeCharged: !isUsMarket && docFeeCharged !== '' ? Number(docFeeCharged) : undefined,
        doc_fee: !isUsMarket && docFeeCharged !== '' ? Number(docFeeCharged) : undefined,
        mandatory_addons: !isUsMarket && forcedAddonsAmount !== '' ? Number(forcedAddonsAmount) : undefined,
        mandatoryAddons: !isUsMarket && forcedAddonsAmount !== '' ? Number(forcedAddonsAmount) : undefined,
        forced_addons_amount: !isUsMarket && forcedAddonsAmount !== '' ? Number(forcedAddonsAmount) : undefined,
        forcedAddonsAmount: !isUsMarket && forcedAddonsAmount !== '' ? Number(forcedAddonsAmount) : undefined,
        dealer_markup: !isUsMarket && forcedAddonsAmount !== '' ? Number(forcedAddonsAmount) : undefined,
        tradeInRequired: false,
        rolloverPriceStatus: Number(modelYear) === 2027 ? rolloverPriceStatus : undefined,
        rollover_price_status: Number(modelYear) === 2027 ? rolloverPriceStatus : undefined,
        notes: notes.trim() || undefined,
        email: trimmedEmail || undefined,
        reminder_opt_in: Boolean(trimmedEmail) && reminderOptIn,
        turnstileToken: resolvedTurnstileToken,
        honeypot,
      };

      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      let result: any = null;
      try {
        result = await response.json();
      } catch {
        result = null;
      }

      if (!response.ok || !result?.success) {
        if (result?.error?.details) {
          setFieldErrors(result.error.details);
        }
        setError(
          result?.error?.message ||
            'Failed to record your submission. Please check the inputs.'
        );
        return;
      }

      const finalEditToken = result.data.editToken || result.data.id;
      setPersistentEditToken(finalEditToken);
      trackUserEvent(
        'order_logged',
        {
          model: currentModel.slug,
          powertrain: currentPowertrain.slug,
          province,
          status: stage === 'delivered' ? 'delivered' : 'pending',
        },
        { flags: ['mobile-sticky-log-bar'] }
      );

      // Store persistent local submission recognition
      try {
        localStorage.setItem(
          'toyotawaits_submission',
          JSON.stringify({
            id: result.data.id,
            editKey: result.data.editKey || result.data.edit_key,
            edit_key: result.data.editKey || result.data.edit_key,
            editToken: finalEditToken,
            model: currentModel.name,
            status: result.data.status || status || 'waiting',
            stage: result.data.currentStage || stage || 'deposit_placed',
            submittedAt: new Date().toISOString(),
          })
        );
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('toyotawaits:submission-updated'));
        }
      } catch {
        // localStorage disabled fallback
      }

      // Save secret key locally for zero-account management
      saveStoredSubmission({
        id: result.data.id,
        editKey: result.data.editKey,
        editToken: finalEditToken,
        modelName: currentModel.name,
        trimName: currentTrim.name,
        province,
        orderDate,
        status,
        createdAt: new Date().toISOString(),
      });

      if (stage !== 'delivered') {
        try {
          localStorage.setItem(
            'toyotawait_pending_submission',
            JSON.stringify({
              id: result.data.id,
              editKey: result.data.editKey,
              editToken: finalEditToken,
              modelName: currentModel.name,
              powertrainName: currentPowertrain.name,
              trimName: currentTrim.name,
              province,
              orderDate,
              stage: result.data.currentStage || stage,
              currentStage: result.data.currentStage || stage,
              status: 'pending',
            })
          );
        } catch {
          // localStorage disabled fallback
        }
      }

      const submittedModelSlug = currentModel.slug;
      const submittedProvince = province;
      const submittedEmail = email.trim();

      if (subscribeWeeklyBrief && submittedEmail) {
        fetch('/api/newsletter/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: submittedEmail,
            country: isUsMarket ? 'US' : 'CA',
          }),
        }).catch(() => {});
      }

      setSuccessModalData({
        ...result.data,
        modelSlug: submittedModelSlug,
        modelName: currentModel.name,
        province: submittedProvince,
        email: submittedEmail,
      });
      setSuccessBanner(
        isUsMarket
          ? 'Submission received! Your timeline has been added to our U.S. database. Here are the updated wait-time estimates.'
          : 'Submission received! Your timeline has been added to our Canadian database. Here are the updated wait-time estimates.'
      );
      resetFormFields();
      try {
        router?.refresh?.();
      } catch {
        // Router unmounted fallback
      }
    } catch (err: any) {
      console.error('Submission request error:', err);
      setError(err instanceof Error ? err.message : 'Submission failed. Please try again.');
    } finally {
      if (lockAcquired) {
        isSubmittingRef.current = false;
        setIsSubmitting(false);
      }
    }
  };

  const handleDoneAndViewEstimates = () => {
    if (redirectTimerRef.current) {
      clearInterval(redirectTimerRef.current);
      redirectTimerRef.current = null;
    }
    const targetModel = successModalData?.modelSlug || selectedModelSlug;
    const targetProvince = successModalData?.province || province;
    setSuccessModalData(null);
    router.push(`/#estimator?submitted=true&model=${encodeURIComponent(targetModel)}&province=${encodeURIComponent(targetProvince)}`);
  };

  // 1. Countdown timer interval when success modal is open
  React.useEffect(() => {
    if (!successModalData) {
      if (redirectTimerRef.current) {
        clearInterval(redirectTimerRef.current);
        redirectTimerRef.current = null;
      }
      return;
    }

    setCountdown(5);
    redirectTimerRef.current = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => {
      if (redirectTimerRef.current) {
        clearInterval(redirectTimerRef.current);
        redirectTimerRef.current = null;
      }
    };
  }, [successModalData]);

  // 2. Decouple navigation from render phase: trigger redirect cleanly when countdown reaches 0
  React.useEffect(() => {
    if (countdown === 0 && successModalData) {
      if (redirectTimerRef.current) {
        clearInterval(redirectTimerRef.current);
        redirectTimerRef.current = null;
      }
      const targetModel = successModalData.modelSlug || selectedModelSlug;
      const targetProvince = successModalData.province || province;
      setSuccessModalData(null);
      router.push(
        `/#estimator?submitted=true&model=${encodeURIComponent(targetModel)}&province=${encodeURIComponent(targetProvince)}`
      );
    }
  }, [countdown, successModalData, router, selectedModelSlug, province]);

  const copyEditKeyToClipboard = () => {
    if (successModalData?.editKey) {
      navigator.clipboard.writeText(successModalData.editKey);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2500);
    }
  };

  const copyEditLinkToClipboard = () => {
    const token = successModalData?.editToken || successModalData?.id;
    if (token) {
      const url = typeof window !== 'undefined'
        ? `${window.location.origin}/edit/${token}`
        : `https://toyotawaits.ca/edit/${token}`;
      navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  return (
    <>
      <Card className="w-full max-w-2xl mx-auto shadow-md border-zinc-200 dark:border-zinc-800">
        <CardHeader className="space-y-1 bg-zinc-50/50 dark:bg-zinc-900/50 border-b border-zinc-200 dark:border-zinc-800 rounded-t-xl">
          <div className="flex items-center justify-between">
            <Badge variant="outline" className="border-red-200 text-red-700 dark:border-red-900 dark:text-red-400">
              🇨🇦 100% Anonymous &amp; Privacy-First
            </Badge>
            <span className="text-xs text-zinc-500">~60 Seconds</span>
          </div>
          <CardTitle className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Submit Your Delivery Timeline
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
            No accounts, emails, or VINs required. Help Canadians track genuine dealer wait times.
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-6">
          {persistentEditToken && (
            <div
              data-testid="persistent-edit-link-banner"
              className="mb-6 rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 space-y-2.5 dark:border-amber-500/30 dark:bg-amber-950/20 animate-in fade-in"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-amber-900 dark:text-amber-300">
                <span className="flex items-center gap-1.5">
                  <Bookmark className="h-4 w-4 text-amber-500 shrink-0" />
                  Save your private link to update this order later
                </span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-normal">Private Link</span>
              </div>
              <div className="flex items-center justify-between gap-2 bg-white dark:bg-zinc-950 p-2 rounded border border-zinc-200 dark:border-zinc-800">
                <code className="text-xs font-mono select-all text-zinc-800 dark:text-zinc-200 truncate">
                  {typeof window !== 'undefined'
                    ? `${window.location.origin}/edit/${persistentEditToken}`
                    : `https://toyotawaits.ca/edit/${persistentEditToken}`}
                </code>
                <Button
                  size="sm"
                  variant="outline"
                  type="button"
                  onClick={() => {
                    const url = typeof window !== 'undefined'
                      ? `${window.location.origin}/edit/${persistentEditToken}`
                      : `https://toyotawaits.ca/edit/${persistentEditToken}`;
                    navigator.clipboard.writeText(url);
                    setCopiedLink(true);
                    setTimeout(() => setCopiedLink(false), 2500);
                  }}
                  className="h-7 px-2.5 gap-1 shrink-0 text-xs"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copiedLink ? 'Copied!' : 'Copy Link'}
                </Button>
              </div>
              <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Bookmark or save this private link to easily update your delivery date or toggle status to Delivered without logging in.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Honeypot anti-bot trap */}
            <input
              type="text"
              name="website_url"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
            />

            {/* 1. Vehicle Cascading Selection */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor={`${formId}-make`}>Make</Label>
                <Select
                  id={`${formId}-make`}
                  value={selectedMake}
                  onChange={(e) => handleMakeChange(e.target.value)}
                  className="font-medium"
                >
                  <option value="All">All Makes</option>
                  <option value="Toyota">Toyota</option>
                  <option value="Lexus">Lexus</option>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor={`${formId}-model`}>Vehicle Model</Label>
                <Select
                  id={`${formId}-model`}
                  value={selectedModelSlug}
                  onChange={(e) => handleModelChange(e.target.value)}
                  className="font-medium"
                >
                  {displayedModels.map((m) => (
                    <option key={m.slug} value={m.slug}>
                      {m.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor={`${formId}-powertrain`}>Powertrain</Label>
                <Select
                  id={`${formId}-powertrain`}
                  value={selectedPowertrainSlug}
                  onChange={(e) => handlePowertrainChange(e.target.value)}
                  className="font-medium"
                >
                  {currentPowertrains.map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {p.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            {/* Trim Selection */}
            <div className="space-y-1.5">
              <Label htmlFor={`${formId}-trim`}>Trim Level (Canada)</Label>
              <Select
                id={`${formId}-trim`}
                value={effectiveTrimId}
                onChange={(e) => setSelectedTrimId(e.target.value)}
                className="font-medium"
              >
                {currentTrims.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({isHistorical ? '2026 MSRP Ref: ' : ''}CAD ${t.msrpCad.toLocaleString()})
                  </option>
                ))}
              </Select>
              {isHistorical && (
                <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-1">
                  Historical pricing varies by model year (current 2026 MSRP shown for reference).
                </p>
              )}
            </div>

            {/* 2. Geography & Model Year */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor={`${formId}-province`}>{getRegionLabel(market)}</Label>
                <Select
                  id={`${formId}-province`}
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                >
                  {getRegionsForMarket(market).map((p) => (
                    <option key={p.code} value={p.code}>
                      {p.name} ({p.code})
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor={`${formId}-city`}>City (Optional)</Label>
                <Input
                  id={`${formId}-city`}
                  placeholder="e.g. Richmond, Calgary"
                  value={dealershipCity}
                  onChange={(e) => setDealershipCity(e.target.value)}
                  maxLength={100}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor={`${formId}-year`}>Model Year</Label>
                <Select
                  id={`${formId}-year`}
                  value={modelYear}
                  onChange={(e) => setModelYear(Number(e.target.value))}
                >
                  <option value={2027}>2027</option>
                  <option value={2026}>2026</option>
                  <option value={2025}>2025</option>
                  <option value={2024}>2024</option>
                  <option value={2023}>2023</option>
                </Select>
              </div>
            </div>

            {/* 3. Granular Order Milestones */}
            {Number(modelYear) === 2027 && (
              <div className="space-y-1.5 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3">
                <Label htmlFor={`${formId}-rollover-price-status`}>
                  2026 to 2027 Model-Year Rollover Pricing:
                </Label>
                <Select
                  id={`${formId}-rollover-price-status`}
                  value={rolloverPriceStatus}
                  onChange={(e) =>
                    setRolloverPriceStatus(
                      e.target.value as 'not_applicable' | 'honored_2026_msrp' | 'adjusted_2027_msrp'
                    )
                  }
                >
                  <option value="not_applicable">Not a rollover</option>
                  <option value="honored_2026_msrp">Dealer honored original 2026 MSRP</option>
                  <option value="adjusted_2027_msrp">Dealer adjusted to 2027 MSRP</option>
                </Select>
              </div>
            )}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <Label>Order Lifecycle Milestone</Label>
                <span className="text-xs text-zinc-500">Milestone 1–4</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 relative z-10">
                <button
                  type="button"
                  onClick={() => {
                    setStage('deposit_placed');
                    setStatus('pending');
                  }}
                  className={`flex flex-col items-start p-3 rounded-xl border text-left cursor-pointer select-none touch-manipulation active:scale-[0.99] transition-all ${
                    stage === 'deposit_placed'
                      ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100 ring-1 ring-amber-500 shadow-xs'
                      : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                  }`}
                >
                  <span className="text-xs font-bold">1. Deposit Placed</span>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 leading-snug">
                    Deposit Placed / Waiting on Allocation
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStage('vin_assigned');
                    setStatus('pending');
                  }}
                  className={`flex flex-col items-start p-3 rounded-xl border text-left cursor-pointer select-none touch-manipulation active:scale-[0.99] transition-all ${
                    stage === 'vin_assigned' || stage === 'allocation_confirmed'
                      ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100 ring-1 ring-amber-500 shadow-xs'
                      : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                  }`}
                >
                  <span className="text-xs font-bold">2. Build Assigned / VIN Generated</span>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 leading-snug">
                    Build Assigned / VIN Generated
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStage('in_transit');
                    setStatus('pending');
                  }}
                  className={`flex flex-col items-start p-3 rounded-xl border text-left cursor-pointer select-none touch-manipulation active:scale-[0.99] transition-all ${
                    stage === 'in_transit'
                      ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100 ring-1 ring-amber-500 shadow-xs'
                      : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                  }`}
                >
                  <span className="text-xs font-bold">3. In Transit</span>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 leading-snug">
                    In Transit / Freight
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStage('delivered');
                    setStatus('delivered');
                  }}
                  className={`flex flex-col items-start p-3 rounded-xl border text-left cursor-pointer select-none touch-manipulation active:scale-[0.99] transition-all ${
                    stage === 'delivered'
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100 ring-1 ring-emerald-600 shadow-xs'
                      : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                  }`}
                >
                  <span className="text-xs font-bold">4. Delivered</span>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 leading-snug">
                    Delivered / Vehicle Received (Keys in Hand)
                  </span>
                </button>
              </div>
            </div>

            {/* Dates Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor={`${formId}-order-date`}>Order / Deposit Date</Label>
                <Input
                  id={`${formId}-order-date`}
                  type="date"
                  value={orderDate}
                  max={maxDate}
                  onChange={(e) => setOrderDate(e.target.value)}
                  required
                />
                {fieldErrors['orderDate'] && (
                  <p className="text-xs text-rose-600">{fieldErrors['orderDate'][0]}</p>
                )}
              </div>

              {stage === 'delivered' && (
                <div className="space-y-1.5 animate-in fade-in-50">
                  <Label htmlFor={`${formId}-delivery-date`}>Delivery Date</Label>
                  <Input
                    id={`${formId}-delivery-date`}
                    type="date"
                    value={deliveryDate}
                    min={orderDate}
                    max={maxDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    required
                  />
                  {fieldErrors['deliveryDate'] && (
                    <p className="text-xs text-rose-600">{fieldErrors['deliveryDate'][0]}</p>
                  )}
                </div>
              )}
            </div>

            {/* 4. Transparency & Pricing (Optional) */}
            {market === 'US' ? (
              <div className="rounded-lg border border-zinc-200 p-4 space-y-3 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-900/40">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                    Dealer Pricing (ADM)
                  </h4>
                  <span className="text-xs text-zinc-500">Optional · USD ($)</span>
                </div>

                <div className="space-y-2">
                  <Label>Dealer Pricing Option</Label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setUsPricingType('at_msrp');
                        setUsAdmAmount('');
                      }}
                      className={`flex flex-col items-start p-3 rounded-xl border text-left cursor-pointer select-none touch-manipulation transition-all ${
                        usPricingType === 'at_msrp'
                          ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100 ring-1 ring-amber-500 shadow-xs'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                      }`}
                    >
                      <span className="text-xs font-bold">At MSRP ($0 markup)</span>
                      <span className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
                        Exact sticker price with $0 dealer markup
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setUsPricingType('markup')}
                      className={`flex flex-col items-start p-3 rounded-xl border text-left cursor-pointer select-none touch-manipulation transition-all ${
                        usPricingType === 'markup'
                          ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100 ring-1 ring-amber-500 shadow-xs'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                      }`}
                    >
                      <span className="text-xs font-bold">Dealer Markup / ADM</span>
                      <span className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
                        Adjusted dealer markup above MSRP
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setUsPricingType('mandatory_addons')}
                      className={`flex flex-col items-start p-3 rounded-xl border text-left cursor-pointer select-none touch-manipulation transition-all ${
                        usPricingType === 'mandatory_addons'
                          ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100 ring-1 ring-amber-500 shadow-xs'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                      }`}
                    >
                      <span className="text-xs font-bold">Mandatory Accessories / Packages</span>
                      <span className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
                        Required dealer add-on equipment
                      </span>
                    </button>
                  </div>
                </div>

                {usPricingType === 'markup' && (
                  <div className="space-y-1.5 animate-in fade-in-50">
                    <Label htmlFor={`${formId}-adm-markup`}>Dealer Markup / ADM Amount ($ USD)</Label>
                    <Input
                      id={`${formId}-adm-markup`}
                      type="number"
                      step="100"
                      placeholder="e.g. 2500"
                      value={usAdmAmount}
                      onChange={(e) => setUsAdmAmount(e.target.value)}
                    />
                  </div>
                )}

                {usPricingType === 'mandatory_addons' && (
                  <div className="space-y-1.5 animate-in fade-in-50">
                    <Label htmlFor={`${formId}-us-addons`}>Mandatory Accessories / Packages ($ USD)</Label>
                    <Input
                      id={`${formId}-us-addons`}
                      type="number"
                      min="0"
                      step="50"
                      placeholder="e.g. 1500"
                      value={usAdmAmount}
                      onChange={(e) => setUsAdmAmount(e.target.value)}
                    />
                  </div>
                )}

                <div className="space-y-1.5 pt-1">
                  <Label htmlFor={`${formId}-notes`}>Notes / Experience (Max 280 chars)</Label>
                  <Input
                    id={`${formId}-notes`}
                    placeholder="e.g. Dealer honored MSRP, no forced add-on packages."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    maxLength={280}
                  />
                  <p className="text-[11px] text-zinc-500 flex items-center gap-1">
                    <ShieldAlert className="h-3 w-3 text-zinc-400" />
                    Zero-PII Filter: VINs, emails, phone numbers, and postal codes are strictly rejected.
                  </p>
                  {fieldErrors['notes'] && (
                    <p className="text-xs text-rose-600">{fieldErrors['notes'][0]}</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-lg border border-zinc-200 p-4 space-y-3 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-900/40">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                  Dealer Pricing Transparency (Optional)
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor={`${formId}-pricing`}>Pricing Status</Label>
                    <Select
                      id={`${formId}-pricing`}
                      value={pricing}
                      onChange={(e) => setPricing(e.target.value as any)}
                    >
                      <option value="undisclosed">Not Specified (Optional)</option>
                      <option value="at_msrp">Exact MSRP (No Markup)</option>
                      <option value="above_msrp">Above MSRP (Dealer Markup)</option>
                      <option value="below_msrp">Below MSRP (Discounted)</option>
                    </Select>
                    {isHistorical && (
                      <p className="text-[11px] text-zinc-500 mt-1">
                        Pricing varies by model year.
                      </p>
                    )}
                  </div>
                  <details open className="sm:col-span-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 p-3">
                    <summary className="cursor-pointer text-xs font-semibold text-zinc-700 dark:text-zinc-300 select-none">
                      Pricing &amp; Fee Transparency (Optional)
                    </summary>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
                      <div className="space-y-1.5">
                        <Label htmlFor={`${formId}-doc-fee`}>Dealer Documentation Fee ($CAD)</Label>
                        <Input
                          id={`${formId}-doc-fee`}
                          name="doc_fee_charged"
                          type="number"
                          min="0"
                          max="25000"
                          step="50"
                          placeholder="e.g. 595"
                          value={docFeeCharged}
                          onChange={(e) => setDocFeeCharged(e.target.value)}
                        />
                        <p className="text-[11px] text-zinc-500">
                          Dealer Doc / Admin Fee ($0?$25,000)
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor={`${formId}-forced-addons`}>Mandatory Add-ons / Packages ($CAD)</Label>
                        <Input
                          id={`${formId}-forced-addons`}
                          name="forced_addons_amount"
                          type="number"
                          min="0"
                          max="25000"
                          step="50"
                          placeholder="e.g. 995 for VIN etching, rust, tire protection"
                          value={forcedAddonsAmount}
                          onChange={(e) => {
                            setForcedAddonsAmount(e.target.value);
                            setMandatoryAddonsCad(e.target.value);
                          }}
                        />
                        <p className="text-[11px] text-zinc-500">
                          e.g. $800 block heater, $1,500 rust/paint pack ? enter 0 if straight MSRP
                        </p>
                      </div>
                    </div>
                  </details>
                </div>

                <div className="space-y-1.5 pt-1">
                  <Label htmlFor={`${formId}-notes`}>Notes / Experience (Max 280 chars)</Label>
                  <Input
                    id={`${formId}-notes`}
                    placeholder="e.g. Dealer honored price, required no mandatory tint packages."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    maxLength={280}
                  />
                  <p className="text-[11px] text-zinc-500 flex items-center gap-1">
                    <ShieldAlert className="h-3 w-3 text-zinc-400" />
                    Zero-PII Filter: VINs, emails, phone numbers, and postal codes are strictly rejected.
                  </p>
                  {fieldErrors['notes'] && (
                    <p className="text-xs text-rose-600">{fieldErrors['notes'][0]}</p>
                  )}
                </div>

                </div>
            )}

            {/* Track Queue & Monthly Benchmark Updates Card */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5 shadow-sm space-y-3">
              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
                  <Bell className="h-4 w-4 text-emerald-400 shrink-0" />
                  Track Queue &amp; Receive Monthly Benchmark Updates
                </h4>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Optional: Receive a monthly 1-tap status check-in, updated delivery estimate, and local allocation drop alerts while you wait.
                </p>
              </div>
              <div className="space-y-1.5">
                <Input
                  id={`${formId}-reminder-email`}
                  type="email"
                  placeholder="name@example.com (optional)"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors['email']) {
                      const nextErrors = { ...fieldErrors };
                      delete nextErrors['email'];
                      setFieldErrors(nextErrors);
                    }
                  }}
                  className="bg-zinc-950/80 border-zinc-700/80 text-zinc-100 placeholder:text-zinc-500 text-sm h-10"
                />
                {fieldErrors['email'] && (
                  <p className="text-xs text-rose-500 font-medium">{fieldErrors['email'][0]}</p>
                )}
                <label
                  htmlFor={`${formId}-reminder-optin`}
                  className="flex items-start gap-2 pt-1 text-xs text-zinc-200 cursor-pointer select-none"
                >
                  <input
                    id={`${formId}-reminder-optin`}
                    data-testid="submission-reminder-optin"
                    type="checkbox"
                    checked={reminderOptIn}
                    onChange={(e) => setReminderOptIn(e.target.checked)}
                    className="mt-0.5 h-3.5 w-3.5 rounded border-zinc-700 bg-zinc-950 text-emerald-500 focus:ring-emerald-500"
                  />
                  <span>
                    Send me a single 1-click check-in if I&apos;m still waiting in 90 days (no spam, unsubscribe anytime).
                  </span>
                </label>
                <label
                  htmlFor={`${formId}-newsletter-optin`}
                  className="flex items-start gap-2 pt-0.5 text-xs text-zinc-300 cursor-pointer select-none"
                >
                  <input
                    id={`${formId}-newsletter-optin`}
                    data-testid="submission-newsletter-optin"
                    type="checkbox"
                    checked={subscribeWeeklyBrief}
                    onChange={(e) => setSubscribeWeeklyBrief(e.target.checked)}
                    className="mt-0.5 h-3.5 w-3.5 rounded border-zinc-700 bg-zinc-950 text-amber-500 focus:ring-amber-500"
                  />
                  <span>Also subscribe to the Weekly Pipeline Brief (Monday digest)</span>
                </label>
                <p className="text-[11px] text-zinc-500 leading-normal">
                  Includes monthly status check-ins and unreserved lot drop alerts. 1-click unsubscribe anytime per CASL.
                </p>
              </div>
            </div>

            {/* Inline Mobile-Visible Status & Error Banners Immediately Above Submit Button */}
            {errorMsg && (
              <div
                ref={errorBannerRef}
                role="alert"
                data-testid="error-banner"
                className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200 animate-in fade-in"
              >
                <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
                <div>
                  <p className="font-semibold">Unable to submit timeline</p>
                  <p className="text-xs mt-0.5">{errorMsg}</p>
                </div>
              </div>
            )}

            {successBanner && (
              <div
                data-testid="success-banner"
                className="flex items-start justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-100 animate-in fade-in slide-in-from-top-1"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                  <div>
                    <p className="font-semibold">Wait Time Recorded Successfully!</p>
                    <p className="text-xs mt-0.5 text-emerald-700 dark:text-emerald-300">
                      {successBanner}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSuccessBanner(null)}
                  className="text-xs text-emerald-700 hover:text-emerald-900 dark:text-emerald-300 dark:hover:text-emerald-100 hover:underline shrink-0"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Submit Action */}
            <Button
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              className="w-full h-11 text-base font-semibold shadow-md gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Recording Secure Submission...
                </>
              ) : (
                'Submit Wait Time Anonymously'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Success Modal with Secret Edit Key */}
      {successModalData && (
        <Dialog open={true} onOpenChange={(open) => { if (!open) handleDoneAndViewEstimates(); }}>
          <DialogContent className="w-[calc(100vw-2rem)] max-w-lg sm:max-w-2xl mx-auto p-4 sm:p-6 max-h-[90vh] overflow-y-auto bg-zinc-950 border-zinc-800 text-zinc-100">
            <DialogHeader className="text-center sm:text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <DialogTitle className="text-center text-lg sm:text-xl font-bold tracking-tight text-white">
                Timeline Recorded Successfully!
              </DialogTitle>
              <DialogDescription className="text-center text-xs sm:text-sm text-neutral-400 mt-1 mb-4">
                Thank you for contributing to the {market === 'US' ? 'U.S.' : 'Canadian'} car buyer community.
                {successModalData.waitDays != null && (
                  <span className="block font-semibold text-emerald-400 mt-1">
                    Total Wait: {successModalData.waitDays} days recorded.
                  </span>
                )}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 py-2 overflow-x-hidden">
              {/* Bookmark Link Block */}
              <div className="rounded-lg bg-zinc-900/90 p-3 sm:p-3.5 border border-zinc-800 space-y-1.5 overflow-hidden">
                <div className="flex items-center justify-between text-xs font-semibold text-zinc-300">
                  <span className="flex items-center gap-1.5 truncate">
                    <Bookmark className="h-4 w-4 text-amber-500 shrink-0" />
                    <span className="truncate">Save your private link to update this order later</span>
                  </span>
                  <span className="text-[11px] text-zinc-400 font-normal shrink-0 ml-2 hidden sm:inline">Frictionless Edit Link</span>
                </div>
                <div className="flex items-center justify-between gap-2 bg-zinc-950 p-2 rounded-lg border border-zinc-800 min-w-0">
                  <code className="text-xs font-mono select-all text-zinc-200 truncate break-all overflow-x-auto min-w-0 flex-1">
                    {typeof window !== 'undefined'
                      ? `${window.location.origin}/edit/${successModalData.editToken || successModalData.id}`
                      : `https://toyotawaits.ca/edit/${successModalData.editToken || successModalData.id}`}
                  </code>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={copyEditLinkToClipboard}
                    className="h-8 px-2.5 gap-1 shrink-0 text-xs font-semibold border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
                  </Button>
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Bookmark or save this private link to easily update your delivery date or toggle status to Delivered without logging in.
                </p>
              </div>

              {/* Secret Edit Key Block */}
              <div className="rounded-lg bg-zinc-900/90 p-3 sm:p-3.5 border border-zinc-800 space-y-1.5 overflow-hidden">
                <div className="flex items-center justify-between text-xs font-semibold text-zinc-300">
                  <span className="flex items-center gap-1.5">
                    <KeyRound className="h-4 w-4 text-red-500 shrink-0" />
                    <span>Your Secret Edit Key</span>
                  </span>
                  <span className="text-[11px] text-zinc-400 font-normal shrink-0 ml-2 hidden sm:inline">Saved to this device</span>
                </div>
                <div className="flex items-center justify-between gap-2 bg-zinc-950 p-2 rounded-lg border border-zinc-800 min-w-0">
                  <code className="font-mono text-xs sm:text-sm break-all select-all text-zinc-200 min-w-0 flex-1">
                    {successModalData.editKey}
                  </code>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={copyEditKeyToClipboard}
                    className="h-8 px-2.5 gap-1 shrink-0 text-xs font-semibold border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>{copiedKey ? 'Copied!' : 'Copy Key'}</span>
                  </Button>
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Keep this key if you want to update your status from another computer or browser later. No login or password needed!
                </p>
              </div>

              {/* Post-Submission Inventory Bridge & First-Day Buys Conversion Module */}
              <PostSubmissionNextSteps
                modelName={successModalData.modelName || currentModel.name || selectedModelSlug}
                province={successModalData.province || province}
                email={successModalData.email || email}
              />

              {/* Discrete Ko-fi Support Note */}
              <div className="pt-2 text-center border-t border-zinc-800/80">
                <a
                  href="https://ko-fi.com/toyotawaits"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-center text-xs text-neutral-400 hover:text-amber-400 transition-colors inline-block leading-relaxed"
                >
                  Thanks for contributing to the community! If ToyotaWaits helps you navigate your wait, consider supporting server costs on Ko-fi →
                </a>
              </div>
            </div>

            <DialogFooter className="flex flex-col items-center gap-2 pt-2 sm:space-x-0 w-full">
              <Button
                onClick={handleDoneAndViewEstimates}
                className="w-full py-3 px-4 rounded-xl font-semibold text-sm sm:text-base cursor-pointer"
              >
                <span className="truncate">Done & View Estimates</span>
              </Button>
              <p className="text-center text-xs text-neutral-500 mt-2">
                Redirecting to estimates in {countdown}s...
              </p>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
