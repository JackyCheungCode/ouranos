# OURANOS Vehicle Wheel Intelligence — P1 Catalogue Cache

## Scope

P1 introduces an authenticated, deliberately narrow cache for the Wheel-Size v2 catalogue methods. It does not alter public pages, My Garage, the product catalogue, fitment assessments or the configurator.

Allowed endpoints:
- `/makes/`
- `/models/`
- `/years/`
- `/generations/`
- `/modifications/`

The sync endpoint accepts exactly one catalogue request per explicit admin action. It does not enumerate every make/model automatically, schedule crawler jobs, or call Search / Classified / Configurator endpoints.

## High-performance vehicle research priority

The first editorial research cohort should be drawn from these OURANOS-relevant performance families. This is a research priority list, not a claim that every trim or market has already been verified. The actual make/model/generation/trim identifiers must be resolved from the provider catalogue and then checked against the selected market.

| Priority | Manufacturer family | Initial model families |
|---|---|---|
| P0 | Porsche | 911, 718, Taycan, Panamera, Cayenne |
| P0 | BMW M | M2, M3, M4, M5, M8, X3 M, X5 M |
| P0 | Mercedes-AMG | AMG GT, C 63, E 63, A 45, S 63, G 63 |
| P0 | Audi RS | RS 3, RS 4, RS 5, RS 6, RS 7, RS Q8, e-tron GT |
| P0 | Ferrari | 296, F8, 812, SF90, Purosangue |
| P0 | Lamborghini | Huracán, Revuelto, Aventador, Urus |
| P1 | McLaren | 570S, 600LT, 650S, 720S, 750S, Artura, GT |
| P1 | Aston Martin | Vantage, DB12, DBS, DBX707 |
| P1 | Chevrolet Corvette | C8 Stingray, Z06, E-Ray |
| P1 | Nissan / Toyota / Lotus | GT-R, Z Nismo, GR Supra, GR Yaris, GR Corolla, Emira, Evija |

The list must be expanded or narrowed using real provider catalogue coverage and OURANOS commercial relevance. Never infer a specific generation, production year, brake package or fitment from a model-family name alone.

## Provider terms and operational guardrails

The provider's published terms state that the catalogue methods above may be saved locally for SEO purposes within the subscription's rate limits and should be periodically refreshed. Search and Classified calls must be initiated by a real human user; automated scripts, crawlers and parsers must not initiate them. The terms also prohibit API-key disclosure, resale, redistribution to third parties and use that recompiles or enhances third-party datasets.

References:
- https://developer.wheel-size.com/api-tos
- https://api.wheel-size.com/v2/openapi/

Implementation controls:
- API key is read only from the Worker secret `WHEEL_SIZE_API_KEY`; it is never returned or written to D1.
- Only the five catalogue endpoints are accepted.
- One endpoint + parameter set is fetched per admin request; no unattended bulk crawl.
- Query parameters are allowlisted and bounded; page size is capped at 100.
- Cached response is hashed and expires after 24 hours; sync outcomes are written to `vehicle_data_sync_runs`.
- No image rights are inferred from the API response. `data_sources.image_reuse_allowed` remains false.
- Cache records are provider snapshots, not OURANOS-owned product data or independent fitment verification.

Before expanding caching beyond the provider's stated SEO allowance, OURANOS should confirm the intended interactive vehicle-picker / fitment use with Wheel-Size in writing and confirm the subscription plan's rate limits.

## Admin API

All routes are behind the existing Cloudflare Access admin verification.

### Fetch and cache one catalogue response

`POST /api/admin/vehicle-catalog/sync`

Example body:

```json
{
  "endpoint": "models",
  "params": {
    "make": "porsche",
    "region": "usdm",
    "limit": 100,
    "offset": 0
  }
}
```

Allowed `endpoint`: makes, models, years, generations, modifications.

Allowed parameters: region, make, model, year, generation, modification, offset, limit, lang.

### Read one cached response

`GET /api/admin/vehicle-catalog/cache?endpoint=models&make=porsche&region=usdm&limit=100&offset=0`

Response reports fetched/expiry timestamps, payload hash and whether the entry is stale.

## Data model

Migration `0009_vehicle_catalog_cache_p1.sql` adds `vehicle_catalog_cache`, linked to the P0 `data_sources` and `vehicle_data_sync_runs` audit records. The existing canonical vehicle hierarchy remains untouched in this slice; mapping provider IDs to canonical vehicle entities is a later step and must be reviewed against the provider licence before implementation.

## Not included

- No automated full-database scrape.
- No Search / Classified / wheel-fitment API precomputation.
- No competitor wheel catalogue.
- No fabricated high-performance vehicle or fitment records.
- No public page, navigation, Header, Footer or CSS changes.
- No production data import until API terms and the exact provider response schema have been validated.
