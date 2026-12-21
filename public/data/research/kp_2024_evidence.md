# KP 2024 Elections & Officeholders — Evidence Log (Research Team C, Task 2-c)

Retrieval date for all fetches: **2026-12-21** (single session).
Data policy: every value in the JSON deliverables comes from the pages listed below, fetched as raw wikitext in this session. Nothing estimated; missing = null.

---

## 1. Pages fetched (URL + method + status)

| # | Page | URL fetched | Result |
|---|------|-------------|--------|
| 1 | 2024 Pakistani general election in Khyber Pakhtunkhwa | `https://en.wikipedia.org/w/index.php?title=2024_Pakistani_general_election_in_Khyber_Pakhtunkhwa&action=raw` | **HTTP 404 — page does not exist** (Wikimedia "Not Found" error page saved). Per-constituency KP NA data was taken from the national election page instead. |
| 2 | 2024 Pakistani general election (main page) | `https://en.wikipedia.org/w/index.php?title=2024_Pakistani_general_election&action=raw` | OK — 426,307 bytes. Contains "Results by constituency" table with all 45 KP NA rows (winner, party, votes, %, runner-up, margin, turnout) and a results-by-province summary table. |
| 3 | Results of the 2024 Pakistani general election | `...&action=raw` | OK — but it is only a `#REDIRECT` to `2024_Pakistani_general_election#Results`; no independent content. |
| 4 | 2024 Khyber Pakhtunkhwa provincial election | `...&action=raw` | OK — 84,113 bytes. Contains full "Results by constituency" table PK-1…PK-115, "Result by party" bar, two pie charts, `{{Election results}}` template (votes + seats, cited to ECP + Gallup), footnotes for PK-22/PK-91, CM election aftermath. |
| 5 | NA-8 Bajaur | `...&action=raw` | OK — 10,960 bytes. Documents postponement of the 8 Feb 2024 poll (assassination of Rehan Zeb Khan) and the 21 Apr 2024 by-election (Mubarak Zeb Khan, Independent, 74,008 votes; runner-up Gul Zafar Khan, SIC, 47,282; turnout 28.04%). |
| 6 | PK-1 Upper Chitral (spot check) | `...&action=raw` | Fetched; 2024 election box present but **vote counts empty / unfilled** — not usable as a result source. |
| 7 | PK-40 Mansehra-V (spot check) | `...&action=raw` | Fetched; infobox: member "Sardar Shahjahan Yousaf", party PML(N) — consistent with provincial page's "Shahjahan Yousuf" (spelling variant preserved as printed). |
| 8 | PK-113 Dera Ismail Khan-III (spot check) | `...&action=raw` | Fetched; stub page, no 2024 election data. |
| 9 | Chief Minister of Khyber Pakhtunkhwa | `...&action=raw` | OK — infobox: incumbent "Pir Sabir Shah", incumbent_since 10 December 2026 (see conflict C2). |
| 10 | List of chief ministers of Khyber Pakhtunkhwa | `...&action=raw` | OK — full numbered register 1937→2026 incl. caretakers and Governor's-rule/martial-law interval rows. |
| 11 | Governor of Khyber Pakhtunkhwa | `...&action=raw` | OK — full numbered register 1947→present (34 rows + West Pakistan interval row). |
| 12 | ecp.gov.pk | `https://ecp.gov.pk/` | **HTTP 500 — inaccessible** in this session. ECP URLs cited *by* the fetched Wikipedia pages (e.g. `elections.gov.pk/kp-assembly`, `ecp.gov.pk/bye-elections-2024`) were therefore NOT fetched directly; where a Wikipedia row cites ECP, the citation chain is recorded but not independently verified. |

Search API used to locate pages: `en.wikipedia.org/w/api.php?action=query&list=search` (queries: "2024 Pakistani general election Khyber Pakhtunkhwa", "2024 general election NA-1 Chitral").

---

## 2. Findings

