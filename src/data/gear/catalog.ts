/**
 * Comprehensive Gear Data Catalog & Market-Specific Affiliate Mapping
 * Ensures 100% reliable Amazon links across CA (Amazon.ca) and US (Amazon.com)
 * with verified ASINs and high-converting search fallbacks.
 */

import { injectActiveModelIntoQuery } from '@/lib/gear/affiliate';
import { DIRECT_BRAND_PARTNER_BADGES } from '@/config/affiliates';
export { ESSENTIAL_ACCESSORIES } from '@/data/accessories';

export interface GearItem {
  id: string;
  title: string;
  category: string;
  description: string;
  brand?: string;
  destinationType?: 'amazon' | 'direct_partner' | string;
  discountCode?: string;
  discountText?: string;
  destinationUrl?: string;
  imageUrl?: string;         // e.g. '/assets/gear/fitcamx-rav4.webp'
  fallbackIcon?: string;     // e.g. 'camera' | 'layers' | 'lock' | 'layout-grid'
  searchQuery: string;
  amazonFallbackQuery?: string;
  amazonFallbackSlug?: string;
  asin_ca?: string;
  asin_us?: string;
  videoUrl?: string;         // e.g. YouTube guide
  badge?: string;
  savingsCad?: string;
  isHeroDeal?: boolean;
  isDeliveryDayEssential?: boolean;
  isWinterPrepEssential?: boolean;
  defaultPriorityWeight?: number;
}

export interface GearMarketConfig {
  id?: string;
  name?: string;
  slug: string;
  title: string;
  brand?: string;
  destinationType?: 'amazon' | 'direct_partner' | string;
  directUrl?: string;
  proxySlug?: string;
  discountCode?: string;
  discountPercent?: number;
  discountText?: string;
  destinationUrl?: string;
  modelSlug?: string;
  models?: string[];
  inStock?: boolean;
  asin?: string;
  asin_ca?: string;
  asin_us?: string;
  searchQuery?: string;
  searchKeywordsCA?: string;
  searchKeywordsUS?: string;
  amazonFallbackQuery?: string;
  amazonFallbackSlug?: string;
  category?: string;
  compatibility?: string;
  fitment?: string;
  description?: string;
  whyBuy?: string;
  badge?: string;
  isHeroDeal?: boolean;
  isDeliveryDayEssential?: boolean;
  isWinterPrepEssential?: boolean;
  defaultPriorityWeight?: number;
  buttonLabel?: string;
  videoUrl?: string;
  guideVideoUrl?: string;
  videoLabel?: string;
  youtubeVideoId?: string;
  youtubeId?: string;
  videoTitle?: string;
  imageUrl?: string;
  imageSrc?: string;
  diagramVariant?: 'swigzy-offset' | 'seven-sparta-handle' | 'etsy-petg-custom' | 'amazon-basics-centered';
  fallbackIcon?: string;
  savingsCad?: string;
  priceRangeCA?: string;
  priceRangeUS?: string;
  priceTier?: string;
}

