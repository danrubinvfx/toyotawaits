import { CA_ASSOCIATE_TAG } from '@/lib/gear/affiliate';

export interface AccessoryItem {
  id: string;
  title: string;
  category: 'protection' | 'tech' | 'comfort' | 'care' | string;
  description: string;
  estimatedPriceCad: string;
  url: string;
  applicableModels: string[];
  badge?: string;
  brand?: string;
  destinationType?: 'amazon' | 'direct_partner' | string;
  discountCode?: string;
  discountText?: string;
  isDeliveryDayEssential?: boolean;
  imageUrl?: string;
  fallbackIcon?: string;
  searchQuery?: string;
  amazonFallbackQuery?: string;
  amazonFallbackSlug?: string;
  asin_ca?: string;
  asin_us?: string;
  videoUrl?: string;
  savingsCad?: string;
}

function buildAmazonCaSearchUrl(keywords: string): string {
  const query = encodeURIComponent(keywords.trim());
  return `https://www.amazon.ca/s?k=${query}&tag=${CA_ASSOCIATE_TAG}`;
}

export const ESSENTIAL_ACCESSORIES: AccessoryItem[] = [
  {
    id: 'muslogy-rav4-organizer',
    title: 'Console Organizer',
    category: 'comfort',
    brand: 'Muslogy',
    destinationType: 'direct_partner',
    discountCode: 'Toyotawaits',
    discountText: '2% off',
    description: 'Dual-tier armrest storage divider.',
    estimatedPriceCad: '$22 – $28 CAD',
    url: '/out/muslogy-rav4',
    amazonFallbackQuery: 'Muslogy center console organizer Toyota RAV4',
    applicableModels: ['RAV4', 'RAV4 Hybrid', 'RAV4 Plug-in Hybrid', 'rav4', 'rav4-hybrid', 'rav4-prime'],
    badge: 'Partner Deal · 2% Off',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/muslogy-rav4-organizer.webp',
    fallbackIcon: 'layout-grid',
  },
  {
    id: 'muslogy-sienna-organizer',
    title: 'Console Organizer',
    category: 'comfort',
    brand: 'Muslogy',
    destinationType: 'direct_partner',
    discountCode: 'Toyotawaits',
    discountText: '2% off',
    description: 'Dual-tier armrest storage divider.',
    estimatedPriceCad: '$28 – $36 CAD',
    url: '/out/muslogy-sienna',
    amazonFallbackQuery: 'Muslogy center console organizer Toyota Sienna',
    applicableModels: ['Sienna', 'sienna', 'sienna-hybrid'],
    badge: 'Partner Deal · 2% Off',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/muslogy-sienna-organizer.webp',
    fallbackIcon: 'layout-grid',
  },
  {
    id: 'muslogy-grand-highlander-organizer',
    title: 'Console Organizer',
    category: 'comfort',
    brand: 'Muslogy',
    destinationType: 'direct_partner',
    discountCode: 'Toyotawaits',
    discountText: '2% off',
    description: 'Dual-tier armrest storage divider.',
    estimatedPriceCad: '$24 – $32 CAD',
    url: '/out/muslogy-grand-highlander',
    amazonFallbackQuery: 'Muslogy center console organizer Toyota Grand Highlander',
    applicableModels: ['Grand Highlander', 'grand-highlander', 'grand highlander', 'Grand Highlander Hybrid'],
    badge: 'Partner Deal · 2% Off',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/muslogy-grand-highlander-organizer.webp',
    fallbackIcon: 'layout-grid',
  },
  {
    id: 'muslogy-armrest-cover',
    title: 'Muslogy Custom-Fit Padded Center Console Armrest Cover',
    category: 'comfort',
    brand: 'Muslogy',
    destinationType: 'direct_partner',
    discountCode: 'Toyotawaits',
    discountText: '2% off',
    description: 'Ergonomic soft memory-foam padded leatherette console cover that relieves arm fatigue and protects factory upholstery.',
    estimatedPriceCad: '$24 – $32 CAD',
    url: '/out/muslogy-armrest-cover',
    amazonFallbackQuery: 'Muslogy center console armrest cover Toyota RAV4',
    applicableModels: ['RAV4', 'RAV4 Hybrid', 'RAV4 Plug-in Hybrid', 'rav4', 'rav4-hybrid', 'rav4-prime'],
    badge: 'Partner Deal · 2% Off',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/muslogy-armrest-cover.webp',
    fallbackIcon: 'layers',
  },
  {
    id: 'muslogy-rav4-cargo-net',
    title: 'Trunk Cargo Net',
    category: 'protection',
    brand: 'Muslogy',
    destinationType: 'direct_partner',
    discountCode: 'Toyotawaits',
    discountText: '2% off',
    description: 'Secures groceries and gear.',
    estimatedPriceCad: '$24 – $30 CAD',
    url: '/out/muslogy-rav4-cargo-net',
    amazonFallbackQuery: 'Muslogy trunk cargo net Toyota',
    applicableModels: ['RAV4', 'RAV4 Hybrid', 'RAV4 Plug-in Hybrid', 'rav4', 'rav4-hybrid', 'rav4-prime'],
    badge: 'Partner Deal · 2% Off',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/muslogy-rav4-cargo-net.webp',
    fallbackIcon: 'luggage',
  },
  {
    id: 'muslogy-sienna-cargo-net',
    title: 'Trunk Cargo Net',
    category: 'protection',
    brand: 'Muslogy',
    destinationType: 'direct_partner',
    discountCode: 'Toyotawaits',
    discountText: '2% off',
    description: 'Secures groceries and gear.',
    estimatedPriceCad: '$26 – $34 CAD',
    url: '/out/muslogy-sienna-cargo-net',
    amazonFallbackQuery: 'Muslogy trunk cargo net Toyota',
    applicableModels: ['Sienna', 'sienna', 'sienna-hybrid'],
    badge: 'Partner Deal · 2% Off',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/muslogy-sienna-cargo-net.webp',
    fallbackIcon: 'luggage',
  },
  {
    id: 'muslogy-grand-highlander-cargo-net',
    title: 'Trunk Cargo Net',
    category: 'protection',
    brand: 'Muslogy',
    destinationType: 'direct_partner',
    discountCode: 'Toyotawaits',
    discountText: '2% off',
    description: 'Secures groceries and gear.',
    estimatedPriceCad: '$26 – $34 CAD',
    url: '/out/muslogy-grand-highlander-cargo-net',
    amazonFallbackQuery: 'Muslogy trunk cargo net Toyota',
    applicableModels: ['Grand Highlander', 'grand-highlander', 'grand highlander', 'Grand Highlander Hybrid'],
    badge: 'Partner Deal · 2% Off',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/muslogy-grand-highlander-cargo-net.webp',
    fallbackIcon: 'luggage',
  },
  {
    id: 'sienna-compact-spare-tire-kit',
    title: 'Compact Spare Tire & Jack Kit',
    category: 'protection',
    description:
      'Complete donut wheel, scissor jack, lug wrench, and carrying case for trims shipped with only a sealant kit.',
    estimatedPriceCad: '$600 – $1,150 CAD',
    url: buildAmazonCaSearchUrl('2021-2027 Toyota Sienna compact spare tire kit'),
    searchQuery: '2021-2027 Toyota Sienna compact spare tire kit',
    amazonFallbackQuery: '2021-2027 Toyota Sienna compact spare tire kit',
    applicableModels: ['Sienna', 'sienna', 'sienna-hybrid'],
    badge: 'No Factory Spare Fix',
    fallbackIcon: 'wrench',
  },
  {
    id: 'prius-compact-spare-tire-kit',
    title: 'Compact Spare Tire & Jack Kit',
    category: 'protection',
    description:
      'Emergency spare wheel and jack kit to avoid being stranded by hard-to-find Prius tire sizes.',
    estimatedPriceCad: '$550 – $1,100 CAD',
    url: buildAmazonCaSearchUrl('2023-2027 Toyota Prius compact spare tire kit'),
    searchQuery: '2023-2027 Toyota Prius compact spare tire kit',
    amazonFallbackQuery: '2023-2027 Toyota Prius compact spare tire kit',
    applicableModels: ['Prius', 'prius', 'prius-prime', 'prius-phev'],
    badge: 'Essential for 19" & 17" Trims',
    fallbackIcon: 'wrench',
  },
  {
    id: 'corolla-cross-hybrid-spare-tire-kit',
    title: 'Hybrid Compact Spare Tire Kit',
    category: 'protection',
    description:
      'Model-specific spare wheel and changing kit for Corolla Cross Hybrid trims that omit the factory spare well.',
    estimatedPriceCad: '$485 – $1,150 CAD',
    url: buildAmazonCaSearchUrl('2023-2027 Toyota Corolla Cross Hybrid spare tire kit'),
    searchQuery: '2023-2027 Toyota Corolla Cross Hybrid spare tire kit',
    amazonFallbackQuery: '2023-2027 Toyota Corolla Cross Hybrid spare tire kit',
    applicableModels: ['Corolla Cross', 'corolla-cross', 'corolla-cross-hybrid'],
    badge: 'Hybrid Trims Only',
    fallbackIcon: 'wrench',
  },
  {
    id: 'corolla-hybrid-spare-tire-kit',
    title: 'Compact Spare Tire & Jack Kit',
    category: 'protection',
    description:
      'Space-saving emergency spare and jack kit for Corolla Hybrid models equipped only with a 12V sealant kit.',
    estimatedPriceCad: '$480 – $1,050 CAD',
    url: buildAmazonCaSearchUrl('Toyota Corolla Hybrid compact spare tire kit'),
    searchQuery: 'Toyota Corolla Hybrid compact spare tire kit',
    amazonFallbackQuery: 'Toyota Corolla Hybrid compact spare tire kit',
    applicableModels: ['Corolla', 'corolla', 'corolla-hybrid'],
    badge: 'Hybrid Repair-Kit Upgrade',
    fallbackIcon: 'wrench',
  },
  {
    id: 'bz4x-compact-spare-tire-kit',
    title: 'Compact Spare Tire & Jack Kit',
    category: 'protection',
    description:
      'Cargo-stowed compact spare wheel and jack kit for bZ / bZ4X models without a factory spare tire.',
    estimatedPriceCad: '$600 – $1,150 CAD',
    url: buildAmazonCaSearchUrl('Toyota bZ4X compact spare tire kit'),
    searchQuery: 'Toyota bZ4X compact spare tire kit',
    amazonFallbackQuery: 'Toyota bZ4X compact spare tire kit',
    applicableModels: ['bz4x', 'bz'],
    badge: 'EV Roadside Backup',
    fallbackIcon: 'wrench',
  },
  {
    id: 'rav4-padded-armrest-cover',
    title: 'Custom-Fit Padded Center Console Armrest Cover',
    category: 'comfort',
    description: 'Soft memory-foam padded neoprene/leatherette slip cover that relieves forearm fatigue on long trips and protects the factory armrest from sweat, pets, and wear.',
    estimatedPriceCad: '$24 – $32 CAD',
    url: buildAmazonCaSearchUrl('Toyota RAV4 2019-2026 center console armrest cover cushion pad'),
    applicableModels: ['rav4', 'rav4-hybrid', 'rav4-prime', 'universal'],
    badge: 'Long-Drive Pick',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/armrest-cover.webp',
    fallbackIcon: 'layers',
  },
  {
    id: 'lateral-console-knee-cushion',
    title: 'Console Knee Pad',
    category: 'comfort',
    description: 'Stops right knee soreness.',
    estimatedPriceCad: '$14 – $19 CAD',
    url: buildAmazonCaSearchUrl('car center console knee cushion pad'),
    applicableModels: ['rav4', 'rav4-hybrid', 'rav4-prime', 'universal'],
    badge: 'Road Trip Essential',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/knee-cushion.webp',
    fallbackIcon: 'layers',
  },
  {
    id: 'all-weather-floor-liners',
    title: 'All-Weather Liners',
    category: 'protection',
    description: 'Laser-fit spill and slush protection.',
    estimatedPriceCad: '$120 – $189 CAD',
    url: buildAmazonCaSearchUrl('Toyota all weather floor mats liners TPE'),
    searchQuery: 'TuxMat all weather floor liners toyota',
    amazonFallbackQuery: 'TuxMat all weather floor liners toyota',
    applicableModels: ['RAV4', 'RAV4 Hybrid', 'RAV4 Plug-in Hybrid', 'Sienna', 'Grand Highlander', 'Tacoma', 'Highlander', 'Corolla', 'Corolla Hatchback', 'Corolla Cross', 'universal'],
    badge: 'Essential',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/tuxmat-floor-liners.webp',
    fallbackIcon: 'layers',
  },
  {
    id: '4k-front-rear-dash-cam',
    title: 'Integrated Dash Cam',
    category: 'tech',
    description: 'Stealth OEM mirror-tap recording.',
    estimatedPriceCad: '$169 – $289 CAD',
    url: buildAmazonCaSearchUrl('Fitcamx dash cam Toyota RAV4 OEM 4K'),
    searchQuery: 'Fitcamx 4k dash cam toyota',
    amazonFallbackQuery: 'Fitcamx 4k dash cam toyota',
    applicableModels: ['universal', 'RAV4', 'Sienna', 'Grand Highlander', 'Tacoma', 'Highlander', 'Camry', 'Corolla', 'Corolla Hatchback'],
    badge: 'Top Pick',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/fitcamx-rav4.webp',
    fallbackIcon: 'camera',
  },
  {
    id: 'infotainment-screen-protector',
    title: 'Screen Protector',
    category: 'protection',
    brand: 'Spigen',
    description: 'Stops fingerprints and glare.',
    estimatedPriceCad: '$19 – $29 CAD',
    url: buildAmazonCaSearchUrl('Spigen tempered glass screen protector Toyota multimedia'),
    searchQuery: 'Spigen tempered glass screen protector Toyota multimedia',
    amazonFallbackQuery: 'Spigen tempered glass screen protector toyota',
    applicableModels: ['universal', 'RAV4', 'Sienna', 'Grand Highlander', 'Tacoma', 'Highlander', 'Camry', 'Prius', '4Runner', 'Land Cruiser'],
    badge: 'Community Favorite',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/spigen-screen-protector.webp',
    fallbackIcon: 'layout-grid',
  },
  {
    id: 'rfid-faraday-key-fob-pouch',
    title: 'Faraday Key Pouch',
    category: 'protection',
    brand: 'TICONN',
    description: 'Blocks keyless relay theft.',
    estimatedPriceCad: '$14 – $24 CAD',
    url: buildAmazonCaSearchUrl('Faraday bag key fob signal protector pouch'),
    searchQuery: 'Faraday bag key fob signal protector pouch',
    amazonFallbackQuery: 'Faraday key fob signal blocker pouch',
    asin_ca: 'B07MDF5TX9',
    asin_us: 'B07MDF5TX9',
    applicableModels: ['universal'],
    badge: 'Essential',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/faraday-pouch.webp',
    fallbackIcon: 'lock',
  },
  {
    id: 'noco-gb40-jump-pack',
    title: '12V Jump Starter',
    category: 'care',
    brand: 'NOCO',
    description: 'Compact 1000A winter jump pack.',
    estimatedPriceCad: '$129 – $149 CAD',
    url: buildAmazonCaSearchUrl('NOCO Boost GB40 12V lithium jump starter'),
    searchQuery: 'NOCO Boost GB40 12V lithium jump starter',
    asin_ca: 'B015TKUPIC',
    asin_us: 'B015TKUPIC',
    applicableModels: ['universal'],
    badge: 'Emergency & Winter',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/noco-gb40-jump-pack.webp',
    fallbackIcon: 'battery',
  },
  {
    id: 'portable-tire-inflator',
    title: 'Cordless Tire Inflator',
    category: 'care',
    brand: 'Fanttik',
    description: 'Auto-stop 150 PSI air pump.',
    estimatedPriceCad: '$65 – $89 CAD',
    url: buildAmazonCaSearchUrl('portable cordless tire inflator auto shutoff 150 PSI'),
    searchQuery: 'portable cordless tire inflator auto shutoff 150 PSI',
    applicableModels: ['universal'],
    badge: 'Winter Prep',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/noco-gb40-jump-pack.webp',
    fallbackIcon: 'zap',
  },
  {
    id: 'wireless-carplay-adapter',
    title: 'Wireless CarPlay Adapter',
    category: 'tech',
    brand: 'CarlinKit / Auto',
    description: 'Instant wireless CarPlay & Android Auto.',
    estimatedPriceCad: '$45 – $65 CAD',
    url: buildAmazonCaSearchUrl('wireless carplay android auto adapter toyota'),
    searchQuery: 'wireless carplay android auto adapter toyota',
    applicableModels: ['universal'],
    badge: 'Tech & Connectivity',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/wireless-carplay-adapter.webp',
    fallbackIcon: 'wifi',
  },
  {
    id: 'level-2-evse-charger',
    title: 'Home EV Charger',
    category: 'tech',
    brand: 'Grizzl-E',
    description: 'Fast Level 2 home charging.',
    estimatedPriceCad: '$499 – $549 CAD',
    url: buildAmazonCaSearchUrl('Level 2 EV charger 40A NEMA 14-50 J1772'),
    searchQuery: 'Level 2 EV charger 40A NEMA 14-50 J1772',
    asin_ca: 'B082LMVSLY',
    asin_us: 'B082LMVSLY',
    applicableModels: ['universal'],
    badge: 'PHEV Charging',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/grizzl-e-charger.webp',
    fallbackIcon: 'zap',
  },
  {
    id: 'ceramic-interior-leather-protection',
    title: 'Ceramic Interior & SofTex Leather Protection Kit',
    category: 'care',
    description: 'Hydrophobic UV-blocking barrier coating for SofTex synthetic and genuine leather seats, shielding against blue jean dye and winter salt crust.',
    estimatedPriceCad: '$28 – $45 CAD',
    url: buildAmazonCaSearchUrl('ceramic interior protectant spray leather softex UV protection'),
    applicableModels: ['universal'],
    badge: 'Top Pick',
    imageUrl: '/assets/gear/ceramic-interior-protection.webp',
    fallbackIcon: 'shield',
  },
  {
    id: 'fast-usbc-pd-car-charger',
    title: '65W Fast Charger',
    category: 'tech',
    description: 'Ultra-fast dual phone charging.',
    estimatedPriceCad: '$19 – $32 CAD',
    url: buildAmazonCaSearchUrl('flush fit 65W dual USB C car charger'),
    searchQuery: 'flush fit 65W dual USB C car charger',
    applicableModels: ['universal'],
    badge: 'Community Favorite',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/fast-usbc-charger.webp',
    fallbackIcon: 'zap',
  },
  {
    id: 'center-console-organizer-tray',
    title: 'Console Organizer',
    category: 'comfort',
    description: 'Dual-tier armrest storage divider.',
    estimatedPriceCad: '$18 – $29 CAD',
    url: buildAmazonCaSearchUrl('Toyota RAV4 center console organizer tray 2019-2026'),
    searchQuery: 'Toyota center console organizer tray',
    amazonFallbackQuery: 'Toyota center console organizer tray',
    applicableModels: ['RAV4', 'RAV4 Hybrid', 'Sienna', 'Grand Highlander', 'Tacoma', 'Highlander', 'Tundra', 'Corolla', 'Corolla Hatchback', 'universal'],
    badge: 'Top Pick',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/console-tray-organizer.webp',
    fallbackIcon: 'layout-grid',
  },
  {
    id: 'noco-12v-battery-maintainer',
    title: '12V Smart Maintainer',
    category: 'care',
    brand: 'NOCO',
    description: 'Keeps 12V battery topped.',
    estimatedPriceCad: '$39 – $55 CAD',
    url: buildAmazonCaSearchUrl('NOCO Genius1 smart battery maintainer charger'),
    searchQuery: 'NOCO Genius1 smart battery maintainer charger',
    amazonFallbackQuery: 'NOCO Genius1 smart battery maintainer charger',
    applicableModels: ['universal'],
    badge: 'Hybrid Winter Must',
    isDeliveryDayEssential: true,
    fallbackIcon: 'battery',
  },
  {
    id: 'torque-wrench-lug-socket',
    title: 'Torque Wrench Kit',
    category: 'care',
    brand: 'TEKTON / LEXIVON',
    description: 'Precision wheel lug torque.',
    estimatedPriceCad: '$59 – $89 CAD',
    url: buildAmazonCaSearchUrl('1/2 torque wrench 21mm non marring lug socket'),
    searchQuery: '1/2 torque wrench 21mm non marring lug socket',
    amazonFallbackQuery: '1/2 torque wrench 21mm non marring lug socket',
    applicableModels: ['universal'],
    badge: '76 ft-lbs Spec',
    isDeliveryDayEssential: true,
    fallbackIcon: 'wrench',
  },
  {
    id: 'obd-port-lock',
    title: 'OBD-II Port Blocker (Metal Heavy-Duty)',
    category: 'protection',
    description: 'Blocks CAN-bus key-cloning theft through the diagnostic port.',
    estimatedPriceCad: '$39 – $65 CAD',
    url: buildAmazonCaSearchUrl('OBD port lock anti theft car metal'),
    searchQuery: 'OBD port lock anti theft car metal',
    applicableModels: ['RAV4', 'RAV4 Hybrid', 'RAV4 Plug-in Hybrid', 'Highlander', 'Highlander Hybrid', 'Grand Highlander', 'Grand Highlander Hybrid', 'universal'],
    badge: 'Ontario Anti-Theft',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/faraday-pouch.webp',
    fallbackIcon: 'lock',
  },
  {
    id: 'steering-wheel-lock',
    title: 'Visible Steering Wheel Lock (Heavy-Duty)',
    category: 'protection',
    description: 'Primary visual deterrent for driveway parking.',
    estimatedPriceCad: '$45 – $89 CAD',
    url: buildAmazonCaSearchUrl('steering wheel lock anti-theft heavy duty'),
    searchQuery: 'steering wheel lock anti-theft heavy duty',
    applicableModels: ['RAV4', 'RAV4 Hybrid', 'RAV4 Plug-in Hybrid', 'Highlander', 'Highlander Hybrid', 'Grand Highlander', 'Grand Highlander Hybrid', 'universal'],
    badge: 'Ontario Anti-Theft',
    isDeliveryDayEssential: true,
    imageUrl: '/assets/gear/faraday-pouch.webp',
    fallbackIcon: 'lock',
  },
  {
    id: 'lexus-gx550-tuxmat',
    title: 'TuxMat High-Wall All-Weather Liners',
    category: 'protection',
    brand: 'TuxMat',
    destinationType: 'amazon',
    description: 'Ultimate all-weather protection custom tailored for the Lexus GX 550 with maximum wall coverage.',
    estimatedPriceCad: '$280 – $340 CAD',
    url: buildAmazonCaSearchUrl('Lexus GX 550 all weather floor mats TuxMat'),
    searchQuery: 'Lexus GX 550 all weather floor mats TuxMat',
    applicableModels: ['Lexus GX 550', 'lexus-gx550', 'GX 550', 'gx550'],
    badge: 'Direct Fit (2024–2026)',
    isDeliveryDayEssential: true,
    fallbackIcon: 'layers',
  },
  {
    id: 'lexus-tx-3row-liners',
    title: '3-Row High-Wall All-Weather Floor Liners',
    category: 'protection',
    destinationType: 'amazon',
    description: 'Precision-measured 3-row laser-fit all-weather floor liners designed for the Lexus TX.',
    estimatedPriceCad: '$260 – $320 CAD',
    url: buildAmazonCaSearchUrl('Lexus TX 3-row all weather floor mats liners'),
    searchQuery: 'Lexus TX 3-row all weather floor mats liners',
    applicableModels: ['Lexus TX', 'lexus-tx', 'TX', 'tx'],
    badge: '3-Row Coverage',
    isDeliveryDayEssential: true,
    fallbackIcon: 'layers',
  },
  {
    id: 'lexus-14in-screen-protector',
    title: 'Spigen GlasTR 14-inch Matte Tempered Glass Screen Protector',
    category: 'interior',
    brand: 'Spigen',
    destinationType: 'amazon',
    description: 'Anti-fingerprint, anti-glare 9H tempered glass screen protector custom cut for Lexus 14-inch displays.',
    estimatedPriceCad: '$32 – $38 CAD',
    url: buildAmazonCaSearchUrl('Spigen 14 inch screen protector Lexus TX GX NX'),
    searchQuery: 'Spigen 14 inch screen protector Lexus TX GX NX',
    applicableModels: [
      'Lexus GX 550',
      'lexus-gx550',
      'GX 550',
      'gx550',
      'Lexus TX',
      'lexus-tx',
      'TX',
      'tx',
      'Lexus NX',
      'lexus-nx',
      'NX',
      'nx',
      'Lexus RX',
      'lexus-rx',
      'RX',
      'rx',
      'lexus-universal',
    ],
    badge: '14" Interface Fit',
    isDeliveryDayEssential: true,
    fallbackIcon: 'layers',
  },
  {
    id: 'lexus-fitcamx-dashcam',
    title: 'FitcamX 4K OEM Integrated Dashcam (Lexus LSS+)',
    category: 'tech',
    brand: 'Fitcamx',
    destinationType: 'amazon',
    description: 'Seamless factory rearview mirror shroud housing replacement with plug-and-play wiring for Lexus models.',
    estimatedPriceCad: '$230 – $280 CAD',
    url: buildAmazonCaSearchUrl('Fitcamx dash cam Lexus RX NX TX GX OEM 4K'),
    searchQuery: 'Fitcamx dash cam Lexus RX NX TX GX OEM 4K',
    applicableModels: [
      'lexus-universal',
      'Lexus GX 550',
      'lexus-gx550',
      'GX 550',
      'gx550',
      'Lexus TX',
      'lexus-tx',
      'TX',
      'tx',
      'Lexus NX',
      'lexus-nx',
      'NX',
      'nx',
      'Lexus RX',
      'lexus-rx',
      'RX',
      'rx',
      'Lexus',
    ],
    badge: 'Zero Wire Splicing',
    isDeliveryDayEssential: true,
    fallbackIcon: 'camera',
  },
  {
    id: 'lexus-phev-evse',
    title: 'Grizzl-E Classic 40A Heavy-Duty Level 2 EV Charger',
    category: 'charging',
    brand: 'Grizzl-E',
    destinationType: 'amazon',
    description: 'Rugged Canadian-built 40A NEMA 14-50 EV charger engineered for NX 450h+ and RX 450h+ winter plug-in charging.',
    estimatedPriceCad: '$499 – $549 CAD',
    url: buildAmazonCaSearchUrl('Level 2 EV charger 40A NEMA 14-50 J1772'),
    searchQuery: 'Level 2 EV charger 40A NEMA 14-50 J1772',
    asin_ca: 'B082LMVSLY',
    asin_us: 'B082LMVSLY',
    applicableModels: [
      'Lexus NX',
      'lexus-nx',
      'NX',
      'nx',
      'Lexus RX',
      'lexus-rx',
      'RX',
      'rx',
    ],
    badge: 'Winter Rated (-40°C)',
    isDeliveryDayEssential: true,
    fallbackIcon: 'zap',
  },
];