### 2.1 KP National Assembly (NA-1 … NA-45), 2024 general election
- All 45 KP general-seat rows were documented on the main 2024 election page's "Results by constituency" table and are captured in `kp_2024_na_results.json` (winner, party, votes, vote %, runner-up, margin, turnout).
- Winner-party labels as printed: PTI (37), PML(N) (3), JUI(F) (2), PPP (1), MWM (1, NA-37 Kurram — link target Majlis Wahdat-e-Muslimeen), Ind. (1, NA-8).
- PTI-labelled winners stood as PTI-backed **independent** candidates (PTI stripped of electoral symbol; main page lead: "independent candidates ended up winning 103 general seats including 93 backed by the PTI"; "Independent candidates backed by the PTI won the most number of seats in Khyber Pakhtunkhwa"). The constituency table prints their affiliation as "PTI"; recorded exactly as printed.
- **NA-8 Bajaur**: general election postponed (candidate Rehan Zeb Khan assassinated); by-election held 21 Apr 2024, won by Mubarak Zeb Khan (Ind., 74,008) vs Gul Zafar Khan (SIC, 47,282) — captured in the row with full note.
- **NA-43 Tank-cum-Dera Ismail Khan**: re-polling in 6 polling stations held 17 Feb 2024 after ballot-material destruction (documented on same page); final margin 555 votes.
- Runner-up spellings preserved as printed, including "Muhanmad Yousuf" (NA-13, sic).

### 2.2 KP Provincial Assembly (PK-1 … PK-115), 2024
- The provincial election page documents a **complete per-PK-constituency table** (115 rows), so per-PK rows ARE available — all captured in `kp_2024_pk_results.json`. (No district-level fallback was needed.)
- PK-22 and PK-91 general elections were postponed; by-elections held 21 Apr 2024 (page Schedule section). PK-22 row shows by-election winner Muhammad Nisar (ANP, 11,926; turnout printed "2.91"); PK-91 row shows Daud Shah Afridi (PTI, 23,496 vs Imtiaz Shahid IPP 16,518; turnout printed "24"). PK-22 footnote adds: Mubarak Zeb won the first by-election as an independent but vacated the seat; ANP won the subsequent by-election.
- Page's `{{Election results}}` template (cited there to ECP elections.gov.pk + Gallup): PTI 87 general seats / 3,160,946 votes; JUI(F) 7 / 1,269,230; ANP 1 / 695,738; JI 0 / 436,383; PMLN 5 (+2 independents joined) / 625,515; PPP 4 / 510,982; PTI-P 2 / 319,026; IPP 0 / 1,205,007; TLP 0 / votes cell malformed.
- Assembly structure (page, Electoral system section): 145 seats = 115 general + 26 women + 8 non-Muslims.
- Ali Amin Gandapur elected CM (29 Feb / sworn 2 Mar 2024) documented on both the national page (Aftermath) and CM list page.

### 2.3 Officeholders
- Chief Ministers: full register captured (23 substantive tenures, 8 caretakers, 7 non-person interval rows) + 2 appended rows documenting the 2026 end-state (see conflicts). NWFP-era entries (1937–1970) included as documented.
- Governors: full register captured (34 substantive + West Pakistan 1955–1970 interval row) + 1 note row on the Kundi date variant. Assembly-restoration era (1970→) fully covered; Governor #8 Lt Gen K. M. Azhar starts 1 Jul 1970 as printed.

---

## 3. Contradictions found on fetched pages (preserved, not resolved)

