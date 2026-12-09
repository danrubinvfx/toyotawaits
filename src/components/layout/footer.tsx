'use client';

import React from 'react';
import Link from 'next/link';
import { Shield, Lock, Heart, Globe, Scale, Mail, HelpCircle } from 'lucide-react';

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}
import { ModelDirectory } from '@/components/ModelDirectory';
import { cn } from '@/lib/utils';
import { StorefrontLink } from '@/components/gear/StorefrontLink';
import { useMarket } from '@/context/MarketContext';
import type { CountryCode } from '@/lib/types/contracts';
import { NewsletterSignup } from '@/components/newsletter/NewsletterSignup';

interface FooterProps {
  initialRegion?: CountryCode;
}

export function Footer({ initialRegion = 'CA' }: FooterProps) {
  const { market, setMarket } = useMarket();
  const currentRegion = (market as CountryCode) || initialRegion;
  const isUs = currentRegion === 'US';
  const baseUrl = isUs ? 'https://www.toyotawaits.com' : 'https://www.toyotawaits.ca';

  return (
    <footer className="border-t border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 py-12 text-zinc-600 dark:text-zinc-400">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6">
        {/* Weekly Pipeline Brief Newsletter Strip */}
        <div className="mb-8">
          <NewsletterSignup id="newsletter-signup" compact />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center space-x-2 font-bold text-base text-zinc-900 dark:text-zinc-100">
              <span>{isUs ? 'ToyotaWaits' : 'ToyotaWaits.ca'}</span>
              <span className={cn(
                "rounded px-1.5 py-0.5 text-[10px] font-semibold",
                isUs
                  ? "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400"
                  : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400"
              )}>
                {isUs ? '🇺🇸 U.S. Open Data' : '🇨🇦 Canadian Open Data'}
              </span>
            </div>
            <p className="text-sm text-zinc-400 dark:text-zinc-400 leading-relaxed max-w-md">
              {isUs
                ? 'Crowdsourced U.S. vehicle delivery tracker for RAV4 HEV/PHEV, Sienna, Grand Highlander, and Land Cruiser. Helping American car buyers cut through allocation opacity and dealer markups.'
                : 'Crowdsourced Canadian vehicle delivery tracker for RAV4 HEV/PHEV, Sienna, Grand Highlander, and Land Cruiser. Helping Canadian car buyers cut through allocation opacity.'}
            </p>
            <div className="flex items-start space-x-2 text-xs text-zinc-400">
              <Lock className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <span>Order timeline submissions are 100% anonymous and never require personal identifiers. Email addresses provided optionally for &apos;Notify Me&apos; delivery alerts are stored strictly in an isolated notification queue and can be deleted at any time.</span>
            </div>

            {/* Regional Switcher / Indicator */}
            <div className="pt-2 flex items-center gap-2">
              <span className="text-xs text-zinc-400 flex items-center gap-1">
                <Globe className="h-3.5 w-3.5 text-zinc-400" />
                Region:
              </span>
              <div className="inline-flex items-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100/90 dark:bg-zinc-900/90 p-0.5 text-xs font-semibold" data-testid="region-switcher-footer">
                <button
                  type="button"
                  onClick={() => setMarket('CA')}
                  className={cn(
                    'px-2.5 py-1 rounded-md transition-colors cursor-pointer',
                    !isUs
                      ? 'bg-white dark:bg-zinc-800 font-bold text-zinc-900 dark:text-zinc-100 shadow-xs'
                      : 'text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  )}
                  title="Switch to Canada (CAD)"
                >
                  🇨🇦 CA (CAD)
                </button>
                <button
                  type="button"
                  onClick={() => setMarket('US')}
                  className={cn(
                    'px-2.5 py-1 rounded-md transition-colors cursor-pointer',
                    isUs
                      ? 'bg-white dark:bg-zinc-800 font-bold text-zinc-900 dark:text-zinc-100 shadow-xs'
                      : 'text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  )}
                  title="Switch to United States (USD)"
                >
                  🇺🇸 US (USD)
                </button>
              </div>
            </div>

            <div className="pt-1">
              <a
                href="#newsletter-signup"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border border-amber-500/30 text-amber-400 hover:text-amber-300 transition-colors"
              >
                📧 Weekly Pipeline Brief
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider mb-3">
              Explore
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href={`${baseUrl}/#estimator`} className="hover:text-amber-500 transition-colors">
                  Toyota Delivery Wait-Time Estimator
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/calculator`} className="hover:text-amber-500 transition-colors">
                  Toyota Hybrid Savings Calculator
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/tools/omvic-checker`} className="hover:text-amber-500 transition-colors">
                  OMVIC Price Checker
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/tools/quote-auditor`} className="hover:text-amber-500 transition-colors">
                  Canadian Dealer Quote Auditor (AMVIC / OMVIC / VSA)
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/#community-log`} className="hover:text-amber-500 transition-colors">
                  {isUs ? 'State Analytics & Delivery Log' : 'Canadian Provincial Analytics & Delivery Log'}
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/submit`} className="hover:text-amber-500 transition-colors">
                  Submit Toyota Wait Time Timeline
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/api/export`} className="hover:text-amber-500 transition-colors">
                  Download Canadian Toyota Delivery Data (CSV)
                </Link>
              </li>
            </ul>
          </div>

          {/* Prep Hub & Guides */}
          <div>
            <h4 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider mb-3">
              Buyer Prep &amp; Mods Hub
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href={`${baseUrl}/guides`} className="text-amber-500 font-semibold hover:underline">
                  All Toyota Build Guides &amp; Mod Almanac →
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/toyota-corolla-cross-vs-rav4-hybrid`} className="hover:text-amber-500 transition-colors">
                  Corolla Cross vs. RAV4 Hybrid Guide
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/toyota-grand-highlander-vs-lexus-tx`} className="hover:text-amber-500 transition-colors">
                  Grand Highlander vs. Lexus TX Guide
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/lexus-tx-vs-rx`} className="hover:text-amber-500 transition-colors">
                  Lexus TX vs. RX Sizing Guide
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/toyota-rav4-vs-sienna`} className="hover:text-amber-500 transition-colors">
                  RAV4 vs. Sienna Guide
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/toyota-ecp-warranty-guide`} className="hover:text-amber-500 transition-colors">
                  Toyota ECP Warranty Guide
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/toyota-diy-maintenance-guide`} className="hover:text-amber-500 transition-colors">
                  DIY Maintenance Guide
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/tires`} className="hover:text-amber-500 transition-colors">
                  {isUs ? 'Tire Guide & Reviews 🛞' : 'Canadian Tire Guide 🛞'}
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/winter-prep`} className="hover:text-amber-500 transition-colors">
                  Winter Prep &amp; Survival ❄️
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/delivery-prep`} className="hover:text-amber-500 transition-colors">
                  Toyota Delivery Day Prep Checklist
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/camping/sienna`} className="hover:text-amber-500 transition-colors">
                  Sienna Camping ⛺
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/camping/rav4`} className="hover:text-amber-500 transition-colors">
                  RAV4 Camping 🌲
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/rav4-se-mods`} className="hover:text-amber-500 transition-colors">
                  Toyota RAV4 Prime SE to XSE Mod Playbook
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/sienna-mods`} className="hover:text-amber-500 transition-colors">
                  Toyota Sienna Road Dog Mods
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/toyota-sienna-trailer-hitch-guide`} className="hover:text-amber-500 transition-colors">
                  Toyota Sienna Trailer Hitch &amp; Tow Guide
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/toyota-sienna-2026-vs-2027`} className="hover:text-amber-500 transition-colors">
                  2026 vs. 2027 Sienna Guide
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/toyota-rav4-2026-vs-2027`} className="hover:text-amber-500 transition-colors">
                  2026 vs. 2027 RAV4 Guide
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/toyota-grand-highlander-2026-vs-2027`} className="hover:text-amber-500 transition-colors">
                  2026 vs. 2027 Grand Highlander Guide
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/toyota-corolla-cross-2026-vs-2027`} className="hover:text-amber-500 transition-colors">
                  2026 vs. 2027 Corolla Cross Guide
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/toyota-tundra-2026-vs-2027`} className="hover:text-amber-500 transition-colors">
                  2026 vs. 2027 Tundra Guide
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/toyota-sequoia-2026-vs-2027`} className="hover:text-amber-500 transition-colors">
                  2026 vs. 2027 Sequoia Guide
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/toyota-highlander-2026-vs-2027`} className="hover:text-amber-500 transition-colors">
                  2026 vs. 2027 Highlander Guide
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/toyota-camry-2026-vs-2027`} className="hover:text-amber-500 transition-colors">
                  2026 vs. 2027 Camry Guide
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/toyota-land-cruiser-2026-vs-2027`} className="hover:text-amber-500 transition-colors">
                  2026 vs. 2027 Land Cruiser Guide
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/toyota-prius-2026-vs-2027`} className="hover:text-amber-500 transition-colors">
                  2026 vs. 2027 Prius Guide
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/toyota-4runner-2026-vs-2027`} className="hover:text-amber-500 transition-colors">
                  2026 vs. 2027 4Runner Guide
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/toyota-tacoma-2026-vs-2027`} className="hover:text-amber-500 transition-colors">
                  2026 vs. 2027 Tacoma Guide
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/grand-highlander-mods`} className="hover:text-amber-500 transition-colors">
                  Toyota Grand Highlander Utility Mods
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/land-cruiser-mods`} className="hover:text-amber-500 transition-colors">
                  Toyota Land Cruiser 250 Mods
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/toyota-rav4-must-have-accessories`} className="hover:text-amber-500 transition-colors">
                  Must-Have RAV4 Accessories
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/toyota-sienna-must-have-accessories`} className="hover:text-amber-500 transition-colors">
                  Sienna Must-Have Accessories
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/toyota-highlander-must-have-accessories`} className="hover:text-amber-500 transition-colors">
                  Highlander Must-Have Accessories
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/toyota-corolla-must-have-accessories`} className="hover:text-amber-500 transition-colors">
                  Corolla Accessories Guide
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/best-toyota-all-weather-floor-mats`} className="hover:text-amber-500 transition-colors">
                  Best All-Weather Floor Mats Shootout
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/rav4-mods`} className="hover:text-amber-500 transition-colors">
                  Toyota RAV4 DIY Mods Hub
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/prius-mods`} className="hover:text-amber-500 transition-colors">
                  Toyota Prius &amp; Prime Gen 5 Mods
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/corolla-mods`} className="hover:text-amber-500 transition-colors">
                  Toyota Corolla &amp; Cross Mods
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/sequoia-mods`} className="hover:text-amber-500 transition-colors">
                  Toyota Sequoia Practical Upgrades
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/guides/ev-charging`} className="hover:text-amber-500 transition-colors">
                  Toyota Level 2 EV &amp; PHEV Charging
                </Link>
              </li>
              <li className="pt-2">
                <span className="text-[11px] font-semibold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider block mb-1">
                  Gear &amp; Community Resources
                </span>
              </li>
              <li>
                <StorefrontLink
                  label="Curated Amazon Storefront ↗"
                  market={currentRegion}
                  className="text-xs font-semibold text-amber-500 hover:underline transition-colors"
                />
              </li>
              <li className="pt-2">
                <span className="text-[11px] font-semibold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider block mb-1">
                  Transparency &amp; About
                </span>
              </li>
              <li>
                <Link href={`${baseUrl}/about`} className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-amber-500 transition-colors">
                  <HelpCircle className="h-3.5 w-3.5 text-zinc-400" />
                  About ToyotaWaits
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/faq`} className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-amber-500 transition-colors">
                  <HelpCircle className="h-3.5 w-3.5 text-zinc-400" />
                  FAQ &amp; Pricing Guide
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/privacy`} className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-amber-500 transition-colors pt-1">
                  <Shield className="h-3.5 w-3.5 text-zinc-400" />
                  Zero-PII Privacy Charter
                </Link>
              </li>
              <li>
                <Link href={`${baseUrl}/legal`} className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-amber-500 transition-colors">
                  <Scale className="h-3.5 w-3.5 text-zinc-400" />
                  Legal &amp; Pricing Disclosures
                </Link>
              </li>
              <li>
                <a href={`${baseUrl}/sitemap.xml`} className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-amber-500 transition-colors">
                  <Globe className="h-3.5 w-3.5 text-zinc-400" />
                  Sitemap
                </a>
              </li>
              <li>
                <a
                  href="#newsletter-signup"
                  className="flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 transition-colors"
                >
                  <Mail className="h-3.5 w-3.5 text-amber-400" />
                  Weekly Pipeline Brief
                </a>
              </li>
              <li>
                <a
                  href="mailto:hello@toyotawaits.ca?subject=ToyotaWaits%20Feedback%20%2F%20Inquiry"
                  className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-amber-500 transition-colors"
                >
                  <Mail className="h-3.5 w-3.5 text-zinc-400" />
                  Contact &amp; Feedback
                </a>
              </li>
              <li>
                <a
                  href="https://www.instagram.com/toyotawaits"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow ToyotaWaits on Instagram"
                  className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
                >
                  <InstagramIcon className="h-3.5 w-3.5" />
                  Instagram (@toyotawaits)
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Canadian Toyota Model Trackers Directory */}
        <ModelDirectory />

        {/* Disclaimer & Disclosure Section */}
        <div className="border-t border-zinc-200 dark:border-zinc-800 pt-6 text-xs text-zinc-400 space-y-3">
          <p className="leading-relaxed">
            <strong>Nominative Fair Use Disclaimer:</strong> {isUs ? 'toyotawaits.com' : 'toyotawaits.ca'} is an independent, community-driven research tracker and is not affiliated, endorsed, or authorized by {isUs ? 'Toyota Motor North America, Lexus, or Toyota Motor Corporation' : 'Toyota Canada Inc., Lexus Canada, or Toyota Motor Corporation'}. We cannot access or modify internal factory dealer allocation queues. Vehicle trademarks, logos, and model names are the property of their respective trademark holders. For complete details, see our{' '}
            <Link href="/legal" className="underline hover:text-amber-500">
              Legal Terms &amp; Consumer Pricing Disclosures
            </Link>.
          </p>
          <p className="leading-relaxed">
            <strong>Regulatory &amp; Affiliate Notice:</strong> {isUs ? 'toyotawaits.com' : 'toyotawaits.ca'} participates in affiliate programs, including the Amazon Associates Program. As an Amazon Associate, we may earn commissions from qualifying purchases made through links on this site at no additional cost to you.
          </p>
          <p className="leading-relaxed">
            <strong>Monetization Disclosure:</strong> {isUs ? 'ToyotaWaits' : 'ToyotaWaits.ca'} is community-supported and ad-free.
            We do not accept paid dealer promotions or sponsored wait-time modifications.
          </p>

          {/* Independence / Non-Dealership Community Disclaimer Note */}
          <div className="rounded-lg border border-zinc-200/80 bg-zinc-100/60 dark:border-zinc-800/80 dark:bg-zinc-900/60 p-3.5 text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
            <p data-testid="community-disclaimer">
              {isUs ? 'ToyotaWaits' : 'ToyotaWaits.ca'} is an independent, community-driven research tracker and is not affiliated, endorsed, or authorized by {isUs ? 'Toyota Motor North America, Lexus, or Toyota Motor Corporation' : 'Toyota Canada Inc., Lexus Canada, or Toyota Motor Corporation'}. We cannot access or modify internal factory dealer allocation queues. Vehicle trademarks, logos, and model names are the property of their respective trademark holders. For data corrections, dealer inventory tips, press inquiries, or bug reports, email{' '}
              <a
                href="mailto:hello@toyotawaits.ca?subject=ToyotaWaits%20Feedback%20%2F%20Inquiry"
                className="underline font-medium text-zinc-800 dark:text-zinc-200 hover:text-amber-500 dark:hover:text-amber-400 transition-colors"
              >
                hello@toyotawaits.ca
              </a>.
            </p>
          </div>

          {/* Global Footer Quick Navigation & Community Contact */}
          <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-slate-300 dark:text-zinc-300">
            <Link
              href={`${baseUrl}/privacy`}
              className="text-slate-300 hover:text-white dark:text-zinc-300 transition-colors"
            >
              Privacy
            </Link>
            <span className="text-zinc-300 dark:text-zinc-700">•</span>
            <Link
              href={`${baseUrl}/legal`}
              className="text-slate-300 hover:text-white dark:text-zinc-300 transition-colors"
            >
              Legal
            </Link>
            <span className="text-zinc-300 dark:text-zinc-700">•</span>
            <Link
              href={`${baseUrl}/faq`}
              className="text-slate-300 hover:text-white dark:text-zinc-300 transition-colors"
            >
              FAQ &amp; Pricing Guide
            </Link>
            <span className="text-zinc-300 dark:text-zinc-700">•</span>
            <a
              href={`${baseUrl}/sitemap.xml`}
              className="text-slate-300 hover:text-white dark:text-zinc-300 transition-colors"
            >
              Sitemap
            </a>
            <span className="text-zinc-300 dark:text-zinc-700">•</span>
            <a
              href="mailto:hello@toyotawaits.ca?subject=ToyotaWaits%20Feedback%20%2F%20Inquiry"
              className="text-slate-300 hover:text-white dark:text-zinc-300 transition-colors"
            >
              Contact &amp; Feedback
            </a>
            <span className="text-zinc-300 dark:text-zinc-700">•</span>
            <a
              href="https://www.instagram.com/toyotawaits"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow ToyotaWaits on Instagram"
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-slate-200 transition-colors"
            >
              <InstagramIcon className="h-3.5 w-3.5" />
              Instagram (@toyotawaits)
            </a>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between pt-2 text-[11px] text-zinc-600 dark:text-zinc-300 gap-3 border-t border-zinc-200/60 dark:border-zinc-800/60">
            <span>© 2026 {isUs ? 'ToyotaWaits. U.S. Community Data Initiative.' : 'ToyotaWaits.ca. Canadian Community Data Initiative.'}</span>
            <div className="flex flex-wrap items-center gap-3 mt-2 sm:mt-0">
              <a
                href="#newsletter-signup"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border border-amber-500/30 text-amber-400 hover:text-amber-300 transition-colors"
              >
                📧 Weekly Pipeline Brief
              </a>
              <span className="flex items-center gap-1">
                Built with <Heart className="h-3 w-3 text-red-600 fill-current" /> for {isUs ? 'American' : 'Canadian'} automotive buyers
              </span>
            </div>
          </div>
        </div>

        {/* Amazon Associates / Community Transparency Disclosure */}
        <p className="text-[11px] text-neutral-400 max-w-xl mx-auto text-center leading-relaxed mt-8 pt-6 border-t border-neutral-800/60">
          Some links on this page are affiliate links. If you purchase through them, we may earn a small commission at no additional cost to you, which directly funds hosting, database infrastructure, and keeping this tracker open and ad-free. As an Amazon Associate I earn from qualifying purchases.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
