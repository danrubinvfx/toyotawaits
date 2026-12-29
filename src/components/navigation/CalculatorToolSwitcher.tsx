'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Calculator, Scale } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CalculatorToolSwitcherProps {
  activeTool?: 'payback' | 'otd';
  className?: string;
}

export function CalculatorToolSwitcher({
  activeTool,
  className,
}: CalculatorToolSwitcherProps) {
  const pathname = usePathname() || '';
  const resolvedActive: 'payback' | 'otd' =
    activeTool ??
    (pathname === '/otd' || pathname.startsWith('/otd/') ? 'otd' : 'payback');

  return (
    <nav
      aria-label="Calculator tools"
      data-testid="calculator-tool-switcher"
      className={cn(
        'inline-flex items-center gap-1 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-900/70 p-1',
        className
      )}
    >
      <Link
        href="/calculator"
        data-testid="switcher-hybrid-payback"
        aria-current={resolvedActive === 'payback' ? 'page' : undefined}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap',
          resolvedActive === 'payback'
            ? 'bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white shadow-xs border border-zinc-200/80 dark:border-zinc-800'
            : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200'
        )}
      >
        <Calculator className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <span>Hybrid Payback</span>
      </Link>
      <Link
        href="/otd"
        data-testid="switcher-otd-audit"
        aria-current={resolvedActive === 'otd' ? 'page' : undefined}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap',
          resolvedActive === 'otd'
            ? 'bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white shadow-xs border border-zinc-200/80 dark:border-zinc-800'
            : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200'
        )}
      >
        <Scale className="h-3.5 w-3.5 text-red-600 dark:text-red-400 shrink-0" />
        <span>OTD Price Audit</span>
      </Link>
    </nav>
  );
}
