-- OURANOS Vehicle Wheel Intelligence: additive P0 data foundation.
-- Existing vehicle_makes/models/generations/variants, products and wheel_specs remain canonical.
-- Public case research is metadata-only until image/content rights are approved.
-- No third-party wheel product catalogue is created: setup recommendations link only to OURANOS products.

CREATE TABLE IF NOT EXISTS data_sources (
  id TEXT PRIMARY KEY,
  provider_key TEXT NOT NULL,
  source_type TEXT NOT NULL CHECK (source_type IN (
    'wheel_size_api', 'vehicle_manufacturer', 'technical_document',
    'public_build_page', 'owner_submission', 'ouranos_internal', 'manual_research'
  )),
  source_name TEXT NOT NULL,
  source_url TEXT,
  terms_url TEXT,
  license_status TEXT NOT NULL DEFAULT 'unknown'
    CHECK (license_status IN (
      'unknown', 'research_only', 'permission_required', 'permission_requested',
      'licensed', 'approved_for_use', 'restricted', 'expired'
    )),
  attribution_text TEXT,
  commercial_use_allowed INTEGER NOT NULL DEFAULT 0
    CHECK (commercial_use_allowed IN (0, 1)),
  image_reuse_allowed INTEGER NOT NULL DEFAULT 0
    CHECK (image_reuse_allowed IN (0, 1)),
  notes TEXT,
  last_reviewed_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(provider_key, source_url)
);

CREATE TABLE IF NOT EXISTS vehicle_external_refs (
  id TEXT PRIMARY KEY,
  vehicle_variant_id TEXT NOT NULL REFERENCES vehicle_variants(id) ON DELETE CASCADE,
  data_source_id TEXT NOT NULL REFERENCES data_sources(id),
  external_ref TEXT NOT NULL,
  region_code TEXT,
  raw_payload_json TEXT,
  payload_sha256 TEXT,
  retrieved_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(data_source_id, external_ref, region_code)
);

