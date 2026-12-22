# CIVITAS — Northern Pakistan Intelligence, Development & Public Service Initiative

Evidence-based intelligence platform for **Khyber Pakhtunkhwa, Gilgit-Baltistan and Azad Jammu & Kashmir**.

Every figure carries a source, a reference year and a confidence level. What is unknown is labelled unknown — never invented.

## Modules

| Module | What it does |
|---|---|
| **Overview** | Regional baseline: 3 administrations, 45.63M people, verified political status |
| **Live Map** | 60 district polygons (UN OCHA HDX COD-AB) · 494 settlements · election layer · infra landmarks |
| **Politics** | ECP-sourced electoral dossiers: KP 2024 (PTI 93/115, Governor's Rule), AJK 2026 (PML(N) 31/53), GB 2020 (PTI 22/33) · accountability chain PROMISE → VERIFIED RESULT |
| **Party Growth** | Data-driven win-people planner: district opportunity index (published formula), 12 organising plays with KPIs, district playbooks, ethics floor |
| **Cities** | 494-settlement register: Wikidata coordinates, published populations with years, point-in-polygon district join |
| **Districts** | 60 district profiles: census series 1981→2023, literacy, growth, boundaries |
| **Infrastructure** | Assets & budgets: functional-output scoring, allocation ≠ expenditure rules |
| **Plans** | 6-month and 5-year programmes with scenarios |
| **Research** | 2,000-task master register across workstreams |
| **PM Register** | Prime Ministers of Pakistan 1973–2026: 16 elected + 8 caretakers — names, parties, tenures, home districts, NA constituencies (`data/research/pm_history.json`) |
| **AI Analyst** | Answers strictly from the dataset |
| **Audit** | Machine-generated live audit: coverage, data integrity, methodology compliance, findings |
| **Documents** | Source PDFs & registers (founder research pack, task registers, core dataset) |

## Data sources

- **Boundaries**: UN OCHA HDX COD-AB (adm3), retrieved 2026-12-17
- **Census**: PBS 2023 + GB P&D 2023 + AJK 2017 (user core dataset)
- **Elections**: ECP gazette results via live retrieval (KP 2024, GB 2020, AJK 2021 & 2026)
- **Settlements**: Wikidata SPARQL (P625 coordinates, P1082 population with point-in-time qualifiers)
- **District join**: point-in-polygon against HDX COD-AB polygons

## Honesty contract

1. Every percentage states denominator, year, method
2. Allocations never presented as expenditure
3. Proposed projects never presented as completed
4. Modelled estimates labelled as estimates
5. Missing data reported as missing — never filled with guesses
6. AI outputs cite sources, separate fact from inference

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind 4 · shadcn/ui · inline SVG GeoJSON map (no external tile dependency)

## Integrity

- Append-only git history (no force pushes, ever)
- Credentials never committed (`~/.civitas-credentials/` vault holds tokens outside the repo)
- Scheduled improvement cycle every 57 minutes: settlement expansion, electoral verification, UI hardening, audit refresh

---
Data window: 1 Jan 1998 → 17 Dec 2026 · Political status as of 17 Dec 2026
