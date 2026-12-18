# CIVITAS EXISTING SYSTEM AUDIT (PHASE 0)

**Audit date:** 18 December 2026
**Auditor:** CIVITAS engineering cycle (independent inspection of repo + production)
**Production:** https://civitas-taupe.vercel.app (HTTP 200)
**GitHub:** https://github.com/Muhammad-Whiz/CIVITAS (public, synced) + platform remote main (in sync)

## 1. Existing functionality (verified by inspection, not by claim)

### Application
| Component | Lines | Status |
|---|---|---|
| CivitasApp shell (tab-based, 12 tabs) | 313 | working |
| MapTab (Leaflet choropleth, 7 layers, party legend) | 509 | working |
| GodEyeTab (Command/Figures/Dossiers/Jobs/Forecast/Watch) | 1,297 | working |
| PartyGrowthTab (opportunity index + 12 plays) | 416 | working |
| PlansTab, PoliticsTab, DistrictsTab, CitiesTab | ~760 | working |
| ResearchTab, AuditTab, AnalystTab, DocumentsTab, InfraTab | ~650 | working |
| /api/civitas/audit (server-side audit, static-fetch fallback) | 185 | working |

### Data assets (record counts verified on 2026-12-18)
- 214 settlements (163 KP / 25 GB / 26 AJK), 214/214 coord-sourced, 40 published populations, 174 honest nulls
- 60/60 district polygons with census series 1961→2023, literacy, 2024 winners
- 2,000-task register across 81 workstreams — **all "Not started"** (plan register, not execution log)
- 42 research events / 6 eras (42/42 sourced, 37 high-confidence)
- 31 political figures (31/31 multi-source), 20 district dossiers, 62 problems + 62 strategy plays
- 14 employment stats (14/14 sourced) + 10 plans, per-second model with published formula
- 5 election layers (KP 2024, GB 2020/2026, AJK 2021/2026), 19 budget rows, 25 timeline events, 13 infra assets
- 254-entry source catalogue, 43-entry source register, 22-entry missing-data register

### Automation
- mini-services/civitas-autopilot: 57-minute cycle (expand cities → sync-push-deploy), port 3031
- 20+ research tools (SPARQL queries, point-in-polygon mappers, divine research batches)

## 2. Working features (preserved)
- All 12 tabs render with zero console errors (agent-browser verified on production)
- Map renders district choropleths by winning party with province filters and census layers
- Audit API returns live counts (serverless fallback proven on Vercel)
- Analyst API (/api/assistant) grounded on verified dataset digest with honesty rules

## 3. Incomplete features
- Task register execution: 0/2,000 tasks completed
- Constituency-level records: none (assembly aggregates only)
- Health/education/law registries: skeleton (facility names verified, bed/staff unknown)
- Per-district turnout/gender splits: pending ECP Form-45/Form-D
- Travel-time accessibility: not computed (road network not ingested)

## 4. Data quality findings
- Strength: 100% of Divine-suite records carry sources; unknowns preserved (zero imputation found)
- Issue: 41/62 dossier problems cite district-level rather than item-level sources
- Issue: GB budget figures graded D (single snippet source; budget book identified but unparsed)
- Issue: AJK interim executive (Nov 2025–Aug 2026) identity unverified — recorded as hypothesis
- Duplicate/inconsistent records: one legacy malformed city row removed in rebuild (audit trail in git)

## 5. Technical debt & migration risks
- Prisma CLI mismatch in sandbox (v8 rc installed vs v6 lockfile) → relational layer seeded via direct SQLite DDL (tools/civitas/schema.sql + seed-relational.ts); Prisma models declared for environments with working CLI
- Leaflet used for map (spec prefers MapLibre) → new Intelligence Map module migrates layer architecture; Leaflet retained as working fallback
- node_modules symlink quirks in sandbox → bun/bunx used for all installs
- JSON registers remain canonical import sources (per spec §11); relational core mirrors them

## 6. Recommended implementation sequence
Follows the master prompt phases: 1) core architecture + evidence engine → 2) Intel Eye → 3) governance/financial → 4) district intelligence → 5) geospatial → 6) analytics/AI → 7) reporting/hardening. Vertical slices per module; existing working deployment preserved at every step.