CREATE TABLE IF NOT EXISTS vehicle_data_sync_runs (
  id TEXT PRIMARY KEY,
  data_source_id TEXT NOT NULL REFERENCES data_sources(id),
  endpoint TEXT NOT NULL,
  request_params_json TEXT NOT NULL DEFAULT '{}',
  run_status TEXT NOT NULL DEFAULT 'queued'
    CHECK (run_status IN ('queued', 'running', 'completed', 'partial', 'failed')),
  records_received INTEGER NOT NULL DEFAULT 0 CHECK (records_received >= 0),
  records_created INTEGER NOT NULL DEFAULT 0 CHECK (records_created >= 0),
  records_updated INTEGER NOT NULL DEFAULT 0 CHECK (records_updated >= 0),
  error_code TEXT,
  error_message TEXT,
  started_at TEXT,
  finished_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vehicle_brake_configurations (
  id TEXT PRIMARY KEY,
  vehicle_variant_id TEXT NOT NULL REFERENCES vehicle_variants(id) ON DELETE CASCADE,
  market_code TEXT,
  package_code TEXT,
  package_name TEXT NOT NULL,
  front_caliper_description TEXT,
  rear_caliper_description TEXT,
  front_rotor_diameter_mm REAL,
  rear_rotor_diameter_mm REAL,
  brake_option_code TEXT,
  data_source_id TEXT REFERENCES data_sources(id),
  evidence_level TEXT NOT NULL DEFAULT 'unverified'
    CHECK (evidence_level IN ('unverified', 'source_documented', 'physically_verified')),
  record_status TEXT NOT NULL DEFAULT 'active'
    CHECK (record_status IN ('active', 'archived')),
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(vehicle_variant_id, market_code, package_code)
);

CREATE TABLE IF NOT EXISTS popular_wheel_setups (
  id TEXT PRIMARY KEY,
  vehicle_variant_id TEXT NOT NULL REFERENCES vehicle_variants(id) ON DELETE CASCADE,
  ouranos_product_id TEXT REFERENCES products(id) ON DELETE SET NULL,
  primary_wheel_spec_id TEXT REFERENCES wheel_specs(id) ON DELETE SET NULL,
  slug TEXT NOT NULL UNIQUE,
  setup_name TEXT NOT NULL,
  design_direction TEXT NOT NULL,
  use_case TEXT NOT NULL DEFAULT 'street'
    CHECK (use_case IN ('street', 'sport', 'track', 'luxury', 'oem_plus', 'mixed')),
  fitment_status TEXT NOT NULL DEFAULT 'unverified'
    CHECK (fitment_status IN (
      'unverified', 'specification_match', 'engineering_reviewed',
      'physically_verified', 'rejected'
    )),
  popularity_score REAL CHECK (popularity_score IS NULL OR (popularity_score >= 0 AND popularity_score <= 100)),
  popularity_score_version TEXT,
  editorial_status TEXT NOT NULL DEFAULT 'draft'
    CHECK (editorial_status IN ('draft', 'review', 'published', 'archived')),
  summary TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS popular_setup_positions (
  id TEXT PRIMARY KEY,
  setup_id TEXT NOT NULL REFERENCES popular_wheel_setups(id) ON DELETE CASCADE,
  axle_position TEXT NOT NULL CHECK (axle_position IN ('front', 'rear')),
  wheel_spec_id TEXT REFERENCES wheel_specs(id) ON DELETE SET NULL,
  diameter_in REAL CHECK (diameter_in IS NULL OR diameter_in > 0),
  width_in REAL CHECK (width_in IS NULL OR width_in > 0),
  offset_mm REAL,
  pcd_holes INTEGER CHECK (pcd_holes IS NULL OR pcd_holes > 0),
  pcd_mm REAL CHECK (pcd_mm IS NULL OR pcd_mm > 0),
  center_bore_mm REAL CHECK (center_bore_mm IS NULL OR center_bore_mm > 0),
  load_rating_kg REAL CHECK (load_rating_kg IS NULL OR load_rating_kg > 0),
  tire_width_mm INTEGER,
  tire_aspect_ratio INTEGER,
  tire_diameter_in REAL,
  tire_load_index TEXT,
  tire_speed_rating TEXT,
  spacer_mm REAL,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(setup_id, axle_position)
);

CREATE TABLE IF NOT EXISTS vehicle_build_cases (
  id TEXT PRIMARY KEY,
  vehicle_variant_id TEXT NOT NULL REFERENCES vehicle_variants(id) ON DELETE CASCADE,
  setup_id TEXT REFERENCES popular_wheel_setups(id) ON DELETE SET NULL,
  data_source_id TEXT NOT NULL REFERENCES data_sources(id),
  source_url TEXT NOT NULL,
  source_title TEXT,
  source_published_at TEXT,
  discovered_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  observed_design_direction TEXT,
  observed_front_spec TEXT,
  observed_rear_spec TEXT,
  observed_tire_spec TEXT,
  suspension_notes TEXT,
  brake_notes TEXT,
  bodywork_notes TEXT,
  case_summary TEXT,
  source_attribution TEXT,
  verification_status TEXT NOT NULL DEFAULT 'unreviewed'
    CHECK (verification_status IN ('unreviewed', 'metadata_reviewed', 'owner_confirmed', 'engineering_reviewed')),
  image_source_url TEXT,
  image_object_key TEXT,
  image_rights_status TEXT NOT NULL DEFAULT 'research_link_only'
    CHECK (image_rights_status IN (
      'research_link_only', 'permission_required', 'permission_requested',
      'licensed', 'approved_for_use', 'rejected'
    )),
  image_license_reference TEXT,
  image_attribution TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(vehicle_variant_id, source_url),
  CHECK (
    image_object_key IS NULL
    OR image_rights_status IN ('licensed', 'approved_for_use')
  )
);

CREATE TABLE IF NOT EXISTS setup_evidence (
  id TEXT PRIMARY KEY,
  setup_id TEXT NOT NULL REFERENCES popular_wheel_setups(id) ON DELETE CASCADE,
  build_case_id TEXT REFERENCES vehicle_build_cases(id) ON DELETE SET NULL,
  data_source_id TEXT NOT NULL REFERENCES data_sources(id),
  evidence_type TEXT NOT NULL
    CHECK (evidence_type IN ('build_case', 'technical_spec', 'manufacturer_reference', 'owner_confirmation', 'engineering_test')),
  evidence_strength TEXT NOT NULL DEFAULT 'low'
    CHECK (evidence_strength IN ('low', 'medium', 'high')),
  evidence_summary TEXT,
  reviewed_by TEXT,
  reviewed_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(setup_id, build_case_id, evidence_type)
);

CREATE TABLE IF NOT EXISTS fitment_assessments (
  id TEXT PRIMARY KEY,
  setup_id TEXT NOT NULL REFERENCES popular_wheel_setups(id) ON DELETE CASCADE,
  brake_configuration_id TEXT REFERENCES vehicle_brake_configurations(id) ON DELETE SET NULL,
  assessment_level TEXT NOT NULL DEFAULT 'F0'
    CHECK (assessment_level IN ('F0', 'F1', 'F2', 'F3')),
  result_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (result_status IN ('pending', 'pass', 'conditional', 'fail')),
  vehicle_conditions_json TEXT NOT NULL DEFAULT '{}',
  engineering_summary TEXT,
  assessed_by TEXT,
  assessed_at TEXT,
  next_review_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS fitment_assessment_checks (
  id TEXT PRIMARY KEY,
  assessment_id TEXT NOT NULL REFERENCES fitment_assessments(id) ON DELETE CASCADE,
  check_type TEXT NOT NULL
    CHECK (check_type IN (
      'pcd', 'center_bore', 'diameter', 'width', 'offset', 'load_rating',
      'brake_caliper_clearance', 'suspension_clearance', 'fender_clearance',
      'tire_compatibility', 'stud_and_fastener'
    )),
  check_status TEXT NOT NULL DEFAULT 'not_checked'
    CHECK (check_status IN ('not_checked', 'pass', 'conditional', 'fail')),
  target_value TEXT,
  observed_value TEXT,
  unit TEXT,
  data_source_id TEXT REFERENCES data_sources(id),
  evidence_reference TEXT,
  notes TEXT,
  checked_by TEXT,
  checked_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(assessment_id, check_type)
);

CREATE TABLE IF NOT EXISTS popularity_snapshots (
  id TEXT PRIMARY KEY,
  setup_id TEXT NOT NULL REFERENCES popular_wheel_setups(id) ON DELETE CASCADE,
  score_version TEXT NOT NULL,
  score_window_start TEXT,
  score_window_end TEXT,
  build_frequency_score REAL NOT NULL DEFAULT 0,
  community_interest_score REAL NOT NULL DEFAULT 0,
  search_interest_score REAL NOT NULL DEFAULT 0,
  evidence_quality_score REAL NOT NULL DEFAULT 0,
  ouranos_interest_score REAL NOT NULL DEFAULT 0,
  total_score REAL NOT NULL CHECK (total_score >= 0 AND total_score <= 100),
  build_case_count INTEGER NOT NULL DEFAULT 0,
  evidence_count INTEGER NOT NULL DEFAULT 0,
  sample_size INTEGER NOT NULL DEFAULT 0,
  calculated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(setup_id, score_version, calculated_at)
);

CREATE INDEX IF NOT EXISTS idx_vehicle_external_refs_variant
  ON vehicle_external_refs(vehicle_variant_id, data_source_id);
CREATE INDEX IF NOT EXISTS idx_vehicle_sync_runs_status
  ON vehicle_data_sync_runs(run_status, created_at);
CREATE INDEX IF NOT EXISTS idx_vehicle_brakes_variant
  ON vehicle_brake_configurations(vehicle_variant_id, record_status);
CREATE INDEX IF NOT EXISTS idx_popular_setups_variant_status
  ON popular_wheel_setups(vehicle_variant_id, editorial_status, popularity_score DESC);
CREATE INDEX IF NOT EXISTS idx_popular_setups_product
  ON popular_wheel_setups(ouranos_product_id);
CREATE INDEX IF NOT EXISTS idx_setup_positions_setup_axle
  ON popular_setup_positions(setup_id, axle_position);
CREATE INDEX IF NOT EXISTS idx_build_cases_variant_date
  ON vehicle_build_cases(vehicle_variant_id, discovered_at DESC);
CREATE INDEX IF NOT EXISTS idx_build_cases_rights
  ON vehicle_build_cases(image_rights_status, verification_status);
CREATE INDEX IF NOT EXISTS idx_setup_evidence_setup
  ON setup_evidence(setup_id, evidence_strength);
CREATE INDEX IF NOT EXISTS idx_fitment_assessments_setup
  ON fitment_assessments(setup_id, assessment_level, result_status);
CREATE INDEX IF NOT EXISTS idx_fitment_checks_assessment
  ON fitment_assessment_checks(assessment_id, check_status);
CREATE INDEX IF NOT EXISTS idx_popularity_snapshots_setup
  ON popularity_snapshots(setup_id, calculated_at DESC);

INSERT OR IGNORE INTO schema_migrations (version) VALUES ('0008_vehicle_wheel_intelligence_p0');
