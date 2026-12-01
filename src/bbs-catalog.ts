import { verifyAdminAccess } from './admin-products';

interface Statement {
  bind(...values: unknown[]): Statement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results?: T[]; success: boolean }>;
  run<T = Record<string, unknown>>(): Promise<{ results?: T[]; success: boolean }>;
}
interface BbsEnv {
  DB: { prepare(query: string): Statement };
  MODELS_BUCKET?: { put(key: string, value: Uint8Array, options?: unknown): Promise<unknown> };
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
  ADMIN_ALLOWED_EMAILS?: string;
}
function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}
function clean(value: unknown, max = 500): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}
function officialUrl(value: unknown): string {
  const raw = clean(value, 2048);
  try {
    const url = new URL(raw);
    const host = url.hostname.toLowerCase();
    if (url.protocol !== 'https:' || !['bbs-japan.co.jp', 'www.bbs-japan.co.jp', 'bbs-usa.com', 'www.bbs-usa.com'].includes(host)) return '';
    return url.toString();
  } catch { return ''; }
}
function numberOrNull(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}
const FORGED_MODELS = new Set(['FL','RZ-D','RI-D','FI-R','FI-R Evo','SUPER-RS','LM-R','RI-S','LM','RN','RE-X','FS','RE-V','RE-V7','RI-A','RT-X','RF','RE-L2','RP','RS-GT','RG-R','RG-F']);

