-- BBS official forged-wheel catalogue ingestion and review workflow.
CREATE TABLE IF NOT EXISTS bbs_source_registry (
  id TEXT PRIMARY KEY,
  source_key TEXT NOT NULL UNIQUE,
  source_name TEXT NOT NULL,
  source_url TEXT NOT NULL UNIQUE,
  source_kind TEXT NOT NULL CHECK (source_kind IN ('product_index', 'product_detail', 'application_catalog')),
  region_code TEXT NOT NULL DEFAULT 'JP',
  source_status TEXT NOT NULL DEFAULT 'active' CHECK (source_status IN ('active', 'paused', 'retired')),
  last_checked_at TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bbs_import_runs (
  id TEXT PRIMARY KEY,
  source_registry_id TEXT REFERENCES bbs_source_registry(id),
  source_url TEXT NOT NULL,
  run_status TEXT NOT NULL DEFAULT 'received' CHECK (run_status IN ('received', 'review_required', 'completed', 'partial', 'failed')),
  records_received INTEGER NOT NULL DEFAULT 0,
  records_created INTEGER NOT NULL DEFAULT 0,
  records_updated INTEGER NOT NULL DEFAULT 0,
  records_rejected INTEGER NOT NULL DEFAULT 0,
  error_message TEXT,
  imported_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at TEXT
);

CREATE TABLE IF NOT EXISTS bbs_catalog_products (
  id TEXT PRIMARY KEY,
  brand TEXT NOT NULL DEFAULT 'BBS',
  model TEXT NOT NULL,
  product_name TEXT NOT NULL,
  series_category TEXT NOT NULL DEFAULT 'high_performance_forged',
  construction TEXT NOT NULL,
  material TEXT,
  description TEXT,
  official_product_url TEXT NOT NULL UNIQUE,
  source_registry_id TEXT REFERENCES bbs_source_registry(id),
  source_checked_at TEXT,
  product_status TEXT NOT NULL DEFAULT 'draft' CHECK (product_status IN ('draft', 'review', 'published', 'archived')),
  official_data_status TEXT NOT NULL DEFAULT 'pending_review' CHECK (official_data_status IN ('pending_review', 'verified', 'rejected')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bbs_catalog_variants (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES bbs_catalog_products(id) ON DELETE CASCADE,
  type_code TEXT NOT NULL,
  diameter_in REAL,
  width_in REAL,
  inset_mm REAL,
  pcd_holes INTEGER,
  pcd_mm REAL,
  pfs_bore TEXT,
  center_bore_mm REAL,
  finish_code TEXT,
  finish_name TEXT,
  weight_kg REAL,
  variant_status TEXT NOT NULL DEFAULT 'pending_review' CHECK (variant_status IN ('pending_review', 'verified', 'rejected')),
  source_url TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(product_id, type_code, finish_code, diameter_in, width_in, inset_mm, pcd_holes, pcd_mm)
);

CREATE TABLE IF NOT EXISTS bbs_catalog_images (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES bbs_catalog_products(id) ON DELETE CASCADE,
  variant_id TEXT REFERENCES bbs_catalog_variants(id) ON DELETE SET NULL,
  image_role TEXT NOT NULL DEFAULT 'product' CHECK (image_role IN ('product', 'finish', 'detail', 'application')),
  official_image_url TEXT NOT NULL,
  alt_text TEXT,
  rights_status TEXT NOT NULL DEFAULT 'permission_required' CHECK (rights_status IN ('permission_required', 'permission_requested', 'licensed', 'approved_for_use', 'rejected')),
  public_image_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  source_url TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(product_id, official_image_url)
);

CREATE TABLE IF NOT EXISTS bbs_catalog_fitments (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES bbs_catalog_products(id) ON DELETE CASCADE,
  variant_id TEXT REFERENCES bbs_catalog_variants(id) ON DELETE SET NULL,
  vehicle_make TEXT NOT NULL,
  vehicle_model TEXT NOT NULL,
  model_code TEXT,
  year_from INTEGER,
  year_to INTEGER,
  market_code TEXT,
  application_note TEXT,
  fitment_status TEXT NOT NULL DEFAULT 'pending_review' CHECK (fitment_status IN ('pending_review', 'officially_listed', 'rejected')),
  source_url TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_bbs_products_status ON bbs_catalog_products(product_status, model);
CREATE INDEX IF NOT EXISTS idx_bbs_variants_product ON bbs_catalog_variants(product_id, diameter_in, width_in);
CREATE INDEX IF NOT EXISTS idx_bbs_fitments_vehicle ON bbs_catalog_fitments(vehicle_make, vehicle_model, fitment_status);
CREATE INDEX IF NOT EXISTS idx_bbs_images_product ON bbs_catalog_images(product_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_bbs_import_runs_status ON bbs_import_runs(run_status, created_at DESC);

INSERT OR IGNORE INTO bbs_source_registry
(id, source_key, source_name, source_url, source_kind, region_code, notes) VALUES
('bbs-src-jp-index','bbs_japan_product_index','BBS Japan Official Product Index','https://bbs-japan.co.jp/en/products/','product_index','JP','Official model index. Forged models only; exclude flow-formed and cast products.'),
('bbs-src-jp-applications','bbs_japan_application_catalog','BBS Japan Official Style Book / Application List','https://bbs-japan.co.jp/en/wp-content/pdf/bbs_stylebook_202603_en.pdf','application_catalog','JP','Official application list; record exact model/market/year conditions and source page.'),
('bbs-src-us-index','bbs_usa_forged_index','BBS USA Official Forged Wheel Lineup','https://www.bbs-usa.com/road_wheels/','product_index','US','Use only the Forged Line sections; exclude Performance Line and Design Line.');

INSERT OR IGNORE INTO schema_migrations (version) VALUES ('0010_bbs_forged_catalog');
