'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Clock,
  PlusCircle,
  FileSpreadsheet,
  BarChart3,
  Menu,
  X,
  Car,
  Wrench,
  ShoppingBag,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  ClipboardCheck,
  Snowflake,
  Disc3,
  CheckCircle2,
  Calculator,
  Tent,
  Compass,
  BookOpen,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { NewsletterHeaderPill } from '@/components/newsletter/NewsletterHeaderPill';
import { cn } from '@/lib/utils';
import { useMarket } from '@/context/MarketContext';

interface HeaderSubmission {
  id: string;
  editKey?: string;
  edit_key?: string;
  editToken?: string;
  model?: string;
  status?: string;
}

export interface HeaderProps {
  initialRegion?: 'CA' | 'US';
}

export function Header({ initialRegion }: HeaderProps = {}) {
  const router = useRouter();
  const { market: ctxMarket, setMarket: ctxSetMarket, hasProvider } = useMarket();
  const [localMarket, setLocalMarket] = useState<'CA' | 'US'>(initialRegion ?? 'CA');

  useEffect(() => {
    if (!hasProvider && !initialRegion && typeof window !== 'undefined') {
      const hostname = window.location.hostname.toLowerCase();
      if (hostname === 'toyotawaits.com' || hostname.endsWith('.toyotawaits.com')) {
        setLocalMarket('US');
      } else if (hostname === 'toyotawaits.ca' || hostname.endsWith('.toyotawaits.ca')) {
        setLocalMarket('CA');
      }
    }
  }, [hasProvider, initialRegion]);

  const market = hasProvider ? ctxMarket : localMarket;
  const setMarket = (newM: 'CA' | 'US') => {
    if (hasProvider) {
      ctxSetMarket(newM);
    } else {
      setLocalMarket(newM);
    }
    router.refresh?.();
  };
  const isUs = market === 'US';
  const [isOpen, setIsOpen] = useState(false);
  const mobileMenuOpen = isOpen;
  const setMobileMenuOpen = setIsOpen;
  const [desktopGuidesOpen, setDesktopGuidesOpen] = useState(false);
  const [desktopToolsOpen, setDesktopToolsOpen] = useState(false);
  const [desktopModelsOpen, setDesktopModelsOpen] = useState(false);
  const guidesDropdownRef = React.useRef<HTMLDivElement>(null);
  const toolsDropdownRef = React.useRef<HTMLDivElement>(null);
  const modelsDropdownRef = React.useRef<HTMLDivElement>(null);
  const [submission, setSubmission] = useState<HeaderSubmission | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (guidesDropdownRef.current && !guidesDropdownRef.current.contains(target)) {
        setDesktopGuidesOpen(false);
      }
      if (toolsDropdownRef.current && !toolsDropdownRef.current.contains(target)) {
        setDesktopToolsOpen(false);
      }
      if (modelsDropdownRef.current && !modelsDropdownRef.current.contains(target)) {
        setDesktopModelsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDesktopGuidesOpen(false);
        setDesktopToolsOpen(false);
        setDesktopModelsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const loadSubmission = () => {
      try {
        const raw = localStorage.getItem('toyotawaits_submission');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && (parsed.id || parsed.editToken)) {
            setSubmission(parsed);
            return;
          }
        }
        const pendingRaw = localStorage.getItem('toyotawait_pending_submission');
        if (pendingRaw) {
          const parsed = JSON.parse(pendingRaw);
          if (parsed && (parsed.id || parsed.editToken)) {
            setSubmission(parsed);
            return;
          }
        }
        const mySubs = localStorage.getItem('toyotawait_my_submissions');
        if (mySubs) {
          const parsedList = JSON.parse(mySubs);
          if (Array.isArray(parsedList) && parsedList.length > 0) {
            setSubmission(parsedList[0]);
            return;
          }
        }
        setSubmission(null);
      } catch {
        // SSR / localStorage disabled fallback
      }
    };

    loadSubmission();

    if (typeof window !== 'undefined') {
      window.addEventListener('toyotawaits:submission-updated', loadSubmission);
      window.addEventListener('storage', loadSubmission);
      return () => {
        window.removeEventListener('toyotawaits:submission-updated', loadSubmission);
        window.removeEventListener('storage', loadSubmission);
      };
    }
  }, []);

  const isCancelled = submission?.status === 'cancelled';
  const isDelivered = submission?.status === 'delivered';
  const hasActiveOrder = Boolean(submission && !isCancelled && !isDelivered);

  const editHref = submission
    ? `/edit/${submission.id || submission.editToken}?key=${encodeURIComponent(
        submission.editKey || submission.edit_key || ''
      )}`
    : '/submit';

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    setIsOpen(false);
    if (targetId === 'checklist' && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('toyotawait:open-checklist'));
    }
    if (pathname === '/') {
      const target = document.getElementById(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (typeof window !== 'undefined') {
          window.history.pushState(null, '', `/#${targetId}`);
        }
      }
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full max-w-full min-h-14 sm:min-h-16 h-14 sm:h-16 overflow-x-hidden lg:overflow-visible border-b border-zinc-200 bg-white/95 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/95">
      {/* Fixed h-14 / sm:h-16 so sticky bars below can use matching top-14 / sm:top-16 offsets */}
      <div className="container mx-auto max-w-6xl w-full max-w-full overflow-hidden lg:overflow-visible h-14 sm:h-16 px-2.5 py-2 sm:px-4 flex items-center justify-between gap-1.5 sm:gap-3">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 min-w-0 shrink-0 font-bold text-lg tracking-tight group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-red-600 to-amber-600 text-white shadow-sm group-hover:scale-105 transition-transform shrink-0">
            <Car className="h-5 w-5" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="flex items-center text-zinc-900 dark:text-zinc-50 font-black truncate text-base sm:text-lg">
              ToyotaWaits<span className="text-amber-300 hidden sm:inline">{isUs ? '.com' : '.ca'}</span>
              <span className="ml-1.5 hidden sm:inline-flex rounded bg-amber-500/10 border border-amber-500/30 dark:border-amber-400/40 px-1.5 py-0.2 text-[10px] font-semibold text-amber-700 dark:text-amber-300 shrink-0">
                {isUs ? '🇺🇸 USA' : '🇨🇦 Canada'}
              </span>
            </span>
            <span className="text-[10px] font-medium text-zinc-500 italic truncate max-w-[240px] sm:max-w-none hidden xl:block">
              &ldquo;The piano has been drinking, and your Toyota is still on a boat.&rdquo;
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center space-x-2 xl:space-x-4 2xl:space-x-6 text-xs xl:text-sm font-medium whitespace-nowrap text-zinc-600 dark:text-zinc-300">
          {/* 1. Wait Times */}
          <Link
            href="/#estimator"
            onClick={(e) => handleAnchorClick(e, 'estimator')}
            className="hover:text-amber-500 transition-colors flex items-center gap-1.5 py-1 px-1 rounded-md"
            data-testid="desktop-nav-wait-times"
          >
            <Clock className="h-4 w-4 text-zinc-400" />
            <span>Wait Times</span>
          </Link>

          {/* Models Dropdown */}
          <div
            ref={modelsDropdownRef}
            className="relative"
            onMouseEnter={() => setDesktopModelsOpen(true)}
            onMouseLeave={() => setDesktopModelsOpen(false)}
          >
            <button
              type="button"
              onClick={() => {
                setDesktopModelsOpen((prev) => !prev);
                setDesktopGuidesOpen(false);
                setDesktopToolsOpen(false);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setDesktopModelsOpen((prev) => !prev);
                  setDesktopGuidesOpen(false);
                  setDesktopToolsOpen(false);
                }
              }}
              aria-expanded={desktopModelsOpen}
              aria-haspopup="true"
              className={cn(
                'hover:text-amber-500 transition-colors flex items-center gap-1.5 py-1 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-md px-1',
                (pathname.startsWith('/wait-times') || pathname.includes('lexus')) && 'text-amber-500 font-semibold'
              )}
            >
              <Car className="h-4 w-4 text-zinc-400" />
              <span>Models</span>
              <ChevronDown className={cn('h-3.5 w-3.5 text-zinc-400 transition-transform duration-200', desktopModelsOpen && 'rotate-180')} />
            </button>

            {desktopModelsOpen && (
              <div className="absolute top-full left-0 w-[440px] rounded-xl border border-zinc-200 dark:border-neutral-800 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md p-3 shadow-2xl z-50 animate-in fade-in slide-in-from-top-1 duration-150 space-y-3">
                {/* Toyota Models Section */}
                <div>
                  <div className="flex items-center justify-between pb-1.5 border-b border-zinc-100 dark:border-neutral-800">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
                      <Car className="h-3 w-3 text-red-500" />
                      Toyota Models
                    </span>
                    <Link
                      href="/#estimator"
                      onClick={(e) => {
                        setDesktopModelsOpen(false);
                        handleAnchorClick(e, 'estimator');
                      }}
                      className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 hover:underline"
                    >
                      View All &rarr;
                    </Link>
                  </div>
                  <div className="grid grid-cols-3 gap-1 pt-1.5">
                    {[
                      { slug: 'rav4', name: 'RAV4' },
                      { slug: 'sienna', name: 'Sienna' },
                      { slug: 'grand-highlander', name: 'Grand Highlander' },
                      { slug: 'land-cruiser', name: 'Land Cruiser' },
                      { slug: 'tacoma', name: 'Tacoma' },
                      { slug: 'prius', name: 'Prius' },
                    ].map((m) => (
                      <Link
                        key={m.slug}
                        href={`/wait-times/${m.slug}`}
                        onClick={() => setDesktopModelsOpen(false)}
                        className="px-2 py-1.5 rounded-md text-xs text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-neutral-800 hover:text-amber-500 transition-colors flex items-center justify-between"
                      >
                        <span className="truncate">{m.name}</span>
                        <ChevronRight className="h-3 w-3 text-zinc-400 shrink-0" />
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Lexus Backlog Section */}
                <div className="pt-2 border-t border-zinc-100 dark:border-neutral-800">
                  <div className="flex items-center justify-between pb-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                      <Sparkles className="h-3 w-3 text-amber-500" />
                      Lexus Backlog
                    </span>
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                      Luxury Quota
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    <Link
                      href="/wait-times/lexus-gx550"
                      onClick={() => setDesktopModelsOpen(false)}
                      className="p-2 rounded-lg border border-amber-500/20 bg-amber-50/30 dark:bg-amber-950/20 hover:border-amber-500/50 hover:bg-amber-50/60 dark:hover:bg-amber-950/40 transition-all group"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-600 dark:group-hover:text-amber-400">GX 550</p>
                          <p className="text-[10px] text-zinc-500 dark:text-zinc-400">Twin-Turbo V6 / Hybrid</p>
                        </div>
                        <ChevronRight className="h-3.5 w-3.5 text-zinc-400 group-hover:text-amber-500 shrink-0" />
                      </div>
                    </Link>
                    <Link
                      href="/wait-times/lexus-tx"
                      onClick={() => setDesktopModelsOpen(false)}
                      className="p-2 rounded-lg border border-amber-500/20 bg-amber-50/30 dark:bg-amber-950/20 hover:border-amber-500/50 hover:bg-amber-50/60 dark:hover:bg-amber-950/40 transition-all group"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-600 dark:group-hover:text-amber-400">TX</p>
                          <p className="text-[10px] text-zinc-500 dark:text-zinc-400">3-Row Family Crossover</p>
                        </div>
                        <ChevronRight className="h-3.5 w-3.5 text-zinc-400 group-hover:text-amber-500 shrink-0" />
                      </div>
                    </Link>
                    <Link
                      href="/wait-times/lexus-nx"
                      onClick={() => setDesktopModelsOpen(false)}
                      className="p-2 rounded-lg border border-amber-500/20 bg-amber-50/30 dark:bg-amber-950/20 hover:border-amber-500/50 hover:bg-amber-50/60 dark:hover:bg-amber-950/40 transition-all group"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-600 dark:group-hover:text-amber-400">NX</p>
                          <p className="text-[10px] text-zinc-500 dark:text-zinc-400">HEV &amp; 450h+ PHEV</p>
                        </div>
                        <ChevronRight className="h-3.5 w-3.5 text-zinc-400 group-hover:text-amber-500 shrink-0" />
                      </div>
                    </Link>
                    <Link
                      href="/wait-times/lexus-rx"
                      onClick={() => setDesktopModelsOpen(false)}
                      className="p-2 rounded-lg border border-amber-500/20 bg-amber-50/30 dark:bg-amber-950/20 hover:border-amber-500/50 hover:bg-amber-50/60 dark:hover:bg-amber-950/40 transition-all group"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-600 dark:group-hover:text-amber-400">RX</p>
                          <p className="text-[10px] text-zinc-500 dark:text-zinc-400">HEV &amp; 450h+ PHEV</p>
                        </div>
                        <ChevronRight className="h-3.5 w-3.5 text-zinc-400 group-hover:text-amber-500 shrink-0" />
                      </div>
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 2. Guides Dropdown */}
          <div
            ref={guidesDropdownRef}
            className="relative"
            onMouseEnter={() => setDesktopGuidesOpen(true)}
            onMouseLeave={() => setDesktopGuidesOpen(false)}
          >
            <button
              type="button"
              onClick={() => {
                setDesktopGuidesOpen((prev) => !prev);
                setDesktopToolsOpen(false);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setDesktopGuidesOpen((prev) => !prev);
                  setDesktopToolsOpen(false);
                }
              }}
              aria-expanded={desktopGuidesOpen}
              aria-haspopup="true"
              className={cn(
                'hover:text-amber-500 transition-colors flex items-center gap-1.5 py-1 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-md px-1',
                (pathname.startsWith('/guides') || pathname === '/winter-prep' || pathname === '/tires' || pathname === '/delivery-prep' || pathname.startsWith('/camping')) && 'text-amber-500 font-semibold'
              )}
            >
              <BookOpen className="h-4 w-4 text-zinc-400" />
              <span>Guides</span>
              <ChevronDown className={cn('h-3.5 w-3.5 text-zinc-400 transition-transform duration-200', desktopGuidesOpen && 'rotate-180')} />
            </button>

            {desktopGuidesOpen && (
              <div className="absolute top-full left-0 w-80 rounded-xl border border-zinc-200 dark:border-neutral-800 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md p-2 shadow-2xl z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                {/* Hitch */}
                <Link
                  href="/guides/toyota-sienna-trailer-hitch-guide"
                  onClick={() => setDesktopGuidesOpen(false)}
                  className="block p-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-neutral-800/80 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-md bg-amber-500/10 text-amber-500 shrink-0">
                      <Wrench className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">Trailer Hitch Guide</p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Kick sensor compatibility &amp; harness wiring</p>
                    </div>
                  </div>
                </Link>

                {/* Warranty */}
                <Link
                  href="/guides/toyota-ecp-warranty-guide"
                  onClick={() => setDesktopGuidesOpen(false)}
                  className="block p-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-neutral-800/80 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-md bg-emerald-500/10 text-emerald-500 shrink-0">
                      <ShieldCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">ECP Warranty Guide</p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Pricing, coverage tiers &amp; refund clauses</p>
                    </div>
                  </div>
                </Link>

                {/* Tires */}
                <Link
                  href="/tires"
                  onClick={() => setDesktopGuidesOpen(false)}
                  className="block p-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-neutral-800/80 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-md bg-blue-500/10 text-blue-500 shrink-0">
                      <Disc3 className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">Tire Finder &amp; Sizing</p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">OEM sizes, 3PMSF winter rubber &amp; downsizing</p>
                    </div>
                  </div>
                </Link>

                {/* Winter Prep */}
                <Link
                  href="/winter-prep"
                  onClick={() => setDesktopGuidesOpen(false)}
                  className="block p-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-neutral-800/80 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-md bg-cyan-500/10 text-cyan-400 shrink-0">
                      <Snowflake className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">Winter Prep ❄️</p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Canadian winter setups &amp; rust prevention</p>
                    </div>
                  </div>
                </Link>

                {/* Delivery Prep */}
                <Link
                  href="/delivery-prep"
                  onClick={() => setDesktopGuidesOpen(false)}
                  className="block p-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-neutral-800/80 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-md bg-amber-500/10 text-amber-500 shrink-0">
                      <ClipboardCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">Delivery Pickup Checklist</p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">PDI inspection, bill of sale &amp; key fobs</p>
                    </div>
                  </div>
                </Link>

                <div className="pt-1.5 mt-1 border-t border-zinc-100 dark:border-neutral-800">
                  <Link
                    href="/guides"
                    onClick={() => setDesktopGuidesOpen(false)}
                    className="flex items-center justify-between p-1.5 px-2 text-xs font-semibold text-amber-500 hover:underline"
                  >
                    <span>All Vehicle Guides &amp; Playbooks</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* 3. Tools Dropdown */}
          <div
            ref={toolsDropdownRef}
            className="relative"
            onMouseEnter={() => setDesktopToolsOpen(true)}
            onMouseLeave={() => setDesktopToolsOpen(false)}
          >
            <button
              type="button"
              onClick={() => {
                setDesktopToolsOpen((prev) => !prev);
                setDesktopGuidesOpen(false);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setDesktopToolsOpen((prev) => !prev);
                  setDesktopGuidesOpen(false);
                }
              }}
              aria-expanded={desktopToolsOpen}
              aria-haspopup="true"
              className={cn(
                'hover:text-amber-500 transition-colors flex items-center gap-1.5 py-1 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-md px-1',
                (pathname.startsWith('/calculator') || pathname === '/inventory' || pathname.startsWith('/tools')) && 'text-amber-500 font-semibold'
              )}
            >
              <BarChart3 className="h-4 w-4 text-zinc-400" />
              <span>Tools</span>
              <ChevronDown className={cn('h-3.5 w-3.5 text-zinc-400 transition-transform duration-200', desktopToolsOpen && 'rotate-180')} />
            </button>

            {desktopToolsOpen && (
              <div className="absolute top-full left-0 w-80 rounded-xl border border-zinc-200 dark:border-neutral-800 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md p-2 shadow-2xl z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                {/* Calculator */}
                <Link
                  href="/calculator"
                  onClick={() => setDesktopToolsOpen(false)}
                  className="block p-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-neutral-800/80 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-md bg-red-500/10 text-red-500 shrink-0">
                      <Calculator className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">Savings &amp; Payback Calculator</p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Total cost of ownership &amp; hybrid payback</p>
                    </div>
                  </div>
                </Link>

                {/* Inventory */}
                <Link
                  href="/inventory"
                  data-testid="desktop-nav-inventory"
                  onClick={() => setDesktopToolsOpen(false)}
                  className="block p-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-neutral-800/80 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-md bg-amber-500/10 text-amber-500 shrink-0">
                      <Car className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">Live Inventory Tracker</p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Dealer stock &amp; incoming factory allocations</p>
                    </div>
                  </div>
                </Link>

                {/* Quote Auditor */}
                <Link
                  href="/tools/quote-auditor"
                  onClick={() => setDesktopToolsOpen(false)}
                  className="block p-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-neutral-800/80 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-md bg-amber-500/10 text-amber-500 shrink-0">
                      <ShieldCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">Quote Auditor &amp; Fee De-Bunker</p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">AMVIC, OMVIC &amp; VSA all-in pricing check</p>
                    </div>
                  </div>
                </Link>

                {/* Analytics */}
                <Link
                  href="/#community-log"
                  onClick={(e) => {
                    setDesktopToolsOpen(false);
                    handleAnchorClick(e, 'community-log');
                  }}
                  className="block p-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-neutral-800/80 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-md bg-zinc-500/10 text-zinc-400 shrink-0">
                      <BarChart3 className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">Analytics &amp; Wait Trends</p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Wait times, provincial allocation trends &amp; logs</p>
                    </div>
                  </div>
                </Link>
              </div>
            )}
          </div>
        </nav>

        {/* Action Button & Ko-fi Support */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto">
          {/* Compact Country / Market Switcher Toggle */}
          <div
            className="inline-flex items-center rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 p-0.5 text-xs font-semibold shrink-0"
            data-testid="region-switcher-header"
            role="group"
            aria-label="Country selection"
          >
            <button
              type="button"
              onClick={() => setMarket('CA')}
              className={cn(
                'px-1.5 sm:px-2 py-0.5 rounded-full text-[11px] sm:text-xs font-medium transition-all cursor-pointer flex items-center gap-1 select-none',
                !isUs
                  ? 'bg-amber-500 text-black font-bold shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              )}
              aria-pressed={!isUs}
              title="Switch to Canada (CAD)"
              data-testid="market-toggle-ca"
            >
              <span aria-hidden="true">🇨🇦</span>
              <span className="tracking-tight">CA</span>
            </button>
            <button
              type="button"
              onClick={() => setMarket('US')}
              className={cn(
                'px-1.5 sm:px-2 py-0.5 rounded-full text-[11px] sm:text-xs font-medium transition-all cursor-pointer flex items-center gap-1 select-none',
                isUs
                  ? 'bg-amber-500 text-black font-bold shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              )}
              aria-pressed={isUs}
              title="Switch to United States (USD)"
              data-testid="market-toggle-us"
            >
              <span aria-hidden="true">🇺🇸</span>
              <span className="tracking-tight">US</span>
            </button>
          </div>

          <div className="shrink-0">
            <NewsletterHeaderPill />
          </div>
          {hasActiveOrder ? (
            <Link
              href={editHref}
              className="shrink-0 whitespace-nowrap inline-flex items-center gap-1 sm:gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-semibold px-2.5 py-1.5 sm:px-3 sm:py-1.5 sm:text-sm shadow-sm cursor-pointer touch-manipulation min-h-[34px] sm:min-h-[40px]"
            >
              <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-black shrink-0" />
              <span className="sm:hidden">Update</span>
              <span className="hidden sm:inline">Update Status</span>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-700 ring-1 ring-black shrink-0" />
            </Link>
          ) : (
            <Link
              href="/submit"
              className="shrink-0 whitespace-nowrap inline-flex items-center gap-1 sm:gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-semibold px-2.5 py-1.5 sm:px-3 sm:py-1.5 sm:text-sm shadow-sm cursor-pointer touch-manipulation min-h-[34px] sm:min-h-[40px]"
            >
              <PlusCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-black shrink-0" />
              <span className="sm:hidden">+ Log</span>
              <span className="hidden sm:inline">+ Log Order</span>
            </Link>
          )}

          {/* Mobile Menu Button - hidden on mobile viewports (< 768px / md:hidden) */}
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="relative z-50 cursor-pointer p-2 touch-manipulation min-w-[44px] min-h-[44px] hidden md:hidden items-center justify-center text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 shrink-0"
            aria-label="Open Navigation Menu"
            aria-expanded={isOpen}
            data-testid="mobile-menu-toggle"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div
          data-testid="mobile-menu-drawer"
          className="lg:hidden border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 px-4 py-4 shadow-2xl animate-in slide-in-from-top-2 max-h-[calc(100vh-4.5rem)] overflow-y-auto"
        >
          <div className="flex flex-col space-y-5 pb-6">
            {/* Mobile Drawer Top Bar with Close Button */}
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                <Menu className="h-4 w-4 text-amber-500" />
                Navigation Menu
              </span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer touch-manipulation"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Mobile Regional Switcher */}
            <div className="flex items-center justify-between p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
              <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Market / Region</span>
              <div
                className="inline-flex items-center rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 p-0.5 text-xs font-semibold"
                data-testid="region-switcher-mobile"
                role="group"
                aria-label="Mobile market selection"
              >
                <button
                  type="button"
                  onClick={() => setMarket('CA')}
                  className={cn(
                    'px-2.5 py-1 rounded-full text-xs transition-colors cursor-pointer flex items-center gap-1',
                    !isUs
                      ? 'bg-amber-500 text-black font-bold shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                  )}
                  aria-pressed={!isUs}
                >
                  <span aria-hidden="true">🇨🇦</span>
                  <span>CA</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMarket('US')}
                  className={cn(
                    'px-2.5 py-1 rounded-full text-xs transition-colors cursor-pointer flex items-center gap-1',
                    isUs
                      ? 'bg-amber-500 text-black font-bold shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                  )}
                  aria-pressed={isUs}
                >
                  <span aria-hidden="true">🇺🇸</span>
                  <span>US</span>
                </button>
              </div>
            </div>

            {/* 1. Estimator */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 px-1">
                Estimator
              </span>
              <div className="grid grid-cols-1 gap-1">
                <Link
                  href="/#estimator"
                  onClick={(e) => handleAnchorClick(e, 'estimator')}
                  className="flex items-center justify-between p-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-md bg-red-100 dark:bg-red-950/60 flex items-center justify-center text-red-600 dark:text-red-400">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-500 transition-colors">
                        Wait-Time Estimator
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        Arrival window &amp; delivery estimates
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-zinc-400 group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all" />
                </Link>
              </div>
            </div>

            {/* Guides & Resources Section */}
            <div className="py-2 border-t border-zinc-200 dark:border-neutral-800/80">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 px-3">
                Guides &amp; Seasonal Prep
              </span>
              <div className="mt-1 flex flex-col space-y-1">
                <Link
                  href="/guides"
                  onClick={() => setIsOpen(false)}
                  className="px-3 py-2 text-sm text-neutral-700 dark:text-neutral-200 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-neutral-800/50 rounded-lg"
                >
                  All Guides &amp; Playbooks Hub -&gt;
                </Link>
                <Link
                  href="/winter-prep"
                  onClick={() => setIsOpen(false)}
                  className="px-3 py-2 text-sm text-amber-600 dark:text-amber-400 font-medium hover:bg-zinc-100 dark:hover:bg-neutral-800/50 rounded-lg flex items-center justify-between"
                >
                  <span>Winter Prep &amp; Mandates</span>
                  <span className="text-[10px] bg-amber-500/20 text-amber-600 dark:text-amber-300 px-1.5 py-0.5 rounded font-semibold">BC / QC</span>
                </Link>
                <Link
                  href="/tires"
                  onClick={() => setIsOpen(false)}
                  className="px-3 py-2 text-sm text-neutral-700 dark:text-neutral-200 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-neutral-800/50 rounded-lg"
                >
                  Tire Sizing &amp; 17&quot; Downsizing
                </Link>
                <Link
                  href="/delivery-prep"
                  onClick={() => setIsOpen(false)}
                  className="px-3 py-2 text-sm text-neutral-700 dark:text-neutral-200 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-neutral-800/50 rounded-lg"
                >
                  Delivery Day PDI Checklist
                </Link>
                <Link
                  href="/guides/toyota-sienna-trailer-hitch-guide"
                  onClick={() => setIsOpen(false)}
                  className="px-3 py-2 text-sm text-neutral-700 dark:text-neutral-200 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-neutral-800/50 rounded-lg"
                >
                  Sienna Hitch &amp; Sensor Guide
                </Link>
              </div>
            </div>

            {/* 2. Guides & Delivery Prep Section */}
            <div className="space-y-1.5 pt-2 border-t border-zinc-200 dark:border-neutral-800/80">
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5 text-amber-500" />
                  Guides &amp; Delivery Prep
                </span>
                <Link
                  href="/guides"
                  onClick={() => setIsOpen(false)}
                  className="text-[11px] font-semibold text-amber-500 hover:underline"
                >
                  View All Guides →
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-1">
                {/* All Guides Hub */}
                <Link
                  href="/guides"
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    'flex items-center justify-between p-2.5 rounded-lg transition-colors group',
                    pathname === '/guides'
                      ? 'bg-amber-500/15 border border-amber-500/30 text-amber-500 font-bold'
                      : 'hover:bg-zinc-100 dark:hover:bg-neutral-900'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-md bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center text-amber-600 dark:text-amber-400">
                      <BookOpen className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-500 transition-colors">
                        All Guides Hub
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        Comprehensive model guides, roadmaps &amp; checklists
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-zinc-400 group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all" />
                </Link>

                {/* Sienna Trailer Hitch & Kick-Sensor Guide */}
                <Link
                  href="/guides/toyota-sienna-trailer-hitch-guide"
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    'flex items-center justify-between p-2.5 rounded-lg transition-colors group',
                    pathname === '/guides/toyota-sienna-trailer-hitch-guide'
                      ? 'bg-amber-500/15 border border-amber-500/30 text-amber-500 font-bold'
                      : 'hover:bg-zinc-100 dark:hover:bg-neutral-900'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-md bg-zinc-100 dark:bg-neutral-800 flex items-center justify-center text-zinc-700 dark:text-zinc-300">
                      <Wrench className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-500 transition-colors">
                        Sienna Hitch &amp; Kick-Sensor Guide
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        OEM vs aftermarket receiver &amp; kick sensor bracket fix
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-zinc-400 group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all" />
                </Link>

                {/* 2026 vs. 2027 Sienna Guide */}
                <Link
                  href="/guides/toyota-sienna-2026-vs-2027"
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    'flex items-center justify-between p-2.5 rounded-lg transition-colors group',
                    pathname === '/guides/toyota-sienna-2026-vs-2027'
                      ? 'bg-amber-500/15 border border-amber-500/30 text-amber-500 font-bold'
                      : 'hover:bg-zinc-100 dark:hover:bg-neutral-900'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-md bg-purple-100 dark:bg-purple-950/60 flex items-center justify-center text-purple-600 dark:text-purple-400">
                      <Car className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-purple-400 transition-colors">
                        2026 vs. 2027 Sienna Guide
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        Wait times, mid-cycle updates &amp; allocation strategy
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-zinc-400 group-hover:text-purple-400 group-hover:translate-x-0.5 transition-all" />
                </Link>

                {/* RAV4 Must-Have Accessories */}
                <Link
                  href="/guides/toyota-rav4-must-have-accessories"
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    'flex items-center justify-between p-2.5 rounded-lg transition-colors group',
                    pathname === '/guides/toyota-rav4-must-have-accessories'
                      ? 'bg-amber-500/15 border border-amber-500/30 text-amber-500 font-bold'
                      : 'hover:bg-zinc-100 dark:hover:bg-neutral-900'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-md bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center text-amber-600 dark:text-amber-400">
                      <ShoppingBag className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-500 transition-colors">
                        RAV4 Must-Have Accessories
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        Day-one dashcams, high-wall liners &amp; console trays
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-zinc-400 group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all" />
                </Link>

                {/* Best All-Weather Floor Mats */}
                <Link
                  href="/guides/best-toyota-all-weather-floor-mats"
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    'flex items-center justify-between p-2.5 rounded-lg transition-colors group',
                    pathname === '/guides/best-toyota-all-weather-floor-mats'
                      ? 'bg-amber-500/15 border border-amber-500/30 text-amber-500 font-bold'
                      : 'hover:bg-zinc-100 dark:hover:bg-neutral-900'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-md bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                      <ShieldCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-400 transition-colors">
                        Best All-Weather Floor Mats
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        TuxMat vs WeatherTech vs OEM winter salt test
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-zinc-400 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all" />
                </Link>

                {/* Winter Prep Guide */}
                <Link
                  href="/winter-prep"
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    'flex items-center justify-between p-2.5 rounded-lg transition-colors group',
                    pathname === '/winter-prep'
                      ? 'bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 font-bold'
                      : 'hover:bg-zinc-100 dark:hover:bg-neutral-900'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-md bg-cyan-100 dark:bg-cyan-950/60 flex items-center justify-center text-cyan-600 dark:text-cyan-400">
                      <Snowflake className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-cyan-400 transition-colors">
                        Winter Prep Guide ❄️
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        Sub-zero 12V jumps, salt liners &amp; frost shields
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-zinc-400 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all" />
                </Link>

                {/* Camping Guides */}
                <Link
                  href="/camping/sienna"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between p-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-neutral-900 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-md bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                      <Tent className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-400 transition-colors">
                        Sienna Camping ⛺
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        Stealth camper gear, ready mode &amp; screens
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-zinc-400 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all" />
                </Link>

                <Link
                  href="/camping/rav4"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between p-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-neutral-900 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-md bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center text-amber-600 dark:text-amber-400">
                      <Compass className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-400 transition-colors">
                        RAV4 Camping 🌲
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        Fold-flat sleeping, roof racks &amp; hatch LEDs
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-zinc-400 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all" />
                </Link>

                {/* Subheading: DIY Mod Guides */}
                <div className="pt-2 px-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                    DIY Mod Guides
                  </span>
                </div>
                <Link
                  href="/guides/rav4-se-mods"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between p-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors group"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-amber-500 dark:text-amber-400">RAV4 Prime</span>
                      <span className="text-xs text-zinc-400">•</span>
                      <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-500 transition-colors">
                        SE to XSE DIY Upgrades
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-500">
                      JBL dash speakers, tailored leather &amp; skip 12-mo wait
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-zinc-400 group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all shrink-0" />
                </Link>

                <Link
                  href="/guides/sienna-mods"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between p-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors group"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-amber-500 dark:text-amber-400">Toyota Sienna</span>
                      <span className="text-xs text-zinc-400">•</span>
                      <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-500 transition-colors">
                        Road-Trip &amp; Family Mods
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-500">
                      Air Lift 1000 springs, bridge tray &amp; hatch LEDs
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-zinc-400 group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all shrink-0" />
                </Link>

                <Link
                  href="/guides/grand-highlander-mods"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between p-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors group"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-amber-500 dark:text-amber-400">Grand Highlander</span>
                      <span className="text-xs text-zinc-400">•</span>
                      <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-500 transition-colors">
                        Cabin &amp; Utility Mods
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-500">
                      OEM hatch lighting, anti-slip charging mat
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-zinc-400 group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all shrink-0" />
                </Link>

                <Link
                  href="/guides/land-cruiser-mods"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between p-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors group"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-amber-500 dark:text-amber-400">Land Cruiser 250</span>
                      <span className="text-xs text-zinc-400">•</span>
                      <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-500 transition-colors">
                        1958 Trim Overhaul
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-500">
                      Speaker upgrades, rock sliders &amp; winter armor
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-zinc-400 group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all shrink-0" />
                </Link>

                <Link
                  href="/guides/prius-mods"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between p-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors group"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-amber-500 dark:text-amber-400">Toyota Prius &amp; Prime</span>
                      <span className="text-xs text-zinc-400">•</span>
                      <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-500 transition-colors">
                        Gen 5 Essentials
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-500">
                      OEM mirror dashcam, mud flaps &amp; winter floor liners
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-zinc-400 group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all shrink-0" />
                </Link>
              </div>
            </div>

            {/* 3. Tools Section */}
            <div className="space-y-1.5 pt-2 border-t border-zinc-200 dark:border-neutral-800/80">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 px-1">
                Tools &amp; Delivery Prep
              </span>
              <div className="grid grid-cols-1 gap-1">
                {/* Fuel Savings Calculator */}
                <Link
                  href="/calculator"
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    'flex items-center justify-between p-2.5 rounded-lg transition-colors group',
                    pathname.startsWith('/calculator')
                      ? 'bg-red-500/15 border border-red-500/30 text-red-600 dark:text-red-400 font-bold'
                      : 'hover:bg-zinc-100 dark:hover:bg-zinc-900'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-md bg-red-100 dark:bg-red-950/60 flex items-center justify-center text-red-600 dark:text-red-400">
                      <Calculator className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-red-500 transition-colors">
                        Savings &amp; Payback Calculator
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        Gas vs. Hybrid fuel savings &amp; break-even payback
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-zinc-400 group-hover:text-red-500 group-hover:translate-x-0.5 transition-all" />
                </Link>

                {/* Live Stock / Dealer Inventory */}
                <Link
                  href="/inventory"
                  data-testid="mobile-nav-inventory"
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    'flex items-center justify-between p-2.5 rounded-lg transition-colors group',
                    pathname === '/inventory'
                      ? 'bg-amber-500/15 border border-amber-500/30 text-amber-500 font-bold'
                      : 'hover:bg-zinc-100 dark:hover:bg-zinc-900'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-md bg-blue-100 dark:bg-blue-950/60 flex items-center justify-center text-blue-600 dark:text-blue-400">
                      <Car className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-500 transition-colors flex items-center gap-1.5">
                        <span>Live Inventory</span>
                        <span className="text-xs">🇨🇦</span>
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        In-transit &amp; lot-ready vehicles to skip the wait
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-zinc-400 group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all" />
                </Link>

                {/* Day-One Prep / Pickup Checklist */}
                <Link
                  href="/delivery-prep"
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    'flex items-center justify-between p-2.5 rounded-lg transition-colors group',
                    pathname === '/delivery-prep'
                      ? 'bg-amber-500/15 border border-amber-500/30 text-amber-500 font-bold'
                      : 'hover:bg-zinc-100 dark:hover:bg-neutral-900'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-md bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center text-amber-600 dark:text-amber-400">
                      <ClipboardCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-500 transition-colors">
                        Pickup Checklist
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        Bill of sale, key fobs &amp; PDI spacer inspection
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-zinc-400 group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all" />
                </Link>

                {/* Dealer Quote Auditor */}
                <Link
                  href="/tools/quote-auditor"
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    'flex items-center justify-between p-2.5 rounded-lg transition-colors group',
                    pathname === '/tools/quote-auditor'
                      ? 'bg-amber-500/15 border border-amber-500/30 text-amber-500 font-bold'
                      : 'hover:bg-zinc-100 dark:hover:bg-neutral-900'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-md bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center text-amber-600 dark:text-amber-400">
                      <ShieldCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-500 transition-colors">
                        Quote Auditor &amp; Fee De-Bunker
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        Audit doc fees, block heaters &amp; add-ons (AMVIC/OMVIC/VSA)
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-zinc-400 group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all" />
                </Link>

                {/* Analytics & Wait Trends */}
                <Link
                  href="/#community-log"
                  onClick={(e) => handleAnchorClick(e, 'community-log')}
                  className="flex items-center justify-between p-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-neutral-900 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-md bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center text-amber-600 dark:text-amber-400">
                      <BarChart3 className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-500 transition-colors">
                        Analytics &amp; Wait Trends
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        Quebec &amp; BC allocation trends
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-zinc-400 group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all" />
                </Link>

                {/* Tire Guide */}
                <Link
                  href="/tires"
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    'flex items-center justify-between p-2.5 rounded-lg transition-colors group',
                    pathname === '/tires'
                      ? 'bg-amber-500/15 border border-amber-500/30 text-amber-500 font-bold'
                      : 'hover:bg-zinc-100 dark:hover:bg-neutral-900'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-md bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center text-amber-600 dark:text-amber-400">
                      <Disc3 className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-500 transition-colors">
                        Tire Guide &amp; Reviews 🛞
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        OEM sizes, 3PMSF winter rubber &amp; wheel downsizing
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-zinc-400 group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all" />
                </Link>

                {/* Export Raw Data */}
                <Link
                  href="/api/export"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between p-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-neutral-900 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-md bg-zinc-100 dark:bg-neutral-800 flex items-center justify-center text-zinc-600 dark:text-zinc-400">
                      <FileSpreadsheet className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-500 transition-colors">
                        Export Raw Data (CSV)
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        RFC 4180 open community dataset
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-zinc-400 group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all" />
                </Link>
              </div>
            </div>

            {/* 4. Vehicle Models (Wait Times) Section */}
            <div className="space-y-1.5 pt-2 border-t border-zinc-200 dark:border-neutral-800/80">
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
                  <Car className="h-3 w-3 text-amber-500" />
                  Vehicle Wait Trackers
                </span>
                <span className="text-[10px] text-zinc-500">12 Models</span>
              </div>
              <div className="grid grid-cols-2 xs:grid-cols-3 gap-1.5 pt-1">
                {[
                  { slug: 'rav4', name: 'RAV4' },
                  { slug: 'sienna', name: 'Sienna' },
                  { slug: 'grand-highlander', name: 'Grand Highlander' },
                  { slug: 'highlander', name: 'Highlander' },
                  { slug: 'prius', name: 'Prius' },
                  { slug: 'camry', name: 'Camry' },
                  { slug: 'tacoma', name: 'Tacoma' },
                  { slug: 'tundra', name: 'Tundra' },
                  { slug: 'corolla', name: 'Corolla' },
                  { slug: 'corolla-cross', name: 'Corolla Cross' },
                  { slug: 'land-cruiser', name: 'Land Cruiser' },
                  { slug: '4runner', name: '4Runner' },
                ].map((vehicle) => (
                  <Link
                    key={vehicle.slug}
                    href={`/wait-times/${vehicle.slug}`}
                    onClick={() => setIsOpen(false)}
                    className={cn(
                      'flex items-center justify-between px-2.5 py-2 rounded-lg border text-xs font-medium transition-all group',
                      pathname === `/wait-times/${vehicle.slug}`
                        ? 'border-amber-500/50 bg-amber-500/10 text-amber-500 font-bold'
                        : 'border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/40 text-zinc-700 dark:text-zinc-300 hover:border-amber-500/40 hover:text-amber-500 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                    )}
                  >
                    <span className="truncate">{vehicle.name}</span>
                    <ChevronRight className="h-3.5 w-3.5 text-zinc-400 group-hover:text-amber-500 shrink-0" />
                  </Link>
                ))}
              </div>

              {/* Distinct Lexus Backlog Drawer Section */}
              <div className="pt-2 border-t border-zinc-200 dark:border-neutral-800/80">
                <div className="flex items-center justify-between px-1 pb-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                    <Sparkles className="h-3 w-3 text-amber-500" />
                    Lexus Backlog
                  </span>
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                    4 Models
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { slug: 'lexus-gx550', name: 'GX 550', desc: 'Twin-Turbo V6 / Hybrid' },
                    { slug: 'lexus-tx', name: 'TX', desc: '3-Row Family Crossover' },
                    { slug: 'lexus-nx', name: 'NX', desc: 'HEV & 450h+ PHEV' },
                    { slug: 'lexus-rx', name: 'RX', desc: 'HEV & 450h+ PHEV' },
                  ].map((lexus) => (
                    <Link
                      key={lexus.slug}
                      href={`/wait-times/${lexus.slug}`}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        'flex flex-col justify-between p-2 rounded-lg border text-xs font-medium transition-all group',
                        pathname === `/wait-times/${lexus.slug}`
                          ? 'border-amber-500/50 bg-amber-500/10 text-amber-500 font-bold'
                          : 'border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/40 text-zinc-700 dark:text-zinc-300 hover:border-amber-500/40 hover:text-amber-500 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-zinc-900 dark:text-zinc-100">{lexus.name}</span>
                        <ChevronRight className="h-3 w-3 text-zinc-400 group-hover:text-amber-500 shrink-0" />
                      </div>
                      <span className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">{lexus.desc}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* 5. Delivery Prep & Recommended Product Links */}
            <div className="space-y-1.5 pt-2 border-t border-zinc-200 dark:border-zinc-800/80">
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
                  <ShoppingBag className="h-3 w-3 text-amber-500" />
                  Gear &amp; Product Links
                </span>
                <span className="text-[10px] text-zinc-500">Amazon.ca</span>
              </div>

              {/* In-page Delivery Checklist Jump */}
              <Link
                href="/#gear"
                onClick={(e) => handleAnchorClick(e, 'gear')}
                className="flex items-center justify-between p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/15 transition-colors group"
              >
                <div className="flex items-center gap-2.5">
                  <ClipboardCheck className="h-4 w-4 text-amber-500 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-amber-700 dark:text-amber-300">
                      Delivery Day Prep Checklist
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      Interactive cards with price estimates &amp; checkboxes
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-amber-500 group-hover:translate-x-0.5 transition-transform shrink-0" />
              </Link>

              {/* Direct Curated Product Links via /out/[slug] */}
              <div className="grid grid-cols-1 gap-1 pt-1">
                <a
                  href="/out/fitcamx-rav4"
                  target="_blank"
                  rel="noopener noreferrer nofollow sponsored"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors group text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-zinc-900 dark:text-zinc-200 group-hover:text-amber-500">
                      FitcamX 4K Integrated Dashcam
                    </span>
                    <span className="text-[10px] text-amber-700 dark:text-amber-300 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/30 dark:border-amber-400/40">
                      Saves ~$350+ vs dealer
                    </span>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 text-zinc-400 group-hover:text-amber-500 shrink-0" />
                </a>

                <a
                  href="/out/noco-gb40-jump-pack"
                  target="_blank"
                  rel="noopener noreferrer nofollow sponsored"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors group text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-zinc-900 dark:text-zinc-200 group-hover:text-amber-500">
                      NOCO Boost GB40 Jump Starter
                    </span>
                    <span className="text-[10px] text-amber-700 dark:text-amber-300 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/30 dark:border-amber-400/40">
                      Essential Roadside
                    </span>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 text-zinc-400 group-hover:text-amber-500 shrink-0" />
                </a>

                <a
                  href="/out/screen-protector-rav4"
                  target="_blank"
                  rel="noopener noreferrer nofollow sponsored"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors group text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-zinc-900 dark:text-zinc-200 group-hover:text-amber-500">
                      Matte 9H Tempered Glass Screen Protector
                    </span>
                    <span className="text-[10px] text-amber-700 dark:text-amber-300 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/30 dark:border-amber-400/40">
                      Scratch Shield
                    </span>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 text-zinc-400 group-hover:text-amber-500 shrink-0" />
                </a>

                <a
                  href="/out/console-tray-rav4"
                  target="_blank"
                  rel="noopener noreferrer nofollow sponsored"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors group text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-zinc-900 dark:text-zinc-200 group-hover:text-amber-500">
                      Center Console Organizer Tray
                    </span>
                    <span className="text-[10px] text-amber-700 dark:text-amber-300 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/30 dark:border-amber-400/40">
                      Laser Fit
                    </span>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 text-zinc-400 group-hover:text-amber-500 shrink-0" />
                </a>

                <a
                  href="/out/j1772-charger-lock"
                  target="_blank"
                  rel="noopener noreferrer nofollow sponsored"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors group text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-zinc-900 dark:text-zinc-200 group-hover:text-amber-500">
                      J1772 Charger Port Lock Ring (PHEV)
                    </span>
                    <span className="text-[10px] text-amber-700 dark:text-amber-300 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/30 dark:border-amber-400/40">
                      Anti-Theft Lock
                    </span>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 text-zinc-400 group-hover:text-amber-500 shrink-0" />
                </a>
              </div>
            </div>

            {/* 6. Community Action & Open Data */}
            <div className="pt-2 border-t border-zinc-200 dark:border-neutral-800/80 space-y-2">
              {hasActiveOrder ? (
                <div className="space-y-2">
                  <Link
                    href={editHref}
                    onClick={() => setIsOpen(false)}
                    className="w-full bg-amber-500 text-black font-bold px-3.5 py-2.5 rounded-xl text-sm hover:bg-amber-400 transition-all shadow-sm ring-1 ring-amber-400/50 flex items-center justify-center gap-2 cursor-pointer touch-manipulation"
                  >
                    <CheckCircle2 className="h-4 w-4 text-black shrink-0" />
                    <span>Update Status {submission?.model ? `(${submission.model})` : ''}</span>
                    <span className="h-2 w-2 rounded-full bg-emerald-700 ring-1 ring-black shrink-0" />
                  </Link>
                  <Link
                    href="/submit"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-center gap-1.5 text-xs text-zinc-500 hover:text-amber-500 dark:text-zinc-400 dark:hover:text-amber-400 py-1 font-medium transition-colors cursor-pointer touch-manipulation"
                  >
                    + Log another vehicle
                  </Link>
                </div>
              ) : (
                <Link
                  href="/submit"
                  onClick={() => setIsOpen(false)}
                  className="w-full bg-amber-500 text-black font-bold px-3.5 py-2.5 rounded-xl text-sm hover:bg-amber-400 transition-all shadow-sm ring-1 ring-amber-400/50 flex items-center justify-center gap-2 cursor-pointer touch-manipulation"
                >
                  <PlusCircle className="h-4 w-4 text-black shrink-0" />
                  <span>+ Log Order (Anonymous)</span>
                </Link>
              )}

              <Link
                href="/api/export"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 py-1 cursor-pointer touch-manipulation"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                Export Community Data (RFC 4180 CSV)
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Header;
