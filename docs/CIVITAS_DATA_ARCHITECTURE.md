# CIVITAS DATA ARCHITECTURE (PHASE 1)

## Principles (mandatory data rules)
1. Unknown values remain null. 2. Missing statistics are never guessed. 3. Estimates are explicitly labelled. 4. Model outputs are separated from observed statistics. 5. Every historical record retains its original source. 6. Corrections create new versions. 7. Previous values remain auditable. 8. Conflicting sources are preserved. 9. Unverified allegations are clearly labelled. 10. All important claims trace to evidence.

## Evidence grades
| Grade | Meaning |
|---|---|
| A | Primary official record or authenticated document |
| B | Multiple independent credible sources |
| C | One credible secondary source |
| D | Unverified report or preliminary claim |
| U | Unknown / unpublished |

Source reliability and claim confidence are tracked separately.

## Layers
1. **Import sources (canonical today):** `public/data/*.json` registers — versioned in git, machine-audited via `/api/civitas/audit`.
2. **Relational + temporal core:** SQLite database `db/civitas.db` built by `tools/civitas/schema.sql` and seeded by `tools/civitas/seed-relational.ts` from the registers. Mirrors the Prisma models in `prisma/schema.prisma` (declared for environments with a working CLI; sandbox CLI mismatch documented in the Phase-0 audit).
3. **Geospatial:** district polygons + settlement points in GeoJSON (HDX COD-AB boundaries + Wikidata P625 coordinates). PostGIS migration path: geometry columns replace lat/lng pairs; joins stay keyed on pcode/settlement id.
4. **Evidence engine:** `cv_sources`, `cv_claims`, `cv_missing_data`, `cv_data_versions` tables + source catalogue (254) and missing-data register (22).
5. **Analytics:** forecast engine (rule-based, weights disclosed), census growth/CAGR computations, coverage-score engine (declared inventories, never AI-invented).

## Core entities (implemented)
regions(3) → districts(60) → tehsils/settlements(214); constituencies (structure declared, boundaries pending); political_parties/figures/affiliations/positions; government_tenures(19); representative_tenures; elections(5) + election_results(21); development_projects(8) + project_finance; health_facilities; education_institutions; infrastructure_assets(13); population_statistics(157); employment_statistics(14); crime_statistics; surveys(2) + survey_results; sources; claims; evidence_links; data_versions; missing_data_register(22).

## Temporal modelling
- `cv_government_tenures`: from/until + status (completed | active | caretaker | governor-rule) — KP Governor's Rule (11 Oct 2026) is a distinct status, not a dissolved assembly.
- `cv_election_results` keyed per election id; boundary changes recorded via constituency `validFrom/validUntil`.
- `cv_data_versions` appended on corrections; previous values preserved.

## Collection pipeline (target state)
Discover → retrieve → preserve original → extract → entity-link → geo-associate → date-associate → dedupe → validate → conflict-flag → grade → review → publish → version. Sources prioritised: PBS, ECP, AGP/PAC, finance departments, ADPs, PPRA, health/education departments (HMIS/EMIS), police annual reports, gazettes, courts, academia, transparent surveys, OSM, NASA/Copernicus.

## Honesty contract (unchanged, now enforced at three layers)
JSON registers → relational core → audit API all expose: settlements with unknown populations, districts lacking literacy, elections without per-constituency turnout, sentiment without published surveys for GB/AJK.