export const GEAR_MARKET_CATALOG: Record<string, GearMarketConfig> = {
  'muslogy-rav4-organizer': {
    slug: 'muslogy-rav4',
    title: 'Console Organizer',
    brand: 'Muslogy',
    category: 'Cabin Organization',
    destinationType: 'direct_partner',
    discountCode: 'Toyotawaits',
    discountText: '2% off',
    badge: 'Partner Deal · 2% Off',
    destinationUrl: '/out/muslogy-rav4',
    searchQuery: 'Muslogy center console organizer tray Toyota RAV4',
    searchKeywordsCA: 'Muslogy center console organizer tray Toyota RAV4',
    searchKeywordsUS: 'Muslogy center console organizer tray Toyota RAV4',
    amazonFallbackQuery: 'Muslogy center console organizer Toyota RAV4',
    compatibility: 'Toyota RAV4 (2019–2026)',
    fitment: 'RAV4 Direct Fit',
    description: 'Dual-tier armrest storage divider.',
    whyBuy: 'Official Muslogy authorized gear with an exclusive 2% discount with code Toyotawaits.',
    imageUrl: '/assets/gear/muslogy-rav4-organizer.webp',
    fallbackIcon: 'layout-grid',
    isDeliveryDayEssential: true,
    buttonLabel: 'Get 2% Off on Muslogy ↗',
  },
  'muslogy-rav4': {
    slug: 'muslogy-rav4',
    title: 'Console Organizer',
    brand: 'Muslogy',
    category: 'Cabin Organization',
    destinationType: 'direct_partner',
    discountCode: 'Toyotawaits',
    discountText: '2% off',
    badge: 'Partner Deal 2% Off',
    destinationUrl: '/out/muslogy-rav4',
    searchQuery: 'Muslogy center console organizer tray Toyota RAV4',
    searchKeywordsCA: 'Muslogy center console organizer tray Toyota RAV4',
    searchKeywordsUS: 'Muslogy center console organizer tray Toyota RAV4',
    amazonFallbackQuery: 'Muslogy center console organizer Toyota RAV4',
    compatibility: 'Toyota RAV4 (2019–2026)',
    fitment: 'RAV4 Direct Fit',
    description: 'Dual-tier armrest storage divider.',
    whyBuy: 'Official Muslogy authorized gear with an exclusive 2% discount with code Toyotawaits.',
    imageUrl: '/assets/gear/muslogy-rav4-organizer.webp',
    fallbackIcon: 'layout-grid',
    isDeliveryDayEssential: true,
    buttonLabel: 'Get 2% Off on Muslogy ↗',
  },
  'muslogy-sienna': {
    slug: 'muslogy-sienna',
    title: 'Console Organizer',
    brand: 'Muslogy',
    category: 'Cabin Organization',
    destinationType: 'direct_partner',
    discountCode: 'Toyotawaits',
    discountText: '2% off',
    badge: 'Partner Deal · 2% Off',
    destinationUrl: '/out/muslogy-sienna',
    modelSlug: 'sienna',
    models: ['sienna', 'sienna-hybrid'],
    searchQuery: 'Muslogy Toyota Sienna center console organizer tray',
    searchKeywordsCA: 'Muslogy Toyota Sienna center console organizer tray',
    searchKeywordsUS: 'Muslogy Toyota Sienna center console organizer tray',
    amazonFallbackQuery: 'Muslogy center console organizer Toyota Sienna',
    compatibility: 'Toyota Sienna (2021–2026)',
    fitment: 'Sienna Direct Fit',
    description: 'Dual-tier armrest storage divider.',
    whyBuy: 'Official Muslogy authorized partner organizer with an exclusive 2% discount with code Toyotawaits.',
    imageUrl: '/assets/gear/muslogy-sienna-organizer.webp',
    fallbackIcon: 'layout-grid',
    isDeliveryDayEssential: true,
    buttonLabel: 'Get 2% Off on Muslogy ↗',
  },
  'muslogy-sienna-armrest-cover': {
    slug: 'muslogy-sienna-armrest-cover',
    title: 'Muslogy Padded Center Console Armrest Cover (Sienna)',
    brand: 'Muslogy',
    category: 'Comfort & Protection',
    destinationType: 'direct_partner',
    discountCode: 'Toyotawaits',
    discountText: '2% off',
    badge: 'Use code Toyotawaits (2% OFF)',
    destinationUrl: '/out/muslogy-sienna',
    modelSlug: 'sienna',
    models: ['sienna', 'sienna-hybrid'],
    searchQuery: 'Muslogy Toyota Sienna center console armrest cover pad',
    searchKeywordsCA: 'Muslogy Toyota Sienna center console armrest cover pad',
    searchKeywordsUS: 'Muslogy Toyota Sienna center console armrest cover pad',
    amazonFallbackQuery: 'Muslogy center console armrest cover Toyota Sienna',
    compatibility: 'Toyota Sienna (2021–2026)',
    fitment: 'Sienna Custom Fit',
    description: 'Memory-foam padded vegan leather armrest cover that relieves highway elbow fatigue and protects against pet claws and spills.',
    whyBuy: 'Official Muslogy authorized padded armrest cover for Sienna with exclusive 2% discount with code Toyotawaits.',
    imageUrl: '/assets/gear/muslogy-armrest-cover.webp',
    fallbackIcon: 'layers',
    isDeliveryDayEssential: true,
    buttonLabel: 'Get 2% Off on Muslogy ↗',
  },
  'muslogy-console': {
    slug: 'muslogy-console',
    title: 'Console Organizer',
    brand: 'Muslogy',
    category: 'Cabin Organization',
    destinationType: 'direct_partner',
    discountCode: 'Toyotawaits',
    discountText: '2% off',
    badge: 'Partner Deal · 2% Off',
    destinationUrl: '/out/muslogy-sienna',
    searchQuery: 'Muslogy Toyota Sienna center console bridge organizer',
    searchKeywordsCA: 'Muslogy Toyota Sienna center console bridge organizer',
    searchKeywordsUS: 'Muslogy Toyota Sienna center console bridge organizer',
    amazonFallbackQuery: 'Muslogy center console organizer Toyota Sienna',
    compatibility: 'Toyota Sienna (2021–2026)',
    fitment: 'Sienna Direct Fit',
    description: 'Dual-tier armrest storage divider.',
    whyBuy: 'Official Muslogy authorized partner organizer with an exclusive 2% discount with code Toyotawaits.',
    imageUrl: '/assets/gear/muslogy-sienna-organizer.webp',
    fallbackIcon: 'layout-grid',
    isDeliveryDayEssential: true,
    buttonLabel: 'Get 2% Off on Muslogy ↗',
  },
  'muslogy-armrest-cover': {
    slug: 'muslogy-armrest-cover',
    title: 'Muslogy Custom-Fit Padded Center Console Armrest Cover',
    brand: 'Muslogy',
    category: 'Comfort & Protection',
    destinationType: 'direct_partner',
    discountCode: 'Toyotawaits',
    discountText: '2% off',
    badge: 'Partner Deal · 2% Off',
    destinationUrl: '/out/muslogy-armrest-cover',
    searchQuery: 'Muslogy Toyota RAV4 padded armrest cover',
    searchKeywordsCA: 'Muslogy Toyota RAV4 padded armrest cover',
    searchKeywordsUS: 'Muslogy Toyota RAV4 padded armrest cover',
    amazonFallbackQuery: 'Muslogy center console armrest cover Toyota RAV4',
    compatibility: 'Toyota RAV4 (2019–2026)',
    fitment: 'RAV4 Custom Fit',
    description: 'Ergonomic soft memory-foam padded leatherette console cover that relieves arm fatigue and protects factory upholstery.',
    whyBuy: 'Official Muslogy authorized padded armrest cover with exclusive 2% discount with code Toyotawaits.',
    imageUrl: '/assets/gear/muslogy-armrest-cover.webp',
    fallbackIcon: 'layers',
    isDeliveryDayEssential: true,
    buttonLabel: 'Get 2% Off on Muslogy ↗',
  },
  'muslogy-grand-highlander': {
    slug: 'muslogy-grand-highlander',
    title: 'Console Organizer',
    brand: 'Muslogy',
    category: 'Interior & Organization',
    destinationType: 'direct_partner',
    discountCode: 'Toyotawaits',
    discountText: '2% off',
    badge: 'Partner Deal · 2% Off',
    destinationUrl: '/out/muslogy-grand-highlander',
    modelSlug: 'grand-highlander',
    models: ['grand-highlander', 'grand-highlander-hybrid'],
    searchQuery: 'Muslogy Grand Highlander console organizer tray',
    searchKeywordsCA: 'Muslogy Grand Highlander console organizer tray',
    searchKeywordsUS: 'Muslogy Grand Highlander console organizer tray',
    amazonFallbackQuery: 'Muslogy center console organizer Toyota Grand Highlander',
    compatibility: 'Toyota Grand Highlander (2024–2026)',
    fitment: 'Grand Highlander Custom Fit',
    description: 'Dual-tier armrest storage divider.',
    whyBuy: 'Official Muslogy direct-fit console organizer with exclusive 2% discount with code Toyotawaits.',
    imageUrl: '/assets/gear/muslogy-grand-highlander-organizer.webp',
    fallbackIcon: 'layout-grid',
    isDeliveryDayEssential: true,
    buttonLabel: 'Get 2% Off on Muslogy ↗',
  },
  'muslogy-grand-highlander-armrest-cover': {
    slug: 'muslogy-grand-highlander-armrest-cover',
    title: 'Muslogy Padded Center Console Armrest Cover (Grand Highlander)',
    brand: 'Muslogy',
    category: 'Comfort & Protection',
    destinationType: 'direct_partner',
    discountCode: 'Toyotawaits',
    discountText: '2% off',
    badge: 'Use code Toyotawaits (2% OFF)',
    destinationUrl: '/out/muslogy-grand-highlander',
    modelSlug: 'grand-highlander',
    models: ['grand-highlander', 'grand-highlander-hybrid'],
    searchQuery: 'Muslogy Toyota Grand Highlander center console armrest cover pad',
    searchKeywordsCA: 'Muslogy Toyota Grand Highlander center console armrest cover pad',
    searchKeywordsUS: 'Muslogy Toyota Grand Highlander center console armrest cover pad',
    amazonFallbackQuery: 'Muslogy center console armrest cover Toyota Grand Highlander',
    compatibility: 'Toyota Grand Highlander (2024–2026)',
    fitment: 'Grand Highlander Custom Fit',
    description: 'Memory-foam padded vegan leather armrest cover that protects the wide center console lid from wear, elbows, and pet paws.',
    whyBuy: 'Official Muslogy authorized padded armrest cover for Grand Highlander with exclusive 2% discount with code Toyotawaits.',
    imageUrl: '/assets/gear/muslogy-armrest-cover.webp',
    fallbackIcon: 'layers',
    isDeliveryDayEssential: true,
    buttonLabel: 'Get 2% Off on Muslogy ↗',
  },
  'muslogy-grand-highlander-organizer': {
    slug: 'muslogy-grand-highlander',
    title: 'Console Organizer',
    brand: 'Muslogy',
    category: 'Interior & Organization',
    destinationType: 'direct_partner',
    discountCode: 'Toyotawaits',
    discountText: '2% off',
    badge: 'Partner Deal · 2% Off',
    destinationUrl: '/out/muslogy-grand-highlander',
    searchQuery: 'Muslogy Grand Highlander console organizer tray',
    searchKeywordsCA: 'Muslogy Grand Highlander console organizer tray',
    searchKeywordsUS: 'Muslogy Grand Highlander console organizer tray',
    amazonFallbackQuery: 'Muslogy center console organizer Toyota Grand Highlander',
    compatibility: 'Toyota Grand Highlander (2024–2026)',
    fitment: 'Grand Highlander Custom Fit',
    description: 'Dual-tier armrest storage divider.',
    whyBuy: 'Official Muslogy direct-fit console organizer with exclusive 2% discount with code Toyotawaits.',
    imageUrl: '/assets/gear/muslogy-grand-highlander-organizer.webp',
    fallbackIcon: 'layout-grid',
    isDeliveryDayEssential: true,
    buttonLabel: 'Get 2% Off on Muslogy ↗',
  },
  'muslogy-rav4-cargo-net': {
    id: 'muslogy-rav4-cargo-net',
    slug: 'muslogy-rav4-cargo-net',
    title: 'Trunk Cargo Net',
    name: 'Muslogy Heavy-Duty Trunk Cargo Net',
    brand: 'Muslogy',
    modelSlug: 'rav4',
    models: ['rav4', 'rav4-hybrid', 'rav4-prime'],
    category: 'Cargo & Utility',
    destinationType: 'direct_partner',
    destinationUrl: '/out/muslogy-rav4-cargo-net',
    directUrl: 'https://muslogy.net/discount/Toyotawaits?redirect=/collections/cargo-net&rs_ref=3f6lkniA',
    proxySlug: 'muslogy-rav4-cargo-net',
    discountCode: 'Toyotawaits',
    discountPercent: 2,
    discountText: '2% off',
    badge: 'Partner Deal · 2% Off',
    buttonLabel: 'Get 2% Off on Muslogy ↗',
    searchQuery: 'Muslogy Toyota RAV4 trunk cargo net envelope',
    searchKeywordsCA: 'Muslogy Toyota RAV4 trunk cargo net envelope',
    searchKeywordsUS: 'Muslogy Toyota RAV4 trunk cargo net envelope',
    amazonFallbackQuery: 'Muslogy trunk cargo net Toyota',
    description: 'Secures groceries and gear.',
    whyBuy: 'Heavy-duty elastic envelope mesh securing grocery bags and gear upright against factory tie-down D-rings.',
    imageUrl: '/assets/gear/muslogy-rav4-cargo-net.webp',
    fallbackIcon: 'luggage',
    isDeliveryDayEssential: true,
    inStock: true,
    compatibility: 'Toyota RAV4 (2019–2026)',
    fitment: 'RAV4 Custom Envelope Fit',
  },
  'muslogy-sienna-cargo-net': {
    id: 'muslogy-sienna-cargo-net',
    slug: 'muslogy-sienna-cargo-net',
    title: 'Trunk Cargo Net',
    name: 'Muslogy Heavy-Duty Trunk Cargo Net',
    brand: 'Muslogy',
    modelSlug: 'sienna',
    models: ['sienna', 'sienna-hybrid'],
    category: 'Cargo & Utility',
    destinationType: 'direct_partner',
    destinationUrl: '/out/muslogy-sienna-cargo-net',
    directUrl: 'https://muslogy.net/discount/Toyotawaits?redirect=/collections/cargo-net&rs_ref=3f6lkniA',
    proxySlug: 'muslogy-sienna-cargo-net',
    discountCode: 'Toyotawaits',
    discountPercent: 2,
    discountText: '2% off',
    badge: 'Partner Deal · 2% Off',
    buttonLabel: 'Get 2% Off on Muslogy ↗',
    searchQuery: 'Muslogy Toyota Sienna trunk cargo net envelope',
    searchKeywordsCA: 'Muslogy Toyota Sienna trunk cargo net envelope',
    searchKeywordsUS: 'Muslogy Toyota Sienna trunk cargo net envelope',
    amazonFallbackQuery: 'Muslogy trunk cargo net Toyota',
    description: 'Secures groceries and gear.',
    whyBuy: 'Official Muslogy direct-fit cargo organizer with exclusive 2% discount with code Toyotawaits.',
    imageUrl: '/assets/gear/muslogy-sienna-cargo-net.webp',
    fallbackIcon: 'luggage',
    isDeliveryDayEssential: true,
    inStock: true,
    compatibility: 'Toyota Sienna (2021–2026)',
    fitment: 'Sienna Deep Cargo Well Fit',
  },
  'muslogy-cargo-net': {
    id: 'muslogy-cargo-net',
    slug: 'muslogy-cargo-net',
    title: 'Trunk Cargo Net',
    name: 'Muslogy Heavy-Duty Trunk Cargo Net',
    brand: 'Muslogy',
    modelSlug: 'universal',
    models: ['universal', 'rav4', 'sienna', 'grand-highlander'],
    category: 'Cargo & Utility',
    destinationType: 'direct_partner',
    destinationUrl: '/out/muslogy-cargo-net',
    directUrl: 'https://muslogy.net/discount/Toyotawaits?redirect=/collections/cargo-net&rs_ref=3f6lkniA',
    proxySlug: 'muslogy-cargo-net',
    discountCode: 'Toyotawaits',
    discountPercent: 2,
    discountText: '2% off',
    badge: 'Partner Deal · 2% Off',
    buttonLabel: 'Get 2% Off on Muslogy ↗',
    searchQuery: 'Muslogy trunk cargo net envelope',
    searchKeywordsCA: 'Muslogy trunk cargo net envelope',
    searchKeywordsUS: 'Muslogy trunk cargo net envelope',
    amazonFallbackQuery: 'Muslogy trunk cargo net Toyota',
    description: 'Secures groceries and gear.',
    whyBuy: 'Heavy-duty elastic envelope mesh securing grocery bags and gear upright against factory tie-down D-rings.',
    imageUrl: '/assets/gear/muslogy-cargo-net.webp',
    fallbackIcon: 'luggage',
    isDeliveryDayEssential: true,
    inStock: true,
    compatibility: 'Toyota RAV4, Sienna, Grand Highlander',
    fitment: 'Direct D-Ring Hook Fit',
  },
  'muslogy-grand-highlander-cargo-net': {
    id: 'muslogy-grand-highlander-cargo-net',
    slug: 'muslogy-grand-highlander-cargo-net',
    title: 'Trunk Cargo Net',
    name: 'Muslogy Heavy-Duty Trunk Cargo Net',
    brand: 'Muslogy',
    modelSlug: 'grand-highlander',
    models: ['grand-highlander'],
    category: 'Cargo & Utility',
    destinationType: 'direct_partner',
    destinationUrl: '/out/muslogy-grand-highlander-cargo-net',
    directUrl: 'https://muslogy.net/discount/Toyotawaits?redirect=/collections/cargo-net&rs_ref=3f6lkniA',
    proxySlug: 'muslogy-grand-highlander-cargo-net',
    discountCode: 'Toyotawaits',
    discountPercent: 2,
    discountText: '2% off',
    badge: 'Partner Deal · 2% Off',
    buttonLabel: 'Get 2% Off on Muslogy ↗',
    searchQuery: 'Muslogy Toyota Grand Highlander trunk cargo net envelope',
    searchKeywordsCA: 'Muslogy Toyota Grand Highlander trunk cargo net envelope',
    searchKeywordsUS: 'Muslogy Toyota Grand Highlander trunk cargo net envelope',
    amazonFallbackQuery: 'Muslogy trunk cargo net Toyota',
    description: 'Secures groceries and gear.',
    whyBuy: 'Official Muslogy direct-fit trunk cargo net with exclusive 2% discount with code Toyotawaits.',
    imageUrl: '/assets/gear/muslogy-grand-highlander-cargo-net.webp',
    fallbackIcon: 'luggage',
    isDeliveryDayEssential: true,
    inStock: true,
    compatibility: 'Toyota Grand Highlander (2024–2026)',
    fitment: 'Grand Highlander 3rd-Row Trunk Fit',
  },
  'level-2-evse-charger': {
    slug: 'level-2-evse-charger',
    title: 'Home EV Charger',
    brand: 'Grizzl-E',
    modelSlug: 'universal',
    models: ['universal'],
    description: 'Fast Level 2 home charging.',
    asin: 'B082LMVSLY',
    asin_ca: 'B082LMVSLY',
    asin_us: 'B082LMVSLY',
    searchQuery: 'Level 2 EV charger 40A NEMA 14-50 J1772',
    searchKeywordsCA: 'Level 2 EV charger 40A NEMA 14-50 J1772',
    searchKeywordsUS: 'Level 2 EV charger 40A NEMA 14-50 J1772',
    category: 'PHEV Charging',
    compatibility: 'Toyota RAV4 Prime / PHEV, Prius Prime, bZ4X (Universal J1772)',
    whyBuy: 'Heavy-duty 40A Level 2 EVSE charger that cuts PHEV charging time from 12 hours to under 2.5 hours.',
    badge: 'PHEV Essential',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/grizzl-e-charger.webp',
    fallbackIcon: 'zap',
  },
  'rfid-faraday-key-fob-pouch': {
    id: 'rfid-faraday-key-fob-pouch',
    slug: 'rfid-faraday-key-fob-pouch',
    title: 'Faraday Key Pouch',
    brand: 'TICONN',
    modelSlug: 'universal',
    models: ['universal'],
    description: 'Blocks keyless relay theft.',
    asin: 'B07MDF5TX9',
    asin_ca: 'B07MDF5TX9',
    asin_us: 'B07MDF5TX9',
    searchQuery: 'Faraday bag key fob signal protector pouch',
    searchKeywordsCA: 'Faraday bag key fob signal protector pouch',
    searchKeywordsUS: 'Faraday bag key fob signal protector pouch',
    amazonFallbackQuery: 'Faraday key fob signal blocker pouch',
    category: 'Security',
    compatibility: 'Universal Toyota Smart Key',
    whyBuy: 'Dual-layer shielding Faraday pouch that blocks RF relay theft and clone attacks on your Toyota Smart Key.',
    badge: 'Delivery Day 1',
    isDeliveryDayEssential: true,
    isWinterPrepEssential: true,
    defaultPriorityWeight: 22,
    imageUrl: '/assets/gear/faraday-pouch.webp',
    fallbackIcon: 'lock',
  },
  'obd-port-lock': {
    id: 'obd-port-lock',
    slug: 'obd-port-lock',
    title: 'OBD-II Port Blocker (Metal Heavy-Duty)',
    searchQuery: 'OBD port lock anti theft car metal',
    searchKeywordsCA: 'OBD port lock anti theft car metal',
    searchKeywordsUS: 'OBD port lock anti theft car metal',
    category: 'Tech & Security',
    compatibility: 'Toyota RAV4, Highlander, Grand Highlander (OBD-II Diagnostic Port)',
    description: 'Blocks CAN-bus key-cloning theft through the diagnostic port.',
    whyBuy: 'Heavy-duty metal diagnostic port lock preventing CAN-bus key reprogramming theft.',
    badge: 'Ontario Anti-Theft',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/faraday-pouch.webp',
    fallbackIcon: 'lock',
  },
  'steering-wheel-lock': {
    id: 'steering-wheel-lock',
    slug: 'steering-wheel-lock',
    title: 'Visible Steering Wheel Lock (Heavy-Duty)',
    searchQuery: 'steering wheel lock anti-theft heavy duty',
    searchKeywordsCA: 'steering wheel lock anti-theft heavy duty',
    searchKeywordsUS: 'steering wheel lock anti-theft heavy duty',
    category: 'Tech & Security',
    compatibility: 'Universal Steering Wheel Anti-Theft Deterrent',
    description: 'Primary visual deterrent for driveway parking.',
    whyBuy: 'High-visibility hardened steel steering wheel lock deterring driveway relay and port theft.',
    badge: 'Ontario Anti-Theft',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/faraday-pouch.webp',
    fallbackIcon: 'lock',
  },
  'fast-usbc-pd-car-charger': {
    slug: 'fast-usbc-pd-car-charger',
    title: '65W Fast Charger',
    modelSlug: 'universal',
    models: ['universal'],
    searchQuery: 'flush fit 65W dual USB C car charger',
    searchKeywordsCA: 'flush fit 65W dual USB C car charger',
    searchKeywordsUS: 'flush fit 65W dual USB C car charger',
    category: 'Charging',
    compatibility: 'Universal 12V Socket',
    description: 'Ultra-fast dual phone charging.',
    whyBuy: 'High-speed 65W dual USB-C Power Delivery metal car charger engineered for flush 12V console fitment.',
    badge: 'Delivery Day 1',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/fast-usbc-charger.webp',
    fallbackIcon: 'zap',
  },
  'fast-usb-c-car-charger': {
    slug: 'fast-usb-c-car-charger',
    title: '65W Fast Charger',
    searchQuery: '65W dual USB-C PD metal car charger flush',
    searchKeywordsCA: '65W dual USB-C PD metal car charger flush',
    searchKeywordsUS: '65W dual USB-C PD metal car charger flush',
    category: 'Tech & Security',
    compatibility: 'Universal 12V Socket',
    description: 'Ultra-fast dual phone charging.',
    whyBuy: 'High-speed 65W dual USB-C Power Delivery metal car charger engineered for flush 12V console fitment.',
    badge: 'Delivery Day 1',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/fast-usbc-charger.webp',
    fallbackIcon: 'zap',
  },

  // ==========================================
  // Day-1 Replacement Gear & Warranty Defense
  // ==========================================
  'spigen-toyota-screen-protector': {
    id: 'spigen-toyota-screen-protector',
    slug: 'spigen-toyota-screen-protector',
    proxySlug: 'spigen-screen-protector',
    title: 'Screen Protector',
    brand: 'Spigen',
    modelSlug: 'universal',
    models: ['universal'],
    category: 'Display Protection',
    searchQuery: 'Spigen tempered glass screen protector Toyota multimedia',
    searchKeywordsCA: 'Spigen tempered glass screen protector Toyota multimedia',
    searchKeywordsUS: 'Spigen tempered glass screen protector Toyota multimedia',
    amazonFallbackQuery: 'Spigen tempered glass screen protector toyota',
    destinationUrl: '/out/spigen-screen-protector',
    description: 'Stops fingerprints and glare.',
    whyBuy: 'Physical alternative to dealer interior/screen replacement warranties. Shields against scratches, micro-fractures, and fingerprint oil accumulation.',
    badge: 'Day-1 Essential',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/spigen-screen-protector.webp',
    fallbackIcon: 'layout-grid',
    buttonLabel: 'Search Amazon ↗',
    savingsCad: '$2,800+ vs. OEM screen replacement',
  },
  'spigen-screen-protector': {
    id: 'spigen-screen-protector',
    slug: 'spigen-screen-protector',
    proxySlug: 'spigen-screen-protector',
    title: 'Screen Protector',
    brand: 'Spigen',
    modelSlug: 'universal',
    models: ['universal'],
    category: 'Display Protection',
    searchQuery: 'Spigen tempered glass screen protector Toyota multimedia',
    searchKeywordsCA: 'Spigen tempered glass screen protector Toyota multimedia',
    searchKeywordsUS: 'Spigen tempered glass screen protector Toyota multimedia',
    amazonFallbackQuery: 'Spigen tempered glass screen protector toyota',
    destinationUrl: '/out/spigen-screen-protector',
    description: 'Stops fingerprints and glare.',
    whyBuy: 'Physical alternative to dealer interior/screen replacement warranties. Shields against scratches, micro-fractures, and fingerprint oil accumulation.',
    badge: 'Day-1 Essential',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/spigen-screen-protector.webp',
    fallbackIcon: 'layout-grid',
    buttonLabel: 'Search Amazon ↗',
    savingsCad: '$2,800+ vs. OEM screen replacement',
  },
  'faraday-key-fob-pouch': {
    id: 'faraday-key-fob-pouch',
    slug: 'faraday-key-fob-pouch',
    proxySlug: 'faraday-key-pouch',
    title: 'Faraday Key Pouch',
    brand: 'Defender Guard',
    category: 'Theft & Security',
    searchQuery: 'Faraday pouch for car keys signal blocker 2-pack',
    searchKeywordsCA: 'Faraday pouch for car keys signal blocker 2-pack',
    searchKeywordsUS: 'Faraday pouch for car keys signal blocker 2-pack',
    destinationUrl: '/out/faraday-key-pouch',
    description: 'Blocks keyless relay theft.',
    whyBuy: 'Inexpensive defense against driveway relay theft and key cloning, saving $600–$1,200 vs dealer tracking, etching, and theft recovery packages.',
    badge: 'Anti-Theft Guard',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/faraday-pouch.webp',
    fallbackIcon: 'lock',
    buttonLabel: 'Search Amazon ↗',
    savingsCad: '$600–$1,200 vs. dealer etching',
  },
  'faraday-key-pouch': {
    id: 'faraday-key-pouch',
    slug: 'faraday-key-pouch',
    proxySlug: 'faraday-key-pouch',
    title: 'Faraday Key Pouch',
    brand: 'Defender Guard',
    category: 'Theft & Security',
    searchQuery: 'Faraday pouch for car keys signal blocker 2-pack',
    searchKeywordsCA: 'Faraday pouch for car keys signal blocker 2-pack',
    searchKeywordsUS: 'Faraday pouch for car keys signal blocker 2-pack',
    destinationUrl: '/out/faraday-key-pouch',
    description: 'Blocks keyless relay theft.',
    whyBuy: 'Inexpensive defense against driveway relay theft and key cloning, saving $600–$1,200 vs dealer tracking, etching, and theft recovery packages.',
    badge: 'Anti-Theft Guard',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/faraday-pouch.webp',
    fallbackIcon: 'lock',
    buttonLabel: 'Search Amazon ↗',
    savingsCad: '$600–$1,200 vs. dealer etching',
  },
  'advanced-wheel-locks': {
    id: 'advanced-wheel-locks',
    slug: 'advanced-wheel-locks',
    proxySlug: 'advanced-wheel-locks',
    title: 'Advanced Wheel Locks (Free-Spinning Collar Lug Locks)',
    brand: 'Advanced Wheel Locks',
    modelSlug: 'rav4',
    models: ['rav4', 'rav4-hybrid', 'rav4-prime', 'highlander', 'grand-highlander'],
    category: 'Security & Protection',
    searchQuery: 'Advanced Wheel Locks free spinning lug nuts Toyota M12x1.5',
    searchKeywordsCA: 'Advanced Wheel Locks free spinning lug nuts Toyota M12x1.5',
    searchKeywordsUS: 'Advanced Wheel Locks free spinning lug nuts Toyota M12x1.5',
    amazonFallbackQuery: 'wheel lock anti theft free spinning collar M12x1.5',
    destinationUrl: '/out/advanced-wheel-locks',
    compatibility: 'RAV4 (18" & 20" Alloy Wheels), Highlander, Grand Highlander (M12x1.5)',
    fitment: 'M12x1.5 Conical Seat',
    description: 'Conical, free-spinning collar wheel locks engineered to defeat extractor sockets and hammer-on removal tools.',
    whyBuy: 'Unlike standard dealership wheel locks that rely on common, easily defeated key patterns, free-spinning conical collars rotate freely when attacked with a forced socket or vise grip.',
    badge: 'Wheel Theft Defense',
    isDeliveryDayEssential: true,
    fallbackIcon: 'lock',
    buttonLabel: 'Search Amazon ↗',
    savingsCad: '$2,500+ vs. stolen alloy wheel & tire set',
  },
  'fanttik-cordless-tire-inflator': {
    id: 'fanttik-cordless-tire-inflator',
    slug: 'fanttik-cordless-tire-inflator',
    proxySlug: 'portable-tire-inflator',
    title: 'Cordless Tire Inflator',
    brand: 'Fanttik',
    modelSlug: 'universal',
    models: ['universal'],
    category: 'Winter Prep',
    searchQuery: 'portable cordless tire inflator auto shutoff 150 PSI',
    searchKeywordsCA: 'portable cordless tire inflator auto shutoff 150 PSI',
    searchKeywordsUS: 'portable cordless tire inflator auto shutoff 150 PSI',
    destinationUrl: '/out/portable-tire-inflator',
    description: 'Auto-stop 150 PSI air pump.',
    whyBuy: 'Self-insure against slow leaks, seasonal temperature pressure drops, and road hazard punctures without dealer tire & wheel warranty markups.',
    badge: 'Roadside Essential',
    isDeliveryDayEssential: true,
    isWinterPrepEssential: true,
    imageUrl: '/assets/gear/noco-gb40-jump-pack.webp',
    fallbackIcon: 'gauge',
    buttonLabel: 'Search Amazon ↗',
    savingsCad: '$1,200+ vs. dealer tire & wheel plans',
  },
  'portable-tire-inflator': {
    id: 'portable-tire-inflator',
    slug: 'portable-tire-inflator',
    proxySlug: 'portable-tire-inflator',
    title: 'Cordless Tire Inflator',
    brand: 'Fanttik',
    modelSlug: 'universal',
    models: ['universal'],
    category: 'Winter Prep',
    searchQuery: 'portable cordless tire inflator auto shutoff 150 PSI',
    searchKeywordsCA: 'portable cordless tire inflator auto shutoff 150 PSI',
    searchKeywordsUS: 'portable cordless tire inflator auto shutoff 150 PSI',
    destinationUrl: '/out/portable-tire-inflator',
    description: 'Auto-stop 150 PSI air pump.',
    whyBuy: 'Self-insure against slow leaks, seasonal temperature pressure drops, and road hazard punctures without dealer tire & wheel warranty markups.',
    badge: 'Roadside Essential',
    isDeliveryDayEssential: true,
    isWinterPrepEssential: true,
    imageUrl: '/assets/gear/noco-gb40-jump-pack.webp',
    fallbackIcon: 'gauge',
    buttonLabel: 'Search Amazon ↗',
    savingsCad: '$1,200+ vs. dealer tire & wheel plans',
  },

  // ==========================================
  // RAV4 Cabin Ergonomics & Road-Trip Relief
  // ==========================================
  'rav4-padded-armrest-cover': {
    slug: 'rav4-padded-armrest-cover',
    title: 'Custom-Fit Padded Center Console Armrest Cover',
    searchQuery: 'Toyota RAV4 2019-2026 center console armrest cover cushion pad',
    searchKeywordsCA: 'Toyota RAV4 2019-2026 center console armrest cover cushion pad',
    searchKeywordsUS: 'Toyota RAV4 2019-2026 center console armrest cover cushion pad',
    category: 'Comfort & Ergonomics',
    compatibility: 'Toyota RAV4 (2019–2026) All Trims (LE, XLE, SE, XSE, Limited, Woodland, Trail)',
    description: 'Memory-foam padded leatherette armrest cover that adds extra elbow cushioning on highway drives and grippy, no-scratch protection against dog paws and claws.',
    whyBuy: 'Provides extra elbow cushioning on long highway drives while offering grippy, no-scratch protection against dog paws and claws when pets lean or stand on the center console.',
    badge: 'Long-Drive & Pet Pick',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/armrest-cover.webp',
    fallbackIcon: 'layers',
  },
  'rav4-interior-pocket-liners': {
    slug: 'rav4-interior-pocket-liners',
    title: 'Custom-Fit RAV4 Interior Pocket, Cup Holder & Door Liners (Set)',
    searchQuery: '2019 2026 Toyota RAV4 custom fit cup holder door pocket console liners',
    searchKeywordsCA: '2019 2026 Toyota RAV4 custom fit cup holder door pocket console liners',
    searchKeywordsUS: '2019 2026 Toyota RAV4 custom fit cup holder door pocket console liners',
    category: 'Cabin Organization',
    compatibility: 'Toyota RAV4 (2019–2026) All Trims (LE, XLE, SE, XSE, Limited, Woodland, Prime)',
    fitment: '2019–2026 RAV4 Custom Fit',
    description: 'Custom-molded non-slip rubber liners for RAV4 door pockets, cup holders, and center console trays.',
    whyBuy: 'Stops keys, coins, and bottles from rattling in the hard plastic door pockets, cup holders, and center console trays while making coffee spills easy to pull out and rinse.',
    badge: 'Rattle-Free Cabin',
    isDeliveryDayEssential: true,
    fallbackIcon: 'layers',
  },
  'rav4-door-pocket-trash-bin': {
    slug: 'rav4-door-pocket-trash-bin',
    title: 'Front Door-Pocket Mini Car Trash Bins (2-Pack)',
    searchQuery: 'slim car door pocket mini trash can with lid 2 pack',
    searchKeywordsCA: 'slim car door pocket mini trash can with lid 2 pack',
    searchKeywordsUS: 'slim car door pocket mini trash can with lid 2 pack',
    category: 'Cabin Organization',
    compatibility: 'Toyota RAV4 (2019–2026) Front Door Bottle Slots & Universal Door Pockets',
    fitment: 'Front Door Bottle Slot Fit',
    description: 'Slim spring-lid mini trash bins sized to drop cleanly into RAV4 front door bottle slots.',
    whyBuy: 'Sized to drop cleanly into the RAV4’s front door bottle slots with a spring-loaded lid—keeps receipts, wrappers, and tissues contained without sacrificing cup holders or floor space.',
    badge: 'Clutter Control',
    isDeliveryDayEssential: true,
    fallbackIcon: 'package',
  },
  'rav4-rear-trash-can': {
    slug: 'rav4-rear-trash-can',
    title: 'Custom-Molded Rear Center Console Trash Can (2026–2027 RAV4)',
    searchQuery: '2026 Toyota RAV4 rear center console trash can',
    searchKeywordsCA: '2026 Toyota RAV4 rear center console trash can',
    searchKeywordsUS: '2026 Toyota RAV4 rear center console trash can',
    category: 'Interior Organization',
    compatibility: 'Toyota RAV4 (2026–2027 All Trims)',
    fitment: '2026+ Rear Console Floor Fit',
    description: 'Waterproof silicone bin with a magnetic mount and flip lid that tucks neatly onto the rear floorboard directly under the rear A/C vents and USB charging ports without sliding around.',
    whyBuy: 'Contoured specifically for the 2026+ RAV4 rear console floor area beneath the vents and charging ports (vs. door-pocket mini bins for 2019–2025 models).',
    badge: '2026+ Fit',
    isDeliveryDayEssential: true,
    fallbackIcon: 'package',
  },
  'rav4-glove-box-light': {
    slug: 'rav4-glove-box-light',
    title: 'Mini USB-Rechargeable Magnetic LED Glove Box Light',
    searchQuery: 'mini USB rechargeable magnetic LED glove box light car',
    searchKeywordsCA: 'mini USB rechargeable magnetic LED glove box light car',
    searchKeywordsUS: 'mini USB rechargeable magnetic LED glove box light car',
    category: 'Interior Lighting',
    compatibility: 'Toyota RAV4 Gas, Hybrid & PHEV (2019–2026 All Trims)',
    fitment: 'Zero-Wiring Magnetic Mount',
    description: 'Solves the missing factory glove box light on RAV4 Hybrid & PHEV trims in 30 seconds. Stick the included metal plate to the upper inside of the glove box, snap on the touch or motion-sensor LED, and pop it off to USB-recharge every few months.',
    whyBuy: 'Requires zero trim removal or wiring splices and works across all 2019–2026 RAV4 Gas, Hybrid, and PHEV trims.',
    badge: 'Zero-Wiring Fix',
    isDeliveryDayEssential: true,
    fallbackIcon: 'zap',
  },
  'rav4-custom-windshield-sunshade': {
    slug: 'rav4-custom-windshield-sunshade',
    title: 'Custom-Fit RAV4 Windshield Sunshade',
    searchQuery: 'Toyota RAV4 custom fit foldable windshield sun shade',
    searchKeywordsCA: 'Toyota RAV4 custom fit foldable windshield sun shade',
    searchKeywordsUS: 'Toyota RAV4 custom fit foldable windshield sun shade',
    category: 'Interior Protection',
    compatibility: 'Toyota RAV4 (2019–2026) with TSS Rearview Sensor Housing',
    fitment: 'Custom Windshield & Sensor Cutout',
    description: 'Precision-cut foldable reflective sunshade tailored to the RAV4 windshield and rearview sensor housing.',
    whyBuy: 'Precision-cut to hug the RAV4 windshield and rearview sensor housing, blocking UV heat from baking the dash and large 10.5" / 12.3" infotainment touchscreen.',
    badge: 'UV & Screen Shield',
    isDeliveryDayEssential: true,
    fallbackIcon: 'shield',
  },
  'lateral-console-knee-cushion': {
    slug: 'lateral-console-knee-cushion',
    title: 'Console Knee Pad',
    searchQuery: 'car center console knee cushion pad',
    searchKeywordsCA: 'car center console knee cushion pad',
    searchKeywordsUS: 'car center console knee cushion pad',
    category: 'Comfort & Ergonomics',
    compatibility: 'Universal Toyota Center Console Tunnel (Driver Knee Contact Area)',
    description: 'Stops right knee soreness.',
    whyBuy: 'Ergonomic leather knee rest providing cushioned contact against the hard center console transmission tunnel.',
    badge: 'Road Trip Essential',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/knee-cushion.webp',
    fallbackIcon: 'layers',
  },

  // ==========================================
  // Dashcams / FitcamX (Fit-Sensitive Generation Bounds)
  // ==========================================
  'fitcamx-rav4': {
    slug: 'fitcamx-rav4',
    title: 'Integrated Dash Cam',
    description: 'Stealth OEM mirror-tap recording.',
    searchQuery: 'Fitcamx 4K dash cam Toyota RAV4',
    searchKeywordsCA: 'Fitcamx 4K dash cam Toyota RAV4',
    searchKeywordsUS: 'Fitcamx 4K dash cam Toyota RAV4',
    amazonFallbackQuery: 'Fitcamx 4k dash cam toyota',
    category: 'Tech & Security',
    compatibility: 'RAV4 Gen 5 TSS 2.0 / 2.5 Shroud (2019-2026)',
    whyBuy: 'Discrete OEM look tapping into rearview mirror power with zero dangling cables. Verified for Gen 5 (2019-2026).',
    imageUrl: '/assets/gear/fitcamx-rav4.webp',
    fallbackIcon: 'camera',
    badge: 'Direct Fit',
    isDeliveryDayEssential: true,
  },
  'fitcamx-sienna': {
    slug: 'fitcamx-sienna',
    title: 'Integrated Dash Cam',
    description: 'Stealth OEM mirror-tap recording.',
    searchQuery: 'Fitcamx dash cam Toyota Sienna OEM 4K',
    searchKeywordsCA: 'Fitcamx dash cam Toyota Sienna OEM 4K',
    searchKeywordsUS: 'Fitcamx dash cam Toyota Sienna OEM 4K',
    category: 'Tech & Security',
    compatibility: 'Sienna Gen 4 TSS 2.0 / 2.5 Shroud (2021-2026)',
    whyBuy: 'Seamless mirror tap installation protecting family trips without cluttering windshield glass.',
    badge: 'Direct Fit',
    isDeliveryDayEssential: true,
  },
  'fitcamx-highlander': {
    slug: 'fitcamx-highlander',
    title: 'Integrated Dash Cam',
    description: 'Stealth OEM mirror-tap recording.',
    modelSlug: 'highlander',
    models: ['highlander', 'highlander-hybrid', 'highlander-hev'],
    searchQuery: 'Fitcamx 4K dash cam Toyota Highlander 2020-2026',
    searchKeywordsCA: 'Fitcamx 4K dash cam Toyota Highlander 2020-2026',
    searchKeywordsUS: 'Fitcamx 4K dash cam Toyota Highlander 2020-2026',
    category: 'Tech & Security',
    compatibility: 'Toyota Highlander XU70 TSS 2.5+ / 3.0 (2020-2027)',
    whyBuy: 'Custom molded mirror housing integrating 4K recording under the TSS rearview mirror shroud with zero wire splicing.',
    badge: 'Direct Fit',
    isDeliveryDayEssential: true,
  },
  'fitcamx-grand-highlander': {
    slug: 'fitcamx-grand-highlander',
    title: 'Integrated Dash Cam',
    description: 'Stealth OEM mirror-tap recording.',
    searchQuery: 'Fitcamx dash cam Toyota Grand Highlander OEM 4K',
    searchKeywordsCA: 'Fitcamx dash cam Toyota Grand Highlander OEM 4K',
    searchKeywordsUS: 'Fitcamx dash cam Toyota Grand Highlander OEM 4K',
    category: 'Tech & Security',
    compatibility: 'Grand Highlander Gen 1 TSS 3.0 Shroud (2024-2026)',
    whyBuy: 'Custom molded mirror housing integrating 4K recording under the digital/standard mirror bracket.',
    badge: 'Direct Fit',
    isDeliveryDayEssential: true,
  },
  'fitcamx-land-cruiser': {
    slug: 'fitcamx-land-cruiser',
    title: 'Integrated Dash Cam',
    description: 'Stealth OEM mirror-tap recording.',
    searchKeywordsCA: 'fitcamx 4k dash cam land cruiser 2024-2025',
    searchKeywordsUS: 'fitcamx 4k dash cam land cruiser 2024-2025',
    compatibility: 'Land Cruiser 250-Series TSS 3.0 Mirror Cover (2024-2025)',
    whyBuy: 'Rugged plug-and-play harness designed for the 250-Series off-road cockpit.',
      isDeliveryDayEssential: true,
  },
  'fitcamx-prius': {
    slug: 'fitcamx-prius',
    title: 'Integrated Dash Cam',
    description: 'Stealth OEM mirror-tap recording.',
    searchKeywordsCA: 'fitcamx 4k dash cam prius 2023-2025',
    searchKeywordsUS: 'fitcamx 4k dash cam prius 2023-2025',
    compatibility: 'Gen 5 Prius & Prius Prime TSS 3.0 (2023-2025)',
    whyBuy: 'Factory-integrated mirror replacement for sleek Gen 5 Prius windshield aerodynamics.',
      isDeliveryDayEssential: true,
  },

  // ==========================================
  // Screen Protectors (Separated & Model-Specific)
  // ==========================================
  'screen-protector-highlander': {
    slug: 'screen-protector-highlander',
    title: 'Screen Protector',
    description: 'Stops fingerprints and glare.',
    modelSlug: 'highlander',
    models: ['highlander', 'highlander-hybrid', 'highlander-hev'],
    searchQuery: 'Spigen tempered glass screen protector Toyota Highlander 12.3',
    searchKeywordsCA: 'Spigen tempered glass screen protector Toyota Highlander 12.3',
    searchKeywordsUS: 'Spigen tempered glass screen protector Toyota Highlander 12.3',
    category: 'Display Care',
    compatibility: 'Toyota Highlander XU70 12.3-inch / 8-inch Touchscreen (2020-2027)',
    whyBuy: '9H tempered glass prevents fingerprint oil buildup and micro-scratches on the central multimedia display.',
    badge: 'Direct Fit',
    isDeliveryDayEssential: true,
  },
  'screen-protector-grand-highlander': {
    slug: 'screen-protector-grand-highlander',
    title: 'Screen Protector',
    description: 'Stops fingerprints and glare.',
    searchQuery: 'Toyota Grand Highlander 12.3-inch screen protector tempered glass',
    searchKeywordsCA: 'Toyota Grand Highlander 12.3-inch screen protector tempered glass',
    searchKeywordsUS: 'Toyota Grand Highlander 12.3-inch screen protector tempered glass',
    category: 'Display Care',
    compatibility: '12.3-inch Grand Highlander Touchscreen (2024-2026)',
    whyBuy: 'Prevents fingerprint oil buildup and eliminates harsh reflections across wide cabin glass.',
    badge: 'Direct Fit',
    isDeliveryDayEssential: true,
  },
  'screen-protector-rav4': {
    slug: 'screen-protector-rav4',
    title: 'Screen Protector',
    description: 'Stops fingerprints and glare.',
    searchQuery: 'Spigen screen protector Toyota RAV4 tempered glass',
    searchKeywordsCA: 'Spigen screen protector Toyota RAV4 tempered glass',
    searchKeywordsUS: 'Spigen screen protector Toyota RAV4 tempered glass',
    category: 'Display Care',
    compatibility: 'Toyota RAV4 10.5-inch & 12.3-inch Multimedia Displays (2019-2026)',
    whyBuy: 'Spigen GlasTR EZ FIT 9H tempered glass repels fingerprint smudges and cuts daytime glare.',
    badge: 'Direct Fit',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/spigen-screen-protector.webp',
    fallbackIcon: 'layout-grid',
  },
  'screen-protector-corolla-cross': {
    slug: 'screen-protector-corolla-cross',
    title: 'Screen Protector',
    description: 'Stops fingerprints and glare.',
    searchKeywordsCA: 'Toyota Corolla Cross 2022-2025 screen protector 8 inch tempered glass',
    searchKeywordsUS: 'Toyota Corolla Cross 2022-2025 screen protector 8 inch tempered glass',
    compatibility: '8.0-inch Corolla Cross Touchscreen (2022-2025)',
    whyBuy: 'Precision cut for Corolla Cross 8-inch display bezels; avoids edge lifting.',
      isDeliveryDayEssential: true,
  },
  'screen-protector-sienna': {
    slug: 'screen-protector-sienna',
    title: 'Screen Protector',
    description: 'Stops fingerprints and glare.',
    searchKeywordsCA: 'toyota sienna 2021-2025 screen protector tempered glass',
    searchKeywordsUS: 'toyota sienna 2021-2025 screen protector tempered glass',
    compatibility: '9-inch & 12.3-inch Sienna Infotainment (2021-2025)',
    whyBuy: 'Cuts blinding glare from panoramic glass and protects against finger smudges.',
      isDeliveryDayEssential: true,
  },
  'screen-protector-land-cruiser': {
    slug: 'screen-protector-land-cruiser',
    title: 'Screen Protector',
    description: 'Stops fingerprints and glare.',
    searchKeywordsCA: 'land cruiser 250 2024-2025 screen protector 12.3 inch tempered glass',
    searchKeywordsUS: 'land cruiser 250 2024-2025 screen protector 12.3 inch tempered glass',
    compatibility: '12.3-inch Touchscreen (2024-2025 Land Cruiser 1958 & First Edition)',
      isDeliveryDayEssential: true,
  },
  'prius-screen-protector': {
    slug: 'prius-screen-protector',
    title: 'Screen Protector',
    description: 'Stops fingerprints and glare.',
    searchKeywordsCA: 'toyota prius 2023-2025 screen protector 12.3 inch tempered glass',
    searchKeywordsUS: 'toyota prius 2023-2025 screen protector 12.3 inch tempered glass',
    compatibility: '8-inch & 12.3-inch Gen 5 Displays (2023-2025)',
      isDeliveryDayEssential: true,
  },

  // ==========================================
  // Console Organizers (Generation Bounds 2019-2025)
  // ==========================================
  'console-tray-rav4': {
    slug: 'console-tray-rav4',
    title: 'Console Organizer',
    description: 'Dual-tier armrest storage divider.',
    searchQuery: 'Toyota RAV4 center console organizer tray 2019-2026',
    searchKeywordsCA: 'Toyota RAV4 center console organizer tray 2019-2026',
    searchKeywordsUS: 'Toyota RAV4 center console organizer tray 2019-2026',
    category: 'Interior Organization',
    compatibility: 'RAV4 Gen 5 LE, XLE, SE, XSE, Limited, Woodland (2019-2026)',
    whyBuy: 'Converts cavernous empty armrest bin into two accessible tiers with coin slot and USB pass-through.',
    badge: 'Direct Fit',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/console-tray-organizer.webp',
    fallbackIcon: 'layout-grid',
  },
  'console-tray-sienna': {
    slug: 'console-tray-sienna',
    title: 'Console Organizer',
    description: 'Dual-tier armrest storage divider.',
    searchQuery: 'Toyota Sienna center console organizer tray 2021-2026',
    searchKeywordsCA: 'Toyota Sienna center console organizer tray 2021-2026',
    searchKeywordsUS: 'Toyota Sienna center console organizer tray 2021-2026',
    category: 'Interior Organization',
    compatibility: 'Sienna Gen 4 LE, XLE, XSE, Limited, Platinum (2021-2026)',
    whyBuy: 'Tames the deep center bridge cubby and upper armrest cavity with non-slip rubber inserts.',
    badge: 'Direct Fit',
    isDeliveryDayEssential: true,
  },
  'console-tray-highlander': {
    slug: 'console-tray-highlander',
    title: 'Console Organizer',
    description: 'Dual-tier armrest storage divider.',
    modelSlug: 'highlander',
    models: ['highlander', 'highlander-hybrid', 'highlander-hev'],
    searchQuery: 'Toyota Highlander 2020-2027 center console organizer tray',
    searchKeywordsCA: 'Toyota Highlander 2020-2027 center console organizer tray',
    searchKeywordsUS: 'Toyota Highlander 2020-2027 center console organizer tray',
    category: 'Interior Organization',
    compatibility: 'Toyota Highlander XU70 L, LE, XLE, Limited, Platinum (2020-2027)',
    whyBuy: 'Drop-in two-tier organizer tailored for the standard Highlander XU70 roll-top center console bin.',
    badge: 'Direct Fit',
    isDeliveryDayEssential: true,
  },
  'console-tray-grand-highlander': {
    slug: 'console-tray-grand-highlander',
    title: 'Console Organizer',
    description: 'Dual-tier armrest storage divider.',
    searchQuery: 'Toyota Grand Highlander center console organizer tray',
    searchKeywordsCA: 'Toyota Grand Highlander center console organizer tray',
    searchKeywordsUS: 'Toyota Grand Highlander center console organizer tray',
    category: 'Interior Organization',
    compatibility: 'Grand Highlander XLE, Limited, Platinum (2024-2026)',
    whyBuy: 'Adds modular organization for keys, wallets, and pens above the oversized bottom bin.',
    badge: 'Direct Fit',
    isDeliveryDayEssential: true,
  },
  'console-tray-land-cruiser': {
    slug: 'console-tray-land-cruiser',
    title: 'Console Organizer',
    description: 'Dual-tier armrest storage divider.',
    searchKeywordsCA: 'land cruiser 2024-2025 center console organizer tray',
    searchKeywordsUS: 'land cruiser 2024-2025 center console organizer tray',
    compatibility: 'Land Cruiser 250-Series with/without Cool Box (2024-2025)',
      isDeliveryDayEssential: true,
  },
  'prius-console-organizer': {
    slug: 'prius-console-organizer',
    title: 'Console Organizer',
    description: 'Dual-tier armrest storage divider.',
    searchQuery: 'Toyota Prius 2023-2026 center console organizer tray',
    searchKeywordsCA: 'Toyota Prius 2023-2026 center console organizer tray',
    searchKeywordsUS: 'Toyota Prius 2023-2026 center console organizer tray',
    category: 'Interior Organization',
    compatibility: 'Gen 5 Prius & Prius Prime (2023-2026)',
    whyBuy: 'Precision molded drop-in organizer tailored for the 5th-gen Prius center armrest.',
    badge: 'Direct Fit',
    isDeliveryDayEssential: true,
  },
  'prius-console-tray': {
    slug: 'prius-console-tray',
    title: 'Console Organizer',
    description: 'Dual-tier armrest storage divider.',
    searchQuery: 'Toyota Prius 2023-2026 center console organizer tray',
    searchKeywordsCA: 'Toyota Prius 2023-2026 center console organizer tray',
    searchKeywordsUS: 'Toyota Prius 2023-2026 center console organizer tray',
    category: 'Interior Organization',
    compatibility: 'Gen 5 Prius & Prius Prime (2023-2026)',
    whyBuy: 'Precision molded drop-in organizer tailored for the 5th-gen Prius center armrest.',
    badge: 'Direct Fit',
    isDeliveryDayEssential: true,
  },

  // ==========================================
  // Floor Mats (Separated Sienna & Grand Highlander)
  // ==========================================
  'high-wall-floor-liners-rav4': {
    slug: 'high-wall-floor-liners-rav4',
    title: 'All-Weather Liners',
    description: 'Laser-fit spill and slush protection.',
    searchQuery: 'TuxMat Toyota RAV4 custom all weather floor mats',
    searchKeywordsCA: 'TuxMat Toyota RAV4 custom all weather floor mats',
    searchKeywordsUS: 'TuxMat Toyota RAV4 custom all weather floor mats',
    amazonFallbackQuery: 'TuxMat all weather floor liners toyota',
    category: 'Floor Protection',
    compatibility: 'RAV4 Gen 5 Hybrid & Prime (2019-2026)',
    whyBuy: 'Maximum high-wall laser-measured coverage containing snow, salt, mud, and water spills.',
    badge: 'Direct Fit',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/tuxmat-floor-liners.webp',
    fallbackIcon: 'layers',
  },
  'sienna-cup-holder-swigzy': {
    slug: 'sienna-cup-holder-swigzy',
    title: 'Swigzy Offset Car Cup Holder Expander',
    brand: 'Swigzy',
    category: 'Cabin Organization',
    destinationType: 'amazon',
    destinationUrl: '/out/sienna-cup-holder-swigzy',
    badge: 'Best Overall ? Offset Base',
    priceTier: '$$ (Premium)',
    searchQuery: 'Swigzy car cup holder expander offset base',
    searchKeywordsCA: 'Swigzy car cup holder expander offset base',
    searchKeywordsUS: 'Swigzy car cup holder expander offset base',
    diagramVariant: 'swigzy-offset',
    imageSrc: undefined,
    modelSlug: 'sienna',
    models: ['sienna', 'sienna-hybrid'],
    compatibility: 'Toyota Sienna (2021?2027)',
    fitment: 'Sienna 4th-Gen Console Fit',
    description: 'Off-center twist-lock cup holder expander for 32?40 oz bottles with silicone grip tabs.',
    buttonLabel: 'Check Price on Amazon ?',
  },
  'sienna-cup-holder-seven-sparta': {
    slug: 'sienna-cup-holder-seven-sparta',
    title: 'SEVEN SPARTA Offset Car Cup Holder Expander',
    brand: 'SEVEN SPARTA',
    category: 'Cabin Organization',
    destinationType: 'amazon',
    destinationUrl: '/out/sienna-cup-holder-seven-sparta',
    badge: 'Best Value ? Mug Handle Slot',
    priceTier: '$ (Mid-Range)',
    searchQuery: 'Seven Sparta car cup holder expander offset base',
    searchKeywordsCA: 'Seven Sparta car cup holder expander offset base',
    searchKeywordsUS: 'Seven Sparta car cup holder expander offset base',
    diagramVariant: 'seven-sparta-handle',
    imageSrc: undefined,
    modelSlug: 'sienna',
    models: ['sienna', 'sienna-hybrid'],
    compatibility: 'Toyota Sienna (2021?2027)',
    fitment: 'Sienna 4th-Gen Console Fit',
    description: 'Offset twist-lock base shifting 1 inch sideways with U-shaped mug handle cutout.',
    buttonLabel: 'Check Price on Amazon ?',
  },
  'sienna-cup-holder-etsy-3d': {
    slug: 'sienna-cup-holder-etsy-3d',
    title: 'Custom 3D-Printed 2021-2026 Sienna Cup Holder Insert (PETG)',
    brand: 'Custom PETG',
    category: 'Cabin Organization',
    destinationType: 'direct_partner',
    directUrl: 'https://www.etsy.com/market/toyota_sienna_cup_holder',
    destinationUrl: '/out/sienna-cup-holder-etsy-3d',
    badge: 'Custom Direct Fit ? No Twist Lock',
    priceTier: '$ (Custom)',
    searchQuery: '2021-2026 Toyota Sienna cup holder insert',
    searchKeywordsCA: '2021-2026 Toyota Sienna cup holder insert',
    searchKeywordsUS: '2021-2026 Toyota Sienna cup holder insert',
    diagramVariant: 'etsy-petg-custom',
    imageSrc: undefined,
    modelSlug: 'sienna',
    models: ['sienna', 'sienna-hybrid'],
    compatibility: 'Toyota Sienna (2021?2026)',
    fitment: 'Sienna Custom Drop-In',
    description: 'Flush, tapered PETG drop-in insert molded for the factory Sienna console recess.',
    buttonLabel: 'Browse on Etsy ?',
  },
  'sienna-cup-holder-amazon-basics': {
    slug: 'sienna-cup-holder-amazon-basics',
    title: 'Amazon Basics Adjustable Car Cup Holder Expander',
    brand: 'Amazon Basics',
    category: 'Cabin Organization',
    destinationType: 'amazon',
    destinationUrl: '/out/sienna-cup-holder-amazon-basics',
    badge: 'Budget Pick ? Single Bottle',
    priceTier: '$ (Budget)',
    searchQuery: 'Amazon Basics car cup holder expander adjustable base',
    searchKeywordsCA: 'Amazon Basics car cup holder expander adjustable base',
    searchKeywordsUS: 'Amazon Basics car cup holder expander adjustable base',
    diagramVariant: 'amazon-basics-centered',
    imageSrc: undefined,
    modelSlug: 'sienna',
    models: ['sienna', 'sienna-hybrid'],
    compatibility: 'Toyota Sienna (2021?2027)',
    fitment: 'Sienna Single-Slot Fit',
    description: 'Straight centered twist-lock expander for single-bottle setups.',
    buttonLabel: 'Check Price on Amazon ?',
  },
  'sienna-all-weather-liners': {
    slug: 'sienna-all-weather-liners',
    title: 'All-Weather Liners',
    description: 'Laser-fit spill and slush protection.',
    searchQuery: 'Toyota Sienna 2021-2026 all weather floor mats liners 7 8 passenger',
    searchKeywordsCA: 'Toyota Sienna 2021-2026 all weather floor mats liners 7 8 passenger',
    searchKeywordsUS: 'Toyota Sienna 2021-2026 all weather floor mats liners 7 8 passenger',
    category: 'Protection',
    compatibility: 'Toyota Sienna 7-Passenger & 8-Passenger (2021-2026)',
    whyBuy: 'Maximized spill containment along sliding Super Long Slide tracks and cargo trunk well.',
    badge: 'Direct Fit',
    isDeliveryDayEssential: true,
  },
  'sienna': {
    slug: 'sienna-all-weather-liners',
    title: 'All-Weather Liners',
    description: 'Laser-fit spill and slush protection.',
    searchKeywordsCA: 'Toyota Sienna 2021-2026 all weather floor mats liners 7 8 passenger',
    searchKeywordsUS: 'Toyota Sienna 2021-2026 all weather floor mats liners 7 8 passenger',
    compatibility: 'Toyota Sienna 7-Passenger & 8-Passenger (2021-2026)',
    whyBuy: 'Maximized spill containment along sliding Super Long Slide tracks and cargo trunk well.',
  },
  'sienna-hybrid': {
    slug: 'sienna-all-weather-liners',
    title: 'All-Weather Liners',
    description: 'Laser-fit spill and slush protection.',
    searchKeywordsCA: 'Toyota Sienna 2021-2026 all weather floor mats liners 7 8 passenger',
    searchKeywordsUS: 'Toyota Sienna 2021-2026 all weather floor mats liners 7 8 passenger',
    compatibility: 'Toyota Sienna 7-Passenger & 8-Passenger (2021-2026)',
    whyBuy: 'Maximized spill containment along sliding Super Long Slide tracks and cargo trunk well.',
  },
  'rav4': {
    slug: 'high-wall-floor-liners-rav4',
    title: 'All-Weather Liners',
    description: 'Laser-fit spill and slush protection.',
    searchKeywordsCA: 'TuxMat Toyota RAV4 custom all weather floor mats',
    searchKeywordsUS: 'TuxMat Toyota RAV4 custom all weather floor mats',
    compatibility: 'RAV4 Gen 5 Hybrid & Prime (2019-2026)',
  },
  'grand-highlander-all-weather-liners': {
    slug: 'grand-highlander-all-weather-liners',
    title: 'All-Weather Liners',
    description: 'Laser-fit spill and slush protection.',
    searchQuery: 'Toyota Grand Highlander all weather floor mats liners',
    searchKeywordsCA: 'Toyota Grand Highlander all weather floor mats liners',
    searchKeywordsUS: 'Toyota Grand Highlander all weather floor mats liners',
    category: 'Protection',
    compatibility: 'Toyota Grand Highlander Captain & Bench (2024-2026)',
    whyBuy: 'Precision laser-scanned edge protection covering all 3 passenger rows and cargo area.',
    badge: 'Direct Fit',
    isDeliveryDayEssential: true,
  },
  '3-row-all-weather-liners': {
    slug: '3-row-all-weather-liners',
    title: 'All-Weather Liners',
    description: 'Laser-fit spill and slush protection.',
    searchQuery: 'Toyota Sienna all weather floor mats 2021-2026',
    searchKeywordsCA: 'Toyota Sienna all weather floor mats 2021-2026',
    searchKeywordsUS: 'Toyota Sienna all weather floor mats 2021-2026',
    category: 'Protection',
    compatibility: '3-Row Toyota Family Vehicles (Sienna & Grand Highlander)',
    badge: 'Direct Fit',
      isDeliveryDayEssential: true,
  },
  'prius-all-weather-liners': {
    slug: 'prius-all-weather-liners',
    title: 'All-Weather Liners',
    description: 'Laser-fit spill and slush protection.',
    searchKeywordsCA: 'toyota prius 2023-2025 all weather floor mats cargo liner',
    searchKeywordsUS: 'toyota prius 2023-2025 all weather floor mats cargo liner',
    compatibility: 'Prius & Prius Prime Gen 5 (2023-2025)',
      isDeliveryDayEssential: true,
  },

  // ==========================================
  // Roof Crossbars (Model Years Bound)
  // ==========================================
  'roof-rack-crossbars-rav4': {
    slug: 'roof-rack-crossbars-rav4',
    title: 'Roof Crossbars',
    fitment: 'RAV4 (LE, XLE, XSE, Limited 2019-2026)',
    description: 'Lockable factory channel crossbars.',
    searchQuery: 'Toyota RAV4 roof rack crossbars lockable 2019-2026',
    searchKeywordsCA: 'Toyota RAV4 roof rack crossbars lockable 2019-2026',
    searchKeywordsUS: 'Toyota RAV4 roof rack crossbars lockable 2019-2026',
    compatibility: 'RAV4 (LE, XLE, XSE, Limited 2019-2026)',
    whyBuy: 'Aerodynamic lockable aluminum crossbars supporting up to 165 lbs. Fits flush into factory roof ditch channels.',
    buttonLabel: 'View on Amazon ↗',
    badge: 'Recommended',
  },
  'roof-rack-crossbars-grand-highlander': {
    slug: 'roof-rack-crossbars-grand-highlander',
    title: 'Roof Crossbars',
    description: 'Lockable factory channel crossbars.',
    searchKeywordsCA: 'toyota grand highlander 2024-2025 roof rack crossbars',
    searchKeywordsUS: 'toyota grand highlander 2024-2025 roof rack crossbars',
    compatibility: 'Grand Highlander Factory Roof Rail Mounts (2024-2025)',
  },
  'roof-rack-crossbars-corolla-cross': {
    slug: 'roof-rack-crossbars-corolla-cross',
    title: 'Roof Crossbars',
    description: 'Lockable factory channel crossbars.',
    searchKeywordsCA: 'toyota corolla cross 2022-2025 roof rack crossbars',
    searchKeywordsUS: 'toyota corolla cross 2022-2025 roof rack crossbars',
    compatibility: 'Corolla Cross with Raised Roof Rails (2022-2025)',
  },

  // ==========================================
  // Split 12-Pin & 16-Pin Mirror Adapter Harnesses
  // ==========================================
  'dongar-12pin-type-a': {
    slug: 'dongar-12pin-type-a',
    title: '12-Pin Mirror Tap / Dash Cam Power Adapter (Type A - 12-Pin Connector)',
    searchKeywordsCA: 'toyota 12 pin dash cam mirror adapter harness',
    searchKeywordsUS: 'toyota 12 pin dash cam mirror adapter harness',
    compatibility: '12-Pin Connector — Verify mirror plug before ordering. Pin count alone does not establish compatibility across all trims.',
    whyBuy: 'Powers dash cams from the 12-pin rearview mirror connector with zero wire splicing. Please confirm your vehicle mirror connector matches 12 pins before ordering.',
    badge: 'Pro Tip',
  },
  'dongar-12pin': {
    slug: 'dongar-12pin',
    title: '12-Pin Mirror Tap / Dash Cam Power Adapter (Type A - 12-Pin Connector)',
    searchKeywordsCA: 'toyota 12 pin dash cam mirror adapter harness',
    searchKeywordsUS: 'toyota 12 pin dash cam mirror adapter harness',
    compatibility: '12-Pin Connector — Please confirm your vehicle mirror connector matches 12 pins before ordering.',
    whyBuy: 'Powers dash cams cleanly from the 12-pin mirror plug with zero wire splicing.',
  },
  'dongar-16pin-type-b': {
    slug: 'dongar-16pin-type-b',
    title: '16-Pin Mirror Tap / Dash Cam Power Adapter (Type B - 16-Pin Connector)',
    searchKeywordsCA: 'toyota 16 pin dash cam mirror adapter harness',
    searchKeywordsUS: 'toyota 16 pin dash cam mirror adapter harness',
    compatibility: '16-Pin Connector — Digital rearview mirror trims. Verify connector pinout and plug shape before ordering.',
    whyBuy: 'Powers dash cams directly from the 16-pin digital mirror harness (commonly found on Limited / Platinum trims). Please check your mirror connector pin count and plug shape before ordering.',
    badge: 'Pro Tip',
  },
  'dongar-16pin': {
    slug: 'dongar-16pin',
    title: '16-Pin Mirror Tap / Dash Cam Power Adapter (Type B - 16-Pin Connector)',
    searchKeywordsCA: 'toyota 16 pin dash cam mirror adapter harness',
    searchKeywordsUS: 'toyota 16 pin dash cam mirror adapter harness',
    compatibility: '16-Pin Connector — Digital rearview mirror trims. Verify connector before ordering.',
    whyBuy: 'Powers dash cams directly from the 16-pin digital mirror harness.',
  },
  'dongar-12pin-type-b': {
    slug: 'dongar-12pin-type-b',
    title: '12-Pin / 16-Pin Mirror Tap Dash Cam Power Harness',
    searchKeywordsCA: 'toyota 12 pin dash cam mirror adapter harness',
    searchKeywordsUS: 'toyota 12 pin dash cam mirror adapter harness',
    compatibility: 'Check mirror harness pin count (12-Pin or 16-Pin) before ordering.',
  },
  'dongar-10pin-type-a': {
    slug: 'dongar-10pin-type-a',
    title: '10-Pin Type A TSS Mirror Harness Adapter',
    searchKeywordsCA: 'Dongar 10-pin type A mirror dash cam adapter',
    searchKeywordsUS: 'Dongar 10-pin type A mirror dash cam adapter',
    compatibility: '10-Pin Toyota Safety Sense Mirror Plugs. Verify pin count before ordering.',
  },

  // ==========================================
  // Verified Dual-Market Direct Link (NOCO GB40)
  // ==========================================
  'noco-gb40-jump-pack': {
    id: 'noco-gb40-jump-pack',
    slug: 'noco-gb40-jump-pack',
    title: '12V Jump Starter',
    brand: 'NOCO',
    modelSlug: 'universal',
    models: ['universal'],
    category: 'Emergency & Winter',
    description: 'Compact 1000A winter jump pack.',
    asin: 'B015TKUPIC',
    asin_ca: 'B015TKUPIC',
    asin_us: 'B015TKUPIC',
    searchQuery: 'NOCO Boost GB40 12V lithium jump starter',
    searchKeywordsCA: 'NOCO Boost GB40 12V lithium jump starter',
    searchKeywordsUS: 'NOCO Boost GB40 12V lithium jump starter',
    compatibility: 'Universal 12V Auxiliary Battery Jump Starting (HEV / PHEV / Gas)',
    whyBuy: 'Prevents getting stranded when the 12V auxiliary battery discharges under hybrid sleep drain.',
    badge: 'Essential',
    isDeliveryDayEssential: true,
    isWinterPrepEssential: true,
    defaultPriorityWeight: 12,
    imageUrl: '/assets/gear/noco-gb40-jump-pack.webp',
    fallbackIcon: 'battery',
  },
  'wireless-carplay-adapter': {
    id: 'wireless-carplay-adapter',
    slug: 'wireless-carplay-adapter',
    title: 'Wireless CarPlay Adapter',
    brand: 'CarlinKit / Auto',
    modelSlug: 'universal',
    models: ['universal'],
    category: 'Tech & Connectivity',
    description: 'Instant wireless CarPlay & Android Auto.',
    searchQuery: 'wireless carplay android auto adapter toyota',
    searchKeywordsCA: 'wireless carplay android auto adapter toyota',
    searchKeywordsUS: 'wireless carplay android auto adapter toyota',
    compatibility: 'Universal Toyota Wired CarPlay / Android Auto Systems',
    whyBuy: 'Converts wired factory CarPlay and Android Auto to automatic wireless connection on startup.',
    badge: 'Cabin Tech',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/wireless-carplay-adapter.webp',
    fallbackIcon: 'wifi',
  },

  // ==========================================
  // Vehicle-Specific Shared Accessories
  // ==========================================
  'hybrid-battery-filter-mesh': {
    id: 'hybrid-battery-filter-mesh',
    slug: 'hybrid-battery-filter-mesh',
    proxySlug: 'hybrid-battery-filter-mesh',
    title: 'Hybrid Battery Intake Pre-Filter Mesh',
    category: 'Fluids & OEM Filters',
    searchQuery: 'Toyota RAV4 2019-2025 hybrid battery intake filter mesh G92DH-42010',
    searchKeywordsCA: 'Toyota RAV4 2019-2025 hybrid battery intake filter mesh G92DH-42010',
    searchKeywordsUS: 'Toyota RAV4 2019-2025 hybrid battery intake filter mesh G92DH-42010',
    destinationUrl: '/out/hybrid-battery-filter-mesh',
    compatibility: 'Toyota Hybrid Battery Air Intake Grille',
    description: 'Blocks pet fur and lint from choking the hybrid battery cooling fan.',
    whyBuy: 'Blocks pet fur and debris from choking the battery cooling fan and triggering high-voltage fault codes.',
    badge: 'Recommended',
    fallbackIcon: 'shield',
    buttonLabel: 'Search on Amazon ↗',
  },
  'door-sill-scuff-guards': {
    slug: 'door-sill-scuff-guards',
    title: 'Stainless Steel / ABS Door Sill Scuff Guards',
    searchKeywordsCA: 'Toyota RAV4 2019-2025 door sill protector scuff plate',
    searchKeywordsUS: 'Toyota RAV4 2019-2025 door sill protector scuff plate',
    compatibility: 'Front & Rear Door Sill Thresholds',
    whyBuy: 'Prevents boot gouges and paint chipping when stepping into the cabin.',
  },
  'silicone-key-fob-cover': {
    slug: 'silicone-key-fob-cover',
    title: 'Protective Silicone Smart Key Fob Cover',
    searchKeywordsCA: 'Toyota RAV4 silicone key fob cover',
    searchKeywordsUS: 'Toyota RAV4 silicone key fob cover',
    compatibility: 'Toyota Smart Key Transponder',
    whyBuy: 'Protects expensive smart proximity key shells against drops and water damage.',
  },
  'key-fob-cover': {
    slug: 'key-fob-cover',
    title: 'Protective Silicone Smart Key Fob Cover',
    searchKeywordsCA: 'Toyota RAV4 silicone key fob cover',
    searchKeywordsUS: 'Toyota RAV4 silicone key fob cover',
    compatibility: 'Toyota Smart Key Transponder',
  },

  // ==========================================
  // Prius Guide Catalog Items (Standardized toyotawaits-20 on CA)
  // ==========================================
  'prius-mud-flaps': {
    slug: 'prius-mud-flaps',
    title: 'Mud Flaps',
    description: 'Protects lower rocker panels.',
    searchKeywordsCA: '2023-2025 prius mud flaps splash guards',
    searchKeywordsUS: '2023-2025 prius mud flaps splash guards',
    compatibility: 'Gen 5 Prius & Prius Prime (2023-2025)',
  },
  'prius-bumper-protector': {
    slug: 'prius-bumper-protector',
    title: 'Textured Rear Bumper Sill Protector Guard (Prius 2023-2025)',
    searchKeywordsCA: 'gen 5 prius 2023-2025 rear bumper protector sill',
    searchKeywordsUS: 'gen 5 prius 2023-2025 rear bumper protector sill',
    compatibility: 'Gen 5 Prius & Prius Prime (2023-2025)',
  },
  'prius-prime-portable-charger': {
    slug: 'prius-prime-portable-charger',
    title: 'Home EV Charger',
    description: 'Fast Level 2 home charging.',
    searchKeywordsCA: 'portable level 2 ev charger 16a 14-50 5-15 j1772',
    searchKeywordsUS: 'portable level 2 ev charger 16a 14-50 5-15 j1772',
    compatibility: 'J1772 PHEV / EV Charging (Prius Prime & RAV4 Prime)',
  },

  // ==========================================
  // Other Catalog Items
  // ==========================================
  'j1772-charger-lock': {
    slug: 'j1772-charger-lock',
    title: 'J1772 Public EV Charging Port Combination Lock Ring',
    searchQuery: 'J1772 charger lock ring anti-theft',
    searchKeywordsCA: 'J1772 charger lock ring anti-theft',
    searchKeywordsUS: 'J1772 charger lock ring anti-theft',
    category: 'Charging & Power',
    compatibility: 'Toyota RAV4 Prime / Plug-in Hybrid & Prius Prime (J1772)',
    whyBuy: 'Prevents passersby or other EV drivers from unplugging your vehicle at public Level 2 stations.',
    badge: 'PHEV Essential',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/j1772-lock-ring.webp',
    fallbackIcon: 'lock',
    buttonLabel: 'View on Amazon ↗',
    videoUrl: 'https://www.youtube.com/shorts/8MQgYRKKmos',
    guideVideoUrl: 'https://www.youtube.com/shorts/8MQgYRKKmos',
    videoLabel: 'Watch Video Guide',
    youtubeVideoId: '8MQgYRKKmos',
    youtubeId: '8MQgYRKKmos',
    videoTitle: 'J1772 Charger Lock Guide',
  },
  'custom-fit-all-weather-floor-mats-corolla-cross': {
    slug: 'custom-fit-all-weather-floor-mats-corolla-cross',
    title: 'All-Weather Liners',
    description: 'Laser-fit spill and slush protection.',
    searchKeywordsCA: 'Toyota Corolla Cross 2022-2025 all weather floor mats liners',
    searchKeywordsUS: 'Toyota Corolla Cross 2022-2025 all weather floor mats liners',
      isDeliveryDayEssential: true,
  },
  'corolla-cross-all-weather-liners': {
    slug: 'corolla-cross-all-weather-liners',
    title: 'All-Weather Liners',
    description: 'Laser-fit spill and slush protection.',
    searchKeywordsCA: 'Toyota Corolla Cross 2022-2025 all weather floor mats liners',
    searchKeywordsUS: 'Toyota Corolla Cross 2022-2025 all weather floor mats liners',
      isDeliveryDayEssential: true,
  },
  'magnetic-door-anchor-windshield-frost-guard': {
    id: 'magnetic-door-anchor-windshield-frost-guard',
    slug: 'magnetic-door-anchor-windshield-frost-guard',
    title: 'Windshield Cover',
    category: 'Winter Snow & Ice Defense',
    badge: 'Sub-zero glass protection',
    description: 'Sub-zero glass frost shield.',
    whyBuy:
      'Multi-layer ice barrier with anti-theft door flap anchors that shields glass and wiper blades from freezing rain and heavy snow.',
    searchQuery: 'windshield snow cover magnetic door flaps frost ice',
    searchKeywordsCA: 'windshield snow cover magnetic door flaps frost ice',
    searchKeywordsUS: 'windshield snow cover magnetic door flaps frost ice',
    isWinterPrepEssential: true,
    defaultPriorityWeight: 5,
    imageUrl: '/assets/gear/ceramic-interior-protection.webp',
    fallbackIcon: 'shield',
  },
  'windshield-frost-guard': {
    slug: 'windshield-frost-guard',
    title: 'Windshield Cover',
    badge: 'Sub-zero glass protection',
    description: 'Sub-zero glass frost shield.',
    whyBuy:
      'Multi-layer ice barrier with anti-theft door flap anchors that shields glass and wiper blades from freezing rain and heavy snow.',
    searchQuery: 'windshield snow cover magnetic door flaps frost ice',
    searchKeywordsCA: 'windshield snow cover magnetic door flaps frost ice',
    searchKeywordsUS: 'windshield snow cover magnetic door flaps frost ice',
  },
  'fitcamx-corolla': {
    slug: 'fitcamx-corolla',
    title: 'Integrated Dash Cam',
    searchQuery: 'Fitcamx dash cam Toyota Corolla Hatchback 2020-2026 OEM 4K',
    searchKeywordsCA: 'Fitcamx dash cam Toyota Corolla Hatchback 2020-2026 OEM 4K',
    searchKeywordsUS: 'Fitcamx dash cam Toyota Corolla Hatchback 2020-2026 OEM 4K',
    compatibility: 'Corolla E210 Hatchback & Sedan TSS 2.0 / 3.0 (2020–2026)',
    badge: 'Plug & Play 4K Camera',
    description: 'Stealth OEM mirror-tap recording.',
    whyBuy: 'Clean factory-look dashcam drawing power directly from the TSS rearview mirror harness without exposed wires.',
    isDeliveryDayEssential: true,
  },
  'fitcamx-corolla-hatchback': {
    slug: 'fitcamx-corolla-hatchback',
    title: 'Integrated Dash Cam',
    searchQuery: 'Fitcamx dash cam Toyota Corolla Hatchback 2020-2026 OEM 4K',
    searchKeywordsCA: 'Fitcamx dash cam Toyota Corolla Hatchback 2020-2026 OEM 4K',
    searchKeywordsUS: 'Fitcamx dash cam Toyota Corolla Hatchback 2020-2026 OEM 4K',
    compatibility: 'Corolla E210 Hatchback TSS 2.0 / 3.0 (2020–2026)',
    badge: 'Plug & Play 4K Camera',
    description: 'Stealth OEM mirror-tap recording.',
    whyBuy: 'Clean factory-look dashcam drawing power directly from the TSS rearview mirror harness without exposed wires.',
    isDeliveryDayEssential: true,
  },
  'fitcamx-corolla-cross': {
    slug: 'fitcamx-corolla-cross',
    title: 'Integrated Dash Cam',
    description: 'Stealth OEM mirror-tap recording.',
    searchKeywordsCA: 'fitcamx 4k dash cam toyota corolla cross',
    searchKeywordsUS: 'fitcamx 4k dash cam toyota corolla cross',
    compatibility: 'Corolla Cross TSS 3.0 Mirror Shroud (2022–2026)',
    whyBuy: 'Discrete factory appearance with 4K recording for Canadian road salt, commute, and parking lot protection.',
    isDeliveryDayEssential: true,
  },
  'corolla-all-weather-liners': {
    slug: 'corolla-all-weather-liners',
    title: 'All-Weather Liners',
    searchQuery: 'Toyota Corolla Hatchback custom all weather floor mats liners',
    searchKeywordsCA: 'Toyota Corolla Hatchback custom all weather floor mats liners',
    searchKeywordsUS: 'Toyota Corolla Hatchback custom all weather floor mats liners',
    compatibility: 'Corolla Hatchback & Sedan E210 (2020–2026)',
    description: 'Laser-fit spill and slush protection.',
    whyBuy: 'High-wall TPE waterproof liners engineered for Corolla Hatchback floor wells and retention clips.',
    isDeliveryDayEssential: true,
  },
  'corolla-hatchback-all-weather-liners': {
    slug: 'corolla-hatchback-all-weather-liners',
    title: 'All-Weather Liners',
    searchQuery: 'Toyota Corolla Hatchback custom all weather floor mats liners',
    searchKeywordsCA: 'Toyota Corolla Hatchback custom all weather floor mats liners',
    searchKeywordsUS: 'Toyota Corolla Hatchback custom all weather floor mats liners',
    compatibility: 'Corolla Hatchback E210 (2020–2026)',
    description: 'Laser-fit spill and slush protection.',
    whyBuy: 'High-wall TPE waterproof liners engineered for Corolla Hatchback floor wells and retention clips.',
    isDeliveryDayEssential: true,
  },
  'corolla-cross-cargo-liner': {
    slug: 'corolla-cross-cargo-liner',
    title: 'Corolla Cross All-Weather Cargo Trunk Liner (FWD / AWD)',
    searchKeywordsCA: 'Toyota Corolla Cross cargo trunk liner mat',
    searchKeywordsUS: 'Toyota Corolla Cross cargo trunk liner mat',
    compatibility: 'Corolla Cross FWD & AWD (2022–2026)',
    whyBuy: 'Heavy-duty non-slip cargo protection engineered for both AWD raised spare floor and flat FWD deck.',
  },
  'wireless-carplay-adapter-corolla': {
    slug: 'wireless-carplay-adapter-corolla',
    title: 'Wireless CarPlay & Android Auto Adapter',
    category: 'tech',
    fallbackIcon: 'smartphone',
    description: 'Compact wireless adapter eliminating USB cables by bridging wireless Apple CarPlay and Android Auto upon cabin startup.',
    whyBuy: 'Compact wireless adapter eliminating USB cables by bridging wireless Apple CarPlay and Android Auto upon cabin startup.',
    badge: 'Cord-free smartphone link',
    searchQuery: 'wireless carplay android auto adapter toyota corolla cross',
    searchKeywordsCA: 'wireless carplay android auto adapter toyota corolla cross',
    searchKeywordsUS: 'wireless carplay android auto adapter toyota corolla cross',
    compatibility: 'Toyota Audio Multimedia 8-inch & 10.5-inch systems',
  },
  'corolla-cross-wireless-carplay': {
    slug: 'corolla-cross-wireless-carplay',
    title: 'Wireless CarPlay & Android Auto Adapter',
    category: 'tech',
    fallbackIcon: 'smartphone',
    description: 'Compact wireless adapter eliminating USB cables by bridging wireless Apple CarPlay and Android Auto upon cabin startup.',
    whyBuy: 'Compact wireless adapter eliminating USB cables by bridging wireless Apple CarPlay and Android Auto upon cabin startup.',
    badge: 'Cord-free smartphone link',
    searchQuery: 'wireless carplay android auto adapter toyota corolla cross',
    searchKeywordsCA: 'wireless carplay android auto adapter toyota corolla cross',
    searchKeywordsUS: 'wireless carplay android auto adapter toyota corolla cross',
    compatibility: 'Toyota Audio Multimedia 8-inch & 10.5-inch systems',
  },
  'corolla-console-organizer': {
    slug: 'corolla-console-organizer',
    title: 'Console Organizer',
    description: 'Dual-tier armrest storage divider.',
    whyBuy: 'Dual-tier organizer tray dividing the deep armrest compartment with coin and cable slots.',
    badge: 'Dual-tier storage divider',
    fallbackIcon: 'layout-grid',
    searchQuery: 'Toyota Corolla Hatchback center console organizer tray 2020-2026',
    searchKeywordsCA: 'Toyota Corolla Hatchback center console organizer tray 2020-2026',
    searchKeywordsUS: 'Toyota Corolla Hatchback center console organizer tray 2020-2026',
    compatibility: 'Corolla E210 Sedan & Hatch (2020–2026)',
    isDeliveryDayEssential: true,
  },
  'console-tray-corolla-hatchback': {
    slug: 'console-tray-corolla-hatchback',
    title: 'Console Organizer',
    description: 'Dual-tier armrest storage divider.',
    whyBuy: 'Dual-tier organizer tray dividing the deep armrest compartment with coin and cable slots.',
    badge: 'Dual-tier storage divider',
    fallbackIcon: 'layout-grid',
    searchQuery: 'Toyota Corolla Hatchback center console organizer tray 2020-2026',
    searchKeywordsCA: 'Toyota Corolla Hatchback center console organizer tray 2020-2026',
    searchKeywordsUS: 'Toyota Corolla Hatchback center console organizer tray 2020-2026',
    compatibility: 'Corolla E210 Hatchback (2020–2026)',
    isDeliveryDayEssential: true,
  },
  'corolla-cross-console-organizer': {
    slug: 'corolla-cross-console-organizer',
    title: 'Console Organizer',
    description: 'Dual-tier armrest storage divider.',
    searchKeywordsCA: 'toyota corolla cross center console organizer tray',
    searchKeywordsUS: 'toyota corolla cross center console organizer tray',
    compatibility: 'Corolla Cross (2022–2026)',
    whyBuy: 'Drop-in dual-tier storage organizer for sunglasses, coins, and keys.',
      isDeliveryDayEssential: true,
  },
  'corolla-screen-protector': {
    slug: 'corolla-screen-protector',
    title: 'Screen Protector',
    description: 'Stops fingerprints and glare.',
    searchKeywordsCA: 'toyota corolla screen protector tempered glass 8-inch 10.5-inch',
    searchKeywordsUS: 'toyota corolla screen protector tempered glass 8-inch 10.5-inch',
    compatibility: 'Corolla & Corolla Cross 8" and 10.5" Touchscreens',
    whyBuy: 'Scratch-resistant 9H glass with oleophobic coating that repels fingerprints and cuts daytime glare.',
      isDeliveryDayEssential: true,
  },
  'corolla-custom-sunshade': {
    slug: 'corolla-custom-sunshade',
    title: 'Windshield Sunshade',
    description: 'Reflective cabin heat shield.',
    whyBuy: 'Reflective cabin heat shield.',
    badge: 'UV heat barrier',
    fallbackIcon: 'shield',
    searchQuery: 'Toyota Corolla custom fit windshield sunshade 2020-2026',
    searchKeywordsCA: 'Toyota Corolla custom fit windshield sunshade 2020-2026',
    searchKeywordsUS: 'Toyota Corolla custom fit windshield sunshade 2020-2026',
    compatibility: 'Corolla E210 & Corolla Cross',
    isDeliveryDayEssential: true,
  },
  'corolla-windshield-sunshade': {
    slug: 'corolla-custom-sunshade',
    title: 'Windshield Sunshade',
    description: 'Reflective cabin heat shield.',
    whyBuy: 'Reflective cabin heat shield.',
    badge: 'UV heat barrier',
    fallbackIcon: 'shield',
    searchQuery: 'Toyota Corolla custom fit windshield sunshade 2020-2026',
    searchKeywordsCA: 'Toyota Corolla custom fit windshield sunshade 2020-2026',
    searchKeywordsUS: 'Toyota Corolla custom fit windshield sunshade 2020-2026',
    compatibility: 'Corolla E210 & Corolla Cross',
    isDeliveryDayEssential: true,
  },
  'corolla-window-visors': {
    slug: 'corolla-window-visors',
    title: 'Window Deflectors',
    description: 'Fresh air rain protection.',
    whyBuy: 'Fresh air rain protection.',
    badge: 'Fresh air rain deflectors',
    fallbackIcon: 'shield',
    searchQuery: 'Toyota Corolla window visors rain guards 2020-2026',
    searchKeywordsCA: 'Toyota Corolla window visors rain guards 2020-2026',
    searchKeywordsUS: 'Toyota Corolla window visors rain guards 2020-2026',
    compatibility: 'Corolla Sedan & Hatchback (2020–2026)',
  },
  'corolla-window-deflectors': {
    slug: 'corolla-window-visors',
    title: 'Window Deflectors',
    description: 'Fresh air rain protection.',
    whyBuy: 'Fresh air rain protection.',
    badge: 'Fresh air rain deflectors',
    fallbackIcon: 'shield',
    searchQuery: 'Toyota Corolla window visors rain guards 2020-2026',
    searchKeywordsCA: 'Toyota Corolla window visors rain guards 2020-2026',
    searchKeywordsUS: 'Toyota Corolla window visors rain guards 2020-2026',
    compatibility: 'Corolla Sedan & Hatchback (2020–2026)',
  },
  'corolla-sedan-mud-flaps': {
    slug: 'corolla-sedan-mud-flaps',
    title: 'Mud Flaps',
    description: 'Protects lower rocker panels.',
    whyBuy: 'Protects rocker panels cleanly.',
    badge: 'Winter salt & gravel armor',
    category: 'exterior_armor',
    fallbackIcon: 'shield',
    searchQuery: 'Toyota Corolla mud flaps splash guards 2020-2026',
    searchKeywordsCA: 'Toyota Corolla mud flaps splash guards 2020-2026',
    searchKeywordsUS: 'Toyota Corolla mud flaps splash guards 2020-2026',
    compatibility: 'Corolla Sedan & Hatchback (2020–2026)',
  },
  'corolla-splash-guards': {
    slug: 'corolla-sedan-mud-flaps',
    title: 'Mud Flaps',
    description: 'Protects lower rocker panels.',
    whyBuy: 'Protects rocker panels cleanly.',
    badge: 'Winter salt & gravel armor',
    category: 'exterior_armor',
    fallbackIcon: 'shield',
    searchQuery: 'Toyota Corolla mud flaps splash guards 2020-2026',
    searchKeywordsCA: 'Toyota Corolla mud flaps splash guards 2020-2026',
    searchKeywordsUS: 'Toyota Corolla mud flaps splash guards 2020-2026',
    compatibility: 'Corolla Sedan & Hatchback (2020–2026)',
  },
  'corolla-cross-mud-flaps': {
    slug: 'corolla-cross-mud-flaps',
    title: 'Mud Flaps',
    description: 'Protects lower rocker panels.',
    searchKeywordsCA: 'toyota corolla cross mud flaps splash guards',
    searchKeywordsUS: 'toyota corolla cross mud flaps splash guards',
    compatibility: 'Corolla Cross (2022–2026)',
    whyBuy: 'Contoured mud flaps shielding rocker cladding and lower painted doors from gravel blast.',
  },

  // ==========================================
  // RAV4 Stealth "OEM+" Audio Package
  // ==========================================
  'beatsonic-ena-3t3-amp': {
    id: 'beatsonic-ena-3t3-amp',
    slug: 'beatsonic-ena-3t3-amp',
    title: 'Beat-Sonic ENA-3T3 Plug-and-Play Micro Amplifier',
    brand: 'Beat-Sonic',
    category: 'Audio & Electronics',
    searchQuery: 'Beat-Sonic ENA-3T3 Toyota RAV4 amplifier',
    searchKeywordsCA: 'Beat-Sonic ENA-3T3 Toyota RAV4 amplifier',
    searchKeywordsUS: 'Beat-Sonic ENA-3T3 Toyota RAV4 amplifier',
    compatibility: '2019–2026 Toyota RAV4 (Non-JBL 8", 10.5", and 12.3" Multimedia Screens)',
    description:
      'Inline T-harness micro-amp (50W x 4 peak) that mounts behind the factory multimedia screen with zero wire splicing and a built-in RCA sub pre-out.',
    whyBuy:
      'Inline T-harness micro-amp (50W x 4 peak) that mounts behind the factory multimedia screen with zero wire splicing and a built-in RCA sub pre-out.',
    badge: 'Recommended',
    isDeliveryDayEssential: false,
    buttonLabel: 'Search Amazon ↗',
  },
  'kicker-ksc3504-dash-speakers': {
    id: 'kicker-ksc3504-dash-speakers',
    slug: 'kicker-ksc3504-dash-speakers',
    title: 'Kicker KSC3504 3.5" Coaxial Dash Speakers + Metra 72-8110 Harness',
    brand: 'Kicker',
    category: 'Audio & Electronics',
    searchQuery: 'Kicker KSC3504 3.5 speakers Metra 72-8110 Toyota',
    searchKeywordsCA: 'Kicker KSC3504 3.5 speakers Metra 72-8110 Toyota',
    searchKeywordsUS: 'Kicker KSC3504 3.5 speakers Metra 72-8110 Toyota',
    compatibility: '2019–2026 Toyota RAV4 Left & Right Dash Corners (Non-JBL)',
    description:
      '20-minute drop-in dash corner upgrade that lifts vocals and clears up muffled factory treble.',
    whyBuy:
      '20-minute drop-in dash corner upgrade that lifts vocals and clears up muffled factory treble.',
    badge: 'Recommended',
    isDeliveryDayEssential: false,
    buttonLabel: 'Search Amazon ↗',
  },
  'kicker-cs-65-door-speakers': {
    id: 'kicker-cs-65-door-speakers',
    slug: 'kicker-cs-65-door-speakers',
    title: 'Kicker CS Series 6.5" Door Speakers + Metra 82-8148 Brackets',
    brand: 'Kicker',
    category: 'Audio & Electronics',
    searchQuery: 'Kicker 46CSC654 6.5 speakers Metra 82-8148 Toyota RAV4',
    searchKeywordsCA: 'Kicker 46CSC654 6.5 speakers Metra 82-8148 Toyota RAV4',
    searchKeywordsUS: 'Kicker 46CSC654 6.5 speakers Metra 82-8148 Toyota RAV4',
    compatibility: '2019–2026 Toyota RAV4 Front & Rear Doors (Non-JBL)',
    description:
      'Replaces weak factory paper-cone door drivers for tighter mid-bass without rattling.',
    whyBuy:
      'Replaces weak factory paper-cone door drivers for tighter mid-bass without rattling.',
    badge: 'Recommended',
    isDeliveryDayEssential: false,
    buttonLabel: 'Search Amazon ↗',
  },
  'alpine-pwe-s800-subwoofer': {
    id: 'alpine-pwe-s800-subwoofer',
    slug: 'alpine-pwe-s800-subwoofer',
    title: 'Alpine PWE-S800 8" Compact Under-Seat Powered Subwoofer',
    brand: 'Alpine',
    category: 'Audio & Electronics',
    searchQuery: 'Alpine PWE-S800 compact powered subwoofer',
    searchKeywordsCA: 'Alpine PWE-S800 compact powered subwoofer',
    searchKeywordsUS: 'Alpine PWE-S800 compact powered subwoofer',
    compatibility: '2019–2026 Toyota RAV4 Under Front Passenger Seat (Hybrid Safe)',
    description:
      'Shallow cast-aluminum powered sub that fits under the front passenger seat, preserving 100% of rear cargo space.',
    whyBuy:
      'Shallow cast-aluminum powered sub that fits under the front passenger seat, preserving 100% of rear cargo space.',
    badge: 'Recommended',
    isDeliveryDayEssential: false,
    buttonLabel: 'Search Amazon ↗',
  },
  'beat-sonic-ena-3t3': {
    slug: 'beat-sonic-ena-3t3',
    title: 'Beat-Sonic ENA-3T3 Micro Power Amplifier Kit (RAV4 Non-JBL)',
    searchQuery: 'Beat-Sonic ENA-3T3 Toyota RAV4 amplifier',
    searchKeywordsCA: 'Beat-Sonic ENA-3T3 Toyota RAV4 amplifier',
    searchKeywordsUS: 'Beat-Sonic ENA-3T3 Toyota RAV4 amplifier',
    compatibility: '2019–2026 Toyota RAV4 (Non-JBL 8" and 10.5" Multimedia Screens)',
    description:
      'Inline T-harness micro-amp (50W x 4 peak) that mounts behind the factory multimedia screen with zero wire splicing and a built-in RCA sub pre-out.',
    whyBuy: 'Plug-and-play inline T-harness micro-amp boosting power without cutting wires or triggering hybrid battery drain codes. Dedicated RCA subwoofer pre-out.',
    badge: 'Recommended',
    isDeliveryDayEssential: false,
  },
  'alpine-pwe-s800': {
    slug: 'alpine-pwe-s800',
    title: 'Alpine PWE-S800 8" Compact Powered Subwoofer (Under-Seat)',
    searchQuery: 'Alpine PWE-S800 compact powered subwoofer',
    searchKeywordsCA: 'Alpine PWE-S800 compact powered subwoofer',
    searchKeywordsUS: 'Alpine PWE-S800 compact powered subwoofer',
    compatibility: 'Universal under-seat fitment (compatible with RAV4 hybrid battery clearances)',
    description:
      'Shallow cast-aluminum powered sub that fits under the front passenger seat, preserving 100% of rear cargo space.',
    whyBuy: '240W peak / 120W RMS shallow cast-aluminum sub fitting flat under front passenger seat. Preserves 100% trunk space.',
    badge: 'Recommended',
    isDeliveryDayEssential: false,
  },
  'alpine-pwe-s8': {
    slug: 'alpine-pwe-s8',
    title: 'Alpine PWE-S8 8" Compact Powered Subwoofer (Under-Seat)',
    searchKeywordsCA: 'Alpine PWE-S8 compact powered subwoofer',
    searchKeywordsUS: 'Alpine PWE-S8 compact powered subwoofer',
    compatibility: 'Universal under-seat fitment (compatible with RAV4 hybrid battery clearances)',
    whyBuy: '120W RMS shallow cast-aluminum sub fitting flat under front passenger seat.',
    badge: 'Recommended',
    isDeliveryDayEssential: false,
  },
  'dash-speakers-rav4': {
    slug: 'dash-speakers-rav4',
    title: 'Cerwin-Vega V3 3.5" / Kicker KSC350 Coaxial Dash Speakers',
    searchKeywordsCA: 'Kicker KSC350 3.5 coaxial speakers',
    searchKeywordsUS: 'Kicker KSC350 3.5 coaxial speakers',
    compatibility: '2019–2026 Toyota RAV4 Left & Right Dash Corners',
    whyBuy: 'Drop-in 3.5" coaxial upgrade replacing factory paper cones. Brings vocals up to ear level in 15 minutes.',
    badge: 'Recommended',
    isDeliveryDayEssential: false,
  },
  'metra-72-8110-harness': {
    slug: 'metra-72-8110-harness',
    title: 'Metra 72-8110 Toyota Speaker Harness Adapters (Pair)',
    searchKeywordsCA: 'Metra 72-8110 Toyota speaker harness',
    searchKeywordsUS: 'Metra 72-8110 Toyota speaker harness',
    compatibility: 'Toyota Dash Speaker Plugs',
    whyBuy: 'Plug-and-play adapter harness for clean, solder-free dash speaker installation.',
    isDeliveryDayEssential: false,
  },
  'kicker-cs-door-speakers-rav4': {
    slug: 'kicker-cs-door-speakers-rav4',
    title: 'Kicker CS Series 6.5" Door Speakers (Front & Rear Upgrade)',
    searchKeywordsCA: 'Kicker CS Series 6.5 inch speakers CSC65',
    searchKeywordsUS: 'Kicker CS Series 6.5 inch speakers CSC65',
    compatibility: '2019–2026 Toyota RAV4 Front & Rear Doors',
    whyBuy: 'Replaces weak factory paper cones with punchy mid-bass coaxial drivers.',
    badge: 'Recommended',
    isDeliveryDayEssential: false,
  },
  'metra-82-8148-brackets': {
    slug: 'metra-82-8148-brackets',
    title: 'Metra 82-8148 6.5" Toyota Door Speaker Mounting Brackets',
    searchKeywordsCA: 'Metra 82-8148 speaker mounting brackets Toyota',
    searchKeywordsUS: 'Metra 82-8148 speaker mounting brackets Toyota',
    compatibility: 'Toyota Front & Rear Door Speaker Cutouts',
    whyBuy: 'Precision bracket matching factory door rivet holes and sealing moisture barrier.',
    isDeliveryDayEssential: false,
  },
  'metra-72-8104-harness': {
    slug: 'metra-72-8104-harness',
    title: 'Metra 72-8104 Toyota Door Speaker Harness Leads (Pair)',
    searchKeywordsCA: 'Metra 72-8104 speaker wiring harness Toyota',
    searchKeywordsUS: 'Metra 72-8104 speaker wiring harness Toyota',
    compatibility: 'Toyota Door Speaker Harness Connectors',
    whyBuy: 'Solderless plug-and-play leads clicking into factory door speaker wiring.',
    isDeliveryDayEssential: false,
  },

  // ==========================================
  // Sequoia (3rd Gen XK80 2023-2026) Catalog Items
  // ==========================================
  'sequoia-all-weather-liners': {
    slug: 'sequoia-all-weather-liners',
    title: 'All-Weather Liners',
    description: 'Laser-fit spill and slush protection.',
    searchKeywordsCA: 'toyota sequoia 2023-2026 all weather floor mats liners 3 row',
    searchKeywordsUS: 'toyota sequoia 2023-2026 all weather floor mats liners 3 row',
    compatibility: '2023–2026 Toyota Sequoia (7- & 8-Passenger i-FORCE MAX)',
      isDeliveryDayEssential: true,
  },
  'sequoia-cargo-liner': {
    slug: 'sequoia-cargo-liner',
    title: 'Canvasback / OEM Split 3rd-Row Rear Cargo Liner & Shelf Mat (Sequoia)',
    searchKeywordsCA: 'toyota sequoia 2023-2026 cargo liner trunk mat hybrid battery',
    searchKeywordsUS: 'toyota sequoia 2023-2026 cargo liner trunk mat hybrid battery',
    compatibility: '2023–2026 Toyota Sequoia (Sliding 3rd-Row Cargo System)',
  },
  'sequoia-console-organizer': {
    slug: 'sequoia-console-organizer',
    title: 'Console Organizer',
    description: 'Dual-tier armrest storage divider.',
    searchKeywordsCA: 'toyota sequoia tundra center console organizer tray armrest',
    searchKeywordsUS: 'toyota sequoia tundra center console organizer tray armrest',
    compatibility: '2023–2026 Toyota Sequoia & 2022–2026 Tundra',
      isDeliveryDayEssential: true,
  },
  'sequoia-screen-protector': {
    slug: 'sequoia-screen-protector',
    title: 'Screen Protector',
    description: 'Stops fingerprints and glare.',
    searchKeywordsCA: 'toyota sequoia 14 inch screen protector tempered glass',
    searchKeywordsUS: 'toyota sequoia 14 inch screen protector tempered glass',
    compatibility: '2023–2026 Toyota Sequoia (14" Touchscreen)',
      isDeliveryDayEssential: true,
  },
  'sequoia-running-boards': {
    slug: 'sequoia-running-boards',
    title: 'Heavy-Duty Aluminum / Power Running Boards (Sequoia)',
    searchKeywordsCA: 'toyota sequoia 2023-2026 running boards side steps',
    searchKeywordsUS: 'toyota sequoia 2023-2026 running boards side steps',
    compatibility: '2023–2026 Toyota Sequoia (SR5, Limited, Platinum, TRD Pro, Capstone)',
  },
  'sequoia-trailer-brake-controller': {
    slug: 'sequoia-trailer-brake-controller',
    title: 'Curt / Redarc Tow-Pro Elite Electric Brake Controller & Harness (Sequoia)',
    searchKeywordsCA: 'toyota sequoia trailer brake controller harness curt redarc',
    searchKeywordsUS: 'toyota sequoia trailer brake controller harness curt redarc',
    compatibility: '2023–2026 Toyota Sequoia (9,000+ lb Tow Package)',
  },
  'sequoia-raptor-lights': {
    slug: 'sequoia-raptor-lights',
    title: 'Front TRD Heritage Grille Light Bar & Amber Marker Kit (Sequoia)',
    searchKeywordsCA: 'toyota sequoia 2023-2026 grille lights amber raptor led',
    searchKeywordsUS: 'toyota sequoia 2023-2026 grille lights amber raptor led',
    compatibility: '2023–2026 Toyota Sequoia (TRD Pro & Heritage Grille Conversion)',
  },
  'fitcamx-sequoia': {
    slug: 'fitcamx-sequoia',
    title: 'Integrated Dash Cam',
    description: 'Stealth OEM mirror-tap recording.',
    searchKeywordsCA: 'fitcamx 4k dash cam toyota sequoia 2023-2026',
    searchKeywordsUS: 'fitcamx 4k dash cam toyota sequoia 2023-2026',
    compatibility: '2023–2026 Toyota Sequoia (All Trims)',
      isDeliveryDayEssential: true,
  },
  'sequoia-leveling-kit': {
    slug: 'sequoia-leveling-kit',
    title: 'Westcott / Rough Country 3"/1" Preload Collar Leveling Lift (Sequoia)',
    searchKeywordsCA: 'toyota sequoia 2023-2026 leveling kit preload collar lift',
    searchKeywordsUS: 'toyota sequoia 2023-2026 leveling kit preload collar lift',
    compatibility: '2023–2026 Toyota Sequoia (3rd Gen XK80)',
  },
  'sequoia-rear-sway-bar': {
    slug: 'sequoia-rear-sway-bar',
    title: 'Heavy-Duty Rear Sway Bar & Towing Coils (Sequoia)',
    searchKeywordsCA: 'toyota sequoia rear sway bar heavy duty towing coil springs',
    searchKeywordsUS: 'toyota sequoia rear sway bar heavy duty towing coil springs',
    compatibility: '2023–2026 Toyota Sequoia (3rd Gen XK80)',
  },
  'sequoia-sound-deadening': {
    slug: 'sequoia-sound-deadening',
    title: 'Multi-Layer Butyl Sound Deadening (Kilmat 80 mil)',
    searchKeywordsCA: 'kilmat 80 mil car sound deadening mat butyl',
    searchKeywordsUS: 'kilmat 80 mil car sound deadening mat butyl',
    compatibility: 'Universal / 2023–2026 Toyota Sequoia',
  },
  'sequoia-cargo-drawers': {
    slug: 'sequoia-cargo-drawers',
    title: 'Rear Cargo Leveling Storage Shelf & Drawer System (Sequoia)',
    searchKeywordsCA: 'toyota sequoia rear cargo leveling drawer storage platform',
    searchKeywordsUS: 'toyota sequoia rear cargo leveling drawer storage platform',
    compatibility: '2023–2026 Toyota Sequoia (i-FORCE MAX Hybrid)',
  },

  // ==========================================
  // Corolla & Corolla Cross Mod Guide Slugs
  // ==========================================
  'corolla-strut-tower-brace': {
    slug: 'corolla-strut-tower-brace',
    title: 'Front Strut Tower Bar Brace (Corolla & Corolla Cross)',
    searchKeywordsCA: 'Toyota Corolla E210 front strut tower bar brace',
    searchKeywordsUS: 'Toyota Corolla E210 front strut tower bar brace',
    compatibility: '2020–2026 Toyota Corolla & 2022–2026 Corolla Cross',
  },
  'corolla-rear-sway-bar': {
    slug: 'corolla-rear-sway-bar',
    title: 'Upgraded Rear Sway Bar (Corolla & Corolla Cross AWD)',
    searchKeywordsCA: 'Toyota Corolla E210 2020-2026 rear sway bar upgrade',
    searchKeywordsUS: 'Toyota Corolla E210 2020-2026 rear sway bar upgrade',
    compatibility: '2020–2026 Toyota Corolla & Corolla Cross AWD',
  },
  'corolla-lowering-springs': {
    slug: 'corolla-lowering-springs',
    title: 'Performance Lowering Springs (RS-R Down / Eibach Pro-Kit)',
    searchKeywordsCA: 'RS-R Eibach lowering springs Toyota Corolla 2020-2026',
    searchKeywordsUS: 'RS-R Eibach lowering springs Toyota Corolla 2020-2026',
    compatibility: '2020–2026 Toyota Corolla & Corolla Cross',
  },
  'corolla-dash-speakers': {
    slug: 'corolla-dash-speakers',
    title: '3.5-Inch Coaxial Dash Speaker Upgrade & Toyota Harness (Corolla)',
    searchKeywordsCA: 'JBL Club 3412T Kicker KSC350 3.5 dash speakers Toyota Corolla',
    searchKeywordsUS: 'JBL Club 3412T Kicker KSC350 3.5 dash speakers Toyota Corolla',
    compatibility: '2020–2026 Toyota Corolla & 2022–2026 Corolla Cross (Non-JBL)',
  },
  'sound-deadening-mats': {
    slug: 'sound-deadening-mats',
    title: '80-Mil Butyl Sound Deadening Mats (Kilmat / Noico)',
    searchKeywordsCA: 'Kilmat 80 mil Noico car sound deadening mat butyl',
    searchKeywordsUS: 'Kilmat 80 mil Noico car sound deadening mat butyl',
    compatibility: 'Universal Automotive Acoustic Insulation',
  },
  'corolla-cold-air-intake': {
    slug: 'corolla-cold-air-intake',
    title: 'High-Flow Drop-In Air Filter & Cold Air Intake (Corolla 2.0L)',
    searchKeywordsCA: 'Toyota Corolla 2.0L M20A-FKS high flow air filter intake',
    searchKeywordsUS: 'Toyota Corolla 2.0L M20A-FKS high flow air filter intake',
    compatibility: '2020–2026 Toyota Corolla SE / XSE & Corolla Cross 2.0L',
  },
  'corolla-exhaust-system': {
    slug: 'corolla-exhaust-system',
    title: 'Stainless Steel Axle-Back / Cat-Back Exhaust (Corolla 2.0L)',
    searchKeywordsCA: 'Borla Remark axle back exhaust Toyota Corolla 2020-2026',
    searchKeywordsUS: 'Borla Remark axle back exhaust Toyota Corolla 2020-2026',
    compatibility: '2020–2026 Toyota Corolla SE / XSE & Hatchback',
  },

  // ==========================================
  // Towing & Trailer Hitches (Sienna & Multi-Model)
  // ==========================================
  'curt-13470-sienna-hitch': {
    slug: 'curt-13470-sienna-hitch',
    title: 'CURT 13470 Class 3 Trailer Hitch Receiver (Sienna 2021-2026)',
    searchQuery: 'CURT 13470 Class 3 Trailer Hitch Receiver Toyota Sienna',
    searchKeywordsCA: 'CURT 13470 Class 3 Trailer Hitch Receiver Toyota Sienna',
    searchKeywordsUS: 'CURT 13470 Class 3 Trailer Hitch Receiver Toyota Sienna',
    category: 'Towing & Cargo',
    compatibility: 'Toyota Sienna Gen 4 (2021-2026)',
    whyBuy: 'Direct bolt-on 2-inch receiver hitch supporting bike racks, cargo carriers, and up to 3,500 lbs towing capacity.',
    badge: 'Direct Fit',
    imageUrl: '/assets/gear/curt-trailer-hitch.webp',
    fallbackIcon: 'package',
  },
  'curt-13470': {
    slug: 'curt-13470',
    title: 'CURT 13470 Class 3 Trailer Hitch Receiver (Sienna 2021-2026)',
    searchQuery: 'CURT 13470 Class 3 Trailer Hitch Receiver Toyota Sienna',
    searchKeywordsCA: 'CURT 13470 Class 3 Trailer Hitch Receiver Toyota Sienna',
    searchKeywordsUS: 'CURT 13470 Class 3 Trailer Hitch Receiver Toyota Sienna',
    category: 'Towing & Cargo',
    compatibility: 'Toyota Sienna Gen 4 (2021-2026)',
    whyBuy: 'Direct bolt-on 2-inch receiver hitch supporting bike racks, cargo carriers, and up to 3,500 lbs towing capacity.',
    badge: 'Direct Fit',
    imageUrl: '/assets/gear/curt-trailer-hitch.webp',
    fallbackIcon: 'package',
  },
  'sienna-trailer-hitch': {
    slug: 'sienna-trailer-hitch',
    title: 'CURT 13470 Class 3 Trailer Hitch Receiver (Sienna 2021-2026)',
    searchQuery: 'CURT 13470 Class 3 Trailer Hitch Receiver Toyota Sienna',
    searchKeywordsCA: 'CURT 13470 Class 3 Trailer Hitch Receiver Toyota Sienna',
    searchKeywordsUS: 'CURT 13470 Class 3 Trailer Hitch Receiver Toyota Sienna',
    category: 'Towing & Cargo',
    compatibility: 'Toyota Sienna Gen 4 (2021-2026)',
    whyBuy: 'Direct bolt-on 2-inch receiver hitch supporting bike racks, cargo carriers, and up to 3,500 lbs towing capacity.',
    badge: 'Direct Fit',
    imageUrl: '/assets/gear/curt-trailer-hitch.webp',
    fallbackIcon: 'package',
  },

  // ==========================================
  // Toyota Tacoma (2016-2026) Accessories
  // ==========================================
  'console-tray-tacoma': {
    slug: 'console-tray-tacoma',
    title: 'Console Organizer',
    description: 'Dual-tier armrest storage divider.',
    searchQuery: 'Toyota Tacoma center console organizer tray 2024-2026',
    searchKeywordsCA: 'Toyota Tacoma center console organizer tray 2024-2026',
    searchKeywordsUS: 'Toyota Tacoma center console organizer tray 2024-2026',
    category: 'Interior Organization',
    compatibility: 'Toyota Tacoma 4th Gen (2024-2026)',
    whyBuy: 'Drop-in divider tray organizing smartphones, coins, and pens in the deep Tacoma console box.',
    badge: 'Direct Fit',
    isDeliveryDayEssential: true,
  },
  'screen-protector-tacoma': {
    slug: 'screen-protector-tacoma',
    title: 'Screen Protector',
    description: 'Stops fingerprints and glare.',
    searchQuery: 'Toyota Tacoma 14-inch screen protector tempered glass 2024-2026',
    searchKeywordsCA: 'Toyota Tacoma 14-inch screen protector tempered glass 2024-2026',
    searchKeywordsUS: 'Toyota Tacoma 14-inch screen protector tempered glass 2024-2026',
    category: 'Display Care',
    compatibility: 'Toyota Tacoma 14-inch Touchscreen (2024-2026)',
    whyBuy: 'Ultra-clear 9H tempered glass with anti-fingerprint and matte glare-reducing coating.',
    badge: 'Direct Fit',
    isDeliveryDayEssential: true,
  },
  'tacoma-bed-cleats': {
    slug: 'tacoma-bed-cleats',
    title: 'Heavy-Duty Bed Rail Tie-Down Cleats (Tacoma 2016-2026)',
    searchQuery: 'Toyota Tacoma bed rail cleats tie down anchors',
    searchKeywordsCA: 'Toyota Tacoma bed rail cleats tie down anchors',
    searchKeywordsUS: 'Toyota Tacoma bed rail cleats tie down anchors',
    category: 'Cargo & Recovery',
    compatibility: 'Toyota Tacoma Bed Deck Rail System (2016-2026)',
    whyBuy: 'Heavy-duty slide-locking cleats providing high-tension anchor points for strapping down gear.',
    badge: 'Direct Fit',
  },
  'tacoma-recovery-tow-strap': {
    slug: 'tacoma-recovery-tow-strap',
    title: 'Heavy-Duty 3" x 30ft Recovery Tow Strap with D-Ring Shackles',
    searchQuery: 'Toyota Tacoma heavy duty recovery tow strap with shackles',
    searchKeywordsCA: 'Toyota Tacoma heavy duty recovery tow strap with shackles',
    searchKeywordsUS: 'Toyota Tacoma heavy duty recovery tow strap with shackles',
    category: 'Cargo & Recovery',
    compatibility: 'Universal 4x4 Off-Road Recovery / Tacoma Receiver Points',
    whyBuy: 'Rated up to 30,000 lbs breaking strength for vehicle recovery in snow, mud, and trail conditions.',
    badge: 'Essential',
  },
  'clazzio-leather-covers': {
    id: 'clazzio-leather-covers',
    slug: 'clazzio-leather-covers',
    title: 'Clazzio Custom-Fit Leather / PVC Seat Covers (RAV4 Prime)',
    searchQuery: 'Toyota RAV4 Prime Clazzio custom leather seat covers',
    searchKeywordsCA: 'Toyota RAV4 Prime Clazzio custom leather seat covers',
    searchKeywordsUS: 'Toyota RAV4 Prime Clazzio custom leather seat covers',
    category: 'Interior Protection',
    compatibility: 'Toyota RAV4 & RAV4 Prime Gen 5 (2019–2025)',
    description: 'Tailored slip-over perforated leather and PVC seat covers engineered for 5th Gen RAV4 seating contours.',
    whyBuy: 'Upgrades standard SE cloth seats to an OEM-style perforated leather appearance and feel at a fraction of re-upholstery costs.',
    buttonLabel: 'Search Amazon ↗',
  },
  'ekr-seat-covers': {
    id: 'ekr-seat-covers',
    slug: 'ekr-seat-covers',
    title: 'EKR Custom Tailored Full Leatherette Seat Covers (RAV4 Prime)',
    searchQuery: 'EKR custom fit car seat covers Toyota RAV4',
    searchKeywordsCA: 'EKR custom fit car seat covers Toyota RAV4',
    searchKeywordsUS: 'EKR custom fit car seat covers Toyota RAV4',
    category: 'Interior Protection',
    compatibility: 'Toyota RAV4 & RAV4 Prime Gen 5 (2019–2025)',
    description: '4-layer waterproof custom-fit leatherette seat covers tailored for 5th Gen RAV4 front and 60/40 rear benches.',
    whyBuy: 'Waterproof 4-layer tailored leatherette protection against spills, road salt, and pets.',
    buttonLabel: 'Search Amazon ↗',
  },
  'lexus-gx550-tuxmat': {
    id: 'lexus-gx550-tuxmat',
    slug: 'lexus-gx550-tuxmat',
    title: 'TuxMat High-Wall All-Weather Liners',
    brand: 'TuxMat',
    category: 'Protection',
    modelSlug: 'lexus-gx550',
    models: ['lexus-gx550'],
    badge: 'Direct Fit (2024–2026)',
    searchQuery: 'Lexus GX 550 all weather floor mats TuxMat',
    searchKeywordsCA: 'Lexus GX 550 all weather floor mats TuxMat',
    searchKeywordsUS: 'Lexus GX 550 all weather floor mats TuxMat',
    compatibility: 'Lexus GX 550 (2024–2026)',
    fitment: 'GX 550 Direct Fit',
    description: 'Custom high-wall laser-fit all-weather floor liners engineered for complete floorboard and dead-pedal coverage.',
    whyBuy: 'Maximum interior salt and mud protection tailored to the GX 550 cabin contours.',
    savingsCad: '$280 – $340',
    buttonLabel: 'Search Amazon ↗',
  },
  'lexus-tx-3row-liners': {
    id: 'lexus-tx-3row-liners',
    slug: 'lexus-tx-3row-liners',
    title: '3-Row High-Wall All-Weather Floor Liners',
    category: 'Protection',
    modelSlug: 'lexus-tx',
    models: ['lexus-tx'],
    badge: '3-Row Coverage',
    searchQuery: 'Lexus TX 3-row all weather floor mats liners',
    searchKeywordsCA: 'Lexus TX 3-row all weather floor mats liners',
    searchKeywordsUS: 'Lexus TX 3-row all weather floor mats liners',
    compatibility: 'Lexus TX 350 / 500h / 550h+ (2024–2026)',
    fitment: '3-Row TX Fitment',
    description: 'Complete 3-row high-wall all-weather floor protection engineered for 6- and 7-passenger TX configurations.',
    whyBuy: 'Full winter and spill defense covering 1st, 2nd, and 3rd row seating areas.',
    savingsCad: '$260 – $320',
    buttonLabel: 'Search Amazon ↗',
  },
  'lexus-14in-screen-protector': {
    id: 'lexus-14in-screen-protector',
    slug: 'lexus-14in-screen-protector',
    title: 'Spigen GlasTR 14-inch Matte Tempered Glass Screen Protector',
    brand: 'Spigen',
    category: 'Interior',
    modelSlug: 'lexus-gx550',
    models: ['lexus-gx550', 'lexus-tx', 'lexus-nx', 'lexus-rx'],
    badge: '14" Interface Fit',
    searchQuery: 'Spigen 14 inch screen protector Lexus TX GX NX',
    searchKeywordsCA: 'Spigen 14 inch screen protector Lexus TX GX NX',
    searchKeywordsUS: 'Spigen 14 inch screen protector Lexus TX GX NX',
    compatibility: 'Lexus 14-inch Touchscreen (GX 550, TX, NX, RX)',
    fitment: 'Lexus 14" Interface',
    description: 'Anti-glare 9H tempered glass screen shield with oleophobic coating to prevent fingerprint smudges on Lexus Interface.',
    whyBuy: 'Cuts sun reflection on large 14-inch screens while protecting factory glass from micro-scratches.',
    savingsCad: '$32 – $38',
    buttonLabel: 'Search Amazon ↗',
  },
  'lexus-fitcamx-dashcam': {
    id: 'lexus-fitcamx-dashcam',
    slug: 'lexus-fitcamx-dashcam',
    title: 'FitcamX 4K OEM Integrated Dashcam (Lexus LSS+)',
    brand: 'FitcamX',
    category: 'Tech',
    modelSlug: 'lexus-universal',
    models: ['lexus-universal', 'lexus-gx550', 'lexus-tx', 'lexus-nx', 'lexus-rx'],
    badge: 'Zero Wire Splicing',
    searchQuery: 'Fitcamx dash cam Lexus RX NX TX GX OEM 4K',
    searchKeywordsCA: 'Fitcamx dash cam Lexus RX NX TX GX OEM 4K',
    searchKeywordsUS: 'Fitcamx dash cam Lexus RX NX TX GX OEM 4K',
    compatibility: 'Lexus RX, NX, TX, GX with Lexus Safety System+',
    fitment: 'Lexus OEM Mirror Tap',
    description: 'Factory-integrated 4K dash camera drawing power directly from the rearview mirror harness with zero cable routing.',
    whyBuy: 'Clean OEM look matching the factory rearview mirror housing with no dangling wires or fuse box splicing.',
    savingsCad: '$230 – $280',
    buttonLabel: 'Search Amazon ↗',
  },
  'lexus-phev-evse': {
    id: 'lexus-phev-evse',
    slug: 'lexus-phev-evse',
    title: 'Grizzl-E Classic 40A Heavy-Duty Level 2 EV Charger',
    brand: 'Grizzl-E',
    category: 'Charging',
    modelSlug: 'lexus-nx',
    models: ['lexus-nx', 'lexus-rx'],
    badge: 'Winter Rated (-40°C)',
    asin: 'B082LMVSLY',
    asin_ca: 'B082LMVSLY',
    asin_us: 'B082LMVSLY',
    searchQuery: 'Level 2 EV charger 40A NEMA 14-50 J1772',
    searchKeywordsCA: 'Level 2 EV charger 40A NEMA 14-50 J1772',
    searchKeywordsUS: 'Level 2 EV charger 40A NEMA 14-50 J1772',
    compatibility: 'Lexus NX 450h+ & RX 450h+ (J1772)',
    fitment: 'NEMA 14-50 Plug-In',
    description: 'Canadian-built 40A Level 2 home charging station in a rugged metal enclosure rated for -40°C winter conditions.',
    whyBuy: 'Charges NX 450h+ or RX 450h+ battery from empty to 100% in ~2.5 hours, built for Canadian winters.',
    savingsCad: '$499 – $549',
    buttonLabel: 'View Product on Amazon ↗',
  },
  // ==========================================
  // Paint Care & First-Wash Starter Kit
  // ==========================================
  'optimum-no-rinse-wash': {
    id: 'optimum-no-rinse-wash',
    slug: 'optimum-no-rinse-wash',
    proxySlug: 'optimum-no-rinse',
    title: 'Optimum No Rinse (ONR) Wash & Shine (32 oz)',
    brand: 'Optimum Polymer Technologies',
    category: 'Paint Care & Wash',
    searchQuery: 'Optimum No Rinse Wash and Shine 32 oz',
    searchKeywordsCA: 'Optimum No Rinse Wash and Shine 32 oz',
    searchKeywordsUS: 'Optimum No Rinse Wash and Shine 32 oz',
    destinationUrl: '/out/optimum-no-rinse',
    description:
      'Rinseless polymer wash for apartment/condo owners and winter garage washes without swirl-inducing brushes.',
    whyBuy:
      'Encapsulates road salt and grit in slick polymers so you can safely wash a new Toyota in a condo stall or heated garage with two gallons of water and zero hose.',
    badge: 'Condo & Winter Safe',
    isDeliveryDayEssential: true,
    fallbackIcon: 'sparkles',
    buttonLabel: 'Search on Amazon ↗',
  },
  'griots-ceramic-3-in-1-wax': {
    id: 'griots-ceramic-3-in-1-wax',
    slug: 'griots-ceramic-3-in-1-wax',
    proxySlug: 'griots-ceramic-wax',
    title: "Griot's Garage Ceramic 3-in-1 Spray Wax (22 oz)",
    brand: "Griot's Garage",
    category: 'Paint Care & Wash',
    searchQuery: 'Griots Garage Ceramic 3 in 1 Wax 22 oz',
    searchKeywordsCA: 'Griots Garage Ceramic 3 in 1 Wax 22 oz',
    searchKeywordsUS: 'Griots Garage Ceramic 3 in 1 Wax 22 oz',
    destinationUrl: '/out/griots-ceramic-wax',
    description:
      'SiO2 spray sealant replacing $899+ dealership paint protection packages.',
    whyBuy:
      'Delivers 6+ months of hydrophobic SiO2 clear-coat protection and UV defense in 20 minutes—eliminating $899+ F&I dealer paint sealant markups.',
    badge: 'Replaces $899 Dealer Sealant',
    isDeliveryDayEssential: true,
    fallbackIcon: 'shield',
    buttonLabel: 'Search on Amazon ↗',
  },
  'microfiber-edgeless-towels': {
    id: 'microfiber-edgeless-towels',
    slug: 'microfiber-edgeless-towels',
    proxySlug: 'microfiber-towels',
    title: 'Edgeless Plush Microfiber Detailing Towels (6-Pack)',
    brand: 'The Rag Company / Detailers',
    category: 'Paint Care & Wash',
    searchQuery: 'edgeless plush microfiber car drying towels 500 GSM',
    searchKeywordsCA: 'edgeless plush microfiber car drying towels 500 GSM',
    searchKeywordsUS: 'edgeless plush microfiber car drying towels 500 GSM',
    destinationUrl: '/out/microfiber-towels',
    description:
      'Scratch-free drying and sealant buffing towels for soft Toyota clear coats.',
    whyBuy:
      'Ultrasonic edgeless 500+ GSM weave eliminates stitched nylon borders that inflict micro-marring on soft Toyota and Lexus clear coats.',
    badge: 'Soft Clear Coat Safe',
    isDeliveryDayEssential: true,
    fallbackIcon: 'layers',
    buttonLabel: 'Search on Amazon ↗',
  },
  'chemical-guys-two-bucket-kit': {
    id: 'chemical-guys-two-bucket-kit',
    slug: 'chemical-guys-two-bucket-kit',
    proxySlug: 'two-bucket-wash-kit',
    title: 'Two-Bucket Grit Guard Wash Kit & Chenille Mitt',
    brand: 'Chemical Guys',
    category: 'Paint Care & Wash',
    searchQuery: 'car wash bucket grit guard chenille microfiber mitt kit',
    searchKeywordsCA: 'car wash bucket grit guard chenille microfiber mitt kit',
    searchKeywordsUS: 'car wash bucket grit guard chenille microfiber mitt kit',
    destinationUrl: '/out/two-bucket-wash-kit',
    description:
      'Separates wheel/lower-panel grit from upper clear coat during driveway washes.',
    whyBuy:
      'Traps abrasive sand and brake dust beneath a Grit Guard insert in a dedicated rinse bucket so grit never returns to your wash mitt.',
    badge: 'Zero-Swirl Driveway Kit',
    isDeliveryDayEssential: true,
    fallbackIcon: 'droplets',
    buttonLabel: 'Search on Amazon ↗',
  },
  // ==========================================
  // DIY Maintenance & Upkeep Catalog
  // ==========================================
  'toyota-0w16-synthetic-oil': {
    id: 'toyota-0w16-synthetic-oil',
    slug: 'toyota-0w16-synthetic-oil',
    proxySlug: 'toyota-0w16-oil',
    title: '0W-16 Full Synthetic Oil',
    brand: 'Toyota / Mobil 1',
    category: 'Fluids & OEM Filters',
    searchQuery: 'Toyota 0W-16 full synthetic motor oil 5 quart',
    searchKeywordsCA: 'Toyota 0W-16 full synthetic motor oil 5 quart',
    searchKeywordsUS: 'Toyota 0W-16 full synthetic motor oil 5 quart',
    destinationUrl: '/out/toyota-0w16-oil',
    description: 'OEM spec for RAV4/Camry hybrids.',
    whyBuy: 'Meets ILSAC GF-6B viscosity requirements for Dynamic Force A25A-FXS hybrid engines.',
    badge: 'OEM Hybrid Spec',
    fallbackIcon: 'droplets',
    buttonLabel: 'Search on Amazon ↗',
  },
  'toyota-0w20-synthetic-oil': {
    id: 'toyota-0w20-synthetic-oil',
    slug: 'toyota-0w20-synthetic-oil',
    proxySlug: 'toyota-0w20-oil',
    title: '0W-20 Full Synthetic Oil',
    brand: 'Toyota / Mobil 1',
    category: 'Fluids & OEM Filters',
    searchQuery: '0W-20 full synthetic motor oil 5 quart',
    searchKeywordsCA: '0W-20 full synthetic motor oil 5 quart',
    searchKeywordsUS: '0W-20 full synthetic motor oil 5 quart',
    destinationUrl: '/out/toyota-0w20-oil',
    description: 'OEM spec for Tacoma/Sienna/Tundra.',
    whyBuy: 'Factory-spec full synthetic protection for Toyota i-FORCE turbos, V6s, and Sienna hybrids.',
    badge: 'Truck & Van Spec',
    fallbackIcon: 'droplets',
    buttonLabel: 'Search on Amazon ↗',
  },
  'toyota-oem-oil-filter-kit': {
    id: 'toyota-oem-oil-filter-kit',
    slug: 'toyota-oem-oil-filter-kit',
    proxySlug: 'toyota-oem-oil-filter',
    title: 'OEM Oil Filter & Washers',
    brand: 'Toyota Genuine Parts',
    category: 'Fluids & OEM Filters',
    searchQuery: 'Toyota OEM oil filter 90915-YZZN1 drain plug crush washers',
    searchKeywordsCA: 'Toyota OEM oil filter 90915-YZZN1 drain plug crush washers',
    searchKeywordsUS: 'Toyota OEM oil filter 90915-YZZN1 drain plug crush washers',
    destinationUrl: '/out/toyota-oem-oil-filter',
    description: 'Factory spin-on filter and crush washers.',
    whyBuy: 'Genuine 90915-YZZN1 spin-on filter with fresh aluminum drain plug crush washers to prevent pan leaks.',
    badge: 'Genuine OEM',
    fallbackIcon: 'shield',
    buttonLabel: 'Search on Amazon ↗',
  },
  'cabin-engine-air-filter': {
    id: 'cabin-engine-air-filter',
    slug: 'cabin-engine-air-filter',
    proxySlug: 'toyota-cabin-filter',
    title: 'HEPA Cabin & Engine Filters',
    brand: 'EPAuto / Bosch',
    category: 'Fluids & OEM Filters',
    searchQuery: 'Toyota activated carbon HEPA cabin air filter',
    searchKeywordsCA: 'Toyota activated carbon HEPA cabin air filter',
    searchKeywordsUS: 'Toyota activated carbon HEPA cabin air filter',
    destinationUrl: '/out/toyota-cabin-filter',
    description: '5-minute DIY airflow replacement.',
    whyBuy: 'Tool-free glovebox swap in 5 minutes—saves $75+ over dealership service bay markups.',
    badge: '5-Min DIY Swap',
    fallbackIcon: 'layers',
    buttonLabel: 'Search on Amazon ↗',
  },
  'undercarriage-pressure-washer': {
    id: 'undercarriage-pressure-washer',
    slug: 'undercarriage-pressure-washer',
    proxySlug: 'undercarriage-washer',
    title: 'Undercarriage Salt Washer',
    brand: 'MINGLE / Tool Daily',
    category: 'Exterior Wash & Salt Removal',
    searchQuery: 'pressure washer undercarriage cleaner water broom',
    searchKeywordsCA: 'pressure washer undercarriage cleaner water broom',
    searchKeywordsUS: 'pressure washer undercarriage cleaner water broom',
    destinationUrl: '/out/undercarriage-washer',
    description: 'Flushes winter road salt underneath.',
    whyBuy: 'Rinses corrosive brine and road salt from rear subframes and hybrid high-voltage cable shields.',
    badge: 'Winter Salt Defense',
    fallbackIcon: 'droplets',
    buttonLabel: 'Search on Amazon ↗',
  },
  'interior-uv-protectant': {
    id: 'interior-uv-protectant',
    slug: 'interior-uv-protectant',
    proxySlug: 'interior-protectant',
    title: 'SofTex & Dash Protectant',
    brand: '303 Products',
    category: 'Interior & Cabin Care',
    searchQuery: '303 Aerospace Protectant matte interior cleaner',
    searchKeywordsCA: '303 Aerospace Protectant matte interior cleaner',
    searchKeywordsUS: '303 Aerospace Protectant matte interior cleaner',
    destinationUrl: '/out/interior-protectant',
    description: 'Non-greasy UV matte interior shield.',
    whyBuy: 'Protects Toyota SofTex synthetic leather and soft-touch dash trim from UV cracking without shiny residue.',
    badge: 'OEM Matte Finish',
    fallbackIcon: 'shield',
    buttonLabel: 'Search on Amazon ↗',
  },
  'detailing-brush-screen-kit': {
    id: 'detailing-brush-screen-kit',
    slug: 'detailing-brush-screen-kit',
    proxySlug: 'detailing-brush-kit',
    title: 'Vent Brushes & Screen Spray',
    brand: 'Detailing / Screen Mom',
    category: 'Interior & Cabin Care',
    searchQuery: 'car interior detailing brush kit touchscreen cleaner',
    searchKeywordsCA: 'car interior detailing brush kit touchscreen cleaner',
    searchKeywordsUS: 'car interior detailing brush kit touchscreen cleaner',
    destinationUrl: '/out/detailing-brush-kit',
    description: 'Scratch-free piano black & screen care.',
    whyBuy: 'Ultra-soft boar-hair brushes and ammonia-free spray clean 12.3"–14" touchscreens and piano black bezels without swirls.',
    badge: 'Scratch-Free',
    fallbackIcon: 'sparkles',
    buttonLabel: 'Search on Amazon ↗',
  },
  'beam-wiper-blades': {
    id: 'beam-wiper-blades',
    slug: 'beam-wiper-blades',
    proxySlug: 'bosch-icon-wipers',
    title: 'All-Season Beam Wipers',
    brand: 'Bosch ICON',
    category: 'Wipers & Glass Visibility',
    searchQuery: 'Bosch ICON wiper blades Toyota',
    searchKeywordsCA: 'Bosch ICON wiper blades Toyota',
    searchKeywordsUS: 'Bosch ICON wiper blades Toyota',
    destinationUrl: '/out/bosch-icon-wipers',
    description: 'Streak-free winter & rain visibility.',
    whyBuy: 'Enclosed tension spring resists ice buildup and delivers quiet, streak-free wiping in heavy sleet.',
    badge: 'All-Weather Top Pick',
    fallbackIcon: 'shield',
    buttonLabel: 'Search on Amazon ↗',
  },
  'glass-rain-repellent': {
    id: 'glass-rain-repellent',
    slug: 'glass-rain-repellent',
    proxySlug: 'glass-repellent',
    title: 'Glass Rain Repellent',
    brand: 'Aquapel',
    category: 'Wipers & Glass Visibility',
    searchQuery: 'Aquapel glass treatment waffle weave glass towel',
    searchKeywordsCA: 'Aquapel glass treatment waffle weave glass towel',
    searchKeywordsUS: 'Aquapel glass treatment waffle weave glass towel',
    destinationUrl: '/out/glass-repellent',
    description: 'Hydrophobic windshield treatment & towels.',
    whyBuy: 'Bonds to glass for 6+ months so highway rain and slush bead off without streaking TSS camera zones.',
    badge: 'TSS Camera Safe',
    fallbackIcon: 'sparkles',
    buttonLabel: 'Search on Amazon ↗',
  },
  'center-console-organizer-tray': {
    id: 'center-console-organizer-tray',
    slug: 'center-console-organizer-tray',
    title: 'Console Organizer',
    category: 'Cabin Organization',
    searchQuery: 'Toyota center console organizer tray',
    searchKeywordsCA: 'Toyota center console organizer tray',
    searchKeywordsUS: 'Toyota center console organizer tray',
    amazonFallbackQuery: 'Toyota center console organizer tray',
    description: 'Dual-tier armrest storage divider.',
    whyBuy: 'Splits the deep Toyota center armrest bin into upper and lower compartments so keys, sunglasses, and charging cables stay organized.',
    badge: 'Top Pick',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/console-tray-organizer.webp',
    fallbackIcon: 'layout-grid',
    buttonLabel: 'Search on Amazon ↗',
  },
  'noco-12v-battery-maintainer': {
    id: 'noco-12v-battery-maintainer',
    slug: 'noco-12v-battery-maintainer',
    proxySlug: 'noco-genius-charger',
    title: '12V Smart Maintainer',
    brand: 'NOCO',
    category: '12V Battery & Seasonal Tire Care',
    searchQuery: 'NOCO Genius1 smart battery maintainer charger',
    searchKeywordsCA: 'NOCO Genius1 smart battery maintainer charger',
    searchKeywordsUS: 'NOCO Genius1 smart battery maintainer charger',
    amazonFallbackQuery: 'NOCO Genius1 smart battery maintainer charger',
    destinationUrl: '/out/noco-genius-charger',
    description: 'Keeps 12V battery topped.',
    whyBuy: 'Safely maintains AGM/flooded 12V auxiliary batteries during sub-zero storage or short-trip hybrid commutes.',
    badge: 'Hybrid Winter Must',
    isWinterPrepEssential: true,
    defaultPriorityWeight: 4,
    fallbackIcon: 'battery',
    buttonLabel: 'Search on Amazon ↗',
  },
  'torque-wrench-lug-socket': {
    id: 'torque-wrench-lug-socket',
    slug: 'torque-wrench-lug-socket',
    proxySlug: 'torque-wrench-kit',
    title: 'Torque Wrench Kit',
    brand: 'TEKTON / LEXIVON',
    category: '12V Battery & Seasonal Tire Care',
    searchQuery: '1/2 torque wrench 21mm non marring lug socket',
    searchKeywordsCA: '1/2 torque wrench 21mm non marring lug socket',
    searchKeywordsUS: '1/2 torque wrench 21mm non marring lug socket',
    amazonFallbackQuery: '1/2 torque wrench 21mm non marring lug socket',
    destinationUrl: '/out/torque-wrench-kit',
    description: 'Precision wheel lug torque.',
    whyBuy: 'Exact 76 ft-lbs (103 Nm) factory lug torque verification for seasonal winter/summer wheel swaps without scratching alloys.',
    badge: '76 ft-lbs Spec',
    fallbackIcon: 'wrench',
    buttonLabel: 'Search on Amazon ↗',
  },
  'sienna-compact-spare-tire-kit': {
    id: 'sienna-compact-spare-tire-kit',
    slug: 'sienna-compact-spare-tire-kit',
    modelSlug: 'sienna',
    models: ['sienna', 'sienna-hybrid'],
    title: 'Compact Spare Tire & Jack Kit',
    badge: 'No Factory Spare Fix',
    category: 'Roadside & Spare Tire Kits',
    destinationType: 'amazon',
    searchQuery: '2021-2027 Toyota Sienna compact spare tire kit',
    searchKeywordsCA: '2021-2027 Toyota Sienna compact spare tire kit',
    searchKeywordsUS: '2021-2027 Toyota Sienna compact spare tire kit',
    amazonFallbackQuery: '2021-2027 Toyota Sienna compact spare tire kit',
    compatibility: 'Toyota Sienna (2021–2027)',
    fitment: '4th-Gen Sienna AWD & Upper Trims',
    description:
      'Complete donut wheel, scissor jack, lug wrench, and carrying case for trims shipped with only a sealant kit.',
    whyBuy:
      'Most 4th-gen Sienna AWD and upper trims ship with only a 12V sealant kit that cannot repair sidewall blowouts.',
    priceRangeCA: '$600 – $1,150 CAD',
    priceRangeUS: '$450 – $850 USD',
    isWinterPrepEssential: true,
    fallbackIcon: 'wrench',
    buttonLabel: 'Search Spare Kit ↗',
  },
  'prius-compact-spare-tire-kit': {
    id: 'prius-compact-spare-tire-kit',
    slug: 'prius-compact-spare-tire-kit',
    modelSlug: 'prius',
    models: ['prius', 'prius-prime', 'prius-phev'],
    title: 'Compact Spare Tire & Jack Kit',
    badge: 'Essential for 19" & 17" Trims',
    category: 'Roadside & Spare Tire Kits',
    destinationType: 'amazon',
    searchQuery: '2023-2027 Toyota Prius compact spare tire kit',
    searchKeywordsCA: '2023-2027 Toyota Prius compact spare tire kit',
    searchKeywordsUS: '2023-2027 Toyota Prius compact spare tire kit',
    amazonFallbackQuery: '2023-2027 Toyota Prius compact spare tire kit',
    compatibility: 'Toyota Prius & Prius PHEV / Prime (2023–2027)',
    fitment: '5th-Gen Prius & Prius PHEV',
    description:
      'Emergency spare wheel and jack kit to avoid being stranded by hard-to-find Prius tire sizes.',
    whyBuy:
      'All North American 5th-gen Prius and Prius PHEV trims omit a spare and use less-common 195/50R19 or 195/60R17 tires.',
    priceRangeCA: '$550 – $1,100 CAD',
    priceRangeUS: '$400 – $800 USD',
    isWinterPrepEssential: true,
    fallbackIcon: 'wrench',
    buttonLabel: 'Search Spare Kit ↗',
  },
  'corolla-cross-hybrid-spare-tire-kit': {
    id: 'corolla-cross-hybrid-spare-tire-kit',
    slug: 'corolla-cross-hybrid-spare-tire-kit',
    modelSlug: 'corolla-cross',
    models: ['corolla-cross', 'corolla-cross-hybrid'],
    title: 'Hybrid Compact Spare Tire Kit',
    badge: 'Hybrid Trims Only',
    category: 'Roadside & Spare Tire Kits',
    destinationType: 'amazon',
    searchQuery: '2023-2027 Toyota Corolla Cross Hybrid spare tire kit',
    searchKeywordsCA: '2023-2027 Toyota Corolla Cross Hybrid spare tire kit',
    searchKeywordsUS: '2023-2027 Toyota Corolla Cross Hybrid spare tire kit',
    amazonFallbackQuery: '2023-2027 Toyota Corolla Cross Hybrid spare tire kit',
    compatibility: 'Toyota Corolla Cross Hybrid (2023–2027)',
    fitment: 'Corolla Cross Hybrid AWD',
    description:
      'Model-specific spare wheel and changing kit for Corolla Cross Hybrid trims that omit the factory spare well.',
    whyBuy:
      'Corolla Cross Hybrid trims omit the factory spare tire in favor of a 12V sealant kit.',
    priceRangeCA: '$485 – $1,150 CAD',
    priceRangeUS: '$360 – $850 USD',
    isWinterPrepEssential: true,
    fallbackIcon: 'wrench',
    buttonLabel: 'Search Spare Kit ↗',
  },
  'corolla-hybrid-spare-tire-kit': {
    id: 'corolla-hybrid-spare-tire-kit',
    slug: 'corolla-hybrid-spare-tire-kit',
    modelSlug: 'corolla',
    models: ['corolla', 'corolla-hybrid'],
    title: 'Compact Spare Tire & Jack Kit',
    badge: 'Hybrid Repair-Kit Upgrade',
    category: 'Roadside & Spare Tire Kits',
    destinationType: 'amazon',
    searchQuery: 'Toyota Corolla Hybrid compact spare tire kit',
    searchKeywordsCA: 'Toyota Corolla Hybrid compact spare tire kit',
    searchKeywordsUS: 'Toyota Corolla Hybrid compact spare tire kit',
    amazonFallbackQuery: 'Toyota Corolla Hybrid compact spare tire kit',
    compatibility: 'Toyota Corolla Hybrid (2020–2027)',
    fitment: 'Corolla Hybrid',
    description:
      'Space-saving emergency spare and jack kit for Corolla Hybrid models equipped only with a 12V sealant kit.',
    whyBuy:
      'Replaces the factory 12V inflator and sealant kit with a real compact spare and scissor jack.',
    priceRangeCA: '$480 – $1,050 CAD',
    priceRangeUS: '$350 – $780 USD',
    isWinterPrepEssential: true,
    fallbackIcon: 'wrench',
    buttonLabel: 'Search Spare Kit ↗',
  },
  'bz4x-compact-spare-tire-kit': {
    id: 'bz4x-compact-spare-tire-kit',
    slug: 'bz4x-compact-spare-tire-kit',
    modelSlug: 'bz4x',
    models: ['bz4x', 'bz'],
    title: 'Compact Spare Tire & Jack Kit',
    badge: 'EV Roadside Backup',
    category: 'Roadside & Spare Tire Kits',
    destinationType: 'amazon',
    searchQuery: 'Toyota bZ4X compact spare tire kit',
    searchKeywordsCA: 'Toyota bZ4X compact spare tire kit',
    searchKeywordsUS: 'Toyota bZ4X compact spare tire kit',
    amazonFallbackQuery: 'Toyota bZ4X compact spare tire kit',
    compatibility: 'Toyota bZ4X / bZ',
    fitment: 'bZ4X & bZ EV',
    description:
      'Cargo-stowed compact spare wheel and jack kit for bZ / bZ4X models without a factory spare tire.',
    whyBuy:
      'bZ / bZ4X EVs ship with a tire repair kit instead of a physical spare tire.',
    priceRangeCA: '$600 – $1,150 CAD',
    priceRangeUS: '$450 – $850 USD',
    isWinterPrepEssential: true,
    fallbackIcon: 'wrench',
    buttonLabel: 'Search Spare Kit ↗',
  },
};

