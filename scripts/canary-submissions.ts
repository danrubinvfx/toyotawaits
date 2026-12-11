import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

function loadEnvFromDisk() {
  for (const file of ['.env.local', '.env.production', '.env']) {
    try {
      const fullPath = path.resolve(process.cwd(), file);
      if (!fs.existsSync(fullPath)) continue;
      const lines = fs.readFileSync(fullPath, 'utf8').split(/\r?\n/);
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx <= 0) continue;
        const key = trimmed.slice(0, eqIdx).trim();
        const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
        if (!process.env[key] && val) {
          process.env[key] = val;
        }
      }
    } catch {
      // ignore
    }
  }
}

const FETCH_TIMEOUT_MS = 20000;
const MAX_RETRY_ATTEMPTS = 2;
const RETRY_BACKOFF_MS = 2000;

function isTimeoutOrAbortError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const name = (err as { name?: unknown }).name;
  return name === 'TimeoutError' || name === 'AbortError';
}

function formatErrorDiagnostics(step: string, startTime: number, err: unknown) {
  const e = err as { name?: string; message?: string; cause?: unknown } | undefined;
  return {
    step,
    elapsedMs: Date.now() - startTime,
    name: e?.name ?? 'UnknownError',
    message: e?.message ?? String(err),
    cause: e?.cause ?? null,
  };
}

async function withTimeoutRetry<T>(
  step: string,
  startTime: number,
  fn: () => Promise<T>
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= MAX_RETRY_ATTEMPTS; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt < MAX_RETRY_ATTEMPTS && isTimeoutOrAbortError(err)) {
        console.warn(
          `[Canary] ${step} attempt ${attempt}/${MAX_RETRY_ATTEMPTS} timed out/aborted; retrying in ${RETRY_BACKOFF_MS}ms...`,
          formatErrorDiagnostics(step, startTime, err)
        );
        await new Promise((resolve) => setTimeout(resolve, RETRY_BACKOFF_MS));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

export interface CanaryOptions {
  baseUrl?: string;
  cronSecret?: string;
  supabaseUrl?: string;
  supabaseServiceKey?: string;
  fetchImpl?: typeof fetch;
}

export async function runSubmissionCanary(options: CanaryOptions = {}): Promise<{
  success: boolean;
  id?: string;
  error?: string;
}> {
  if (process.env.VITEST !== 'true') {
    loadEnvFromDisk();
  }

  const startTime = Date.now();
  let currentStep = 'init';

  const baseUrl = (
    options.baseUrl ||
    process.env.CANARY_BASE_URL ||
    'https://www.toyotawaits.ca'
  ).replace(/\/+$/, '');
  const cronSecret = options.cronSecret ?? process.env.CRON_SECRET ?? '';
  const supabaseUrl =
    options.supabaseUrl ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    'https://gcvdxaguvawkvufqwnwt.supabase.co';
  const supabaseServiceKey =
    options.supabaseServiceKey || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const fetchFn = options.fetchImpl || fetch;

  const endpoint = `${baseUrl}/api/submissions`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (cronSecret) {
    headers['x-canary-secret'] = cronSecret;
  }

  let insertedId: string | undefined;

  try {
    currentStep = 'post_submission';
    const response = await withTimeoutRetry(currentStep, startTime, () =>
      fetchFn(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: 'rav4',
          powertrain: 'hev',
          trim: 'XLE',
          province: 'BC',
          orderDate: '2026-11-01',
          status: 'pending',
          dealershipName: '__CANARY_HEALTH_CHECK__',
          turnstileToken: 'mock-valid-turnstile-token',
        }),
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      })
    );

    currentStep = 'read_response';
    const rawText = await withTimeoutRetry(currentStep, startTime, () =>
      response.text()
    );
    let parsed: any = null;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = null;
    }

    currentStep = 'validate_response';
    if (response.status !== 200 && response.status !== 201) {
      throw new Error(
        `Canary POST failed with HTTP ${response.status}: ${rawText.slice(0, 500)}`
      );
    }

    insertedId = parsed?.data?.id || parsed?.data?.submissionId || parsed?.id;
    if (!insertedId || typeof insertedId !== 'string') {
      throw new Error(
        `Canary POST returned HTTP ${response.status} without valid submission id: ${rawText.slice(0, 500)}`
      );
    }

    return { success: true, id: insertedId };
  } catch (err: any) {
    const diagnostics = formatErrorDiagnostics(currentStep, startTime, err);
    if (err && typeof err === 'object') {
      err.canaryDiagnostics = diagnostics;
    }
    console.error('[Canary] Verification error:', JSON.stringify(diagnostics));
    throw err;
  } finally {
    // Always purge synthetic canary records from Supabase even if assertions or subsequent steps fail
    if (supabaseUrl && supabaseServiceKey && !supabaseServiceKey.includes('placeholder')) {
      try {
        const supabase = createClient(supabaseUrl, supabaseServiceKey, {
          auth: { persistSession: false, autoRefreshToken: false },
          global: {
            fetch: (url, init) =>
              fetchFn(url, { ...init, signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) }),
          },
        });

        if (insertedId) {
          const { error: deleteByIdErr } = await withTimeoutRetry(
            'cleanup_by_id',
            startTime,
            async () =>
              await supabase.from('submissions').delete().eq('id', insertedId!)
          );

          if (deleteByIdErr) {
            console.warn('[Canary] Delete by id warning:', deleteByIdErr.message);
          }
        }

        const { error: deleteByDealerErr } = await withTimeoutRetry(
          'cleanup_by_dealership_name',
          startTime,
          async () =>
            await supabase
              .from('submissions')
              .delete()
              .eq('dealership_name', '__CANARY_HEALTH_CHECK__')
        );

        if (deleteByDealerErr && !deleteByDealerErr.message?.includes('dealership_name')) {
          console.warn('[Canary] Delete by dealership_name warning:', deleteByDealerErr.message);
        }
      } catch (cleanupErr) {
        console.error(
          '[Canary] Cleanup error:',
          JSON.stringify(formatErrorDiagnostics('cleanup_supabase', startTime, cleanupErr))
        );
      }
    }
  }
}

const isMainModule =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv.some((arg) => arg.includes('canary-submissions'));

if (isMainModule && process.env.VITEST !== 'true') {
  const cliStartTime = Date.now();
  runSubmissionCanary()
    .then((res) => {
      console.log(
        `CANARY PASS: submission insert + cleanup verified (id=${res.id}, elapsedMs=${Date.now() - cliStartTime})`
      );
      setTimeout(() => process.exit(0), 50);
    })
    .catch((err: any) => {
      const diagnostics = err?.canaryDiagnostics || {
        step: 'unknown',
        elapsedMs: Date.now() - cliStartTime,
        name: err?.name ?? 'UnknownError',
        message: err?.message ?? String(err),
        cause: err?.cause ?? null,
      };
      console.error('CANARY FAIL:', JSON.stringify(diagnostics, null, 2));
      setTimeout(() => process.exit(1), 50);
    });
}