/**
 * Normalizes vehicle model input (e.g. "rav4" -> "RAV4", "grand-highlander" -> "Grand Highlander")
 */
export function isLexusModel(model?: string | null): boolean {
  if (!model) return false;
  const clean = model.trim().toLowerCase();
  return (
    clean.startsWith('lexus') ||
    clean.includes('gx 550') ||
    clean.includes('gx550') ||
    clean === 'tx' ||
    clean === 'lexus-tx' ||
    clean === 'nx' ||
    clean === 'lexus-nx' ||
    clean === 'rx' ||
    clean === 'lexus-rx'
  );
}

function normalizeModelName(model?: string | null): string {
  if (!model) return '';
  const clean = model.trim().toLowerCase();
  if (clean === 'rav4' || clean.includes('rav4')) return 'RAV4';
  if (clean === 'sienna' || clean.includes('sienna')) return 'Sienna';
  if (clean === 'grand-highlander' || clean.includes('grand highlander')) return 'Grand Highlander';
  if (clean === 'highlander' || clean.includes('highlander')) return 'Highlander';
  if (clean === 'tacoma' || clean.includes('tacoma')) return 'Tacoma';
  if (clean === 'tundra' || clean.includes('tundra')) return 'Tundra';
  if (clean === 'camry' || clean.includes('camry')) return 'Camry';
  if (clean === 'corolla-cross' || clean.includes('corolla cross')) return 'Corolla Cross';
  if (clean === 'corolla-hatchback' || clean.includes('corolla hatchback')) return 'Corolla Hatchback';
  if (clean === 'corolla' || clean.includes('corolla')) return 'Corolla';
  if (clean === 'prius' || clean.includes('prius')) return 'Prius';
  if (clean === 'land-cruiser' || clean.includes('land cruiser')) return 'Land Cruiser';
  if (clean === 'sequoia' || clean.includes('sequoia')) return 'Sequoia';
  if (clean === 'lexus-gx550' || clean === 'gx550' || clean.includes('gx 550') || clean.includes('gx550')) return 'Lexus GX 550';
  if (clean === 'lexus-tx' || clean === 'tx' || clean.includes('lexus tx')) return 'Lexus TX';
  if (clean === 'lexus-nx' || clean === 'nx' || clean.includes('lexus nx')) return 'Lexus NX';
  if (clean === 'lexus-rx' || clean === 'rx' || clean.includes('lexus rx')) return 'Lexus RX';
  return model.trim();
}