/**
 * Maps product slugs, categories, or keywords to verified local WebP visual assets and category icons.
 * Guarantees zero hotlinking to Amazon image CDNs and provides instant sub-50ms local image load.
 */
export function resolveGearLocalImage(
  slugOrId: string,
  category?: string,
  title?: string
): { imageUrl: string; fallbackIcon: string } | undefined {
  const clean = (slugOrId || '').toLowerCase();
  const t = (title || '').toLowerCase();
  const c = (category || '').toLowerCase();

  // Muslogy Partner Items - Cargo Nets
  if (clean.includes('muslogy-rav4-cargo-net')) {
    return { imageUrl: '/assets/gear/muslogy-rav4-cargo-net.webp', fallbackIcon: 'luggage' };
  }
  if (clean.includes('muslogy-sienna-cargo-net')) {
    return { imageUrl: '/assets/gear/muslogy-sienna-cargo-net.webp', fallbackIcon: 'luggage' };
  }
  if (clean.includes('muslogy-grand-highlander-cargo-net')) {
    return { imageUrl: '/assets/gear/muslogy-grand-highlander-cargo-net.webp', fallbackIcon: 'luggage' };
  }
  if (clean.includes('muslogy-cargo-net')) {
    return { imageUrl: '/assets/gear/muslogy-cargo-net.webp', fallbackIcon: 'luggage' };
  }

  // Muslogy Partner Items
  if (clean.includes('muslogy-rav4') || clean.includes('muslogy-organizer-rav4')) {
    return { imageUrl: '/assets/gear/muslogy-rav4-organizer.webp', fallbackIcon: 'layout-grid' };
  }
  if (clean.includes('muslogy-sienna') || clean.includes('muslogy-console-sienna')) {
    return { imageUrl: '/assets/gear/muslogy-sienna-organizer.webp', fallbackIcon: 'layout-grid' };
  }
  if (clean.includes('muslogy-grand-highlander')) {
    return { imageUrl: '/assets/gear/muslogy-grand-highlander-organizer.webp', fallbackIcon: 'layout-grid' };
  }
  if (clean.includes('muslogy-armrest')) {
    return { imageUrl: '/assets/gear/muslogy-armrest-cover.webp', fallbackIcon: 'layers' };
  }
  if (clean.includes('muslogy-console') || clean.includes('muslogy')) {
    return { imageUrl: '/assets/gear/muslogy-rav4-organizer.webp', fallbackIcon: 'layout-grid' };
  }

  // 1. FitcamX Dash Cam
  if (
    clean.includes('fitcamx') ||
    clean.includes('dashcam') ||
    clean.includes('dash-cam') ||
    t.includes('fitcamx') ||
    t.includes('dash cam')
  ) {
    return { imageUrl: '/assets/gear/fitcamx-rav4.webp', fallbackIcon: 'camera' };
  }
  // 2. TuxMat Floor Liners / All-weather Mats
  if (
    clean.includes('floor-liner') ||
    clean.includes('all-weather-liner') ||
    clean.includes('floor-mat') ||
    clean.includes('high-wall-floor') ||
    t.includes('floor liner') ||
    t.includes('floor mat') ||
    t.includes('tuxmat') ||
    c.includes('floor protection')
  ) {
    return { imageUrl: '/assets/gear/tuxmat-floor-liners.webp', fallbackIcon: 'layers' };
  }
  // 3. Spigen Screen Protector
  if (
    clean.includes('screen-protector') ||
    t.includes('screen protector') ||
    t.includes('tempered glass') ||
    c.includes('display care')
  ) {
    return { imageUrl: '/assets/gear/spigen-screen-protector.webp', fallbackIcon: 'layout-grid' };
  }
  // 4. Center Console Divider / Tray
  if (
    clean.includes('console-tray') ||
    clean.includes('console-organizer') ||
    clean.includes('console-divider') ||
    t.includes('console') ||
    t.includes('organizer tray') ||
    c.includes('interior organization')
  ) {
    return { imageUrl: '/assets/gear/console-tray-organizer.webp', fallbackIcon: 'layout-grid' };
  }
  // 5. J1772 Charger Lock
  if (
    clean.includes('j1772') ||
    clean.includes('charger-lock') ||
    t.includes('j1772') ||
    t.includes('lock ring')
  ) {
    return { imageUrl: '/assets/gear/j1772-lock-ring.webp', fallbackIcon: 'lock' };
  }
  // 6. Grizzl-E Level 2 Charger
  if (
    clean.includes('level-2') ||
    clean.includes('evse') ||
    clean.includes('grizzl') ||
    t.includes('level 2') ||
    t.includes('evse') ||
    t.includes('grizzl-e')
  ) {
    return { imageUrl: '/assets/gear/grizzl-e-charger.webp', fallbackIcon: 'zap' };
  }
  // 7. Faraday RFID Pouch
  if (
    clean.includes('faraday') ||
    clean.includes('rfid') ||
    t.includes('faraday') ||
    t.includes('rfid') ||
    t.includes('signal blocker')
  ) {
    return { imageUrl: '/assets/gear/faraday-pouch.webp', fallbackIcon: 'lock' };
  }
  // 8. Curt Trailer Hitch
  if (
    clean.includes('curt') ||
    clean.includes('hitch') ||
    t.includes('trailer hitch') ||
    t.includes('curt')
  ) {
    return { imageUrl: '/assets/gear/curt-trailer-hitch.webp', fallbackIcon: 'package' };
  }
  // 9. NOCO Jump Starter
  if (
    clean.includes('noco') ||
    clean.includes('jump') ||
    t.includes('noco') ||
    t.includes('jump starter')
  ) {
    return { imageUrl: '/assets/gear/noco-gb40-jump-pack.webp', fallbackIcon: 'battery' };
  }
  // 10. Fast USB-C PD Charger
  if (
    clean.includes('usbc') ||
    clean.includes('charger') ||
    t.includes('usb-c') ||
    t.includes('car charger')
  ) {
    return { imageUrl: '/assets/gear/fast-usbc-charger.webp', fallbackIcon: 'zap' };
  }
  // 11. Armrest cover
  if (clean.includes('armrest') || t.includes('armrest')) {
    return { imageUrl: '/assets/gear/armrest-cover.webp', fallbackIcon: 'layers' };
  }
  // 12. Knee cushion
  if (clean.includes('knee') || t.includes('knee')) {
    return { imageUrl: '/assets/gear/knee-cushion.webp', fallbackIcon: 'layers' };
  }
  // 13. Ceramic interior protection / scuff guards / filter mesh
  if (
    clean.includes('ceramic') ||
    clean.includes('leather') ||
    clean.includes('scuff') ||
    clean.includes('filter-mesh') ||
    t.includes('ceramic') ||
    t.includes('scuff')
  ) {
    return { imageUrl: '/assets/gear/ceramic-interior-protection.webp', fallbackIcon: 'shield' };
  }
  // 14. Roof crossbars / cargo carriers / frost guard
  if (
    clean.includes('crossbar') ||
    clean.includes('roof-rack') ||
    clean.includes('cargo-liner') ||
    clean.includes('frost-guard') ||
    t.includes('crossbar') ||
    t.includes('roof rack') ||
    t.includes('cargo trunk liner')
  ) {
    return { imageUrl: '/assets/gear/curt-trailer-hitch.webp', fallbackIcon: 'luggage' };
  }
  // 15. Dongar mirror power tap harness
  if (clean.includes('dongar') || t.includes('dongar')) {
    return { imageUrl: '/assets/gear/fitcamx-rav4.webp', fallbackIcon: 'camera' };
  }
  // 15b. Wireless CarPlay / Android Auto adapter
  if (
    clean.includes('carplay') ||
    clean.includes('android-auto') ||
    clean.includes('wireless-adapter') ||
    t.includes('carplay') ||
    t.includes('android auto') ||
    t.includes('wireless adapter')
  ) {
    return { imageUrl: '/assets/gear/wireless-carplay-adapter.webp', fallbackIcon: 'wifi' };
  }
  // 16. Portable tire inflator / emergency compressor
  if (
    clean.includes('inflator') ||
    clean.includes('compressor') ||
    t.includes('inflator') ||
    t.includes('tire inflator')
  ) {
    return { imageUrl: '/assets/gear/noco-gb40-jump-pack.webp', fallbackIcon: 'gauge' };
  }

  return undefined;
}

