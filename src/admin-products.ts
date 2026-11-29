import { vehicleCatalogAdminRequest } from './vehicle-catalog';

interface AdminBucketObject {
  body: ReadableStream;
  size: number;
  httpEtag: string;
  httpMetadata?: { contentType?: string };
}
interface AdminBucket {
  put(
    key: string,
    value: Uint8Array,
    options?: { httpMetadata?: { contentType?: string } },
  ): Promise<unknown>;
  get(key: string): Promise<AdminBucketObject | null>;
  delete(key: string): Promise<void>;
}
interface AdminStatement {
  bind(...values: unknown[]): AdminStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results?: T[]; success: boolean }>;
  run<T = Record<string, unknown>>(): Promise<{ results?: T[]; success: boolean }>;
}
interface AdminDatabase {
  prepare(query: string): AdminStatement;
}
export interface AdminEnv {
  DB: AdminDatabase;
  MODELS_BUCKET: AdminBucket;
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
  ADMIN_ALLOWED_EMAILS?: string;
  WHEEL_SIZE_API_KEY?: string;
}

type AdminClaims = {
  iss?: string;
  aud?: string | string[];
  exp?: number;
  nbf?: number;
  email?: string;
};
type AdminJwk = JsonWebKey & { kid?: string; alg?: string; use?: string };
let jwksCache: { expiresAt: number; keys: AdminJwk[] } | undefined;

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}
function decodeBase64Url(value: string): Uint8Array {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}
function parseJwtPart<T>(value: string): T {
  return JSON.parse(new TextDecoder().decode(decodeBase64Url(value))) as T;
}
async function getAccessKeys(domain: string): Promise<AdminJwk[]> {
  if (jwksCache && jwksCache.expiresAt > Date.now()) return jwksCache.keys;
  const response = await fetch('https://' + domain + '/cdn-cgi/access/certs', {
    headers: { accept: 'application/json' },
    cf: { cacheTtl: 300, cacheEverything: true },
  } as RequestInit);
  if (!response.ok) throw new Error('ACCESS_KEYS_UNAVAILABLE');
  const data = (await response.json()) as { keys?: AdminJwk[] };
  if (!Array.isArray(data.keys) || !data.keys.length) throw new Error('ACCESS_KEYS_INVALID');
  jwksCache = { keys: data.keys, expiresAt: Date.now() + 5 * 60 * 1000 };
  return data.keys;
}
export async function verifyAdminAccess(
  request: Request,
  env: AdminEnv,
): Promise<{ ok: true; email: string } | { ok: false; status: number; error: string }> {
  const domainValue = (env.ACCESS_TEAM_DOMAIN || '')
    .trim()
    .replace('https://', '')
    .replace('http://', '');
  const domain = domainValue.endsWith('/') ? domainValue.slice(0, -1) : domainValue;
  const audience = (env.ACCESS_AUD || '').trim();
  const allowlist = (env.ADMIN_ALLOWED_EMAILS || '')
    .split(',')
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  if (!domain || !audience || !allowlist.length)
    return { ok: false, status: 503, error: 'ADMIN_ACCESS_NOT_CONFIGURED' };
  const token = request.headers.get('cf-access-jwt-assertion');
  if (!token) return { ok: false, status: 401, error: 'ADMIN_AUTHENTICATION_REQUIRED' };
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return { ok: false, status: 401, error: 'INVALID_ACCESS_TOKEN' };
    const header = parseJwtPart<{ kid?: string; alg?: string }>(parts[0]);
    const claims = parseJwtPart<AdminClaims>(parts[1]);
    const key = (await getAccessKeys(domain)).find((candidate) => candidate.kid === header.kid);
    if (!key || header.alg !== 'RS256')
      return { ok: false, status: 401, error: 'INVALID_ACCESS_SIGNING_KEY' };
    const cryptoKey = await crypto.subtle.importKey(
      'jwk',
      key,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify'],
    );
    const signature = decodeBase64Url(parts[2]).buffer as ArrayBuffer;
    const signedData = new TextEncoder().encode(parts[0] + '.' + parts[1]).buffer as ArrayBuffer;
    const valid = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', cryptoKey, signature, signedData);
    const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    const now = Math.floor(Date.now() / 1000);
    const email = (claims.email || '').trim().toLowerCase();
    if (
      !valid ||
      claims.iss !== 'https://' + domain ||
      !aud.includes(audience) ||
      !claims.exp ||
      claims.exp <= now ||
      (claims.nbf && claims.nbf > now) ||
      !allowlist.includes(email)
    ) {
      return { ok: false, status: 403, error: 'ADMIN_ACCESS_DENIED' };
    }
    return { ok: true, email };
  } catch {
    return { ok: false, status: 401, error: 'ADMIN_TOKEN_VERIFICATION_FAILED' };
  }
}

