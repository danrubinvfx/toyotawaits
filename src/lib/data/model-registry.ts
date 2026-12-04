import { CANADIAN_VEHICLE_CATALOG } from '@/lib/data/vehicles';

export interface ModelRegistryEntry {
  slug: string;
  name: string; // e.g. "Toyota RAV4"
  shortName: string; // e.g. "RAV4"
  dbFilter: string;
  powertrains: string[];
  baseMedian: number;
  baseP25: number;
  baseP75: number;
  startingMsrpCad?: number;
  startingMsrpUsd?: number;
  make?: string;
  defaultWaitDays?: number;
  p25Days?: number;
  p75Days?: number;
  clampCap?: number;
  sisterModelSlug?: string;
  sisterModelName?: string;
  popularTrims: Array<{
    trim: string;
    powertrain: string;
    spread: string;
    status: 'High Demand' | 'Balanced' | 'Constrained';
  }>;
  trims?: Array<{
    trim: string;
    powertrain: string;
    estWait: string;
    allocationShare: string;
    keyUpgrades: string;
    startingMsrpCad: string;
    startingMsrpUsd?: string;
  }>;
  allocationTips: string[];
  faqs: Array<{
    question: string;
    answer: string;
  }>;
  metaTitle?: string;
  metaDescription?: string;
  title?: string;
  h1?: string;
}