/**
 * Legacy `/images/accessories/*.png` filenames that do not exist on disk mapped
 * to their verified local `/assets/gear/*.webp` or `/images/accessories/*.png` equivalents.
 */
const LEGACY_MISSING_ACCESSORY_IMAGE_MAP: Record<string, string> = {
  '/images/accessories/floor-mats-rav4.png': '/assets/gear/tuxmat-floor-liners.webp',
  '/images/accessories/floor-mats-3row.png': '/assets/gear/tuxmat-floor-liners.webp',
  '/images/accessories/cargo-liner-rav4.png': '/assets/gear/tuxmat-floor-liners.webp',
  '/images/accessories/console-organizer-rav4.png': '/images/accessories/console-tray-rav4.png',
  '/images/accessories/curt-trailer-hitch-rav4.png': '/assets/gear/curt-trailer-hitch.webp',
  '/images/accessories/dashcam-rav4.png': '/images/accessories/fitcamx-rav4.png',
  '/images/accessories/dongar-10pin-type-a.png': '/images/accessories/fitcamx-rav4.png',
  '/images/accessories/dongar-12pin-type-b.png': '/images/accessories/fitcamx-rav4.png',
  '/images/accessories/fast-usbc-charger.png': '/assets/gear/fast-usbc-charger.webp',
  '/images/accessories/rfid-faraday-pouch.png': '/assets/gear/faraday-pouch.webp',
  '/images/accessories/door-sill-scuff-guards.png': '/assets/gear/ceramic-interior-protection.webp',
  '/images/accessories/hybrid-battery-filter-mesh.png': '/assets/gear/ceramic-interior-protection.webp',
  '/images/accessories/crossbars-rav4.png': '/assets/gear/curt-trailer-hitch.webp',
  '/images/accessories/crossbars-grand-highlander.png': '/assets/gear/curt-trailer-hitch.webp',
  '/images/accessories/crossbars-corolla-cross.png': '/assets/gear/curt-trailer-hitch.webp',
  '/assets/gear/tuxmat-rav4.webp': '/assets/gear/tuxmat-floor-liners.webp',
  '/assets/gear/tuxmat-sienna.webp': '/assets/gear/tuxmat-floor-liners.webp',
  '/assets/gear/screen-protector-12-3.webp': '/assets/gear/spigen-screen-protector.webp',
  '/assets/gear/ticonn-faraday-pouch.webp': '/assets/gear/faraday-pouch.webp',
  '/assets/gear/battery-jump-starter.webp': '/assets/gear/noco-gb40-jump-pack.webp',
  '/assets/gear/fast-usbc-pd-car-charger.webp': '/assets/gear/fast-usbc-charger.webp',
};