const IMAGE_TYPES = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
]);
const MAX_IMAGE_BYTES = 12 * 1024 * 1024;
function hasImageSignature(bytes: Uint8Array, mime: string): boolean {
  if (mime === 'image/jpeg')
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (mime === 'image/png')
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  return (
    mime === 'image/webp' &&
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
    String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
  );
}
function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\\u0300-\\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 90);
}
function text(value: unknown, max = 500): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}
function numeric(value: unknown): number | null {
  if (value === '' || value === null || value === undefined) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}
function normalizeProduct(body: Record<string, unknown>) {
  const productType = text(body.product_type, 10).toLowerCase();
  const productName = text(body.product_name, 160);
  const model = text(body.model, 100);
  const slug = slugify(text(body.slug, 120) || productName + ' ' + model);
  const status = text(body.publication_status, 20) || 'draft';
  const stockStatus =
    text(body.stock_status, 20) || (productType === 'cast' ? 'out_of_stock' : 'made_to_order');
  if (!['in_stock', 'out_of_stock', 'made_to_order'].includes(stockStatus))
    throw new Error('INVALID_STOCK_STATUS');
  const defaultMinOrder = productType === 'cast' ? (stockStatus === 'in_stock' ? 1 : 100) : 4;
  const minOrder = Number(body.minimum_order_qty ?? defaultMinOrder);
  if (
    !['forged', 'cast'].includes(productType) ||
    !productName ||
    !model ||
    !slug ||
    !['draft', 'published', 'archived'].includes(status) ||
    !Number.isInteger(minOrder) ||
    minOrder < 1 ||
    minOrder > 100000
  )
    throw new Error('INVALID_PRODUCT');
  const stockQuantity = Number(body.stock_quantity ?? 0);
  if (!Number.isInteger(stockQuantity) || stockQuantity < 0 || stockQuantity > 1000000)
    throw new Error('INVALID_STOCK_QUANTITY');
  return {
    slug,
    product_name: productName,
    model,
    product_type: productType,
    summary: text(body.summary, 500),
    description: text(body.description, 10000),
    publication_status: status,
    sort_order: Math.max(0, Math.floor(Number(body.sort_order) || 0)),
    design: text(body.design, 100),
    construction: text(body.construction, 60),
    material: text(body.material, 100),
    manufacturing_method: text(body.manufacturing_method, 100),
    minimum_order_qty: minOrder,
    stock_status: stockStatus,
    stock_quantity: stockQuantity,
    finish: text(body.finish, 200),
    customization_json: JSON.stringify(
      Array.isArray(body.customization)
        ? body.customization
            .map((v) => text(v, 80))
            .filter(Boolean)
            .slice(0, 30)
        : [],
    ),
  };
}
function normalizeSpecs(value: unknown, productType: string) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 100).map((raw, index) => {
    const item = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
    const sku = text(item.sku, 80);
    if (!sku) throw new Error('SPEC_SKU_REQUIRED');
    const diameter = numeric(item.diameter_in);
    const width = numeric(item.width_in);
    const holes = numeric(item.pcd_holes);
    const pcd = numeric(item.pcd_mm);
    const offset = numeric(item.offset_mm);
    const cb = numeric(item.center_bore_mm);
    const load = numeric(item.load_rating_kg);
    if (
      (diameter !== null && diameter <= 0) ||
      (width !== null && width <= 0) ||
      (holes !== null && (!Number.isInteger(holes) || holes <= 0)) ||
      (pcd !== null && pcd <= 0) ||
      (cb !== null && cb <= 0) ||
      (load !== null && load <= 0)
    )
      throw new Error('INVALID_WHEEL_SPEC');
    return {
      id: crypto.randomUUID(),
      sku,
      diameter,
      width,
      holes,
      pcd,
      offset,
      cb,
      load,
      construction: text(item.construction, 60) || productType,
      structure: text(item.structure, 60),
      finish_code: text(item.finish_code, 80),
      axle_position: text(item.axle_position, 12) || 'staggered',
      record_status: text(item.record_status, 20) || 'draft',
      sort_order: index,
    };
  });
}
async function audit(
  env: AdminEnv,
  email: string,
  action: string,
  entityId: string,
  details: unknown,
) {
  await env.DB.prepare(
    'INSERT INTO admin_activity_logs (id, admin_email, action, entity_type, entity_id, details_json) VALUES (?, ?, ?, ?, ?, ?)',
  )
    .bind(crypto.randomUUID(), email, action, 'product', entityId, JSON.stringify(details ?? {}))
    .run();
}
async function saveSpecs(
  env: AdminEnv,
  productId: string,
  specs: ReturnType<typeof normalizeSpecs>,
) {
  await env.DB.prepare('DELETE FROM wheel_specs WHERE product_id = ?').bind(productId).run();
  for (const spec of specs) {
    await env.DB.prepare(
      'INSERT INTO wheel_specs (id, product_id, sku, diameter_in, width_in, pcd_holes, pcd_mm, offset_mm, center_bore_mm, load_rating_kg, construction, structure, finish_code, record_status, axle_position) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    )
      .bind(
        spec.id,
        productId,
        spec.sku,
        spec.diameter,
        spec.width,
        spec.holes,
        spec.pcd,
        spec.offset,
        spec.cb,
        spec.load,
        spec.construction,
        spec.structure,
        spec.finish_code,
        spec.record_status,
        spec.axle_position,
      )
      .run();
  }
}
async function createProduct(env: AdminEnv, body: Record<string, unknown>, email: string) {
  const product = normalizeProduct(body);
  const id = crypto.randomUUID();
  const specs = normalizeSpecs(body.specs, product.product_type);
  await env.DB.prepare(
    'INSERT INTO products (id, slug, product_name, summary, description, publication_status, sort_order, product_type, model, design, construction, material, manufacturing_method, minimum_order_qty, stock_status, stock_quantity, finish, customization_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  )
    .bind(
      id,
      product.slug,
      product.product_name,
      product.summary,
      product.description,
      product.publication_status,
      product.sort_order,
      product.product_type,
      product.model,
      product.design,
      product.construction,
      product.material,
      product.manufacturing_method,
      product.minimum_order_qty,
      product.stock_status,
      product.stock_quantity,
      product.finish,
      product.customization_json,
    )
    .run();
  try {
    await saveSpecs(env, id, specs);
    if (product.publication_status === 'published')
      await env.DB.prepare("UPDATE wheel_specs SET record_status = 'active' WHERE product_id = ?")
        .bind(id)
        .run();
    await audit(env, email, 'product.created', id, {
      product_type: product.product_type,
      slug: product.slug,
    });
  } catch (error) {
    await env.DB.prepare('DELETE FROM products WHERE id = ?')
      .bind(id)
      .run()
      .catch(() => undefined);
    throw error;
  }
  return { id, ...product, spec_count: specs.length };
}
async function listProducts(request: Request, env: AdminEnv) {
  const url = new URL(request.url);
  const search = text(url.searchParams.get('q'), 120);
  const type = text(url.searchParams.get('type'), 10).toLowerCase();
  const status = text(url.searchParams.get('status'), 20);
  const page = Math.max(1, Math.floor(Number(url.searchParams.get('page')) || 1));
  const limit = Math.min(100, Math.max(1, Math.floor(Number(url.searchParams.get('limit')) || 25)));
  const where: string[] = [];
  const params: unknown[] = [];
  if (search) {
    where.push('(p.product_name LIKE ? OR p.model LIKE ? OR p.slug LIKE ?)');
    params.push('%' + search + '%', '%' + search + '%', '%' + search + '%');
  }
  if (['forged', 'cast'].includes(type)) {
    where.push('p.product_type = ?');
    params.push(type);
  }
  if (['draft', 'published', 'archived'].includes(status)) {
    where.push('p.publication_status = ?');
    params.push(status);
  }
  const clause = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const count = await env.DB.prepare('SELECT COUNT(*) AS total FROM products p ' + clause)
    .bind(...params)
    .first<{ total: number }>();
  const rows = await env.DB.prepare(
    `SELECT p.*, (SELECT pm.id FROM product_media pm WHERE pm.product_id = p.id AND pm.media_role = 'hero' AND pm.publication_status <> 'archived' ORDER BY pm.sort_order LIMIT 1) AS hero_media_id, (SELECT COUNT(*) FROM wheel_specs ws WHERE ws.product_id = p.id) AS spec_count FROM products p ${clause} ORDER BY p.sort_order ASC, p.updated_at DESC LIMIT ? OFFSET ?`,
  )
    .bind(...params, limit, (page - 1) * limit)
    .all<Record<string, unknown>>();
  return json({
    products: rows.results || [],
    pagination: {
      page,
      limit,
      total: Number(count?.total || 0),
      pages: Math.ceil(Number(count?.total || 0) / limit),
    },
  });
}
async function productDetail(id: string, env: AdminEnv) {
  const product = await env.DB.prepare('SELECT * FROM products WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  if (!product) return json({ error: 'PRODUCT_NOT_FOUND' }, 404);
  const [specs, media] = await Promise.all([
    env.DB.prepare('SELECT * FROM wheel_specs WHERE product_id = ? ORDER BY rowid')
      .bind(id)
      .all<Record<string, unknown>>(),
    env.DB.prepare(
      'SELECT id, object_key, alt_text, media_role, sort_order, publication_status FROM product_media WHERE product_id = ? ORDER BY sort_order, created_at',
    )
      .bind(id)
      .all<Record<string, unknown>>(),
  ]);
  return json({
    product,
    specs: specs.results || [],
    media: (media.results || []).map((item) => ({
      ...item,
      url: '/api/admin/media/' + item.id + '/file',
    })),
  });
}
async function updateProduct(
  id: string,
  body: Record<string, unknown>,
  env: AdminEnv,
  email: string,
) {
  const existing = await env.DB.prepare('SELECT id FROM products WHERE id = ?').bind(id).first();
  if (!existing) return json({ error: 'PRODUCT_NOT_FOUND' }, 404);
  const product = normalizeProduct(body);
  const specs = normalizeSpecs(body.specs, product.product_type);
  await env.DB.prepare(
    'UPDATE products SET slug = ?, product_name = ?, summary = ?, description = ?, publication_status = ?, sort_order = ?, product_type = ?, model = ?, design = ?, construction = ?, material = ?, manufacturing_method = ?, minimum_order_qty = ?, stock_status = ?, stock_quantity = ?, finish = ?, customization_json = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
  )
    .bind(
      product.slug,
      product.product_name,
      product.summary,
      product.description,
      product.publication_status,
      product.sort_order,
      product.product_type,
      product.model,
      product.design,
      product.construction,
      product.material,
      product.manufacturing_method,
      product.minimum_order_qty,
      product.stock_status,
      product.stock_quantity,
      product.finish,
      product.customization_json,
      id,
    )
    .run();
  await saveSpecs(env, id, specs);
  const mediaStatus =
    product.publication_status === 'published' ? 'published' : product.publication_status;
  const specStatus =
    product.publication_status === 'published'
      ? 'active'
      : product.publication_status === 'archived'
        ? 'archived'
        : 'draft';
  await env.DB.prepare('UPDATE product_media SET publication_status = ? WHERE product_id = ?')
    .bind(mediaStatus, id)
    .run();
  await env.DB.prepare('UPDATE wheel_specs SET record_status = ? WHERE product_id = ?')
    .bind(specStatus, id)
    .run();
  await audit(env, email, 'product.updated', id, {
    product_type: product.product_type,
    slug: product.slug,
  });
  return json({ ok: true, id });
}
async function uploadMedia(request: Request, productId: string, env: AdminEnv, email: string) {
  const product = await env.DB.prepare('SELECT id, publication_status FROM products WHERE id = ?')
    .bind(productId)
    .first<{ id: string; publication_status: string }>();
  if (!product) return json({ error: 'PRODUCT_NOT_FOUND' }, 404);
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: 'INVALID_MULTIPART' }, 400);
  }
  const file = form.get('file');
  if (!(file instanceof File)) return json({ error: 'FILE_REQUIRED' }, 400);
  if (!IMAGE_TYPES.has(file.type)) return json({ error: 'UNSUPPORTED_IMAGE_TYPE' }, 415);
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES)
    return json({ error: 'IMAGE_SIZE_LIMIT', maxBytes: MAX_IMAGE_BYTES }, 413);
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!hasImageSignature(bytes, file.type)) return json({ error: 'INVALID_IMAGE_SIGNATURE' }, 400);
  const role = text(form.get('role'), 20) || 'gallery';
  if (!['hero', 'gallery', 'detail', 'technical'].includes(role))
    return json({ error: 'INVALID_MEDIA_ROLE' }, 400);
  const id = crypto.randomUUID();
  const key = 'products/' + productId + '/' + role + '/' + id + '.' + IMAGE_TYPES.get(file.type);
  try {
    await env.MODELS_BUCKET.put(key, bytes, { httpMetadata: { contentType: file.type } });
    await env.DB.prepare(
      'INSERT INTO product_media (id, product_id, object_key, alt_text, media_role, sort_order, publication_status) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
      .bind(
        id,
        productId,
        key,
        text(form.get('alt_text'), 300) || file.name.slice(0, 250),
        role,
        Math.max(0, Number(form.get('sort_order')) || 0),
        product.publication_status === 'published' ? 'published' : 'draft',
      )
      .run();
    await audit(env, email, 'media.uploaded', productId, {
      media_id: id,
      object_key: key,
      media_role: role,
    });
    return json(
      {
        ok: true,
        media: {
          id,
          object_key: key,
          media_role: role,
          alt_text: text(form.get('alt_text'), 300),
          url: '/api/admin/media/' + id + '/file',
        },
      },
      201,
    );
  } catch {
    await env.MODELS_BUCKET.delete(key).catch(() => undefined);
    return json({ error: 'MEDIA_STORAGE_FAILED' }, 503);
  }
}
export async function adminProductsRequest(
  request: Request,
  env: AdminEnv,
  reindex?: () => Promise<{ indexed: number; skipped: number }>,
): Promise<Response> {
  const auth = await verifyAdminAccess(request, env);
  if (!auth.ok) return json({ error: auth.error }, auth.status);
  const url = new URL(request.url);
  const path = url.pathname;
  try {
    if (path.startsWith('/api/admin/vehicle-catalog/'))
      return vehicleCatalogAdminRequest(request, env, auth.email);
    if (path === '/api/admin/discovery/reindex' && request.method === 'POST') {
      if (!reindex) return json({ error: 'DISCOVERY_INDEX_UNAVAILABLE' }, 503);
      const result = await reindex();
      await audit(env, auth.email, 'discovery.indexed', 'published-products', result);
      return json(result);
    }
    if (path === '/api/admin/products' && request.method === 'GET')
      return listProducts(request, env);
    if (path === '/api/admin/products' && request.method === 'POST') {
      const body = (await request.json()) as Record<string, unknown>;
      return json({ product: await createProduct(env, body, auth.email) }, 201);
    }
    if (path === '/api/admin/products/import' && request.method === 'POST') {
      const body = (await request.json()) as { rows?: Record<string, unknown>[] };
      if (!Array.isArray(body.rows) || !body.rows.length || body.rows.length > 200)
        return json({ error: 'IMPORT_ROW_LIMIT', maxRows: 200 }, 400);
      const results: { row: number; id?: string; slug?: string; error?: string }[] = [];
      for (let index = 0; index < body.rows.length; index++) {
        try {
          const product = await createProduct(env, body.rows[index], auth.email);
          results.push({ row: index + 2, id: product.id, slug: product.slug });
        } catch (error) {
          results.push({
            row: index + 2,
            error: error instanceof Error ? error.message : 'IMPORT_FAILED',
          });
        }
      }
      return json(
        {
          created: results.filter((item) => item.id).length,
          failed: results.filter((item) => item.error).length,
          results,
        },
        200,
      );
    }
    const mediaFile = path.match(/^\/api\/admin\/media\/([a-f0-9-]+)\/file$/i);
    if (mediaFile && request.method === 'GET') {
      const row = await env.DB.prepare('SELECT object_key FROM product_media WHERE id = ?')
        .bind(mediaFile[1])
        .first<{ object_key: string }>();
      if (!row) return json({ error: 'MEDIA_NOT_FOUND' }, 404);
      const object = await env.MODELS_BUCKET.get(row.object_key);
      if (!object) return json({ error: 'MEDIA_OBJECT_NOT_FOUND' }, 404);
      return new Response(object.body, {
        headers: {
          'content-type': object.httpMetadata?.contentType || 'application/octet-stream',
          'cache-control': 'private, max-age=300',
          etag: object.httpEtag,
          'x-content-type-options': 'nosniff',
        },
      });
    }
    const mediaDelete = path.match(/^\/api\/admin\/media\/([a-f0-9-]+)$/i);
    if (mediaDelete && request.method === 'DELETE') {
      const row = await env.DB.prepare(
        'SELECT product_id, object_key FROM product_media WHERE id = ?',
      )
        .bind(mediaDelete[1])
        .first<{ product_id: string; object_key: string }>();
      if (!row) return json({ error: 'MEDIA_NOT_FOUND' }, 404);
      await env.DB.prepare('DELETE FROM product_media WHERE id = ?').bind(mediaDelete[1]).run();
      await env.MODELS_BUCKET.delete(row.object_key);
      await audit(env, auth.email, 'media.deleted', row.product_id, { media_id: mediaDelete[1] });
      return json({ ok: true });
    }
    const productMedia = path.match(/^\/api\/admin\/products\/([a-f0-9-]+)\/media$/i);
    if (productMedia && request.method === 'POST')
      return uploadMedia(request, productMedia[1], env, auth.email);
    const productId = path.match(/^\/api\/admin\/products\/([a-f0-9-]+)$/i);
    if (productId && request.method === 'GET') return productDetail(productId[1], env);
    if (productId && request.method === 'PUT')
      return updateProduct(
        productId[1],
        (await request.json()) as Record<string, unknown>,
        env,
        auth.email,
      );
    if (productId && request.method === 'DELETE') {
      const result = await env.DB.prepare(
        "UPDATE products SET publication_status = 'archived', updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      )
        .bind(productId[1])
        .run();
      await env.DB.prepare(
        "UPDATE product_media SET publication_status = 'archived' WHERE product_id = ?",
      )
        .bind(productId[1])
        .run();
      await env.DB.prepare("UPDATE wheel_specs SET record_status = 'archived' WHERE product_id = ?")
        .bind(productId[1])
        .run();
      await audit(env, auth.email, 'product.archived', productId[1], {});
      return json({ ok: true, changes: result.success });
    }
    return json({ error: 'NOT_FOUND' }, 404);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'ADMIN_REQUEST_FAILED';
    const status = message.startsWith('INVALID_') || message.endsWith('_REQUIRED') ? 400 : 500;
    return json({ error: message }, status);
  }
}

export async function publicProductsRequest(request: Request, env: AdminEnv): Promise<Response> {
  const url = new URL(request.url);
  if (request.method !== 'GET') return json({ error: 'METHOD_NOT_ALLOWED' }, 405);
  const mediaMatch = url.pathname.match(/^\/api\/products\/media\/([a-f0-9-]+)$/i);
  if (mediaMatch) {
    const row = await env.DB.prepare(
      "SELECT pm.object_key FROM product_media pm JOIN products p ON p.id = pm.product_id WHERE pm.id = ? AND pm.publication_status = 'published' AND p.publication_status = 'published'",
    )
      .bind(mediaMatch[1])
      .first<{ object_key: string }>();
    if (!row) return json({ error: 'MEDIA_NOT_FOUND' }, 404);
    const object = await env.MODELS_BUCKET.get(row.object_key);
    if (!object) return json({ error: 'MEDIA_OBJECT_NOT_FOUND' }, 404);
    return new Response(object.body, {
      headers: {
        'content-type': object.httpMetadata?.contentType || 'application/octet-stream',
        'cache-control': 'public, max-age=86400, s-maxage=604800',
        etag: object.httpEtag,
        'x-content-type-options': 'nosniff',
      },
    });
  }
  if (url.pathname === '/api/products') {
    const type = text(url.searchParams.get('type'), 10).toLowerCase();
    const page = Math.max(1, Math.floor(Number(url.searchParams.get('page')) || 1));
    const limit = Math.min(
      100,
      Math.max(1, Math.floor(Number(url.searchParams.get('limit')) || 48)),
    );
    const where = ["p.publication_status = 'published'"];
    const params: unknown[] = [];
    if (['forged', 'cast'].includes(type)) {
      where.push('p.product_type = ?');
      params.push(type);
    }
    const clause = 'WHERE ' + where.join(' AND ');
    const count = await env.DB.prepare('SELECT COUNT(*) AS total FROM products p ' + clause)
      .bind(...params)
      .first<{ total: number }>();
    const rows = await env.DB.prepare(
      `SELECT p.*, COALESCE((SELECT pm.id FROM product_media pm WHERE pm.product_id = p.id AND pm.media_role = 'hero' AND pm.publication_status = 'published' ORDER BY pm.sort_order LIMIT 1), (SELECT pm.id FROM product_media pm WHERE pm.product_id = p.id AND pm.publication_status = 'published' ORDER BY pm.sort_order LIMIT 1)) AS hero_media_id FROM products p ${clause} ORDER BY p.sort_order ASC, p.updated_at DESC LIMIT ? OFFSET ?`,
    )
      .bind(...params, limit, (page - 1) * limit)
      .all<Record<string, unknown>>();
    const products = await Promise.all(
      (rows.results || []).map(async (product) => {
        const specs = await env.DB.prepare(
          "SELECT id, sku, diameter_in, width_in, pcd_holes, pcd_mm, offset_mm, center_bore_mm, load_rating_kg, construction, structure, finish_code, axle_position FROM wheel_specs WHERE product_id = ? AND record_status = 'active' ORDER BY axle_position, diameter_in, width_in",
        )
          .bind(product.id)
          .all<Record<string, unknown>>();
        return {
          ...product,
          specs: specs.results || [],
          image_url: product.hero_media_id
            ? '/api/products/media/' + product.hero_media_id
            : '/images/wheel-placeholder.svg',
        };
      }),
    );
    return json({
      products,
      pagination: {
        page,
        limit,
        total: Number(count?.total || 0),
        pages: Math.ceil(Number(count?.total || 0) / limit),
      },
    });
  }
  const detailMatch = url.pathname.match(/^\/api\/products\/([^/]+)$/);
  if (detailMatch) {
    const identifier = decodeURIComponent(detailMatch[1]);
    const product = await env.DB.prepare(
      "SELECT * FROM products WHERE publication_status = 'published' AND (id = ? OR slug = ?) LIMIT 1",
    )
      .bind(identifier, identifier)
      .first<Record<string, unknown>>();
    if (!product) return json({ error: 'PRODUCT_NOT_FOUND' }, 404);
    const [specs, media] = await Promise.all([
      env.DB.prepare(
        "SELECT * FROM wheel_specs WHERE product_id = ? AND record_status = 'active' ORDER BY axle_position, diameter_in, width_in",
      )
        .bind(product.id)
        .all<Record<string, unknown>>(),
      env.DB.prepare(
        "SELECT id, alt_text, media_role, sort_order FROM product_media WHERE product_id = ? AND publication_status = 'published' ORDER BY CASE media_role WHEN 'hero' THEN 0 WHEN 'gallery' THEN 1 WHEN 'detail' THEN 2 ELSE 3 END, sort_order",
      )
        .bind(product.id)
        .all<Record<string, unknown>>(),
    ]);
    const mediaItems = (media.results || []).map((item: Record<string, unknown>) => ({
      ...item,
      id: String(item.id),
      media_role: String(item.media_role || ''),
      url: '/api/products/media/' + String(item.id),
    }));
    const hero = mediaItems.find((item) => item.media_role === 'hero') || mediaItems[0];
    return json({
      product: { ...product, image_url: hero?.url || '/images/wheel-placeholder.svg' },
      specs: specs.results || [],
      media: mediaItems,
    });
  }
  return json({ error: 'NOT_FOUND' }, 404);
}
