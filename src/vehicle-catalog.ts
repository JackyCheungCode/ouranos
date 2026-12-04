import type { AdminEnv } from './admin-products';

interface CatalogEnv extends AdminEnv {
  WHEEL_SIZE_API_KEY?: string;
}

const API_BASE = 'https://api.wheel-size.com/v2';
const CATALOG_ENDPOINTS = new Set([
  'makes',
  'models',
  'years',
  'generations',
  'modifications',
]);
const ALLOWED_PARAMS = new Set([
  'region',
  'make',
  'model',
  'year',
  'generation',
  'modification',
  'offset',
  'limit',
  'lang',
]);
const CACHE_TTL_SECONDS = 24 * 60 * 60;
const MAX_PAYLOAD_BYTES = 1_500_000;

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

function canonicalParams(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('INVALID_CATALOG_PARAMS');
  }
  const input = raw as Record<string, unknown>;
  const output: Record<string, string> = {};
  for (const key of Object.keys(input).sort()) {
    if (!ALLOWED_PARAMS.has(key)) throw new Error('INVALID_CATALOG_PARAM');
    const value = input[key];
    if (typeof value !== 'string' && typeof value !== 'number') {
      throw new Error('INVALID_CATALOG_PARAM_VALUE');
    }
    const normalized = String(value).trim();
    if (!normalized || normalized.length > 120) throw new Error('INVALID_CATALOG_PARAM_VALUE');
    if ((key === 'offset' || key === 'limit') && !/^\d+$/.test(normalized)) {
      throw new Error('INVALID_CATALOG_PAGINATION');
    }
    if (key === 'limit' && (Number(normalized) < 1 || Number(normalized) > 100)) {
      throw new Error('INVALID_CATALOG_PAGINATION');
    }
    output[key] = normalized;
  }
  return output;
}

function validateRequest(endpoint: string, params: Record<string, string>) {
  if (!CATALOG_ENDPOINTS.has(endpoint)) throw new Error('INVALID_CATALOG_ENDPOINT');
  if (['models', 'years', 'generations', 'modifications'].includes(endpoint) && !params.make) {
    throw new Error('MAKE_REQUIRED');
  }
  if (['years', 'generations', 'modifications'].includes(endpoint) && !params.model) {
    throw new Error('MODEL_REQUIRED');
  }
}

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function getCacheKey(endpoint: string, params: Record<string, string>) {
  return sha256(endpoint + '\n' + JSON.stringify(params));
}

