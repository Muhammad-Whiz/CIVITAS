# Humanity OS — Disaster Intelligence Research
**Phase Zero · 2026-11-15**

## 1. Live feeds evaluated (all interactions logged with access date)
| Feed | Category | Access method | Verified |
|---|---|---|---|
| **USGS Earthquake Hazards Program** | earthquakes | Public GeoJSON summary feeds (`/summary/{mag}_{window}.geojson`) and FDSN services; no key for summary feeds | **VERIFIED-LIVE 2026-11-15**: fetched M2.5+/day feed — valid GeoJSON, API 2.8.2, 42 events, fields incl. mag/place/time/coords |
| **GDACS** (EC/JRC) | multi-hazard alerts | Website + GDACS API (RSS/GeoJSON per disaster type) | Site REACH-VERIFIED; API endpoints to be confirmed against official GDACS API docs (my probe of an undocumented path returned 404 — recorded honestly) |
| **ReliefWeb** (OCHA) | humanitarian reports/updates | REST API (api.reliefweb.int, documented) | Site REACH-VERIFIED; API probe scheduled Phase 1 |
| **NASA FIRMS** | active fires | Map + WMS/API with MAP_KEY (free credential) | Site BLOCKED-SANDBOX this session; credential requirement documented |
| **NASA GIBS** | satellite imagery layers | Public tile/WMS endpoints, no key | REACH-VERIFIED |
| **Copernicus EMS (CEMS)** | mapping (floods, fires) | On-demand mappings + portal; licensing per product | Not probed this session; flagged |
| **NOAA / national agencies** | weather/cyclone | Varies per agency | Registry entries to be filled per source |
| **EMSC** | earthquakes (Euro-Med) | Public feeds | Not probed this session; flagged |

## 2. Feed-health doctrine (carried from INTEROPERABILITY-RESEARCH §2)
Every displayed datum must carry: source attribution, event time, fetch time, freshness state (LIVE / DELAYED / CACHED / SIMULATED), and a filterable severity/magnitude/time/region UI. Feeds that fail show UNAVAILABLE — never stale data presented as live.

## 3. Honest presentation rules (from the directive)
- No fabricated earthquake counts, disaster alerts, satellite imagery, or impact statistics — anywhere, ever.
- Simulated/demo scenarios (Phase 2 `/demo` crisis sandbox) are visibly watermarked SIMULATED.
- Beneficiary/staff exact locations never render on public maps.
- Satellite integration = legitimate public observation layers (GIBS/FIRMS with credentials); no invented "real-time surveillance".

## 4. Crisis-intelligence UX targets (Phase 2+, informational today)
MapLibre globe/map, event detail panels, alert subscription architecture, incident classification + escalation workflows, cyber advisory section sourced from legitimate public advisories (CISA-style sources; defensive only).
