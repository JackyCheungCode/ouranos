-- P1: cache only the Wheel-Size v2 catalogue endpoints explicitly permitted by provider terms.
-- Search / classified / configurator endpoints are not included and must remain human-initiated.

CREATE TABLE IF NOT EXISTS vehicle_catalog_cache (
  cache_key TEXT PRIMARY KEY,
  endpoint TEXT NOT NULL CHECK (endpoint IN ('makes', 'models', 'years', 'generations', 'modifications')),
  params_json TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  payload_sha256 TEXT NOT NULL,
  data_source_id TEXT NOT NULL REFERENCES data_sources(id),
  sync_run_id TEXT NOT NULL REFERENCES vehicle_data_sync_runs(id),
  fetched_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at TEXT NOT NULL,
  provider_etag TEXT,
  UNIQUE(endpoint, params_json)
);

ALTER TABLE vehicle_data_sync_runs ADD COLUMN requested_by_email TEXT;

CREATE INDEX IF NOT EXISTS idx_vehicle_catalog_cache_expiry
  ON vehicle_catalog_cache(endpoint, expires_at);

INSERT OR IGNORE INTO schema_migrations (version)
VALUES ('0009_vehicle_catalog_cache_p1');