export async function vehicleCatalogAdminRequest(
  request: Request,
  env: CatalogEnv,
  adminEmail: string,
): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;

  if (path === '/api/admin/vehicle-catalog/cache' && request.method === 'GET') {
    const endpoint = url.searchParams.get('endpoint') || '';
    const rawParams: Record<string, string> = {};
    for (const [key, value] of url.searchParams) {
      if (key !== 'endpoint') rawParams[key] = value;
    }
    const params = canonicalParams(rawParams);
    validateRequest(endpoint, params);
    const cacheKey = await getCacheKey(endpoint, params);
    const row = await env.DB.prepare(
      'SELECT endpoint, params_json, payload_json, payload_sha256, fetched_at, expires_at, sync_run_id FROM vehicle_catalog_cache WHERE cache_key = ?',
    )
      .bind(cacheKey)
      .first<{
        endpoint: string;
        params_json: string;
        payload_json: string;
        payload_sha256: string;
        fetched_at: string;
        expires_at: string;
        sync_run_id: string;
      }>();
    if (!row) return json({ error: 'CATALOG_CACHE_MISS' }, 404);
    return json({
      endpoint: row.endpoint,
      params: JSON.parse(row.params_json),
      data: JSON.parse(row.payload_json),
      payloadSha256: row.payload_sha256,
      fetchedAt: row.fetched_at,
      expiresAt: row.expires_at,
      stale: Date.parse(row.expires_at) <= Date.now(),
      syncRunId: row.sync_run_id,
      requestedBy: adminEmail,
    });
  }

  if (path !== '/api/admin/vehicle-catalog/sync' || request.method !== 'POST') {
    return json({ error: 'NOT_FOUND' }, 404);
  }
  if (!env.WHEEL_SIZE_API_KEY) return json({ error: 'WHEEL_SIZE_NOT_CONFIGURED' }, 503);

  let body: { endpoint?: unknown; params?: unknown };
  try {
    body = (await request.json()) as { endpoint?: unknown; params?: unknown };
  } catch {
    return json({ error: 'INVALID_JSON' }, 400);
  }
  const endpoint = typeof body.endpoint === 'string' ? body.endpoint.trim() : '';
  const params = canonicalParams(body.params ?? {});
  validateRequest(endpoint, params);

  const sourceId = 'wheel-size-v2-catalog';
  const sourceUrl = API_BASE + '/';
  await env.DB.prepare(
    "INSERT OR IGNORE INTO data_sources (id, provider_key, source_type, source_name, source_url, license_status, commercial_use_allowed, image_reuse_allowed, notes) VALUES (?, ?, 'wheel_size_api', ?, ?, 'unknown', 0, 0, ?)",
  )
    .bind(
      sourceId,
      'wheel-size-v2',
      'Wheel-Size API v2 catalogue',
      sourceUrl,
      'Catalogue caching is restricted to the provider-permitted catalogue methods and active subscription limits. No image reuse rights are assumed.',
    )
    .run();

  const runId = crypto.randomUUID();
  const cacheKey = await getCacheKey(endpoint, params);
  const paramsJson = JSON.stringify(params);
  await env.DB.prepare(
    "INSERT INTO vehicle_data_sync_runs (id, data_source_id, endpoint, request_params_json, run_status, started_at, requested_by_email) VALUES (?, ?, ?, ?, 'running', CURRENT_TIMESTAMP, ?)",
  )
    .bind(runId, sourceId, '/' + endpoint + '/', paramsJson, adminEmail)
    .run();

  const upstream = new URL(API_BASE + '/' + endpoint + '/');
  for (const [key, value] of Object.entries(params)) upstream.searchParams.set(key, value);
  upstream.searchParams.set('user_key', env.WHEEL_SIZE_API_KEY);

  try {
    const response = await fetch(upstream.toString(), {
      headers: { accept: 'application/json', 'accept-encoding': 'gzip' },
      signal: AbortSignal.timeout(20_000),
    });
    const payloadText = await response.text();
    if (new TextEncoder().encode(payloadText).byteLength > MAX_PAYLOAD_BYTES) {
      throw new Error('CATALOG_PAYLOAD_TOO_LARGE');
    }
    if (!response.ok) {
      await env.DB.prepare(
        "UPDATE vehicle_data_sync_runs SET run_status = 'failed', error_code = ?, error_message = ?, finished_at = CURRENT_TIMESTAMP WHERE id = ?",
      )
        .bind('WHEEL_SIZE_UPSTREAM_' + response.status, payloadText.slice(0, 500), runId)
        .run();
      return json(
        { error: 'WHEEL_SIZE_UPSTREAM_ERROR', status: response.status, syncRunId: runId },
        response.status >= 500 ? 502 : response.status,
      );
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(payloadText);
    } catch {
      throw new Error('INVALID_WHEEL_SIZE_JSON');
    }
    const data = parsed && typeof parsed === 'object'
      ? (parsed as Record<string, unknown>).data
      : undefined;
    const recordsReceived = Array.isArray(data) ? data.length : data ? 1 : 0;
    const payloadHash = await sha256(payloadText);
    const expiresAt = new Date(Date.now() + CACHE_TTL_SECONDS * 1000).toISOString();
    await env.DB.prepare(
      'INSERT INTO vehicle_catalog_cache (cache_key, endpoint, params_json, payload_json, payload_sha256, data_source_id, sync_run_id, fetched_at, expires_at, provider_etag) VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, ?, ?) ON CONFLICT(cache_key) DO UPDATE SET payload_json = excluded.payload_json, payload_sha256 = excluded.payload_sha256, sync_run_id = excluded.sync_run_id, fetched_at = CURRENT_TIMESTAMP, expires_at = excluded.expires_at, provider_etag = excluded.provider_etag',
    )
      .bind(
        cacheKey,
        endpoint,
        paramsJson,
        payloadText,
        payloadHash,
        sourceId,
        runId,
        expiresAt,
        response.headers.get('etag'),
      )
      .run();
    await env.DB.prepare(
      "UPDATE vehicle_data_sync_runs SET run_status = 'completed', records_received = ?, finished_at = CURRENT_TIMESTAMP WHERE id = ?",
    )
      .bind(recordsReceived, runId)
      .run();

    return json({
      ok: true,
      endpoint,
      params,
      recordsReceived,
      payloadSha256: payloadHash,
      expiresAt,
      syncRunId: runId,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'CATALOG_SYNC_FAILED';
    await env.DB.prepare(
      "UPDATE vehicle_data_sync_runs SET run_status = 'failed', error_code = ?, error_message = ?, finished_at = CURRENT_TIMESTAMP WHERE id = ?",
    )
      .bind(message.slice(0, 120), message.slice(0, 500), runId)
      .run()
      .catch(() => undefined);
    return json({ error: message, syncRunId: runId }, message === 'CATALOG_PAYLOAD_TOO_LARGE' ? 413 : 502);
  }
}