export const MODEL_REGISTRY: Record<string, ModelRegistryEntry> = {
  'rav4': {
    slug: 'rav4',
    name: 'Toyota RAV4',
    shortName: 'RAV4',
    dbFilter: 'rav4',
    title: 'Toyota RAV4 Wait Times Canada (2026–2027 Delivery Tracker) | ToyotaWaits',
    metaTitle: 'Toyota RAV4 Wait Times Canada (2026–2027 Delivery Tracker) | ToyotaWaits',
    metaDescription:
      'Real Canadian wait times and MSRP breakdown for the 100% electrified 2026–2027 Toyota RAV4 Hybrid and Plug-in Hybrid (gas-only discontinued after 2025). Crowdsourced dealer delivery reports for BC, Ontario, and Alberta.',
    powertrains: ['Hybrid', 'Plug-in Hybrid'],
    startingMsrpCad: 37500,
    startingMsrpUsd: 32300,
    baseMedian: 240,
    baseP25: 150,
    baseP75: 380,
    popularTrims: [
      { trim: 'Hybrid LE AWD', powertrain: 'Hybrid', spread: '4–7 months (120–210 days)', status: 'High Demand' },
      { trim: 'Hybrid XLE / Woodland AWD', powertrain: 'Hybrid', spread: '5–9 months (150–270 days)', status: 'High Demand' },
      { trim: 'Hybrid XSE / Limited AWD', powertrain: 'Hybrid', spread: '6–9 months (180–270 days)', status: 'High Demand' },
      { trim: 'Plug-in Hybrid SE / XSE / GR SPORT AWD', powertrain: 'Plug-in Hybrid', spread: '10–14 months (300–420 days)', status: 'Constrained' },
    ],
    trims: [
      {
        trim: 'Hybrid LE AWD (US: LE FWD/AWD)',
        powertrain: 'Hybrid',
        estWait: '4–7 mos',
        allocationShare: '~26% share',
        keyUpgrades: '2.5L Hybrid (229–236 hp AWD), 17" alloys, 10.5" screen, 12.3" cluster, TSS 4.0, heated front seats (CA)',
        startingMsrpCad: '$37,500 CAD',
        startingMsrpUsd: '$32,300 USD',
      },
      {
        trim: 'Hybrid XLE / XLE Premium AWD (US: SE / XLE Premium)',
        powertrain: 'Hybrid',
        estWait: '5–8 mos',
        allocationShare: '~26% share',
        keyUpgrades: '18" alloys, SofTex seats, power liftgate, wireless charger, moonroof',
        startingMsrpCad: '$41,500 CAD',
        startingMsrpUsd: '$36,500 USD',
      },
      {
        trim: 'Hybrid Woodland AWD (US: HEV & PHEV)',
        powertrain: 'Hybrid',
        estWait: '6–9 mos',
        allocationShare: '~8% share',
        keyUpgrades: '9.1" clearance (2027), 18" black wheels w/ A/T tires, Rigid LED fogs, roof crossbars, tow hitch, 120V outlet',
        startingMsrpCad: '$45,950 CAD',
        startingMsrpUsd: '$40,655 USD',
      },
      {
        trim: 'Hybrid XSE / Limited AWD',
        powertrain: 'Hybrid',
        estWait: '6–9 mos',
        allocationShare: '~18% share',
        keyUpgrades: '12.9" touchscreen, 20" black alloys (XSE) / 18" (Limited), ventilated front seats, 9-speaker JBL, Panoramic View Monitor',
        startingMsrpCad: '$48,850 CAD',
        startingMsrpUsd: '$41,900 USD',
      },
      {
        trim: 'Plug-in Hybrid (PHEV) SE AWD',
        powertrain: 'Plug-in Hybrid',
        estWait: '10–14 mos',
        allocationShare: '~12% share',
        keyUpgrades: '321–324 hp 6th-gen PHEV, ~80 km (52 mi) EV range, 18" black alloys, native NACS + DC fast charging & 11 kW AC (2027)',
        startingMsrpCad: '$48,750 CAD',
        startingMsrpUsd: '$42,100 USD',
      },
      {
        trim: 'Plug-in Hybrid (PHEV) XSE / GR SPORT AWD',
        powertrain: 'Plug-in Hybrid',
        estWait: '10–14 mos',
        allocationShare: '~10% share',
        keyUpgrades: '20" alloys, 12.9" screen, GR-tuned suspension & aero (GR SPORT) or JBL/Tech Pkg (XSE), native NACS (2027)',
        startingMsrpCad: '$56,400 CAD',
        startingMsrpUsd: '$47,800 USD',
      },
    ],
    allocationTips: [
      'The 2026–2027 RAV4 lineup is 100% electrified (Hybrid & Plug-in Hybrid only; gas-only models were discontinued after 2025).',
      'Factory production batches prioritize higher-margin XLE, XSE, and Limited AWD trims over base LE AWD trims.',
      'Port-installed hitch and electronic accessory packages may introduce 2–3 weeks of processing time at shipping docks in Vancouver or Halifax.',
      'Placing non-binding deposits at two separate high-allocation dealership groups increases your chance of catching an abandoned factory allocation slot.',
    ],
    faqs: [
      {
        question: 'What is the average wait time for a Toyota RAV4 in Canada in 2026–2027?',
        answer: 'For 2026–2027, the Toyota RAV4 lineup is 100% electrified (Hybrid and Plug-in Hybrid only; gas-only was discontinued after 2025). The Canadian national median wait time is approximately 4 to 9 months for Hybrid models and 10 to 14 months for Plug-in Hybrid (PHEV) variants, with provincial rebate programs heavily influencing delivery speeds.',
      },
      {
        question: 'Which Canadian province has the shortest wait time for the RAV4?',
        answer: 'Alberta, Ontario, and Prairie provinces generally report shorter wait times (often 30–60 days faster) due to lower government electrification subsidy demand compared to British Columbia and Quebec.',
      },
      {
        question: 'Why are RAV4 Plug-in Hybrid wait times longer than Hybrid models?',
        answer: 'High demand driven by provincial EV incentives (such as CleanBC and Roulez vert), along with battery module supply limits, creates significant national queue pressure for the Plug-in Hybrid compared to standard Hybrid allocations.',
      },
      {
        question: 'Can Canadian dealerships charge above MSRP for a Toyota RAV4?',
        answer: 'Under provincial automotive regulations like OMVIC in Ontario and VSA in BC, all-in advertised pricing is mandatory. While outright dealer markup is legally restricted on advertised vehicles, buyers should watch for mandatory dealer add-ons.',
      },
    ],
  },
  'sienna': {
    slug: 'sienna',
    name: 'Toyota Sienna',
    shortName: 'Sienna',
    dbFilter: 'sienna',
    title: 'Toyota Sienna Wait Times Canada (2026 Tracker) — Ontario & BC Backlog | ToyotaWaits',
    metaTitle: 'Toyota Sienna Wait Times Canada (2026 Tracker) — Ontario & BC Backlog | ToyotaWaits',
    metaDescription:
      'Current crowdsourced wait times for the 2026 Toyota Sienna Hybrid across Canada. Check real delivery timelines for Ontario (GTA), British Columbia, and Alberta.',
    powertrains: ['Hybrid AWD / FWD'],
    baseMedian: 410,
    baseP25: 350,
    baseP75: 420,
    popularTrims: [
      { trim: 'LE FWD (8-Passenger)', powertrain: 'Hybrid AWD / FWD', spread: '8–11 months (240–330 days)', status: 'High Demand' },
      { trim: 'LE / XLE AWD (8-Passenger)', powertrain: 'Hybrid AWD / FWD', spread: '10–13 months (300–390 days)', status: 'Constrained' },
      { trim: 'XSE AWD (7-Passenger)', powertrain: 'Hybrid AWD / FWD', spread: '11–14 months (330–420 days)', status: 'Constrained' },
      { trim: 'Limited / Platinum AWD', powertrain: 'Hybrid AWD / FWD', spread: '12–14 months (360–420 days)', status: 'Constrained' },
    ],
    allocationTips: [
      'The Sienna remains one of the highest-demand vehicles across Canada due to sole-hybrid minivan fuel economy and limited total plant output.',
      '8-passenger configurations (LE/XLE) tend to allocate slightly faster than 7-passenger captain chair models with specialized rear entertainment units.',
      'Factory-ordered rear hitch receivers frequently trigger hold notices—consider taking delivery bare and adding an aftermarket receiver with kick-sensor bracket later.',
      'Dealers in urban centres receive larger allocation batches monthly; contacting mid-sized regional dealerships can occasionally uncover cancelled buyer allocations.',
    ],
    faqs: [
      {
        question: 'What is the average wait time for a Toyota Sienna in Canada in 2026?',
        answer: 'In 2026, the Canadian national median wait time for a Toyota Sienna Hybrid is approximately 11 to 14 months (350 to 420 days). It continues to be one of the tightest allocations in the Toyota lineup.',
      },
      {
        question: 'Which Canadian province has the shortest wait time for the Sienna?',
        answer: 'Ontario and Alberta dealerships with high total volume allocations report slightly shorter wait times, whereas BC and Quebec allocations face extended waiting lists.',
      },
      {
        question: 'Is every Toyota Sienna sold in Canada a hybrid?',
        answer: 'All current generation Toyota Sienna models sold in Canada come standard with an ultra-efficient Hybrid powertrain, available in either FWD or Electronic On-Demand AWD.',
      },
      {
        question: 'How does dealer allocation work for the Sienna in Canada?',
        answer: 'Toyota Canada allocates Siennas based on dealership sales volume, turn rate, and market share. High-volume dealerships receive more allocations per cycle, though their waitlists are correspondingly larger.',
      },
    ],
  },
  'grand-highlander': {
    slug: 'grand-highlander',
    name: 'Toyota Grand Highlander',
    shortName: 'Grand Highlander',
    dbFilter: 'grand highlander',
    powertrains: ['Gas', 'Hybrid', 'Hybrid MAX'],
    baseMedian: 300,
    baseP25: 240,
    baseP75: 360,
    title: 'Toyota Grand Highlander Wait Times Canada (2026–2027 Backlog Tracker) | ToyotaWaits',
    metaTitle: 'Toyota Grand Highlander Wait Times Canada (2026–2027 Backlog Tracker) | ToyotaWaits',
    metaDescription: 'Track real crowdsourced wait times and backlog queues for the 2026 Toyota Grand Highlander & Hybrid across Canada. Check regional lead times and allocations.',
    popularTrims: [
      { trim: 'XLE AWD (Gas Turbo)', powertrain: 'Gas', spread: '4–6 months (120–180 days)', status: 'Balanced' },
      { trim: 'Limited AWD (Gas Turbo)', powertrain: 'Gas', spread: '5–7 months (150–210 days)', status: 'Balanced' },
      { trim: 'XLE / Limited Hybrid AWD', powertrain: 'Hybrid', spread: '8–12 months (240–360 days)', status: 'High Demand' },
      { trim: 'Platinum Hybrid MAX AWD', powertrain: 'Hybrid MAX', spread: '10–13 months (300–400 days)', status: 'Constrained' },
    ],
    trims: [
      {
        trim: 'XLE',
        powertrain: 'Gas Turbo & Hybrid AWD',
        estWait: '5–8 mos (Gas) / 8–12 mos (Hybrid)',
        allocationShare: '~40% share',
        keyUpgrades: '7- or 8-passenger, 12.3" touchscreen, SofTex, power liftgate, heated steering wheel',
        startingMsrpCad: '$53,180 CAD',
        startingMsrpUsd: '$45,500 USD',
      },
      {
        trim: 'Hybrid Woodland Edition (2027+)',
        powertrain: 'Hybrid',
        estWait: '9–13 mos',
        allocationShare: '~10% share',
        keyUpgrades: '+12 mm lift, Falken Wildpeak A/T tires, 18" matte black wheels, 1,500W inverter',
        startingMsrpCad: '$58,900 CAD',
        startingMsrpUsd: '$49,800 USD',
      },
      {
        trim: 'Limited',
        powertrain: 'Gas Turbo & Hybrid AWD',
        estWait: '8–12 mos',
        allocationShare: '~30% share',
        keyUpgrades: '20" wheels, leather, ventilated front & heated 2nd-row seats, 12.3" digital gauge, JBL',
        startingMsrpCad: '$61,450 CAD',
        startingMsrpUsd: '$51,800 USD',
      },
      {
        trim: 'Hybrid MAX Platinum AWD',
        powertrain: 'Hybrid MAX',
        estWait: '10–14 mos',
        allocationShare: '~20% share',
        keyUpgrades: '362-hp 2.4L Turbo Hybrid MAX, 5,000-lb towing, HUD, Panoramic View Monitor, digital mirror',
        startingMsrpCad: '$68,750 CAD',
        startingMsrpUsd: '$57,900 USD',
      },
    ],
    allocationTips: [
      'The 2.4L Turbo Gas configuration has substantially shorter wait times than the 2.5L Hybrid or performance Hybrid MAX variants.',
      'Hybrid MAX Platinum trims face specialty chip and inverter component constraints, leading to longer production queues.',
      'Bench seating configurations in XLE trims often receive build slots sooner than second-row captain chairs.',
      'Check dealer pipeline allocations at the start of each month when regional distribution sheets update.',
    ],
    faqs: [
      {
        question: 'What is the average wait time for a Toyota Grand Highlander in Canada in 2026?',
        answer: 'Canadian wait times for the 2026 Grand Highlander average 4 to 6 months for Gas Turbo models, 8 to 12 months for standard Hybrid models, and 10 to 13 months for the top-tier Hybrid MAX Platinum.',
      },
      {
        question: 'Which powertrain is easiest to get on the Grand Highlander?',
        answer: 'The 2.4L Turbo Gas model offers the fastest delivery timeline across Canada, typically arriving several months ahead of the hybrid variants.',
      },
      {
        question: 'Does the Grand Highlander qualify for Canadian EV/hybrid rebates?',
        answer: 'As a non-plug-in conventional hybrid, the Grand Highlander does not qualify for federal iZEV rebates, keeping the buyer waitlist purely consumer-driven without subsidy distortion.',
      },
    ],
  },
  'highlander': {
    slug: 'highlander',
    name: 'Toyota Highlander',
    shortName: 'Highlander',
    dbFilter: 'highlander',
    title: 'Toyota Highlander Wait Times Canada (2026–2027 Delivery Tracker) | ToyotaWaits',
    metaTitle: 'Toyota Highlander Wait Times Canada (2026–2027 Delivery Tracker) | ToyotaWaits',
    powertrains: ['Gas', 'Hybrid'],
    baseMedian: 180,
    baseP25: 120,
    baseP75: 270,
    popularTrims: [
      { trim: 'LE / XLE AWD (Gas)', powertrain: 'Gas', spread: '2–4 months (60–120 days)', status: 'Balanced' },
      { trim: 'Limited / Platinum AWD (Gas)', powertrain: 'Gas', spread: '3–5 months (90–150 days)', status: 'Balanced' },
      { trim: 'LE / XLE Hybrid AWD', powertrain: 'Hybrid', spread: '5–8 months (150–240 days)', status: 'High Demand' },
      { trim: 'Limited / Platinum Hybrid AWD', powertrain: 'Hybrid', spread: '6–9 months (180–270 days)', status: 'High Demand' },
    ],
    allocationTips: [
      'The standard Highlander enjoys healthy production pipelines as some 3-row demand has shifted to the larger Grand Highlander.',
      'Gas turbo models are frequently available in dealer inventory or pipeline transit within 60 to 90 days.',
      'Hybrid AWD remains popular for winter commuters—allocating to high-volume Ontario and Quebec dealers provides steady delivery windows.',
    ],
    faqs: [
      {
        question: 'What is the wait time for a Toyota Highlander in Canada?',
        answer: 'Wait times for the Toyota Highlander in Canada range from 2 to 4 months for Gas models and 5 to 8 months for Highlander Hybrid models.',
      },
      {
        question: 'Is the Highlander easier to get than the Grand Highlander?',
        answer: 'The standard Toyota Highlander typically has shorter wait times by 2 to 4 months compared to equivalent Grand Highlander hybrid trims.',
      },
    ],
  },
  'prius': {
    slug: 'prius',
    name: 'Toyota Prius',
    shortName: 'Prius',
    dbFilter: 'prius',
    title: 'Toyota Prius Wait Times Canada (2026–2027 Delivery Tracker) | ToyotaWaits',
    metaTitle: 'Toyota Prius Wait Times Canada (2026–2027 Delivery Tracker) | ToyotaWaits',
    powertrains: ['Hybrid', 'Plug-in Hybrid'],
    baseMedian: 140,
    baseP25: 90,
    baseP75: 210,
    popularTrims: [
      { trim: 'LE / XLE AWD', powertrain: 'Hybrid', spread: '3–5 months (90–150 days)', status: 'Balanced' },
      { trim: 'Limited AWD', powertrain: 'Hybrid', spread: '4–6 months (120–180 days)', status: 'Balanced' },
      { trim: 'SE / XSE Plug-in Hybrid', powertrain: 'Plug-in Hybrid', spread: '6–9 months (180–270 days)', status: 'High Demand' },
      { trim: 'XSE Premium Plug-in Hybrid', powertrain: 'Plug-in Hybrid', spread: '8–11 months (240–330 days)', status: 'Constrained' },
    ],
    allocationTips: [
      'Strictly designated as Plug-in Hybrid (replacing older Prime nomenclature); eligible for both federal and provincial EV rebates.',
      'XSE Premium models with solar roof options have the tightest factory allocation constraints.',
      'Standard AWD Hybrid models move briskly through distribution hubs in BC and Ontario.',
    ],
    faqs: [
      {
        question: 'What is the wait time for a Toyota Prius or Plug-in Hybrid in Canada?',
        answer: 'In 2026, standard Prius Hybrid wait times average 3 to 5 months, while the Prius Plug-in Hybrid averages 6 to 10 months depending on provincial ZEV incentives.',
      },
      {
        question: 'Is the Prius Prime still called Prime in Canada?',
        answer: 'Toyota has transitioned official nomenclature to "Prius Plug-in Hybrid" to align global electrified vehicle naming conventions.',
      },
    ],
  },
  'tacoma': {
    slug: 'tacoma',
    name: 'Toyota Tacoma',
    shortName: 'Tacoma',
    dbFilter: 'tacoma',
    powertrains: ['i-FORCE', 'i-FORCE MAX'],
    baseMedian: 120,
    baseP25: 75,
    baseP75: 180,
    popularTrims: [
      { trim: 'SR5 / TRD Sport (i-FORCE)', powertrain: 'i-FORCE', spread: '2–4 months (60–120 days)', status: 'Balanced' },
      { trim: 'TRD Off-Road (i-FORCE)', powertrain: 'i-FORCE', spread: '3–5 months (90–150 days)', status: 'Balanced' },
      { trim: 'TRD Off-Road Premium (i-FORCE MAX)', powertrain: 'i-FORCE MAX', spread: '4–7 months (120–210 days)', status: 'High Demand' },
      { trim: 'TRD Pro / Trailhunter (i-FORCE MAX)', powertrain: 'i-FORCE MAX', spread: '7–10 months (210–300 days)', status: 'Constrained' },
    ],
    allocationTips: [
      'Standard i-FORCE 2.4L turbo gas models are readily available across Canadian dealer pipelines.',
      'Trailhunter and TRD Pro flagship trims carry low production quotas per dealership—expect limited allocation batches.',
      'Manual transmission configurations are built in limited runs—be prepared for longer wait times if ordering a 6-speed manual.',
    ],
    faqs: [
      {
        question: 'What is the average wait time for a Toyota Tacoma in Canada in 2026?',
        answer: 'Canadian buyers can expect 2 to 4 months for standard i-FORCE Tacoma trims, and 4 to 8 months for i-FORCE MAX hybrid models, with halo trims like Trailhunter extending to 10 months.',
      },
      {
        question: 'Which Tacoma trims are built in Canada or shortest to deliver?',
        answer: 'SR5 and TRD Sport Double Cab models represent the highest manufacturing volume and arrive fastest across all provinces.',
      },
    ],
  },
  'tundra': {
    slug: 'tundra',
    name: 'Toyota Tundra',
    shortName: 'Tundra',
    dbFilter: 'tundra',
    title: 'Toyota Tundra Wait Times Canada (2026–2027 Delivery Tracker) | ToyotaWaits',
    metaTitle: 'Toyota Tundra Wait Times Canada (2026–2027 Delivery Tracker) | ToyotaWaits',
    powertrains: ['i-FORCE', 'i-FORCE MAX'],
    baseMedian: 90,
    baseP25: 60,
    baseP75: 140,
    popularTrims: [
      { trim: 'SR / SR5 CrewMax (i-FORCE)', powertrain: 'i-FORCE', spread: '1–3 months (30–90 days)', status: 'Balanced' },
      { trim: 'Limited CrewMax (i-FORCE)', powertrain: 'i-FORCE', spread: '2–4 months (60–120 days)', status: 'Balanced' },
      { trim: 'Limited / Platinum (i-FORCE MAX)', powertrain: 'i-FORCE MAX', spread: '3–5 months (90–150 days)', status: 'High Demand' },
      { trim: 'TRD Pro / Capstone (i-FORCE MAX)', powertrain: 'i-FORCE MAX', spread: '5–8 months (150–240 days)', status: 'Constrained' },
    ],
    allocationTips: [
      'Tundra supply in Canada is healthy, with multiple SR5 and Limited configurations available in on-the-ground dealer inventory.',
      'TRD Off-Road and TRD Pro packages remain the most sought after in Western Canada (Alberta and BC).',
      'i-FORCE MAX hybrid configurations take 1 to 2 months longer than conventional twin-turbo gas V6 models.',
    ],
    faqs: [
      {
        question: 'What is the wait time for a Toyota Tundra in Canada?',
        answer: 'The Toyota Tundra has one of the healthiest inventories among Toyota trucks in Canada, with lead times of 1 to 3 months for gas models and 3 to 5 months for i-FORCE MAX hybrid trims.',
      },
      {
        question: 'Can I find a Toyota Tundra in stock on dealer lots in Canada?',
        answer: 'Standard Toyota Tundra SR5 and Limited trims frequently have direct lot availability, especially in Ontario and Alberta.',
      },
    ],
  },
  'corolla': {
    slug: 'corolla',
    name: 'Toyota Corolla',
    shortName: 'Corolla',
    dbFilter: 'corolla',
    title: 'Toyota Corolla Wait Times Canada (2026–2027 Delivery Tracker) | ToyotaWaits',
    metaTitle: 'Toyota Corolla Wait Times Canada (2026–2027 Delivery Tracker) | ToyotaWaits',
    h1: 'Toyota Corolla Wait Times in Canada (2026–2027 Delivery Tracker)',
    metaDescription:
      'Track real-time crowdsourced Toyota Corolla delivery wait times and allocations across Canada. Community timelines for incoming 2027 allocations and remaining 2026 units across Sedan, Hatchback, and Hybrid models.',
    powertrains: ['Gas', 'Hybrid', 'GR Performance'],
    baseMedian: 90,
    baseP25: 45,
    baseP75: 150,
    popularTrims: [
      { trim: 'LE / SE FWD (Gas)', powertrain: 'Gas', spread: '1–3 months (30–90 days)', status: 'Balanced' },
      { trim: 'LE / SE AWD (Hybrid)', powertrain: 'Hybrid', spread: '4–7 months (120–210 days)', status: 'High Demand' },
      { trim: 'XSE AWD (Hybrid)', powertrain: 'Hybrid', spread: '5–8 months (150–240 days)', status: 'High Demand' },
      { trim: 'Hatchback (SE / XSE)', powertrain: 'Gas', spread: '2–4 months (60–120 days)', status: 'Balanced' },
      { trim: 'GR Corolla (Core / Premium)', powertrain: 'GR Performance', spread: '6–10 months (180–300 days)', status: 'Constrained' },
    ],
    allocationTips: [
      'Dealers are actively logging both remaining 2026 allocations and early 2027 Corolla model year build slots.',
      'Corolla Hybrid AWD models experience steady demand, while gas Sedan trims frequently arrive within 30 to 60 days.',
      'Hatchback models and GR Corolla allocations arrive in tighter batch distributions compared to high-volume sedans.',
    ],
    faqs: [
      {
        question: 'What is the wait time for a Toyota Corolla in Canada?',
        answer:
          'Wait times for the Toyota Corolla in Canada range from 1 to 3 months for gas models and 4 to 8 months for Corolla Hybrid AWD configurations, covering both incoming 2027 allocations and remaining 2026 units.',
      },
      {
        question: 'When do 2027 Toyota Corolla allocations arrive at Canadian dealers?',
        answer:
          'Canadian dealerships are beginning to receive 2027 Corolla allocations for Sedan, Hatchback, and Hybrid models, with initial deliveries expected through late 2026 and early 2027.',
      },
    ],
  },
  'corolla-cross': {
    slug: 'corolla-cross',
    name: 'Toyota Corolla Cross',
    shortName: 'Corolla Cross',
    dbFilter: 'corolla cross',
    title: 'Toyota Corolla Cross Wait Times Canada (2026–2027 Delivery Tracker) | ToyotaWaits',
    metaTitle: 'Toyota Corolla Cross Wait Times Canada (2026–2027 Delivery Tracker) | ToyotaWaits',
    powertrains: ['Gas', 'Hybrid'],
    baseMedian: 180,
    baseP25: 90,
    baseP75: 270,
    popularTrims: [
      { trim: 'L / LE AWD (Gas)', powertrain: 'Gas', spread: '2–4 months (60–120 days)', status: 'Balanced' },
      { trim: 'XLE AWD (Gas)', powertrain: 'Gas', spread: '3–5 months (90–150 days)', status: 'Balanced' },
      { trim: 'SE AWD (Hybrid)', powertrain: 'Hybrid', spread: '6–9 months (180–270 days)', status: 'High Demand' },
      { trim: 'XSE AWD (Hybrid)', powertrain: 'Hybrid', spread: '7–10 months (210–300 days)', status: 'High Demand' },
    ],
    trims: [
      {
        trim: 'L / LE',
        powertrain: 'Gas FWD & AWD',
        estWait: '2–4 mos',
        allocationShare: '~35% share',
        keyUpgrades: '169-hp 2.0L Gas, 8" Toyota Multimedia, wireless CarPlay/Android Auto, heated seats (LE)',
        startingMsrpCad: '$28,890 CAD',
        startingMsrpUsd: '$25,500 USD',
      },
      {
        trim: 'XLE AWD',
        powertrain: 'Gas',
        estWait: '3–5 mos',
        allocationShare: '~15% share',
        keyUpgrades: '18" alloys, SofTex seats, power moonroof, power liftgate, 10.5" screen, blind-spot monitor',
        startingMsrpCad: '$36,990 CAD',
        startingMsrpUsd: '$30,200 USD',
      },
      {
        trim: 'Hybrid SE AWD',
        powertrain: 'Hybrid',
        estWait: '6–10 mos',
        allocationShare: '~30% share',
        keyUpgrades: '196-hp 5th-Gen Hybrid e-AWD, 5.6 L/100 km, sport-tuned suspension, paddle shifters',
        startingMsrpCad: '$36,690 CAD',
        startingMsrpUsd: '$31,415 USD',
      },
      {
        trim: 'Hybrid XSE AWD',
        powertrain: 'Hybrid',
        estWait: '8–12 mos',
        allocationShare: '~20% share',
        keyUpgrades: '18" black alloys, SofTex heated front seats, power driver seat, ambient lighting, JBL option',
        startingMsrpCad: '$39,550 CAD',
        startingMsrpUsd: '$33,600 USD',
      },
    ],
    allocationTips: [
      'The Corolla Cross Hybrid is assembled in limited batches compared to conventional gas trims, resulting in a marked delivery time split.',
      'Gas L and LE AWD trims are commonly available within 90 days across Canadian dealerships.',
      'Flexibility with two-tone roof color selections can shave 60+ days off hybrid order fulfilment.',
      'Active 2026 deposits automatically roll to 2027 allocations during bi-weekly dealer cycles without queue penalties.',
    ],
    faqs: [
      {
        question: 'What is the wait time for a Toyota Corolla Cross Hybrid in Canada?',
        answer: 'Corolla Cross Hybrid models currently carry a 6 to 10 month wait time in Canada, whereas standard gas AWD models arrive in 2 to 4 months.',
      },
      {
        question: 'Why is the Corolla Cross Hybrid harder to get than the gas model?',
        answer: 'High fuel efficiency and compact crossover demand make the Hybrid exceptionally popular, while factory production allocation to Canada from MTM Huntsville remains conservative.',
      },
      {
        question: 'Is the Corolla Cross Hybrid worth the wait over a RAV4 Hybrid?',
        answer: 'The Ontario-built RAV4 Hybrid delivers 2 to 4 months faster and provides 74% more cargo volume (37.5 vs. 21.5 cu. ft.). For sub-$37k budgets and tight urban parking, the Corolla Cross Hybrid is the superior value.',
      },
    ],
  },
  'camry': {
    slug: 'camry',
    name: 'Toyota Camry',
    shortName: 'Camry',
    dbFilter: 'camry',
    title: 'Toyota Camry Wait Times Canada (2026–2027 Delivery Tracker) | ToyotaWaits',
    metaTitle: 'Toyota Camry Wait Times Canada (2026–2027 Delivery Tracker) | ToyotaWaits',
    powertrains: ['Hybrid AWD / FWD'],
    baseMedian: 120,
    baseP25: 70,
    baseP75: 180,
    popularTrims: [
      { trim: 'LE FWD / AWD (Hybrid)', powertrain: 'Hybrid AWD / FWD', spread: '2–4 months (60–120 days)', status: 'Balanced' },
      { trim: 'SE AWD (Hybrid)', powertrain: 'Hybrid AWD / FWD', spread: '3–5 months (90–150 days)', status: 'Balanced' },
      { trim: 'XSE AWD (Hybrid)', powertrain: 'Hybrid AWD / FWD', spread: '4–6 months (120–180 days)', status: 'High Demand' },
      { trim: 'XLE AWD (Hybrid)', powertrain: 'Hybrid AWD / FWD', spread: '4–6 months (120–180 days)', status: 'High Demand' },
    ],
    allocationTips: [
      'The current generation Camry is exclusively hybrid, meaning all Canadian allocations are 2.5L HEVs.',
      'Electronic On-Demand AWD configurations represent the vast majority of Canadian orders and production volume.',
      'SE AWD is the highest-volume trim in Toyota Canada distribution centers and delivers the fastest.',
    ],
    faqs: [
      {
        question: 'What is the wait time for the all-hybrid Toyota Camry in Canada in 2026?',
        answer: 'Average wait times for the 2026 Camry across Canada range from 2 to 5 months (70 to 180 days), with SE AWD being the quickest to deliver.',
      },
      {
        question: 'Is the Toyota Camry available with AWD in Canada?',
        answer: 'Almost all Canadian Toyota Camry trims are delivered with Electronic On-Demand AWD, perfectly suited for Canadian winters.',
      },
    ],
  },
  'land-cruiser': {
    slug: 'land-cruiser',
    name: 'Toyota Land Cruiser',
    shortName: 'Land Cruiser',
    dbFilter: 'land cruiser',
    title: 'Toyota Land Cruiser Wait Times Canada (2026–2027 Delivery Tracker) | ToyotaWaits',
    metaTitle: 'Toyota Land Cruiser Wait Times Canada (2026–2027 Delivery Tracker) | ToyotaWaits',
    powertrains: ['i-FORCE MAX'],
    baseMedian: 125,
    baseP25: 85,
    baseP75: 145,
    popularTrims: [
      { trim: '1958 Grade', powertrain: 'i-FORCE MAX', spread: '3–5 months (90–150 days)', status: 'Balanced' },
      { trim: 'Land Cruiser Grade', powertrain: 'i-FORCE MAX', spread: '4–6 months (120–180 days)', status: 'High Demand' },
      { trim: 'Land Cruiser with Premium Package', powertrain: 'i-FORCE MAX', spread: '4–6 months (120–180 days)', status: 'High Demand' },
    ],
    allocationTips: [
      'Every Land Cruiser 250 in Canada comes equipped with the i-FORCE MAX hybrid powertrain and full-time 4WD.',
      'The retro round-headlight 1958 Grade offers an authentic enthusiast build with steady allocation frequency.',
      'Allocation numbers are tightly managed on a dealer-by-dealer basis across metropolitan Toyota stores.',
    ],
    faqs: [
      {
        question: 'What is the wait time for a Toyota Land Cruiser in Canada?',
        answer: 'In 2026, Canadian wait times for the Land Cruiser 250 average 3 to 6 months (85 to 160 days), depending on trim and package allocation.',
      },
      {
        question: 'Does the Canadian Land Cruiser come with a hybrid engine?',
        answer: 'All Toyota Land Cruisers sold in Canada feature the turbocharged 2.4L i-FORCE MAX hybrid powertrain paired with an 8-speed automatic transmission.',
      },
    ],
  },
  '4runner': {
    slug: '4runner',
    name: 'Toyota 4Runner',
    shortName: '4Runner',
    dbFilter: '4runner',
    powertrains: ['i-FORCE', 'i-FORCE MAX'],
    baseMedian: 150,
    baseP25: 90,
    baseP75: 210,
    popularTrims: [
      { trim: 'SR5 / TRD Sport (i-FORCE)', powertrain: 'i-FORCE', spread: '3–5 months (90–150 days)', status: 'Balanced' },
      { trim: 'TRD Off-Road (i-FORCE)', powertrain: 'i-FORCE', spread: '4–6 months (120–180 days)', status: 'High Demand' },
      { trim: 'TRD Off-Road Premium (i-FORCE MAX)', powertrain: 'i-FORCE MAX', spread: '5–8 months (150–240 days)', status: 'High Demand' },
      { trim: 'Trailhunter / TRD Pro (i-FORCE MAX)', powertrain: 'i-FORCE MAX', spread: '8–11 months (240–330 days)', status: 'Constrained' },
    ],
    allocationTips: [
      'Built on the TNGA-F truck platform, 4Runner allocations in Canada are heavily weighted toward rugged TRD trims.',
      'High enthusiast demand for Trailhunter and TRD Pro trims means long waiting lists at MSRP dealers.',
      'The standard i-FORCE 2.4L turbo engine arrives 2 to 3 months faster than the i-FORCE MAX hybrid versions.',
    ],
    faqs: [
      {
        question: 'What is the wait time for a 2026 Toyota 4Runner in Canada?',
        answer: 'Wait times for the current generation 4Runner in Canada average 3 to 6 months for i-FORCE models and 5 to 9 months for i-FORCE MAX hybrid configurations.',
      },
      {
        question: 'Which 4Runner trims are most difficult to obtain in Canada?',
        answer: 'The Trailhunter and TRD Pro halo trims face the tightest dealership allocations and highest customer backlogs.',
      },
    ],
  },
  'sequoia': {
    slug: 'sequoia',
    name: 'Toyota Sequoia',
    shortName: 'Sequoia',
    dbFilter: 'sequoia',
    title: 'Toyota Sequoia Wait Times Canada (2026–2027 Delivery Tracker) | ToyotaWaits',
    metaTitle: 'Toyota Sequoia Wait Times Canada (2026–2027 Delivery Tracker) | ToyotaWaits',
    powertrains: ['i-FORCE MAX'],
    baseMedian: 240,
    baseP25: 180,
    baseP75: 330,
    popularTrims: [
      { trim: 'SR5 TRD Off-Road', powertrain: 'i-FORCE MAX', spread: '4–7 months (120–210 days)', status: 'Balanced' },
      { trim: 'Limited Nightshade', powertrain: 'i-FORCE MAX', spread: '5–8 months (150–240 days)', status: 'Balanced' },
      { trim: 'Platinum / Capstone', powertrain: 'i-FORCE MAX', spread: '7–10 months (210–300 days)', status: 'High Demand' },
      { trim: 'TRD Pro', powertrain: 'i-FORCE MAX', spread: '9–13 months (270–390 days)', status: 'Constrained' },
    ],
    allocationTips: [
      'All Canadian Sequoia models are exclusively i-FORCE MAX Twin-Turbo V6 hybrids with 4WD.',
      'TRD Pro models have low dealer allocation counts, often 1–2 units per dealership per year.',
      'Limited Nightshade represents the best balance between luxury equipment and realistic allocation lead times.',
    ],
    faqs: [
      {
        question: 'What is the wait time for a Toyota Sequoia in Canada in 2026?',
        answer: 'The Toyota Sequoia has an average Canadian wait time of 6 to 9 months (180 to 280 days), with specialty TRD Pro trims reaching up to 12 months.',
      },
      {
        question: 'Why are Toyota Sequoia allocations limited in Canada?',
        answer: 'As a full-size body-on-frame luxury SUV produced in Texas alongside the Tundra, Canadian market allocation quotas are tightly managed by Toyota Canada.',
      },
    ],
  },
  'crown-signia': {
    slug: 'crown-signia',
    name: 'Toyota Crown Signia',
    shortName: 'Crown Signia',
    dbFilter: 'crown-signia',
    powertrains: ['Hybrid AWD'],
    baseMedian: 180,
    baseP25: 120,
    baseP75: 270,
    popularTrims: [
      { trim: 'XLE AWD', powertrain: 'Hybrid AWD', spread: '3–6 months (90–180 days)', status: 'Balanced' },
      { trim: 'Limited AWD', powertrain: 'Hybrid AWD', spread: '5–8 months (150–240 days)', status: 'High Demand' },
    ],
    allocationTips: [
      'The Crown Signia replaces the Venza as Toyota’s premium 2-row hybrid crossover in Canada.',
      'All Canadian Crown Signia models come standard with Electronic On-Demand AWD and hybrid powertrain.',
      'Limited trims with panoramic glass roof and 21-inch wheels face slightly tighter allocation windows.',
      'Check mid-volume suburban dealerships for unreserved incoming allocation pipelines.',
    ],
    faqs: [
      {
        question: 'What is the wait time for a Toyota Crown Signia in Canada in 2026?',
        answer: 'The Canadian median wait time for a Toyota Crown Signia is approximately 4 to 7 months (120 to 210 days), depending on trim level and dealership allocation volume.',
      },
      {
        question: 'Is the Toyota Crown Signia available in gas-only in Canada?',
        answer: 'No, all Crown Signia models in Canada are exclusively hybrid with electronic on-demand all-wheel drive.',
      },
      {
        question: 'Does the Crown Signia qualify for Canadian EV/PHEV government rebates?',
        answer: 'No, as a standard self-charging hybrid (HEV) rather than a plug-in hybrid (PHEV), it does not qualify for federal iZEV or provincial EV rebates.',
      },
    ],
  },
  'lexus-gx550': {
    slug: 'lexus-gx550',
    make: 'Lexus',
    name: 'Lexus GX 550',
    shortName: 'GX 550',
    dbFilter: 'GX 550',
    powertrains: ['Twin-Turbo V6 (Gas)', 'i-FORCE MAX Hybrid'],
    baseMedian: 360,
    baseP25: 270,
    baseP75: 420,
    defaultWaitDays: 360,
    p25Days: 270,
    p75Days: 420,
    clampCap: 420,
    sisterModelSlug: 'land-cruiser',
    sisterModelName: 'Toyota Land Cruiser',
    title: 'Lexus GX 550 Wait Times Canada (2026–2027 Delivery Tracker) | ToyotaWaits',
    metaTitle: 'Lexus GX 550 Wait Times Canada (2026–2027 Delivery Tracker) | ToyotaWaits',
    metaDescription: 'Track Canadian wait times and backlog queues for the 2026 Lexus GX 550 Twin-Turbo V6 and Hybrid. Compare regional allocations and dealer lead times.',
    popularTrims: [
      { trim: 'Signature / Premium', powertrain: 'Twin-Turbo V6 (Gas)', spread: '9–12 months (270–360 days)', status: 'Balanced' },
      { trim: 'Overtrail / Overtrail+', powertrain: 'Twin-Turbo V6 (Gas)', spread: '12–14 months (360–420 days)', status: 'High Demand' },
      { trim: 'Executive / Luxury+', powertrain: 'Twin-Turbo V6 (Gas)', spread: '12–14 months (360–420 days)', status: 'Constrained' },
      { trim: 'i-FORCE MAX Hybrid', powertrain: 'i-FORCE MAX Hybrid', spread: '12–14 months (360–420 days)', status: 'Constrained' },
    ],
    allocationTips: [
      'Built on the GA-F truck platform alongside the Land Cruiser; allocations are heavily constrained by global production quotas.',
      'Overtrail and Overtrail+ trims feature 33-inch all-terrain tires and electronic kinetic dynamic suspension (E-KDSS), carrying the longest waiting queues.',
      'Consider checking mid-tier metropolitan Lexus stores in BC and Ontario for unreserved factory allocation allocations.',
    ],
    faqs: [
      {
        question: 'What is the average wait time for a Lexus GX 550 in Canada?',
        answer: 'In 2026, Canadian wait times for the Lexus GX 550 range from 9 to 14 months (270 to 420 days), with rugged Overtrail trims commanding the longest lead times.',
      },
      {
        question: 'How does the Lexus GX 550 compare to the Toyota Land Cruiser?',
        answer: 'The GX 550 shares the GA-F platform with the Land Cruiser 250, but features a 3.4L Twin-Turbo V6 (349 hp / 479 lb-ft) paired with upscale interior materials and higher towing capacity.',
      },
    ],
  },
  'lexus-tx': {
    slug: 'lexus-tx',
    make: 'Lexus',
    name: 'Lexus TX',
    shortName: 'TX',
    dbFilter: 'TX',
    powertrains: ['TX 350 (Gas)', 'TX 500h (F SPORT)', 'TX 550h+ (Plug-in)'],
    baseMedian: 240,
    baseP25: 180,
    baseP75: 360,
    defaultWaitDays: 240,
    p25Days: 180,
    p75Days: 360,
    clampCap: 360,
    sisterModelSlug: 'grand-highlander',
    sisterModelName: 'Toyota Grand Highlander',
    title: 'Lexus TX Wait Times Canada (2026–2027 Delivery Tracker) | ToyotaWaits',
    metaTitle: 'Lexus TX Wait Times Canada (2026–2027 Delivery Tracker) | ToyotaWaits',
    metaDescription: 'Real Canadian delivery wait times for the 2026 Lexus TX 350, TX 500h F SPORT, and TX 550h+ Plug-in Hybrid. Crowdsourced turnaround for BC and Ontario.',
    popularTrims: [
      { trim: 'TX 350 AWD (Gas)', powertrain: 'TX 350 (Gas)', spread: '5–8 months (150–240 days)', status: 'Balanced' },
      { trim: 'TX 500h F SPORT Performance', powertrain: 'TX 500h (F SPORT)', spread: '8–12 months (240–360 days)', status: 'High Demand' },
      { trim: 'TX 550h+ Executive (PHEV)', powertrain: 'TX 550h+ (Plug-in)', spread: '10–13 months (300–390 days)', status: 'Constrained' },
    ],
    allocationTips: [
      'Assembled at Toyota Motor Manufacturing Indiana alongside the Grand Highlander; 3-row family backlog remains elevated across Canada.',
      'TX 350 gas turbo models arrive substantially quicker (5–8 months) than the high-output TX 500h hybrid or V6 plug-in hybrid TX 550h+.',
      'Check pipeline updates with high-allocation GTA and Lower Mainland dealers at the start of each month.',
    ],
    faqs: [
      {
        question: 'What is the wait time for a Lexus TX in Canada?',
        answer: 'Average Canadian wait times for the Lexus TX range from 5 to 8 months for the TX 350, and 8 to 12 months for the TX 500h and TX 550h+ PHEV.',
      },
      {
        question: 'Is the Lexus TX built on the Grand Highlander platform?',
        answer: 'The Lexus TX shares the TNGA-K platform with the Toyota Grand Highlander, offering authentic three-row adult seating with Lexus Mark Levinson audio and refined sound insulation.',
      },
    ],
  },
  'lexus-nx': {
    slug: 'lexus-nx',
    make: 'Lexus',
    name: 'Lexus NX',
    shortName: 'NX',
    dbFilter: 'NX',
    powertrains: ['NX 250/350 (Gas)', 'NX 350h (HEV)', 'NX 450h+ (PHEV)'],
    baseMedian: 210,
    baseP25: 120,
    baseP75: 420,
    defaultWaitDays: 210,
    p25Days: 120,
    p75Days: 420,
    clampCap: 420,
    sisterModelSlug: 'rav4',
    sisterModelName: 'Toyota RAV4',
    title: 'Lexus NX Wait Times Canada (2026 Delivery Tracker) | ToyotaWaits',
    metaTitle: 'Lexus NX Wait Times Canada (2026 Delivery Tracker) | ToyotaWaits',
    metaDescription: 'Current Canadian wait times and inventory turnaround for the Lexus NX 250, NX 350, NX 350h Hybrid, and NX 450h+ Plug-in Hybrid.',
    popularTrims: [
      { trim: 'NX 250 / NX 350 AWD (Gas)', powertrain: 'NX 250/350 (Gas)', spread: '3–6 months (90–180 days)', status: 'Balanced' },
      { trim: 'NX 350h AWD (HEV)', powertrain: 'NX 350h (HEV)', spread: '6–9 months (180–270 days)', status: 'High Demand' },
      { trim: 'NX 450h+ AWD (PHEV)', powertrain: 'NX 450h+ (PHEV)', spread: '11–14 months (330–420 days)', status: 'Constrained' },
    ],
    allocationTips: [
      'The NX 350h and NX 450h+ are built in Cambridge, Ontario (TMMC), resulting in steady domestic allocations compared to fully imported nameplates.',
      'High demand for the NX 450h+ PHEV is driven by federal iZEV and provincial EV rebate eligibility in BC and Quebec.',
      'Gas NX 250 and NX 350 turbo models frequently have available pipeline slots within 60 to 90 days.',
    ],
    faqs: [
      {
        question: 'What is the wait time for a Lexus NX in Canada?',
        answer: 'Canadian delivery times for the Lexus NX average 3 to 6 months for gas models, 6 to 9 months for NX 350h hybrids, and 11 to 14 months for the NX 450h+ plug-in hybrid.',
      },
      {
        question: 'Is the Lexus NX manufactured in Canada?',
        answer: 'Both the Lexus NX 250/350 and NX 350h/450h+ are assembled at Toyota Motor Manufacturing Canada (TMMC) in Cambridge, Ontario.',
      },
    ],
  },
  'lexus-rx': {
    slug: 'lexus-rx',
    make: 'Lexus',
    name: 'Lexus RX',
    shortName: 'RX',
    dbFilter: 'RX',
    powertrains: ['RX 350 (Gas)', 'RX 350h (HEV)', 'RX 450h+ (PHEV)', 'RX 500h'],
    baseMedian: 180,
    baseP25: 120,
    baseP75: 330,
    defaultWaitDays: 180,
    p25Days: 120,
    p75Days: 330,
    clampCap: 330,
    sisterModelSlug: 'highlander',
    sisterModelName: 'Toyota Highlander',
    title: 'Lexus RX Wait Times Canada (2026 Delivery Tracker) | ToyotaWaits',
    metaTitle: 'Lexus RX Wait Times Canada (2026 Delivery Tracker) | ToyotaWaits',
    metaDescription: 'Track real crowdsourced wait times and backlog queues for the 2026 Lexus RX 350, RX 350h Hybrid, RX 450h+ PHEV, and RX 500h across Canada.',
    popularTrims: [
      { trim: 'RX 350 AWD (Gas)', powertrain: 'RX 350 (Gas)', spread: '3–5 months (90–150 days)', status: 'Balanced' },
      { trim: 'RX 350h AWD (HEV)', powertrain: 'RX 350h (HEV)', spread: '5–8 months (150–240 days)', status: 'High Demand' },
      { trim: 'RX 500h F SPORT Performance', powertrain: 'RX 500h', spread: '7–10 months (210–300 days)', status: 'High Demand' },
      { trim: 'RX 450h+ AWD (PHEV)', powertrain: 'RX 450h+ (PHEV)', spread: '8–11 months (240–330 days)', status: 'Constrained' },
    ],
    allocationTips: [
      'Built alongside the NX at TMMC in Cambridge, Ontario; high manufacturing volume ensures consistent dealer delivery streams.',
      'RX 350 gas models represent the fastest path to delivery, often arriving within 60 to 90 days.',
      'High-spec RX 500h and RX 450h+ models feature adaptive suspension and direct-injected hybrid power with tighter dealership quotas.',
    ],
    faqs: [
      {
        question: 'What is the wait time for a Lexus RX in Canada?',
        answer: 'Wait times for the Canadian-built Lexus RX range from 3 to 5 months for the RX 350 gas, 5 to 8 months for the RX 350h hybrid, and 7 to 11 months for the RX 500h and RX 450h+ plug-in.',
      },
      {
        question: 'Where is the Lexus RX built for the Canadian market?',
        answer: 'The vast majority of Canadian Lexus RX models are manufactured right in Cambridge, Ontario at Toyota Motor Manufacturing Canada (TMMC).',
      },
    ],
  },
};