export async function bbsAdminRequest(request: Request, env: BbsEnv): Promise<Response> {
  const auth = await verifyAdminAccess(request, env);
  if (!auth.ok) return json({ error: auth.error }, auth.status);
  const path = new URL(request.url).pathname;
  try {
    if (path === '/api/admin/bbs/dashboard' && request.method === 'GET') {
      const [products, variants, images, fitments, runs, sources] = await Promise.all([
        env.DB.prepare("SELECT COUNT(*) AS total, SUM(product_status = 'published') AS published, SUM(product_status IN ('draft','review')) AS pending FROM bbs_catalog_products").first(),
        env.DB.prepare("SELECT COUNT(*) AS total, SUM(variant_status = 'pending_review') AS pending FROM bbs_catalog_variants").first(),
        env.DB.prepare("SELECT COUNT(*) AS total, SUM(rights_status IN ('permission_required','permission_requested')) AS rights_pending FROM bbs_catalog_images").first(),
        env.DB.prepare("SELECT COUNT(*) AS total, SUM(fitment_status = 'pending_review') AS pending FROM bbs_catalog_fitments").first(),
        env.DB.prepare("SELECT COUNT(*) AS total, SUM(run_status IN ('received','review_required')) AS pending FROM bbs_import_runs").first(),
        env.DB.prepare("SELECT id, source_name, source_url, source_kind, region_code, source_status, last_checked_at FROM bbs_source_registry ORDER BY source_name").all()
      ]);
      return json({ products, variants, images, fitments, runs, sources: sources.results || [] });
    }
    if (path === '/api/admin/bbs/products' && request.method === 'GET') {
      const rows = await env.DB.prepare("SELECT p.*, (SELECT COUNT(*) FROM bbs_catalog_variants v WHERE v.product_id=p.id) AS variant_count, (SELECT COUNT(*) FROM bbs_catalog_images i WHERE i.product_id=p.id) AS image_count, (SELECT COUNT(*) FROM bbs_catalog_fitments f WHERE f.product_id=p.id) AS fitment_count FROM bbs_catalog_products p ORDER BY p.updated_at DESC LIMIT 200").all();
      return json({ products: rows.results || [] });
    }
    const detail = path.match(/^\\/api\\/admin\\/bbs\\/products\\/([a-f0-9-]+)$/i);
    if (detail && request.method === 'GET') {
      const [product, variants, images, fitments] = await Promise.all([
        env.DB.prepare("SELECT * FROM bbs_catalog_products WHERE id=?").bind(detail[1]).first(),
        env.DB.prepare("SELECT * FROM bbs_catalog_variants WHERE product_id=? ORDER BY diameter_in,width_in").bind(detail[1]).all(),
        env.DB.prepare("SELECT * FROM bbs_catalog_images WHERE product_id=? ORDER BY sort_order").bind(detail[1]).all(),
        env.DB.prepare("SELECT * FROM bbs_catalog_fitments WHERE product_id=? ORDER BY vehicle_make,vehicle_model").bind(detail[1]).all()
      ]);
      if (!product) return json({ error: 'BBS_PRODUCT_NOT_FOUND' }, 404);
      return json({ product, variants: variants.results || [], images: images.results || [], fitments: fitments.results || [] });
    }
    if (path === '/api/admin/bbs/import' && request.method === 'POST') {
      const body = await request.json() as { source_url?: unknown; products?: Array<Record<string, unknown>> };
      const sourceUrl = officialUrl(body.source_url);
      if (!sourceUrl) return json({ error: 'OFFICIAL_BBS_SOURCE_REQUIRED' }, 400);
      if (!Array.isArray(body.products) || !body.products.length || body.products.length > 100) return json({ error: 'IMPORT_PRODUCT_LIMIT', maxProducts: 100 }, 400);
      const source = await env.DB.prepare("SELECT id FROM bbs_source_registry WHERE source_url = ? AND source_status = 'active'").bind(sourceUrl).first<{id:string}>();
      if (!source) return json({ error: 'SOURCE_NOT_REGISTERED', message: 'Register the official BBS source before importing.' }, 400);
      const runId = crypto.randomUUID();
      await env.DB.prepare("INSERT INTO bbs_import_runs (id, source_registry_id, source_url, run_status, records_received, imported_by) VALUES (?, ?, ?, 'received', ?, ?)").bind(runId, source.id, sourceUrl, body.products.length, auth.email).run();
      const results: Array<{ model: string; id?: string; error?: string }> = [];
      for (const item of body.products) {
        const model = clean(item.model, 80);
        const productUrl = officialUrl(item.official_product_url);
        if (!model || !FORGED_MODELS.has(model) || !productUrl || !productUrl.startsWith('https://bbs-japan.co.jp/') && !productUrl.startsWith('https://www.bbs-japan.co.jp/') && !productUrl.startsWith('https://bbs-usa.com/') && !productUrl.startsWith('https://www.bbs-usa.com/')) {
          results.push({ model: model || 'unknown', error: 'MODEL_OR_OFFICIAL_PRODUCT_URL_NOT_ALLOWED' }); continue;
        }
        const productId = crypto.randomUUID();
        try {
          await env.DB.prepare("INSERT INTO bbs_catalog_products (id, model, product_name, construction, material, description, official_product_url, source_registry_id, product_status, official_data_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'draft', 'pending_review') ON CONFLICT(official_product_url) DO UPDATE SET model=excluded.model, product_name=excluded.product_name, construction=excluded.construction, material=excluded.material, description=excluded.description, source_registry_id=excluded.source_registry_id, updated_at=CURRENT_TIMESTAMP").bind(productId, model, clean(item.product_name, 160) || 'BBS ' + model, clean(item.construction, 80) || 'Forged', clean(item.material, 120), clean(item.description, 3000), productUrl, source.id).run();
          const saved = await env.DB.prepare("SELECT id FROM bbs_catalog_products WHERE official_product_url = ?").bind(productUrl).first<{id:string}>();
          if (!saved) throw new Error('PRODUCT_SAVE_FAILED');
          const id = saved.id;
          const variants = Array.isArray(item.variants) ? item.variants.slice(0, 300) : [];
          for (const v of variants) {
            const row = v as Record<string, unknown>;
            const typeCode = clean(row.type_code, 60);
            if (!typeCode) continue;
            await env.DB.prepare("INSERT OR IGNORE INTO bbs_catalog_variants (id, product_id, type_code, diameter_in, width_in, inset_mm, pcd_holes, pcd_mm, pfs_bore, center_bore_mm, finish_code, finish_name, weight_kg, source_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").bind(crypto.randomUUID(), id, typeCode, numberOrNull(row.diameter_in), numberOrNull(row.width_in), numberOrNull(row.inset_mm), numberOrNull(row.pcd_holes), numberOrNull(row.pcd_mm), clean(row.pfs_bore, 60), numberOrNull(row.center_bore_mm), clean(row.finish_code, 30), clean(row.finish_name, 100), numberOrNull(row.weight_kg), productUrl).run();
          }
          const images = Array.isArray(item.images) ? item.images.slice(0, 40) : [];
          for (const im of images) {
            const image = im as Record<string, unknown>;
            const imageUrl = officialUrl(image.url);
            if (!imageUrl) continue;
            await env.DB.prepare("INSERT OR IGNORE INTO bbs_catalog_images (id, product_id, image_role, official_image_url, alt_text, rights_status, source_url) VALUES (?, ?, ?, ?, ?, 'permission_required', ?)").bind(crypto.randomUUID(), id, ['product','finish','detail','application'].includes(clean(image.role,20)) ? clean(image.role,20) : 'product', imageUrl, clean(image.alt_text,300), productUrl).run();
          }
          const fitments = Array.isArray(item.fitments) ? item.fitments.slice(0, 500) : [];
          for (const f of fitments) {
            const fit = f as Record<string, unknown>;
            const make = clean(fit.vehicle_make, 100), vehicleModel = clean(fit.vehicle_model, 100), fitSource = officialUrl(fit.source_url || productUrl);
            if (!make || !vehicleModel || !fitSource) continue;
            await env.DB.prepare("INSERT INTO bbs_catalog_fitments (id, product_id, vehicle_make, vehicle_model, model_code, year_from, year_to, market_code, application_note, source_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").bind(crypto.randomUUID(), id, make, vehicleModel, clean(fit.model_code,100), numberOrNull(fit.year_from), numberOrNull(fit.year_to), clean(fit.market_code,10), clean(fit.application_note,1000), fitSource).run();
          }
          results.push({ model, id });
        } catch (error) { results.push({ model, error: error instanceof Error ? error.message : 'IMPORT_FAILED' }); }
      }
      const created = results.filter(x => x.id).length, rejected = results.length - created;
      await env.DB.prepare("UPDATE bbs_import_runs SET run_status=?, records_created=?, records_rejected=?, completed_at=CURRENT_TIMESTAMP WHERE id=?").bind(rejected ? (created ? 'partial' : 'failed') : 'review_required', created, rejected, runId).run();
      return json({ run_id: runId, received: results.length, created, rejected, results }, 201);
    }
    const review = path.match(/^\/api\/admin\/bbs\/products\/([a-f0-9-]+)\/review$/i);
    if (review && request.method === 'POST') {
      const body = await request.json() as { decision?: string; image_rights_approved?: boolean };
      const decision = clean(body.decision, 20);
      if (!['approve_data','publish','reject'].includes(decision)) return json({ error: 'INVALID_REVIEW_DECISION' }, 400);
      const product = await env.DB.prepare("SELECT id FROM bbs_catalog_products WHERE id=?").bind(review[1]).first();
      if (!product) return json({ error: 'BBS_PRODUCT_NOT_FOUND' }, 404);
      if (decision === 'reject') {
        await env.DB.prepare("UPDATE bbs_catalog_products SET product_status='archived', official_data_status='rejected', updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(review[1]).run();
        return json({ ok: true, status: 'archived' });
      }
      if (decision === 'approve_data') {
        await env.DB.prepare("UPDATE bbs_catalog_products SET product_status='review', official_data_status='verified', source_checked_at=CURRENT_TIMESTAMP, updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(review[1]).run();
        await env.DB.prepare("UPDATE bbs_catalog_variants SET variant_status='verified', updated_at=CURRENT_TIMESTAMP WHERE product_id=?").bind(review[1]).run();
        await env.DB.prepare("UPDATE bbs_catalog_fitments SET fitment_status='officially_listed', updated_at=CURRENT_TIMESTAMP WHERE product_id=?").bind(review[1]).run();
        return json({ ok: true, status: 'review' });
      }
      const counts = await env.DB.prepare("SELECT (SELECT COUNT(*) FROM bbs_catalog_images WHERE product_id=? AND rights_status IN ('licensed','approved_for_use')) AS approved_images, (SELECT COUNT(*) FROM bbs_catalog_variants WHERE product_id=? AND variant_status='verified') AS verified_variants, (SELECT COUNT(*) FROM bbs_catalog_fitments WHERE product_id=? AND fitment_status='officially_listed') AS verified_fitments").bind(review[1],review[1],review[1]).first<{approved_images:number;verified_variants:number;verified_fitments:number}>();
      if (!counts?.approved_images) return json({ error: 'IMAGE_RIGHTS_APPROVAL_REQUIRED' }, 409);
      await env.DB.prepare("UPDATE bbs_catalog_products SET product_status='published', updated_at=CURRENT_TIMESTAMP WHERE id=? AND official_data_status='verified'").bind(review[1]).run();
      return json({ ok: true, status: 'published', counts });
    }
    const imageReview = path.match(/^\/api\/admin\/bbs\/images\/([a-f0-9-]+)\/rights$/i);
    if (imageReview && request.method === 'POST') {
      const body = await request.json() as { decision?: string; public_image_url?: string };
      const decision = clean(body.decision, 30);
      if (!['licensed','approved_for_use','rejected'].includes(decision)) return json({ error: 'INVALID_RIGHTS_DECISION' }, 400);
      const publicImageUrl = officialUrl(body.public_image_url);
      if (['licensed','approved_for_use'].includes(decision) && !publicImageUrl) return json({ error: 'OFFICIAL_PUBLIC_IMAGE_URL_REQUIRED' }, 400);
      await env.DB.prepare("UPDATE bbs_catalog_images SET rights_status=?, public_image_url=? WHERE id=?").bind(decision, publicImageUrl || null, imageReview[1]).run();
      return json({ ok: true });
    }
    return json({ error: 'NOT_FOUND' }, 404);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : 'BBS_ADMIN_FAILED' }, 500);
  }
}

