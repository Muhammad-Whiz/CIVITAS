# Humanity OS — Interoperability Research
**Phase Zero · 2026-11-15**

Principle (directive Pillar D): use documented APIs, schemas and export/import formats; never invent an API, never claim a connection that is not tested, never claim certification or partnership.

## 1. Standards integrations (design targets)
| Target | What we integrate | Auth | Phase Zero status |
|---|---|---|---|
| IATI | Emit activity/transaction XML (2.03 — version to confirm on iatistandard.org) | none (file standard) | Schema study task scheduled; emitter planned Phase 4 |
| HXL | Tag exported datasets with `#adm1`, `#affected` etc. per HXL spec | none | Output tagging designed into export layer |
| HDX | Publish anonymized/aggregated datasets | HDX account per org | Manual publish path first; API later |
| DHIS2 | Import/export via DHIS2 Web API (documented at docs.dhis2.org) | API token/OAuth per instance | Adapter research task |
| ODK / KoboToolbox | Pull submissions via ODK Central REST API / Kobo API; XLSForm interop | API tokens | Adapter research task |
| GIS | GeoJSON in/out; QGIS-friendly exports; OSM basemaps | none | Native (GeoJSON is our spatial interchange) |
| Mobile money | Provider-documented APIs only (e.g., MTN MoMo, Airtel, Safaricom Daraja) | Provider credentials + KYC contracts | Interface designed; **no connection claimed** |
| Identity | OIDC/SAML IdPs for staff; beneficiary identity = consent-governed records, not identity proofing | OIDC | Standard OIDC integration |
| Cloud drives | Google Drive / OneDrive / SharePoint / S3 official APIs | OAuth org consent | Design-only this phase |

## 2. Feed-status doctrine (directive Part 20)
Every external feed exposes: provider, docs URL, auth method, credentials required, rate limits, licensing, freshness, error handling, fallback behavior, and a status: PLANNED · CONFIGURATION REQUIRED · CONNECTED · WORKING · DEGRADED · UNAVAILABLE. The UI renders feed health; cached data is labeled cached; demo data is labeled simulated. This doctrine ships in the product UI spec (roadmap HOS-2xx/8xx tasks).

## 3. What we deliberately do not build
- No proprietary "Humanity OS format" that replaces open standards.
- No screen-scraping integrations.
- No unofficial API use of humanitarian sources.
- No biometric vendor SDK commitments until legal/consent framework exists (Humane ID design keeps biometrics optional, justified, consent-governed).