export const COMMUNITY_TOP_PICK_BADGE = '🔥 Community Top Pick';

/**
 * Sorts accessory items by recent 30-day click telemetry (popularity weights).
 * 1. Primary: Sort descending by recent click count.
 * 2. Secondary / Fallback: Preserve original curated order (priority).
 * 3. Badge Enhancement: The #1 clicked item (clicks > 0) is tagged '🔥 Community Top Pick'.
 */
export function sortAccessoriesByPopularity(
  items: AccessoryItem[],
  popularityWeights?: Record<string, number>
): AccessoryItem[] {
  if (!popularityWeights || Object.keys(popularityWeights).length === 0) {
    return items;
  }

  const withIndex = items.map((item, originalIndex) => ({
    item,
    originalIndex,
    clicks: Number(popularityWeights[item.id]) || 0,
  }));

  withIndex.sort((a, b) => {
    if (b.clicks !== a.clicks) {
      return b.clicks - a.clicks;
    }
    return a.originalIndex - b.originalIndex;
  });

  return withIndex.map(({ item, clicks }, rank) => {
    if (rank === 0 && clicks > 0) {
      return {
        ...item,
        badge: COMMUNITY_TOP_PICK_BADGE,
      };
    }
    return item;
  });
}

/**
 * Returns curated delivery-day gear, tailoring queries and links to the vehicle model when available.
 * Supports optional 30-day telemetry click weighting for dynamic popularity ranking.
 */