export async function bbsPublicRequest(request: Request, env: BbsEnv): Promise<Response> {
  if (request.method !== 'GET') return json({ error: 'METHOD_NOT_ALLOWED' }, 405);
  const path = new URL(request.url).pathname;
  if (path === '/api/bbs/catalog') {
    const rows = await env.DB.prepare("SELECT p.id,p.model,p.product_name,p.construction,p.material,p.description,p.official_product_url FROM bbs_catalog_products p WHERE p.product_status='published' AND p.official_data_status='verified' ORDER BY p.model").all<Record<string, unknown>>();
    const products = await Promise.all((rows.results || []).map(async p => {
      const [images, variants, fitments] = await Promise.all([
        env.DB.prepare("SELECT id,public_image_url,alt_text,image_role FROM bbs_catalog_images WHERE product_id=? AND rights_status IN ('licensed','approved_for_use') ORDER BY sort_order").bind(p.id).all(),
        env.DB.prepare("SELECT type_code,diameter_in,width_in,inset_mm,pcd_holes,pcd_mm,pfs_bore,center_bore_mm,finish_code,finish_name,weight_kg FROM bbs_catalog_variants WHERE product_id=? AND variant_status='verified' ORDER BY diameter_in,width_in").bind(p.id).all(),
        env.DB.prepare("SELECT vehicle_make,vehicle_model,model_code,year_from,year_to,market_code,application_note FROM bbs_catalog_fitments WHERE product_id=? AND fitment_status='officially_listed' ORDER BY vehicle_make,vehicle_model").bind(p.id).all()
      ]);
      return {...p, images:images.results||[], variants:variants.results||[], fitments:fitments.results||[]};
    }));
    return json({ products });
  }
  return json({ error: 'NOT_FOUND' }, 404);
}
