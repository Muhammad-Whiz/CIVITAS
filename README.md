# CIVITAS — Northern Pakistan Intelligence Platform

**An evidence-based regional intelligence, development and public-service platform for Khyber Pakhtunkhwa, Gilgit-Baltistan and Azad Jammu & Kashmir.**

Every figure on this platform carries a source, a reference year and a confidence level. What is unknown is labelled unknown — never filled with guesses. Data window: **1 January 1998 → 17 December 2026** (live-retrieved).

---

## What this is

CIVITAS was commissioned as a research institution in software form: deep research first, honest data always, and a platform that makes the evidence usable — maps, electoral intelligence, district profiles, budgets, plans and a 2,000-task research register.

The platform (this repository) is live and includes:

| Module | What it does |
|---|---|
| **Overview** | Verified regional baseline: populations, areas, administrations, honesty contract |
| **Live Map** | Real district polygons (UN OCHA COD-AB) with choropleth layers: 2024 election control, population, density, literacy, growth 1998→2023, regions; city & verified-infrastructure markers |
| **Politics** | ECP-verified seat results: KP 2024 (PTI 93/115 on independent tickets), AJK 2021 (PTI 32/53), AJK 2026 (PML-N 31/53 after PTI boycott), GB 2020 (PTI 22/33, term expired, 2026 election pending); district-level seat table; promise→result accountability framework |
| **Districts** | 60 district intelligence profiles — census series 1998→2023, density, literacy, area, HQ, election control, per-row sources |
| **Infrastructure** | Verified assets only (design capacity ≠ actual output), public budgets (allocations, never presented as expenditure), project-health scoring standard |
| **Plans** | Six-month public-service programme (7 programmes with cost/timeline/measurement), five-year masterplan, scenario analysis with leading indicators |
| **Research** | The full 2,000-task master register (40 workstreams × 50 tasks) with filters; missing-data register; source register |
| **AI Analyst** | Dataset-grounded question answering that cites sources and refuses to invent numbers |
| **Documents** | The founder's complete research package (PDF/XLSX) + GIS downloads |

## The honesty contract

1. Never invent statistics, coordinates, budgets, events or survey results.
2. Allocations are never presented as expenditure.
3. Proposed projects are never presented as completed ones.
4. Every percentage has a denominator, reference year and calculation method.
5. Modelled estimates and expert judgements are labelled as such.
6. Missing data is reported as missing, with a recommendation for measuring it.

## Data sources (all verified)

- **Boundaries**: UN OCHA HDX COD-AB `pak_admin3` — current districts (36 KP + 14 GB + 10 AJK units), retrieved 2026-12-17. Open common-dataset licence.
- **Census**: PBS 2023 digital census (KP district tables), GB Planning & Development Department 2023 count, AJK 2017 census (district-level 2023 split not yet published — recorded as a gap).
- **Elections**: ECP results via Wikipedia tables, retrieved live 2026-12-17, cross-checked against the founder's independently compiled register.
- **Budgets**: KP Assembly White Paper FY2026-27 (PKR 2,170bn outlay / PKR 524.3bn development) and related documents.
- **Infrastructure**: CPEC/PPIB/WAPDA official statements (e.g. Suki Kinari 884 MW commissioned Sep 2024; Dasu Stage-1 RCC works from Q2 2026).
- **Security context**: PIPS Pakistan Security Report 2024, CRSS annual conflict review (aggregate, civilian-protection framing only).
- **Founder research package**: 12 documents + 2,000-task register + core dataset (in `research/founder-package/`).

## Known limitations (declared, not hidden)

- Districts created Oct 2025 (Allai, Central Dir, Upper/Lower Swat, Paharpur) are not yet in COD-AB boundaries; their verified census data appears in the Districts tab while their polygons remain with parent districts (documented in the map footer).
- GB's 4 announced districts (Darel, Tangir, Gupis-Yasin, Roundu) are notified but not established; Roundu has no published district-level 2023 population yet.
- AJK district-level 2023 census split is not published; AJK profiles use the 2017 census.
- GB election status (due after the assembly's Nov 2025 term expiry) is recorded as PENDING as of 2026-12-17 — no results exist to report.
- Some Wikipedia-table area/density figures for split districts reflect pre-split denominators; flagged per-row with confidence levels.

## Repository layout

```
├── src/app/                  # Next.js 16 App Router (single-page platform + /api/assistant)
├── src/components/civitas/   # Platform modules (map, politics, districts, plans, research, analyst)
├── src/lib/civitas.ts        # Shared types, formatters, colour scales
├── public/data/              # All platform datasets (JSON/GeoJSON/CSV) + founder documents
│   ├── geo/northern_districts.geojson   # 60 districts, boundaries + census + election joins
│   ├── elections.json        # KP 2024 / GB 2020 / AJK 2021 / AJK 2026 (verified)
│   ├── tasks.json            # The 2,000-task master register
│   └── documents/            # Founder research package (PDF/XLSX)
├── research/
│   ├── founder-package/      # Original research deliverables (Doc1, Doc12, registers, figures)
│   ├── data-pipeline/        # pipeline.py — reproducible dataset build from raw sources
│   └── wikipedia-snapshots/  # The exact tables retrieved live on 2026-12-17 (provenance)
└── scripts/write-zai-config.js  # Runtime AI-config bootstrap from environment (secrets stay out of git)
```

## Running locally

```bash
bun install        # or npm install
bun run dev        # http://localhost:3000
```

The AI Analyst requires `ZAI_CONFIG_JSON` (or an existing `.z-ai-config`); without it every other module works and the analyst reports a graceful configuration error.

## Deployment

Deployed on Vercel (Next.js 16). Pushes to `main` re-deploy; secrets are injected via environment, never committed.

## Licence & terms

- Code and platform data: see repository (data under OCHA/PBS/ECP respective public terms).
- Basemap © OpenStreetMap contributors (ODbL).
- Founder documents published at the founder's direction; all third-party data respects its own licences and is cited per item.

---

*CIVITAS is a public-interest research initiative. It does not exercise government powers, does not profile individuals, and does not produce tactical security content — historical context is documented only for civilian protection, preparedness and resilient development.*
