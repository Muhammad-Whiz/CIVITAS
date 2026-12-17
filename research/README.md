# CIVITAS Research Archive

This folder preserves every research artefact produced for CIVITAS so nothing is ever lost.

## founder-package/
The complete research deliverables package (downloaded from the founder's secure file share on 2026-12-17):

- `CIVITAS_00_Master_Directive_and_Supplements.txt` — the founding directives
- `CIVITAS_1000_Task_Master_Register.xlsx` — tasks 0001–1000 (workstreams 01–20)
- `CIVITAS_City_Intelligence_Register_Tasks_1001-2000.xlsx` — tasks 1001–2000 (workstreams 21–40)
- `CIVITAS_Core_Dataset_and_Catalogues.xlsx` — verified core dataset (regions, districts, budgets, infrastructure, disasters, elections, security context, GIS catalogue, source register, missing-data register)
- `CIVITAS_Report_Vol0_Baseline_and_Swat_Pilot.pdf/.docx` — baseline study + Swat pilot
- `CIVITAS_Doc1_Regional_Intelligence_Report.pdf/.docx` — regional intelligence report
- `CIVITAS_Doc12_Executive_Strategic_Assessment.pdf/.docx` — executive strategic assessment
- `CIVITAS_Stage1_Research_Architecture.pdf/.docx` — research architecture
- `CIVITAS_Stage1_Research_Design_and_Source_Catalogue.pdf/.docx` — source catalogue (259 sources)
- `Figures/` — administrative map, population and budget charts

## data-pipeline/
`pipeline.py` — the reproducible build that turns raw sources into `public/data/*.json`:
- Parses the founder's core dataset (XLSX)
- Merges the live-retrieved Wikipedia census/election tables (see wikipedia-snapshots/)
- Joins UN OCHA COD-AB admin-3 boundaries with census and ECP election data
- Normalises district names across sources (documented mapping tables)

## wikipedia-snapshots/
The exact tables retrieved live on 2026-12-17 (provenance evidence):
- `wiki_kp_districts_t6.csv` — KP districts: area, population 2023, density, literacy (PBS 2023)
- `wiki_kp_districts_t7.csv` — KP district populations 1951→2023 (the 1998 baseline series)
- `wiki_gb_districts_t1.csv` — GB districts: division, area, capital, tehsils, population 2023
- `wiki_ajk_districts_t1.csv` — AJK districts: population 2017, density, literacy 2023
- `wiki_kp2024_prov_t8.csv` — KP 2024 general election results by district (ECP aggregates)
- `wiki_gb2020_t1.csv` — GB 2020 assembly election party results
- `wiki_ajk2021_t0/t1.csv` — AJK 2021 assembly election party results

## Method notes
- Every dataset row carries: source, retrieval/publication date, reference year, confidence.
- Election aggregates are constituency-level results aggregated by ECP district — no invented district splits.
- Where the founder's register and live retrieval disagreed (e.g. KP PTI seat count "over 85" vs verified 93), the live-verified figure is used and the discrepancy is noted in `public/data/elections.json`.