/**
 * Normalizes a candidate gear/accessory image path so legacy missing `/images/accessories/*`
 * references resolve to verified local assets instead of triggering HTTP 404s.
 */
export function resolveVerifiedGearImageSrc(
  candidateSrc?: string,
  ...fallbackSrcs: (string | undefined)[]
): string | undefined {
  const raw = candidateSrc?.trim();
  if (raw) {
    if (LEGACY_MISSING_ACCESSORY_IMAGE_MAP[raw]) {
      return LEGACY_MISSING_ACCESSORY_IMAGE_MAP[raw];
    }
    return raw;
  }
  for (const fallback of fallbackSrcs) {
    const trimmed = fallback?.trim();
    if (trimmed) {
      if (LEGACY_MISSING_ACCESSORY_IMAGE_MAP[trimmed]) {
        return LEGACY_MISSING_ACCESSORY_IMAGE_MAP[trimmed];
      }
      return trimmed;
    }
  }
  return undefined;
}

/**
 * Retrieves catalog configuration for a product slug, dynamically injecting
 * the active vehicle model into shared accessories when provided.
 */
export function getGearMarketConfig(
  slugOrId: string,
  activeModel?: string
): GearMarketConfig | undefined {
  if (!slugOrId) return undefined;
  const rawConfig =
    GEAR_MARKET_CATALOG[slugOrId] ||
    GEAR_MARKET_CATALOG[slugOrId.replace(/^prod-/, '')];

  if (!rawConfig) return undefined;

  const resolved = resolveGearLocalImage(rawConfig.slug || slugOrId, rawConfig.category, rawConfig.title);
  const config: GearMarketConfig = {
    ...rawConfig,
    imageUrl: rawConfig.imageUrl || resolved?.imageUrl,
    fallbackIcon: rawConfig.fallbackIcon || resolved?.fallbackIcon,
  };

  // Dynamically adapt multi-vehicle cards to the active vehicle context
  if (activeModel && activeModel !== 'all') {
    if (config.destinationType === 'direct_partner') {
      return config;
    }
    const cleanModel = activeModel.toLowerCase().trim();

    if (config.slug === '3-row-all-weather-liners') {
      if (cleanModel === 'sienna') {
        return {
          ...config,
          searchKeywordsCA: 'Toyota Sienna 2021-2025 all weather floor mats liners 7 8 passenger',
          searchKeywordsUS: 'Toyota Sienna 2021-2025 all weather floor mats liners 7 8 passenger',
        };
      }
      if (cleanModel === 'highlander' || cleanModel === 'highlander-hybrid' || cleanModel === 'highlander-hev') {
        return {
          ...config,
          searchKeywordsCA: 'TuxMat Toyota Highlander 2020-2027 all weather floor mats',
          searchKeywordsUS: 'TuxMat Toyota Highlander 2020-2027 all weather floor mats',
        };
      }
      if (cleanModel === 'grand-highlander') {
        return {
          ...config,
          searchKeywordsCA: 'Toyota Grand Highlander 2024-2025 all weather floor mats liners',
          searchKeywordsUS: 'Toyota Grand Highlander 2024-2025 all weather floor mats liners',
        };
      }
      if (cleanModel === 'sequoia') {
        return {
          ...config,
          searchKeywordsCA: 'Toyota Sequoia 2023-2026 all weather floor mats liners 3 row',
          searchKeywordsUS: 'Toyota Sequoia 2023-2026 all weather floor mats liners 3 row',
        };
      }
    }

    if (config.slug === 'wireless-carplay-adapter-corolla' || config.slug === 'corolla-cross-wireless-carplay') {
      if (cleanModel === 'corolla-cross') {
        return {
          ...config,
          searchQuery: 'wireless carplay android auto adapter toyota corolla cross',
          searchKeywordsCA: 'wireless carplay android auto adapter toyota corolla cross',
          searchKeywordsUS: 'wireless carplay android auto adapter toyota corolla cross',
        };
      }
    }

    return {
      ...config,
      searchKeywordsCA: injectActiveModelIntoQuery(config.searchKeywordsCA || '', activeModel, config.slug),
      searchKeywordsUS: injectActiveModelIntoQuery(config.searchKeywordsUS || '', activeModel, config.slug),
    };
  }

  return config;
}

