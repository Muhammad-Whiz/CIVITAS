# Humanity OS — Integration Register

**Updated 2026-11-16.** Per the directive's Part 20: one row per integration, grounded in actually-observed results. Status vocabulary follows `humaneos-site/src/lib/feeds.ts` (`live` / `configuration-required` / `planned`) plus the ADR-005 lifecycle for future platform integrations (PLANNED → CONFIGURATION REQUIRED → CONNECTED → WORKING → DEGRADED → UNAVAILABLE).

**Grounding rules used in this register:**

- Statuses for the six disaster feeds are taken verbatim from `getIntegrationRegistry()` (code, verified 2026-11-16).
- "Not yet investigated" means exactly that: no probe, no integration work, no credential application has occurred. It is an honest placeholder, not a soft "planned".
- No integration below is claimed CONNECTED or WORKING except the two marked `live`.

## A. Disaster-intelligence feeds (implemented surface)

| Integration | Provider | Official doc URL | Auth method | Credentials required? | Current status | Limitations | Data freshness | Fallback behavior |
|---|---|---|---|---|---|---|---|---|
| USGS Earthquakes | U.S. Geological Survey — Earthquake Hazards Program | https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php | None (public GeoJSON) | No | **live** — integrated in `/api/feeds`, 12 s timeout, TTL 300 s | Summary feed only (M2.5+, past day, 25 items max); USGS review status passed through in `extra` | Provider updates the summary feed every minute; our `fetchedAt` freshness reported per feed | On fetch failure with cache: `cached` + explicit "verify at source" note; without cache: `unavailable`, no fabricated substitute |
| NASA EONET | NASA Earth Observatory (EONET v3) | https://eonet.gsfc.nasa.gov/docs/v3 | None (public JSON) | No | **live** — integrated in `/api/feeds`, TTL 900 s | Open events only (`status=open&limit=30&days=30`); first geometry coordinate used; 25 items max | Agency update cadence; `fetchedAt` reported per feed | Same cache/unavailable semantics as USGS |
| ReliefWeb | OCHA (UN) | https://apidoc.reliefweb.int/ | v2 API appname registered with ReliefWeb | **Yes** — approved appname (v1 retired) | **configuration-required** — v1 retirement observed (HTTP 410); interface designed; no connection claimed | Cannot read disaster reports until an approved appname exists | N/A until connected | Not connected — registry row reports the blocker honestly |
| GDACS | EC / Joint Research Centre | https://www.gdacs.org/ | None for public endpoints | No | **planned** — REST event endpoints returned **404 at integration time**; RSS/XML pathway under investigation | Multi-hazard alerts inaccessible via the attempted REST path | N/A until connected | Not connected — 404 recorded, not papered over |
| NASA FIRMS | NASA (fire data, LANCE) | https://firms.modaps.eosdis.nasa.gov/api/map_key/ | MAP_KEY (free registration) | **Yes** | **planned** — map key available free, but attribution/licence review pending; not integrated | Active fire/thermal anomalies only, after licence review | N/A until connected | Not connected |
| Copernicus EMS | European Commission (Copernicus) | https://emergency.copernicus.eu/ | Activation-based products | Licence/attribution conditions under review | **planned** — licence and attribution review pending; not integrated | Satellite mapping of major disasters only via activations | N/A until connected | Not connected |

## B. Field-data collection & health systems (platform, designed)

| Integration | Provider | Official doc URL | Auth method | Credentials required? | Current status | Limitations | Data freshness | Fallback behavior |
|---|---|---|---|---|---|---|---|---|
| KoboToolbox | Harvard Humanitarian Initiative | https://www.kobotoolbox.org/ · docs: https://doc.kobotoolbox.org/ | API token (per deployment) | Yes (eventual) | **planned** — adapter design intent only; docs were BLOCKED-SANDBOX (403/000) during Phase Zero research, per `RESEARCH-SOURCES.md` | XLSForm-class import path designed, not built | N/A | Not built |
| ODK (Central) | ODK project | https://getodk.org/ · https://docs.getodk.org/central-intro/ | Central API credentials / token | Yes (eventual) | **planned** — submission-adapter design intent (ADR-005); research REACH-VERIFIED | Not yet designed in detail | N/A | Not built |
| DHIS2 | HISP / University of Oslo | https://dhis2.org/ | Web API basic auth / token (per instance) | Yes (eventual) | **planned** — aggregate/Tracker exchange design intent (ADR-005); scope boundary documented from dhis2.org | Tracker vs aggregate boundary to be respected in adapter | N/A | Not built |

## C. Standards & data exchange (platform, designed)

| Integration | Provider | Official doc URL | Auth method | Credentials required? | Current status | Limitations | Data freshness | Fallback behavior |
|---|---|---|---|---|---|---|---|---|
| IATI (emit) | IATI Standard | https://iatistandard.org/en/ | N/A (XML emission) | No | **planned** — explicit non-goal for MVP (03-MVP-DEFINITION.md); emitter task in workstream 10 | Version target (2.03-class) to be fixed at design time | N/A | Not built |
| HXL (tags) | HXL — Humanitarian Exchange Language | https://hxl.humanitarianresponse.info/ | N/A (hashtag schema) | No | **planned** — tagging of exported datasets, design intent (ADR-005) | Tag coverage discipline required | N/A | Not built |
| HDX (publish) | OCHA — Humanitarian Data Exchange | https://data.humdata.org/ | HDX account/API for publishing | Yes (eventual) | **planned** — publication pathway design intent | Content review obligations of HDX apply at publish time | N/A | Not built |

## D. Storage, files & payments

| Integration | Provider | Official doc URL | Auth method | Credentials required? | Current status | Limitations | Data freshness | Fallback behavior |
|---|---|---|---|---|---|---|---|---|
| S3-compatible object storage | Any S3-compatible provider (per ADR-001/003: region-pinned, signed URLs) | not yet investigated (provider selection open) | Signed URLs / access keys | Yes (eventual) | **planned** — designed component of the target data plane; no bucket provisioned | Residency/region selection is a design requirement | N/A | Not built |
| Google Drive / OneDrive / SharePoint import-export | Google / Microsoft | not yet investigated | OAuth 2.0 (scopes TBD) | Yes (eventual) | **not yet investigated** — named in directive document workflows; no probe, no design work done | Unknown | N/A | Not built |
| Payment & mobile-money (CVA) | Providers TBD (e.g. mobile-money operators) | not yet investigated | OAuth/API keys per operator | Yes (eventual) | **not yet investigated** — CVA landscape research task (HOS-021) is Not started; mobile-money disbursement explicitly out of MVP (03-MVP-DEFINITION.md) | Fee structures, settlement and regulatory constraints unknown until researched | N/A | Not built |

## E. Registry discipline (per ADR-005)

1. Every integration carries a documented status and a registry entry — implemented for feeds (the 6-row registry ships inside `/api/feeds` responses and renders on the site).
2. Status may only move forward on observed evidence (a successful authenticated call), never on intent.
3. A `configuration-required` entry must name the exact missing credential (as ReliefWeb's row does: approved appname).
4. Degradation must be visible to users: `cached`/`unavailable` states carry explicit notes; fabricated substitutes are prohibited (ADR-006).
5. Rows in this register are updated when — and only when — their state actually changes.
