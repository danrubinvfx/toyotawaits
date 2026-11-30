import crypto from 'crypto';
import { CANADIAN_VEHICLE_CATALOG, CatalogModel } from '@/lib/data/vehicles';

const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const LEGACY_MODEL_SUFFIXES = [
  '-hybrid',
  '-hev',
  '-phev',
  '-prime',
  '-gas',
  '-ice',
  '-ev',
  '-awd',
  '-fwd',
] as const;

export function toValidCatalogUuid(value: string): string {
  const clean = value.trim();
  if (UUID_V4_REGEX.test(clean)) return clean;
  const hash = crypto.createHash('sha256').update(clean).digest('hex');
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-4${hash.slice(13, 16)}-8${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}

/**
 * Generates ordered, deduplicated canonical slug candidates from a raw model
 * name, slug, or legacy variant (e.g. 'RAV4', 'rav4-hybrid', '2027 Toyota RAV4').
 */
export function normalizeModelSlugCandidates(rawInput: string): string[] {
  const trimmed = rawInput.toLowerCase().trim();
  if (!trimmed) return [];

  const slugified = trimmed.replace(/[\s_]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
  if (!slugified) return [];

  const baseCandidates: string[] = [slugified];

  // Strip leading 4-digit model year (e.g. "2027-rav4" -> "rav4")
  const withoutYear = slugified.replace(/^(20[1-3]\d)-+/, '');
  if (withoutYear && withoutYear !== slugified) {
    baseCandidates.push(withoutYear);
  }

  // Strip leading "toyota-" prefix (preserve "lexus-*" since Lexus slugs include the prefix)
  for (const c of [...baseCandidates]) {
    if (c.startsWith('toyota-')) {
      const withoutMake = c.slice('toyota-'.length);
      if (withoutMake) baseCandidates.push(withoutMake);
    }
  }

  // Strip legacy powertrain/drivetrain suffixes as fallback candidates
  const allCandidates: string[] = [];
  const seen = new Set<string>();
  const addCandidate = (val: string) => {
    const clean = val.replace(/-+/g, '-').replace(/^-|-$/g, '');
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      allCandidates.push(clean);
    }
  };

  for (const c of baseCandidates) {
    addCandidate(c);
  }
  for (const c of baseCandidates) {
    for (const suffix of LEGACY_MODEL_SUFFIXES) {
      if (c.endsWith(suffix) && c.length > suffix.length) {
        addCandidate(c.slice(0, -suffix.length));
      }
    }
  }

  return allCandidates;
}

export function inferPowertrainSlugFromModelInput(rawInput?: string | null): string | null {
  if (!rawInput) return null;
  const s = rawInput.toLowerCase().trim().replace(/[\s_]+/g, '-');
  if (s.endsWith('-phev') || s.endsWith('-prime')) return 'phev';
  if (s.endsWith('-hybrid') || s.endsWith('-hev')) return 'hev';
  if (s.endsWith('-gas') || s.endsWith('-ice')) return 'gas';
  return null;
}

export interface ModelResolutionSuccess {
  ok: true;
  modelId: string;
  modelSlug: string;
  modelName: string;
  inferredPowertrainSlug: string | null;
  catalogModel?: CatalogModel;
}

export interface ModelResolutionFailure {
  ok: false;
  error: string;
}

export type ModelResolutionResult = ModelResolutionSuccess | ModelResolutionFailure;

function findCatalogModel(rawInput: string, candidates: string[], modelId?: string): CatalogModel | undefined {
  const lowerInput = rawInput.toLowerCase().trim();
  const strippedName = lowerInput
    .replace(/^20[1-3]\d\s+/, '')
    .replace(/^toyota\s+/, '')
    .trim();

  for (const candidate of candidates) {
    const match = CANADIAN_VEHICLE_CATALOG.find(
      (m) => m.slug.toLowerCase() === candidate || m.id.toLowerCase() === candidate
    );
    if (match) return match;
  }

  return CANADIAN_VEHICLE_CATALOG.find(
    (m) =>
      (modelId && m.id.toLowerCase() === modelId.toLowerCase()) ||
      m.name.toLowerCase() === lowerInput ||
      m.name.toLowerCase() === strippedName
  );
}

async function queryModelTable(
  supabase: any,
  tableName: 'vehicle_models' | 'models',
  candidates: string[],
  rawInput: string,
  modelId?: string
): Promise<{ row: { id: string; slug?: string; name?: string } | null; tableMissing: boolean }> {
  const isMissingTableError = (err: any) =>
    err?.code === 'PGRST205' ||
    err?.code === '42P01' ||
    String(err?.message || '').toLowerCase().includes('could not find the table');

  // 1. If a valid UUID modelId was provided, verify it exists
  if (modelId && UUID_V4_REGEX.test(modelId.trim())) {
    const { data, error } = await supabase
      .from(tableName)
      .select('id, slug, name')
      .eq('id', modelId.trim())
      .maybeSingle();
    if (error && isMissingTableError(error)) {
      return { row: null, tableMissing: true };
    }
    if (data?.id) {
      return { row: data, tableMissing: false };
    }
  }

  // 2. Try case-insensitive slug matching in candidate priority order
  for (const candidate of candidates) {
    const { data, error } = await supabase
      .from(tableName)
      .select('id, slug, name')
      .ilike('slug', candidate)
      .limit(1)
      .maybeSingle();
    if (error && isMissingTableError(error)) {
      return { row: null, tableMissing: true };
    }
    if (data?.id) {
      return { row: data, tableMissing: false };
    }
  }

  // 3. Try case-insensitive name matching
  const cleanName = rawInput
    .trim()
    .replace(/^20[1-3]\d\s+/i, '')
    .replace(/^toyota\s+/i, '')
    .trim();
  if (cleanName) {
    const { data, error } = await supabase
      .from(tableName)
      .select('id, slug, name')
      .ilike('name', cleanName)
      .limit(1)
      .maybeSingle();
    if (error && isMissingTableError(error)) {
      return { row: null, tableMissing: true };
    }
    if (data?.id) {
      return { row: data, tableMissing: false };
    }
  }

  return { row: null, tableMissing: false };
}

/**
 * Resolves incoming model / modelSlug / modelId to a valid non-null model_id UUID.
 * When a Supabase client is provided, queries `vehicle_models` (falling back to `models`
 * if `vehicle_models` is not present) using case-insensitive matching.
 * Returns `{ ok: false, error: 'Unknown vehicle model selected' }` if no match exists.
 */
export async function resolveModelForSubmission(
  supabase: any | null,
  params: { modelId?: string; modelSlug?: string; model?: string }
): Promise<ModelResolutionResult> {
  const rawInput = String(params.modelSlug || params.model || params.modelId || '').trim();
  const candidates = normalizeModelSlugCandidates(rawInput);
  const inferredPowertrainSlug = inferPowertrainSlugFromModelInput(rawInput);
  const catalogModel = findCatalogModel(rawInput, candidates, params.modelId);

  if (supabase) {
    let lookup = await queryModelTable(supabase, 'vehicle_models', candidates, rawInput, params.modelId);
    if (lookup.tableMissing) {
      lookup = await queryModelTable(supabase, 'models', candidates, rawInput, params.modelId);
    }

    if (lookup.row?.id) {
      return {
        ok: true,
        modelId: lookup.row.id,
        modelSlug: lookup.row.slug || catalogModel?.slug || candidates[0] || rawInput.toLowerCase(),
        modelName: lookup.row.name || catalogModel?.name || rawInput,
        inferredPowertrainSlug,
        catalogModel,
      };
    }

    return {
      ok: false,
      error: 'Unknown vehicle model selected',
    };
  }

  // Offline / test fallback when live Supabase is not configured
  if (catalogModel) {
    return {
      ok: true,
      modelId: toValidCatalogUuid(catalogModel.id),
      modelSlug: catalogModel.slug,
      modelName: catalogModel.name,
      inferredPowertrainSlug,
      catalogModel,
    };
  }

  // Allow direct valid UUID modelId when no unknown slug/name was supplied (unit test compatibility)
  if (params.modelId && UUID_V4_REGEX.test(params.modelId.trim()) && !params.modelSlug && !params.model) {
    return {
      ok: true,
      modelId: params.modelId.trim(),
      modelSlug: '',
      modelName: '',
      inferredPowertrainSlug: null,
    };
  }

  return {
    ok: false,
    error: 'Unknown vehicle model selected',
  };
}

/**
 * Strips PII (emails, secret_edit_key, edit_key_hash, ip_hash, and raw failing-row
 * database tuples) from error messages/details before sending admin alert emails.
 */
export function sanitizeErrorTextForAlert(input?: string | null): string {
  if (!input) return '';
  return String(input)
    .replace(/Failing row contains\s*\([^)]*\)/gi, 'Failing row contains ([REDACTED_PII])')
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[REDACTED_EMAIL]')
    .replace(/\b[a-f0-9]{64}\b/gi, '[REDACTED_HASH]')
    .replace(/(secret_edit_key|edit_key_hash|ip_hash|email)\s*[:=]\s*[^\s,;)]+/gi, '$1=[REDACTED]')
    .replace(/Key\s*\((email|secret_edit_key|edit_key_hash|ip_hash)\)\s*=\s*\([^)]*\)/gi, 'Key ($1)=([REDACTED])');
}