export function isAudioEquipmentItem(item: {
  category?: string;
  id?: string;
  title?: string;
  description?: string;
}): boolean {
  const cat = (item.category || '').toLowerCase();
  const id = (item.id || '').toLowerCase();
  const title = (item.title || '').toLowerCase();
  const desc = (item.description || '').toLowerCase();

  return (
    cat.includes('audio') ||
    id.includes('speaker') ||
    id.includes('subwoofer') ||
    id.includes('amplifier') ||
    id.includes('beat-sonic') ||
    id.includes('tweeter') ||
    title.includes('speaker') ||
    title.includes('subwoofer') ||
    title.includes('amplifier') ||
    title.includes('beat-sonic') ||
    title.includes('tweeter') ||
    desc.includes('speaker') ||
    desc.includes('subwoofer') ||
    desc.includes('amplifier')
  );
}

export function getAccessoriesForModel(
  modelName?: string | null,
  popularityWeights?: Record<string, number>
): AccessoryItem[] {
  const normalized = normalizeModelName(modelName);
  const isLexus = isLexusModel(modelName) || isLexusModel(normalized);

  let matching: AccessoryItem[];
  if (isLexus) {
    // Resolve Lexus models to dedicated luxury accessories, bypassing generic Toyota defaults
    matching = ESSENTIAL_ACCESSORIES.filter((item) => {
      return item.applicableModels.some((m) => {
        const lower = m.toLowerCase();
        return (
          lower === 'lexus-universal' ||
          lower === (normalized || '').toLowerCase() ||
          (normalized || '').toLowerCase().includes(lower) ||
          (modelName && lower === modelName.toLowerCase())
        );
      });
    });
  } else if (!normalized) {
    // Return universal essentials
    matching = ESSENTIAL_ACCESSORIES.filter((item) =>
      item.applicableModels.includes('universal')
    );
  } else {
    // Filter items that match the model or are universal
    matching = ESSENTIAL_ACCESSORIES.filter((item) => {
      if (item.id === 'corolla-hybrid-spare-tire-kit' && normalized.toLowerCase() === 'corolla cross') {
        return false;
      }
      if (item.applicableModels.includes('universal')) return true;
      return item.applicableModels.some(
        (m) =>
          m.toLowerCase() === normalized.toLowerCase() ||
          normalized.toLowerCase().includes(m.toLowerCase())
      );
    });
  }

  // Exclude audio equipment from Day 1 / delivery-day gear lists
  matching = matching.filter((item) => !isAudioEquipmentItem(item));

  // Dynamically tailor search queries for model-specific items
  const tailored = matching.map((item) => {
    if (item.id === 'all-weather-floor-liners') {
      const q = normalized?.toLowerCase() === 'sienna'
        ? 'Toyota Sienna all weather floor mats 2021-2026'
        : normalized?.toLowerCase() === 'grand highlander'
        ? 'Toyota Grand Highlander all weather floor mats liners'
        : normalized?.toLowerCase() === 'highlander'
        ? 'TuxMat Toyota Highlander 2020-2027 all weather floor mats'
        : normalized?.toLowerCase() === 'rav4'
        ? 'TuxMat Toyota RAV4 custom all weather floor mats'
        : normalized?.toLowerCase() === 'corolla cross'
        ? 'TuxMat Toyota Corolla Cross all weather floor mats'
        : normalized?.toLowerCase().includes('corolla')
        ? 'TuxMat Toyota Corolla all weather floor mats'
        : `Toyota ${normalized || 'universal'} all weather floor mats liners TPE`;
      return {
        ...item,
        url: buildAmazonCaSearchUrl(q),
      };
    }
    if (item.id === '4k-front-rear-dash-cam') {
      const q = normalized?.toLowerCase() === 'corolla cross'
        ? 'Fitcamx 4K dash cam Toyota Corolla Cross'
        : normalized?.toLowerCase().includes('corolla')
        ? 'Fitcamx 4K dash cam Toyota Corolla'
        : normalized?.toLowerCase() === 'highlander'
        ? 'Fitcamx 4K dash cam Toyota Highlander 2020-2026'
        : normalized?.toLowerCase().includes('rav4')
        ? 'Fitcamx dash cam Toyota RAV4 OEM 4K'
        : `Fitcamx dash cam Toyota ${normalized || 'OEM'} 4K`;
      return {
        ...item,
        url: buildAmazonCaSearchUrl(q),
      };
    }
    if (item.id === 'infotainment-screen-protector') {
      const q = normalized?.toLowerCase() === 'highlander'
        ? 'Spigen tempered glass screen protector Toyota Highlander 12.3'
        : normalized?.toLowerCase() === 'corolla cross'
        ? 'Spigen tempered glass screen protector Toyota Corolla Cross 8 inch 10.5'
        : normalized?.toLowerCase().includes('corolla')
        ? 'Spigen tempered glass screen protector Toyota Corolla 8 inch 10.5'
        : `Toyota ${normalized || 'universal'} screen protector tempered glass 9H`;
      return {
        ...item,
        url: buildAmazonCaSearchUrl(q),
      };
    }
    if (item.id === 'center-console-organizer-tray') {
      const q = normalized?.toLowerCase() === 'corolla cross'
        ? 'Toyota Corolla Cross center console organizer tray'
        : normalized?.toLowerCase().includes('corolla')
        ? 'Toyota Corolla center console organizer tray'
        : normalized?.toLowerCase() === 'highlander'
        ? 'Toyota Highlander 2020-2027 center console organizer tray'
        : normalized?.toLowerCase().includes('rav4')
        ? 'Toyota RAV4 center console organizer tray 2019-2026'
        : `Toyota ${normalized || 'universal'} center console organizer tray`;
      return {
        ...item,
        url: buildAmazonCaSearchUrl(q),
      };
    }
    return item;
  });

  // Dynamically sort by popularity weights when available
  const sorted = sortAccessoriesByPopularity(tailored, popularityWeights);

  return sorted.slice(0, 8);
}
