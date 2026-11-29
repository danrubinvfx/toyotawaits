/**
 * lib/discovery/normalize.ts
 *
 * Canonical normalization helpers for vehicle model names, trims, and drivetrains.
 * Shared across ingestion adapters, API routes, and UI filters.
 */

export type NormalizedDrivetrain = 'FWD' | 'AWD' | 'RWD';

const MODEL_ALIASES: Array<[RegExp, string]> = [
  [/^sienna(?:\s+(?:hybrid|mini\s*van|minivan))?$/i, 'Sienna'],
  [/^camry(?:\s+(?:hybrid|sedan))?$/i, 'Camry'],
  [/^crown(?:\s+hybrid)?$/i, 'Crown'],
  [/^sequoia(?:\s+hybrid)?$/i, 'Sequoia'],
  [/^(?:bz4x|bz\s+woodland|bz)$/i, 'bZ4X'],
  [/^prius\s+(?:plug-in\s+hybrid|prime)$/i, 'Prius Plug-in Hybrid'],
  [/^rav4\s+(?:plug-in\s+hybrid|prime)$/i, 'RAV4 Plug-in Hybrid'],
  [/^corolla\s+sedan$/i, 'Corolla'],
  [/^tacoma\s+double\s+cab$/i, 'Tacoma'],
  [/^yaris\s+hatchback(?:\s+5-door)?$/i, 'Yaris Hatchback'],
];

/**
 * Normalizes raw vehicle model strings to canonical ToyotaWaits model names
 * so hybrid-only models (e.g., Sienna, Camry, Crown, Sequoia) and trim-suffixed
 * variants (e.g., Corolla Sedan, Tacoma Double Cab, bZ Woodland) do not create
 * redundant Model dropdown entries.
 */
export function normalizeModelName(rawModel: string | null | undefined): string {
  const trimmed = (rawModel || '').trim().replace(/\s+/g, ' ');
  if (!trimmed) return 'Unknown';

  for (const [pattern, canonical] of MODEL_ALIASES) {
    if (pattern.test(trimmed)) {
      return canonical;
    }
  }

  // Catch any remaining Sienna variants like "Sienna LE" or "Sienna XSE"
  if (/^sienna\b/i.test(trimmed)) {
    return 'Sienna';
  }

  return trimmed;
}

/**
 * Extracts and normalizes drivetrain ('FWD' | 'AWD' | 'RWD') from structured
 * drive_train fields and/or fallback context strings (trim, title, vdpUrl, powertrain).
 * Maps 4WD / 4x4 / All Wheel Drive -> 'AWD', Front Wheel Drive / 2WD -> 'FWD'.
 */
export function normalizeDrivetrain(
  rawDriveTrain?: string | null,
  ...contexts: Array<string | null | undefined>
): NormalizedDrivetrain | null {
  const candidates = [rawDriveTrain, ...contexts]
    .map((c) => (c || '').trim())
    .filter(Boolean);

  for (const text of candidates) {
    if (/\b(awd|e-awd|eawd|all[- ]wheel(?:\s+drive)?|4wd|4x4|four[- ]wheel(?:\s+drive)?|e-four)\b/i.test(text)) {
      return 'AWD';
    }
    if (/\b(fwd|front[- ]wheel(?:\s+drive)?|2wd)\b/i.test(text)) {
      return 'FWD';
    }
    if (/\b(rwd|rear[- ]wheel(?:\s+drive)?)\b/i.test(text)) {
      return 'RWD';
    }
  }

  return null;
}

const TRIM_TOKEN_CASE: Record<string, string> = {
  le: 'LE',
  xle: 'XLE',
  se: 'SE',
  xse: 'XSE',
  sr: 'SR',
  sr5: 'SR5',
  l: 'L',
  dx: 'DX',
  trd: 'TRD',
  pro: 'Pro',
  'off-road': 'Off-Road',
  offroad: 'Off-Road',
  sport: 'Sport',
  limited: 'Limited',
  ltd: 'Limited',
  platinum: 'Platinum',
  nightshade: 'Nightshade',
  woodland: 'Woodland',
  capstone: 'Capstone',
  overtrail: 'Overtrail',
  trail: 'Trail',
  base: 'Base',
  luxury: 'Luxury',
  executive: 'Executive',
  ultra: 'Ultra',
  premium: 'Premium',
  technology: 'Technology',
  tech: 'Technology',
  touring: 'Touring',
  adventure: 'Adventure',
  f: 'F',
  '1794': '1794',
  edition: 'Edition',
  package: 'Package',
  max: 'MAX',
};

/**
 * Normalizes raw trim strings into clean, deduplicated trim labels
 * (e.g., "2026 Toyota Sienna XSE FWD 7-PASS" -> "XSE").
 */
export function normalizeTrimLabel(
  rawTrim?: string | null,
  model?: string | null
): string | null {
  if (!rawTrim) return null;
  let s = rawTrim.trim().replace(/\s+/g, ' ');
  if (!s || /^(other\/don'?t know|unknown|n\/a|none|-+)$/i.test(s)) {
    return null;
  }

  // Strip leading year + make + model if present
  s = s.replace(/^(?:20\d{2}\s+)?(?:toyota|lexus)\s+/i, '');
  if (model) {
    const escapedModel = model.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    s = s.replace(new RegExp(`^${escapedModel}\\s+`, 'i'), '');
  }
  // Strip common model prefixes that may remain even if model already normalized
  s = s.replace(
    /^(?:sienna|camry|rav4|corolla\s+cross|corolla|prius|highlander|grand\s+highlander|4runner|tacoma|tundra|sequoia|crown\s+signia|crown|land\s+cruiser|c-hr|bz4x|bz)\s+/i,
    ''
  );

  // Strip drivetrain, passenger count, transmission, cab/bed, and powertrain noise
  s = s
    .replace(/\b(?:all[- ]wheel\s+drive|front[- ]wheel\s+drive|rear[- ]wheel\s+drive|four[- ]wheel\s+drive)\b/gi, ' ')
    .replace(/\b(?:e-?awd|awd|fwd|rwd|4wd|4x4|2wd)\b/gi, ' ')
    .replace(/\b\d+-?(?:pass|passenger|p)\b/gi, ' ')
    .replace(/\b(?:e-?cvt|cvt|automatic|auto|at|mt|6mt|8at|6at)\b/gi, ' ')
    .replace(/\b(?:double\s+cab|crewmax|crew\s+max|access\s+cab|regular\s+cab|sb|lb)\b/gi, ' ')
    .replace(/\b(?:plug-in\s+hybrid|hybrid|phev|i-force\s+max)\b/gi, ' ')
    .replace(/\b(?:4-door|5-door|sedan|hatchback|mini\s*van|minivan)\b/gi, ' ')
    .replace(/\s*[+|/,-]+\s*$/g, '')
    .replace(/^\s*[+|/,-]+\s*/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!s || /^(other\/don'?t know|unknown|n\/a|none|-+)$/i.test(s)) {
    return null;
  }

  const normalized = s
    .split(' ')
    .filter(Boolean)
    .map((tok) => {
      const lower = tok.toLowerCase();
      if (TRIM_TOKEN_CASE[lower]) return TRIM_TOKEN_CASE[lower];
      if (lower.length <= 3 && /^[a-z0-9]+$/i.test(tok) && tok === tok.toUpperCase()) {
        return tok.toUpperCase();
      }
      return tok.charAt(0).toUpperCase() + tok.slice(1).toLowerCase();
    })
    .join(' ');

  return normalized || null;
}