- **C1 — NA-8 classification.** Main page results-by-province summary row for KP: `PTI 37, PML(N) 3, PPP 1, MQM-P 0, JUI(F) 2, PML(Q) 0, IND 0, Others 1, Postponed 1`. Its own per-constituency table instead shows NA-8 filled by the Apr-2024 by-election (Ind. winner). "Others 1" corresponds to MWM (NA-37). JSON uses the per-constituency table; conflict noted in meta.
- **C2 — Current KP chief executive (fetch-date 2026-12-21).** `List of chief ministers of Khyber Pakhtunkhwa` infobox: incumbent = **"Governor's rule", since 11 October 2026** (after Sohail Afridi's listed term end 11 Oct 2026). `Chief Minister of Khyber Pakhtunkhwa` infobox: incumbent = **Pir Sabir Shah, since 10 December 2026**. `Governor of Khyber Pakhtunkhwa` row 34 affiliation cell: **"Governor Rule (October 11 - Present)"**. Two pages disagree; both claims recorded and flagged as unverified.
- **C3 — 2013 caretaker CM name.** CM list prints "Imran Ahmed Khan Niazi (caretaker)" (20 Mar–31 May 2013) but the same row's cited reference is titled "Justice Tariq Parvez named as K-P interim chief minister". Name preserved as printed; flagged.
- **C4 — PK party seat totals differ within the provincial page.** (a) Election-results template: PTI 87 (+4 independents joined), PMLN 5 (+2), ANP 1, JUI(F) 7, PPP 4, PTI-P 2 (general). (b) "Result by party" bar graphic: PTI 58, JUI(F) 9, PML(N) 9, PPP 5, PTI(P) 2, ANP 2, IND 31 (sums to 116 ≠ 115). (c) Tally of the page's own constituency table (incl. two Apr-21 by-elections): PTI 93, PML(N) 7, JUI(F) 7, PPP 4, ANP 2, PTI-P 2. (d) Dawn (cited on national page): MPAs sworn in 28 Feb 2024 — 87 PTI-backed SIC, 9 JUI-F, 8 PML-N, 5 PPP, 2 PTI-P, 4 independents (=115). Differences most likely reflect by-election timing and classification of PTI-backed independents; recorded, not reconciled.
- **C5 — Governor Kundi start date.** List table: 5 May 2024; page infobox: 4 May 2024. Both recorded.
- **C6 — Governor table overlap.** Row 10 Arbab Sikandar Khan "took office 29 April 1972" overlaps row 9 Hayat Sherpao "left office 30 April 1972". Preserved as printed.
- **C7 — PK-40 winner spelling.** Provincial table: "Shahjahan Yousuf"; constituency-page infobox: "Sardar Shahjahan Yousaf". Variants preserved.

## 4. Explicit UNKNOWN / gap list

- **ecp.gov.pk direct data: NOT obtained** (HTTP 500). No ECP-sourced numbers were independently re-verified this session; the ECP is only a cited source on fetched Wikipedia pages.
- **Turnout data quality:** turnout strings recorded exactly as printed. NA turnouts are percentages of registered voters as printed (e.g. "53.19%"). PK-22 turnout printed "2.91" and PK-91 printed "24" — as-found; PK-91's "24" is ambiguous (likely 24%).
- **TLP provincial votes:** malformed on page ("12558,26789") → null in JSON.
- **Vote shares / national aggregates for PTI-backed independents** (PTI vs SIC affiliation over time) are not separable from the fetched pages; the JSON keeps page-printed labels only.
- **NA reserved seats (women/non-Muslim) and PK reserved-seat allocations** are out of scope of the fetched constituency tables; only the provincial page's reserved-seat seat counts per party (women/minority columns) were captured inside `partyTotals[*].seatsInclReserved` where documented.
- **Pre-1947 (British-era) NWFP governors** are not on the fetched Governor list (list starts 15 Aug 1947); not collected.
- **Individual NA constituency pages** (beyond NA-8) were not fetched one-by-one; per-constituency NA data rests on the national page's consolidated table. Spot-checked PK constituency pages (6, 8 above) were empty/stubs for 2024.
- **CM/Governor pages do not provide exact end-date for the current incumbency**; termEnd = null for incumbent rows.

## 5. Deliverables produced

| File | Content | Row counts |
|------|---------|-----------|
| `public/data/research/kp_2024_na_results.json` | NA-1…NA-45 winners | 45 rows; partyTotals 6 entries |
| `public/data/research/kp_2024_pk_results.json` | PK-1…PK-115 winners | 115 rows; partyTotals 9 entries |
| `public/data/research/kp_officeholders.json` | CM + Governor registers | chiefMinisters 40 entries (23 substantive, 8 caretaker, 9 interval/other); governors 36 entries (34 substantive, 1 interval, 1 note) |
| `public/data/research/kp_2024_evidence.md` | this evidence log | — |

Parsing scripts kept for provenance: `/home/z/my-project/scripts/parse_tables.py`, `/home/z/my-project/scripts/build_deliverables.py`; raw fetches cached under `/tmp/kp_research/`.
