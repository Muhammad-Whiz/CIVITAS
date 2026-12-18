# Humanity OS — Research Sources Registry
**Phase Zero · Compiled 2026-11-15 · Maintained in `/docs/research/`**

Verification legend used across all research files:
- **VERIFIED-LIVE** — fetched from the sandbox on 2026-11-15 (HTTP 200 / valid response body).
- **REACH-VERIFIED** — URL returned HTTP 200 on 2026-11-15 (content not deep-parsed).
- **BLOCKED-SANDBOX** — URL exists as a canonical reference but returned 403 (bot protection) or 000 (network block) from this environment; content known from documented public material and flagged for re-verification.
- **WORKING-KNOWLEDGE** — claim rests on well-documented public material; flagged for primary-source confirmation before it is used in any external communication.

## Primary tool and platform sources
| Source | URL | Status |
|---|---|---|
| KoboToolbox (Harvard Humanitarian Initiative) | https://www.kobotoolbox.org/ | BLOCKED-SANDBOX (403) |
| KoboToolbox documentation | https://doc.kobotoolbox.org/ | BLOCKED-SANDBOX (000) |
| ODK project | https://getodk.org/ | REACH-VERIFIED |
| ODK Central docs | https://docs.getodk.org/central-intro/ | REACH-VERIFIED |
| DHIS2 (HISP / Univ. of Oslo) | https://dhis2.org/ | REACH-VERIFIED |
| ActivityInfo (BeDataDriven) | https://www.activityinfo.org/ | REACH-VERIFIED |
| CommCare (Dimagi) | https://www.dimagi.com/commcare | REACH-VERIFIED |
| OpenMRS | https://www.openmrs.org/ | BLOCKED-SANDBOX (000) |
| Primero (child protection) | https://primero.org/ | BLOCKED-SANDBOX (000) |
| Sahana Eden | https://www.sahanafoundation.org/eden | REACH-VERIFIED |
| Turso / libSQL docs | https://docs.turso.tech/ | REACH-VERIFIED |

## Standards and guidance bodies
| Source | URL | Status |
|---|---|---|
| IATI Standard | https://iatistandard.org/en/ | REACH-VERIFIED |
| HDX — Humanitarian Data Exchange (OCHA) | https://data.humdata.org/ | REACH-VERIFIED |
| HXL — Humanitarian Exchange Language | https://hxl.humanitarianresponse.info/ | REACH-VERIFIED |
| Sphere Handbook | https://spherestandards.org/handbook-2018/ | BLOCKED-SANDBOX (403) |
| Core Humanitarian Standard | https://corehumanitarianstandard.org/the-standard | REACH-VERIFIED |
| IASC | https://interagencystandingcommittee.org/ | REACH-VERIFIED |
| ICRC Handbook on Data Protection in Humanitarian Action | https://www.icrc.org/en/data-protection-humanitarian-action-handbook | REACH-VERIFIED |
| UNHCR data and documentation | https://www.unhcr.org/data-and-documentation | BLOCKED-SANDBOX (403) |

## Disaster intelligence feeds
| Source | URL | Status |
|---|---|---|
| USGS Earthquake Feed (GeoJSON summary, M2.5+, past day) | https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson | VERIFIED-LIVE — returned valid GeoJSON (API 2.8.2, 42 events) on 2026-11-15 |
| GDACS | https://www.gdacs.org/ | REACH-VERIFIED (site); API path documented but not probed successfully — my guessed `api.gdacs.org` path returned 404; the documented GDACS API base requires correct endpoints, to be confirmed against official docs |
| ReliefWeb API | https://reliefweb.int/ | REACH-VERIFIED (site); API subdomain `api.reliefweb.int` not yet probed |
| NASA FIRMS active-fire map | https://firms.modaps.eosdis.nasa.gov/map/ | BLOCKED-SANDBOX (000) — credential-requiring API; documented requirement noted |
| NASA GIBS | https://gibs.earthdata.nasa.gov/ | REACH-VERIFIED |

## Notes on use
- Nothing in this registry may be cited externally without at least REACH-VERIFIED status plus a content check.
- Sources verified only as reachable are marked as such; capability claims inside research files carry their own per-claim legend.
- This registry grows in Phase 1 with per-claim citations (docs pages, pricing pages, changelogs).