/**
 * Normalizes any model slug, variant, or preset ID to a canonical model registry slug.
 * Strips powertrain suffixes like -hev, -phev, -hybrid, -gas, -prime, etc.
 */
export function normalizeModelSlug(slug?: string | null): string {
  if (!slug) return 'rav4';
  let clean = slug.toLowerCase().trim().replace(/_/g, '-');

  // Direct match
  if (MODEL_REGISTRY[clean]) return clean;

  // Specific multi-word or compound models
  if (clean.includes('gx550') || clean.includes('gx-550') || clean.includes('lexus-gx')) return 'lexus-gx550';
  if (clean === 'tx' || clean === 'lexus-tx' || clean.startsWith('tx-') || clean.startsWith('lexus-tx')) return 'lexus-tx';
  if (clean === 'nx' || clean === 'lexus-nx' || clean.startsWith('nx-') || clean.startsWith('lexus-nx')) return 'lexus-nx';
  if (clean === 'rx' || clean === 'lexus-rx' || clean.startsWith('rx-') || clean.startsWith('lexus-rx')) return 'lexus-rx';
  if (clean.includes('crown')) return 'crown-signia';
  if (clean.includes('grand-highlander') || clean.includes('grandhighlander')) return 'grand-highlander';
  if (clean.includes('corolla-cross') || clean.includes('corollacross')) return 'corolla-cross';
  if (clean.includes('corolla')) return 'corolla';
  if (clean.includes('land-cruiser') || clean.includes('landcruiser')) return 'land-cruiser';
  if (clean.includes('sienna')) return 'sienna';
  if (clean.includes('highlander')) return 'highlander';
  if (clean.includes('rav4')) return 'rav4';
  if (clean.includes('camry')) return 'camry';
  if (clean.includes('prius')) return 'prius';
  if (clean.includes('tacoma')) return 'tacoma';
  if (clean.includes('tundra')) return 'tundra';
  if (clean.includes('4runner')) return '4runner';
  if (clean.includes('sequoia')) return 'sequoia';

  clean = clean.replace(/-(hybrid|phev|hev|gas|prime|awd|fwd)$/g, '').trim();

  return clean;
}

