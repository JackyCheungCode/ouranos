-- Extend the canonical catalogue schema for OURANOS forged and cast product administration.
ALTER TABLE products ADD COLUMN product_type TEXT NOT NULL DEFAULT 'forged'
  CHECK (product_type IN ('forged', 'cast'));
ALTER TABLE products ADD COLUMN model TEXT NOT NULL DEFAULT '';
ALTER TABLE products ADD COLUMN design TEXT;
ALTER TABLE products ADD COLUMN construction TEXT;
ALTER TABLE products ADD COLUMN material TEXT;
ALTER TABLE products ADD COLUMN manufacturing_method TEXT;
ALTER TABLE products ADD COLUMN minimum_order_qty INTEGER NOT NULL DEFAULT 4
  CHECK (minimum_order_qty > 0);
ALTER TABLE products ADD COLUMN stock_status TEXT NOT NULL DEFAULT 'made_to_order'
  CHECK (stock_status IN ('in_stock', 'out_of_stock', 'made_to_order'));
ALTER TABLE products ADD COLUMN stock_quantity INTEGER NOT NULL DEFAULT 0
  CHECK (stock_quantity >= 0);
ALTER TABLE products ADD COLUMN finish TEXT;
ALTER TABLE products ADD COLUMN customization_json TEXT NOT NULL DEFAULT '[]';
ALTER TABLE wheel_specs ADD COLUMN axle_position TEXT NOT NULL DEFAULT 'staggered'
  CHECK (axle_position IN ('front', 'rear', 'staggered', 'square'));

CREATE INDEX IF NOT EXISTS idx_products_type_status_sort
  ON products(product_type, publication_status, sort_order);
CREATE INDEX IF NOT EXISTS idx_wheel_specs_product_status
  ON wheel_specs(product_id, record_status);

CREATE TABLE IF NOT EXISTS admin_activity_logs (
  id TEXT PRIMARY KEY,
  admin_email TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  details_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_admin_activity_created
  ON admin_activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_activity_entity
  ON admin_activity_logs(entity_type, entity_id, created_at DESC);

INSERT OR IGNORE INTO schema_migrations (version) VALUES ('0007_admin_product_management');
