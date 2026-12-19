# CIVITAS MAPLIBRE MIGRATION PLAN (PHASE 9)

## Audit of the existing Leaflet implementation (18 Dec 2026)
Working features that MUST be preserved:
- 60/60 district choropleth (party winner 2024, population 2023, density, literacy, growth, regions, plain basemap)
- 214 settlement points + infrastructure toggles
- District inspector panel (click → census series 1961–2023, 2024 seat split)
- Province filters, hover dossier cards, party legend
- Dark-tile styling with performance filters; OSM attribution

Known limitations:
- Leaflet is DOM/SVG-based; large layer counts (20+ per spec section 6) degrade frame rate
- No vector-tile styling pipeline; no historical boundary-version switching
- No smooth layer cross-fades

## Migration plan (three units, no production break)
1. **Unit GL-1 (next cycle):** add `maplibre-gl` alongside Leaflet behind a feature flag; render the SAME GeoJSON sources via GL fill/line layers; parity checklist per existing layer.
2. **Unit GL-2:** port 20-layer catalog (political, admin, electoral, population, growth, health, education, employment, development, infrastructure, police, crime, economic, migration, sentiment coverage, hazards, roads, historical versions); implement vector style with OSM raster fallback.
3. **Unit GL-3:** historical boundary versions (validFrom/validUntil from cv_districts), accessibility shading, CesiumJS terrain as optional 3D view; retire Leaflet when parity verified.

## Shipped this cycle (Leaflet, honest expansion)
- Settlement population circle layer (real coordinates, real census values where published)
- Accessibility findings feed into Health module (straight-line model, limitations disclosed)
- Facility geocoding is a PREREQUISITE for health/education point layers — beds/facilities currently carry district-level placement only (no invented coordinates)

## Road-network analysis (Phase 9)
- Implemented: haversine lower-bound model + explicit limitation labels (`/api/civitas/accessibility`)
- Pending: OSM road graph ingestion → network travel time (OSRM/Valhalla), then replace proxy with measured travel minutes