export function getModelConfig(slug: string): ModelRegistryEntry | undefined {
  if (!slug) return undefined;
  const clean = slug.toLowerCase().trim();
  if (MODEL_REGISTRY[clean]) return MODEL_REGISTRY[clean];
  const normalized = normalizeModelSlug(clean);
  return MODEL_REGISTRY[normalized];
}

export function getAllModelConfigs(): ModelRegistryEntry[] {
  return Object.values(MODEL_REGISTRY);
}

export interface ModelPricingMetadata {
  startingMsrpCad: number;
  startingMsrpUsd: number;
  freightPdiCad: number;
  destinationUsd: number;
}

const MODEL_PRICING_MAP: Record<string, ModelPricingMetadata> = {
  'rav4': { startingMsrpCad: 37500, startingMsrpUsd: 32300, freightPdiCad: 1930, destinationUsd: 1395 },
  'sienna': { startingMsrpCad: 49370, startingMsrpUsd: 39185, freightPdiCad: 2030, destinationUsd: 1450 },
  'grand-highlander': { startingMsrpCad: 51635, startingMsrpUsd: 40860, freightPdiCad: 2030, destinationUsd: 1450 },
  'highlander': { startingMsrpCad: 47650, startingMsrpUsd: 39520, freightPdiCad: 2030, destinationUsd: 1450 },
  'prius': { startingMsrpCad: 37150, startingMsrpUsd: 28350, freightPdiCad: 1930, destinationUsd: 1395 },
  'tacoma': { startingMsrpCad: 46950, startingMsrpUsd: 31590, freightPdiCad: 2030, destinationUsd: 1495 },
  'tundra': { startingMsrpCad: 53290, startingMsrpUsd: 40090, freightPdiCad: 2095, destinationUsd: 1850 },
  'corolla': { startingMsrpCad: 23490, startingMsrpUsd: 22325, freightPdiCad: 1930, destinationUsd: 1395 },
  'corolla-cross': { startingMsrpCad: 27250, startingMsrpUsd: 24035, freightPdiCad: 1930, destinationUsd: 1395 },
  'camry': { startingMsrpCad: 34300, startingMsrpUsd: 28700, freightPdiCad: 1930, destinationUsd: 1395 },
  'land-cruiser': { startingMsrpCad: 71055, startingMsrpUsd: 56700, freightPdiCad: 2095, destinationUsd: 1450 },
  '4runner': { startingMsrpCad: 54900, startingMsrpUsd: 40770, freightPdiCad: 2030, destinationUsd: 1450 },
  'sequoia': { startingMsrpCad: 84940, startingMsrpUsd: 62425, freightPdiCad: 2095, destinationUsd: 1850 },
  'crown-signia': { startingMsrpCad: 57450, startingMsrpUsd: 43590, freightPdiCad: 1930, destinationUsd: 1395 },
  'lexus-gx550': { startingMsrpCad: 83500, startingMsrpUsd: 65285, freightPdiCad: 2095, destinationUsd: 1450 },
  'lexus-tx': { startingMsrpCad: 68750, startingMsrpUsd: 56490, freightPdiCad: 2095, destinationUsd: 1450 },
  'lexus-nx': { startingMsrpCad: 48900, startingMsrpUsd: 42140, freightPdiCad: 2030, destinationUsd: 1395 },
  'lexus-rx': { startingMsrpCad: 59450, startingMsrpUsd: 50475, freightPdiCad: 2030, destinationUsd: 1395 },
};