export type CuratedShelfContext = 'delivery-prep' | 'calculator' | 'tires';

export const CURATED_SHELF_SLUGS: Record<CuratedShelfContext, string[]> = {
  'delivery-prep': [
    'muslogy-rav4',
    'fitcamx-rav4',
    'spigen-toyota-screen-protector',
    'faraday-key-fob-pouch',
  ],
  calculator: [
    'muslogy-rav4',
    'fitcamx-rav4',
    'noco-gb40-jump-pack',
    'spigen-toyota-screen-protector',
  ],
  tires: [
    'fanttik-cordless-tire-inflator',
    'noco-gb40-jump-pack',
    'noco-12v-battery-maintainer',
  ],
};

/**
 * Returns 3 to 5 high-conviction gear picks for a given page context,
 * surfacing direct brand partner badges alongside dual-market Amazon fallback routing.
 */
export function getCuratedGearShelf(
  context: CuratedShelfContext,
  activeModel?: string
): GearMarketConfig[] {
  const cleanModel = activeModel?.toLowerCase().trim();
  const baseSlugs = CURATED_SHELF_SLUGS[context] || CURATED_SHELF_SLUGS['delivery-prep'];

  const isHighlander =
    cleanModel === 'highlander' ||
    cleanModel === 'highlander-hybrid' ||
    cleanModel === 'highlander-hev';
  const isCorollaCross = cleanModel === 'corolla-cross';
  const isCorolla =
    cleanModel === 'corolla' ||
    cleanModel === 'corolla-hybrid' ||
    cleanModel === 'corolla-hatchback';

  const resolvedSlugs = baseSlugs.map((slug) => {
    if (cleanModel === 'sienna' && slug === 'muslogy-rav4') return 'muslogy-sienna';
    if (cleanModel === 'grand-highlander' && slug === 'muslogy-rav4') return 'muslogy-grand-highlander';
    if (isHighlander && slug === 'muslogy-rav4') return 'console-tray-highlander';
    if (isCorollaCross && slug === 'muslogy-rav4') return 'corolla-cross-console-organizer';
    if (isCorolla && slug === 'muslogy-rav4') return 'console-tray-corolla-hatchback';

    if (cleanModel === 'sienna' && slug === 'fitcamx-rav4') return 'fitcamx-sienna';
    if (cleanModel === 'grand-highlander' && slug === 'fitcamx-rav4') return 'fitcamx-grand-highlander';
    if (isHighlander && slug === 'fitcamx-rav4') return 'fitcamx-highlander';
    if (isCorollaCross && slug === 'fitcamx-rav4') return 'fitcamx-corolla-cross';
    if (isCorolla && slug === 'fitcamx-rav4') return 'fitcamx-corolla';

    if (isHighlander && slug === 'spigen-toyota-screen-protector') return 'screen-protector-highlander';
    if (isCorollaCross && slug === 'spigen-toyota-screen-protector') return 'screen-protector-corolla-cross';
    if (isCorolla && slug === 'spigen-toyota-screen-protector') return 'corolla-screen-protector';
    return slug;
  });

  return resolvedSlugs
    .map((slug) => getGearMarketConfig(slug, activeModel))
    .filter((item): item is GearMarketConfig => Boolean(item))
    .slice(0, 5)
    .map((item) => {
      const brandLower = item.brand?.toLowerCase() || '';
      if (brandLower === 'muslogy') {
        return {
          ...item,
          badge: item.badge || DIRECT_BRAND_PARTNER_BADGES.muslogy,
          discountCode: item.discountCode || 'Toyotawaits',
        };
      }
      if (brandLower === 'tuxmat') {
        return {
          ...item,
          badge: item.badge || DIRECT_BRAND_PARTNER_BADGES.tuxmat,
        };
      }
      if (brandLower === 'fitcamx') {
        return {
          ...item,
          badge: item.badge || DIRECT_BRAND_PARTNER_BADGES.fitcamx,
        };
      }
      return item;
    });
}

export default GEAR_MARKET_CATALOG;
