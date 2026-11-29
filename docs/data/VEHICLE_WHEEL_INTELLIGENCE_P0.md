# OURANOS Vehicle Wheel Intelligence — P0 Foundation

## Approved project baseline

- Product scope: OURANOS-owned wheel products only. Do not create competitor wheel-brand or competitor product catalogue records.
- Research scope: public web research may capture factual observations, source URLs, source titles, observed vehicle/setup metadata and timestamps.
- Rights policy: third-party images and expressive content remain link-only / research-only unless permission or a valid commercial licence is recorded. Never copy public images into R2 by default.
- No public page, navigation, Header, Footer, catalogue or configurator changes are part of P0.

## Existing infrastructure audit

- Worker: `ouranos`
- D1 binding: `DB` → `uranus-cortex-dev` (`76b73d1c-76db-4d29-8e2d-2c0f92cb1070`)
- R2 bindings: `MODELS_BUCKET` → `ouranos-media`; `INQUIRY_UPLOADS` → `ouranos-inquiry-uploads`
- Queue: `DISCOVERY_QUEUE` → `ouranos-discovery-jobs`
- Vectorize: `WHEEL_INDEX` → `ouranos-wheel-visual-v1`
- Wheel-Size credential: `WHEEL_SIZE_API_KEY` is configured as a Worker secret.
- Existing server route: `/api/wheel-size/*`; allowlisted endpoints include regions, makes, models, years, generations, modifications and search/by_model.
- Existing browser garage: My Garage stores user-selected vehicles in localStorage. This is user preference state, not canonical vehicle master data.

## Existing canonical tables to reuse

- `vehicle_makes`, `vehicle_models`, `vehicle_generations`, `vehicle_variants`: vehicle identity hierarchy.
- `vehicle_oem_fitments` does not exist yet; OEM fitment results are currently fetched at request time. P0 adds provider reference and sync-run records; a future ingestion service will persist normalized axle-level OEM data.
- `products`, `wheel_specs`: canonical OURANOS-owned product and wheel specification catalogue.
- `fitments`: existing legacy product/vehicle relation. P0 adds a richer assessment layer without changing its current status semantics.

## P0 additive schema

Migration `0008_vehicle_wheel_intelligence_p0.sql` adds:
- `data_sources`: provider/source provenance and licence state.
- `vehicle_external_refs`: Wheel-Size/provider identifiers and raw source payload hashes.
- `vehicle_data_sync_runs`: auditable API ingestion runs.
- `vehicle_brake_configurations`: brake option/trim distinctions.
- `popular_wheel_setups`: vehicle-centric design/use-case recommendations linked only to OURANOS products.
- `popular_setup_positions`: separate front/rear wheel and tyre specifications.
- `vehicle_build_cases`: public build research metadata, source attribution and image rights state.
- `setup_evidence`: evidence graph for setup recommendations.
- `fitment_assessments` and `fitment_assessment_checks`: F0–F3 verification and per-check results.
- `popularity_snapshots`: versioned, explainable OPI score components and sample counts.

## Fitment evidence levels

- F0 — Unverified: insufficient data.
- F1 — Specification match: PCD, centre bore, dimensions, offset and load data checked where available.
- F2 — Engineering reviewed: brake, suspension, fender and tyre compatibility reviewed against documented evidence.
- F3 — Physically verified: exact vehicle/brake/tyre/setup combination has physical test or reliable installation evidence.

A setup cannot be promoted to F3 based only on a public photo or a Wheel-Size API result. Unknown brake clearance must remain explicitly unchecked / conditional.

## Popularity model

OPI is a versioned 0–100 score. P0 stores its component scores and sample counts; no score is considered factual until there are enough reviewed observations. Proposed initial weighting:
- Build frequency: 30%
- Community interest: 25%
- Search interest: 20%
- Evidence quality: 15%
- OURANOS user interest: 10%

The scoring algorithm and minimum sample thresholds will be implemented in a later backend phase after source availability and permitted collection methods are verified.

## Storage policy

- Continue using `ouranos-media` for existing GLB files under `models/`; do not move or rename them.
- Approved case images may later use the `vehicle-intelligence/cases/` prefix in `ouranos-media`, with D1 storing object keys and rights metadata.
- Do not store third-party case images in R2 while rights are unknown, research-only or permission-requested.
- `ouranos-inquiry-uploads` remains reserved for inquiry attachments.

## Known migration-history limitation

The live database contains the initial schema and enquiry-context schema (recorded in the legacy `schema_migrations` table as 0001 and 0002), but the repository currently contains only migration files 0003–0007. P0 deliberately does not recreate or rewrite those historical migrations because doing so could replay destructive/duplicate DDL against production. A reproducible baseline snapshot for clean environment provisioning should be handled separately after exporting and reviewing the live schema.

## P0 non-goals

- No new public pages or routes.
- No change to current My Garage behavior or localStorage contract.
- No new public API response shape.
- No sample or fabricated vehicle, product, popularity or fitment records.
- No automatic public-image downloading.
- No changes to existing production product data or R2 GLB assets.