/**
 * Returns starting CAD/USD MSRP and Freight/Destination fees for a model slug.
 * Prefers live CANADIAN_VEHICLE_CATALOG base trim MSRP when available.
 */
export function getModelStartingPricing(slug: string): ModelPricingMetadata {
  const normalized = normalizeModelSlug(slug);
  const entry = MODEL_REGISTRY[normalized];
  const fallback = MODEL_PRICING_MAP[normalized] ?? {
    startingMsrpCad: 38000,
    startingMsrpUsd: 32000,
    freightPdiCad: 1930,
    destinationUsd: 1395,
  };

  const catalogModel = CANADIAN_VEHICLE_CATALOG.find(
    (m) => m.slug.toLowerCase() === normalized.toLowerCase()
  );
  const catalogMinCad = catalogModel
    ? Math.min(
        ...catalogModel.powertrains.flatMap((pt) => pt.trims.map((t) => t.msrpCad))
      )
    : undefined;

  return {
    startingMsrpCad:
      entry?.startingMsrpCad ??
      (catalogMinCad && Number.isFinite(catalogMinCad) ? catalogMinCad : fallback.startingMsrpCad),
    startingMsrpUsd: entry?.startingMsrpUsd ?? fallback.startingMsrpUsd,
    freightPdiCad: fallback.freightPdiCad,
    destinationUsd: fallback.destinationUsd,
  };
}
