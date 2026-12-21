# GB 2020 + Officeholders — Evidence Log (CIVITAS Research Team B, Task 2-b)

Retrieval date for all items: **2026-12-21** (sandbox session date per project instructions).
Researcher: RESEARCH TEAM B. Method: original web fetch (MediaWiki parse API / REST), no memory-based data.

---

## 1. Pages fetched this session (URL + retrieval date)

All Wikipedia pages fetched as raw wikitext via `https://en.wikipedia.org/w/api.php?action=parse&page=...&prop=wikitext&format=json` with UA `CIVITAS-research/1.0 (contact: research@example.org)`:

| # | Page (final title) | URL | Retrieved | Bytes |
|---|---|---|---|---|
| 1 | 2020 Gilgit-Baltistan Assembly election | https://en.wikipedia.org/wiki/2020_Gilgit-Baltistan_Assembly_election | 2026-12-21 | ~53 KB JSON / 51,286 chars wikitext |
| 2 | 2026 Gilgit Baltistan Assembly election | https://en.wikipedia.org/wiki/2026_Gilgit_Baltistan_Assembly_election | 2026-12-21 | ~50 KB JSON / 48,021 chars |
| 3 | List of members of the 3rd Assembly of Gilgit-Baltistan | https://en.wikipedia.org/wiki/List_of_members_of_the_3rd_Assembly_of_Gilgit-Baltistan | 2026-12-21 | ~11.5 KB JSON |
| 4 | Governor of Gilgit-Baltistan | https://en.wikipedia.org/wiki/Governor_of_Gilgit-Baltistan | 2026-12-21 | 13,451 B JSON |
| 5 | Chief Minister of Gilgit-Baltistan | https://en.wikipedia.org/wiki/Chief_Minister_of_Gilgit-Baltistan | 2026-12-21 | 7,310 B JSON |
| 6 | Gilgit-Baltistan Assembly | https://en.wikipedia.org/wiki/Gilgit-Baltistan_Assembly | 2026-12-21 | 13,711 B JSON |
| 7 | 2009 Gilgit-Baltistan Assembly election | https://en.wikipedia.org/wiki/2009_Gilgit-Baltistan_Assembly_election | 2026-12-21 | 17,598 B JSON |
| 8 | 2015 Gilgit-Baltistan Assembly election | https://en.wikipedia.org/wiki/2015_Gilgit-Baltistan_Assembly_election | 2026-12-21 | 29,683 B JSON |
| 9 | Gilgit-Baltistan Council | https://en.wikipedia.org/wiki/Gilgit-Baltistan_Council | 2026-12-21 | 4,568 B JSON |

Notes on fetching:
- `action=raw` via `/w/index.php` returned a Wikimedia 404 error page (not a rate limit) — switched to the parse API, which worked.
- Title search first: "2020 Gilgit-Baltistan general election" does NOT exist; correct title is "2020 Gilgit-Baltistan Assembly election" (verified via `list=search` API results).
- Intermittent HTTP 429-style "You are making too many requests" responses; handled by sleeping 9–45 s and retrying (all retries eventually succeeded).
- `2026 Gilgit Baltistan Assembly election` page carries `{{Use Pakistani English|date=June 2026}}` maintenance templates — it is a post-election page updated in 2026.

## 2. Non-Wikipedia sources attempted

| Source | Result |
|---|---|
| https://ecgb.gov.pk/ | **INACCESSIBLE** — `curl` exit 0 but http_code=000 (connection failed), both `https://ecgb.gov.pk/` and `http://ecgb.gov.pk/`, with and without `-L`. Recorded as inaccessible; no data taken from it. |
| https://gba.gov.pk/members/ (cited inside Wikipedia pages with archive links) | Not fetched directly this session; used only as *cited reference* inside fetched Wikipedia pages (marked as such). |
| Individual news URLs (dawn.com, tribune.com.pk, geo.tv, samaa.tv, arab.news, etc.) | Not fetched directly; appear as inline citations on the fetched Wikipedia pages. Claims sourced from those citations are labelled as what the fetched page says the cited outlet reported. |

## 3. Key findings (all traceable to fetched pages)

### 3.1 2020 election (deliverable gbla_2020.json)
- Election held **15 November 2020** in 24 general constituencies (GBA-1…GBA-24); **GBA-3 (Gilgit-III)** polling postponed to **22 November 2020** after the death (COVID-19) of the PTI provincial party leader who was a candidate there (page text + cited Express Tribune/SAMAA refs).
- Original election date had been 18 August 2020, postponed in July 2020 due to COVID-19 (page text, cited Geo News/Dawn/The News refs).
- Registered voters 745,362; overall turnout **48.12%** (infobox).
- Full winner/runner-up table for all 24 constituencies transcribed from the "By Constituency" wikitable; party-level popular votes and percentages are "-" (null) in the source.
- Provincewide seat table (final, after independents joined parties + reserved seats): PTI 16+4+2=22; PPP 3+1+1=5; PML(N) 2+1+0=3; MWM 1; JUI(F) 1; BNF(N) 1 → 24 general + 6 women + 3 technocrats = 33.
- Six independent winners joined PTI after the election (efn `INDs-joining-PTI` + 3rd Assembly list `†` marks): GBA-5 Javed Ali Manwa, GBA-9 Wazir Muhammad Saleem, GBA-10 Raja Nasir Ali Khan Maqpoon, GBA-15 Shah Baig, GBA-22 Mushtaq Hussain, GBA-23 Abdul Hameed. Nawaz Khan Naji (GBA-19) ran as independent though leader of BNF(N) (efn `BNF`).
- Reserved-seat winners named on the 3rd Assembly members page: Women — Kaneez Fatima, Surriya Muhammad Zaman, Dilshad Bano, Kulsoom Ilyas (all PTI), Sadia Danish (PPP; Deputy Speaker Jul 2023–Nov 2025), Sanam Bibi (PML(N)); Technocrats — Akbar Ali, Fazal Raheem (PTI; both flagged "Basic Member of Majlis Wahdat-e-Muslimeen"), Ghulam Shahzad (PPP).
- Media-reported allegations (kept as allegations, not facts): PPP refused to accept results / claimed election fraud; protest turned violent (Dawn, cited on page).

### 3.2 Officeholders (deliverable gb_officeholders.json)
- **Governors** (post-2009 office; first holder Qamar Zaman Kaira, acting, 16 Sep 2009): 8 documented, ending with incumbent Syed Mehdi Shah (PPP, since 15 Aug 2022).
- **Chief Ministers** (office from 2009): 8 documented incl. 3 caretakers (Sher Jehan Mir 2014–15; Mir Afzal 2020; Yar Muhammad 26 Nov 2025 – 5 Jul 2026). Current CM: Amjad Hussain Azar (PPP, elected unopposed 22 June 2026, sworn in 6 July 2026).
- **Pre-2009 chief executives**: only one pre-2009 officeholder documented anywhere in fetched pages — Mir Ghazanfar Ali Khan (PML(Q)) as "Deputy Chief Executive" in the 2009 election infobox (`title=Deputy Chief Executive`, `before_election`). The fuller pre-2009 Chief Executive (Northern Areas) succession is **UNKNOWN** from fetched sources; 2009 page Background only says the Northern Areas (formed 1970) were "ruled directly from Islamabad" until the 2009 Order. GB Council page documents only Chairman (PM of Pakistan) / Vice-Chairman (Governor) roles from 2009.
- Speakers documented on Assembly page: Mir Wazir Baig (2009–2015), Haji Fida Muhammad Nashad (2015–2020), Amjad Zaidi (2020–2023), Nazir Ahmed (2023–2026), Imran Nadeem (22 June 2026–). Opposition leaders also documented (Bashir Ahmad; Shah Baig; Capt.(R) Muhammad Shafi; Amjad Hussain Azar; Muhammad Kazim Maisam; Hafiz Hafeezur Rehman).

### 3.3 Status of the "next" GB election (the delayed one) as of late 2026
- **Task premise "due 2023" is NOT corroborated by any fetched source.** No 2023 GB general election is documented. The documented cycle is: 1st Assembly Nov 2009–Apr 2015; 2nd Jun 2015–Jun 2020; 3rd Nov 2020–Nov 2025 (Assembly page "List of Assemblies").
- The 3rd Assembly **completed its 5-year tenure on 24 November 2025** ("Elections must be held no more than 60 days after this date" — 2026 page timeline citing Dawn). Caretaker CM Yar Muhammad appointed (24 Nov 2025), sworn in 26 Nov 2025 by Governor Syed Mehdi Shah.
- 2 Dec 2025: ECGB set polling for **24 January 2026** (cited Dunya News). 18 Dec 2025: ECGB **announced delay due to harsh weather** after consulting 20 political parties (cited Dawn, Jamil Nagri, "GB general elections, local body polls delayed due to harsh weather conditions: CEC Khan"). 6 Jan 2026: 12-member caretaker cabinet sworn in (cited SAMAA). 11 Apr 2026: ECGB set **7 June 2026** (cited Dawn). 7 Jun 2026: polls held (cited Arab News). Turnout **57.69%** (infobox).
- PTI was barred from using its election symbol by the ECGB, so PTI ran via independents (Assembly page efn citing Anadolu Agency; 2026 page `PTI-independent` efn).
- Result: PPP largest (10 general seats per Dawn); after reserved seats + re-polls: PPP 15, PML(N) 9, IPP 7, MWM 1, PTI-supported IND 1 (2026 page). Government: PPP CM Amjad Hussain Azar + PPP/IPP alliance (22 seats); Speaker Imran Nadeem (PPP); Deputy Speaker Malik Kifayatur Rehman (PML(N)); Opposition Leader Hafiz Hafeezur Rehman (PML(N)).
- Legal follow-ons (fetched page, cited Dawn): Supreme Appellate Court suspended results for candidates of 3 constituencies (19 Jun 2026); Fida Muhammad Nashad (PPP, GBA-9 winner) disqualified 9 Jul 2026 before being sworn in; re-polling at 1 station in GBA-15 and 8 stations in GBA-17 on 12 Jul 2026 (Muhammad Dilpazir won GBA-15, later IPP; Muhammad Naseem (PPP) won GBA-17).
- Next election per Assembly infobox: **"No later than 6 August 2031"**.
- Assembly current status: 4th Assembly, June 2026 – present (NOT dissolved) — status established, so no UNKNOWN needed for assembly status.

## 4. Contradictions / discrepancies found (all preserved, none silently resolved)

1. **GBA-4 winner (2020)**: 2020 election page table says winner **Amjad Hussain Azar (PPP) 4,716** vs runner-up Muhammad Ayub Waziri (ITP) 4,291 — but the 3rd Assembly members list records the GBA-4 member as **Muhammad Ayub Waziri (ITP)**. Also suspicious: the same "Amjad Hussain Azar" is listed as winner of BOTH GBA-1 and GBA-4 (page infobox even claims PPP "won" Gilgit-I and Nagar-I). Recorded as printed on the election page, with the members-list contradiction noted in the row.
2. **GBA-2 (2020)**: election-day winner Fatehullah Khan (PTI, 6,698 vs 6,694, margin 4) — but a GB election tribunal later declared the PPP candidate victorious (Dawn 2024-10-24, cited on members page; member listed as "Jameel Ahmed"/Jamil Ahmad, PPP). Both facts kept; row = election result, note = tribunal outcome.
3. **Margin arithmetic**: GBA-6 margin printed 2,014 but winner−runner-up = 1,027; GBA-24 margin printed 845 but = 878. Source values recorded verbatim; discrepancy noted.
4. **CM date variants**: Khalid Khurshid entered office — CM page 1 Dec 2020 vs Assembly page 30 Nov 2020. Yar Muhammad left office — CM page 5 Jul 2026 vs Assembly page 6 Jul 2026. Gulbar Khan party — CM page "PTI forward block" vs Assembly page "PTI". Variants noted in JSON.
5. **2020 party-total variants**: 2020 election page (BNF(N) 1 general seat; PTI reserved split 4 women + 2 technocrats) vs Assembly page 2020 table (counts Naji as Independent; PTI "Reserved 6") vs 3rd Assembly members page at dissolution (PTI 20 after vacancies/defections; PPP general 3 incl. GBA-2 tribunal). Primary totals for JSON taken from the 2020 election page Provincewide table; variants cross-checked and documented in meta.crossCheck.
6. **Speaker term dates**: Assembly page says Amjad Zaidi Speaker to 7 June 2023 while members page says Speaker Nov 2020–Jun 2023 (Nazir Ahmed "since June 2023") — consistent enough, but the exact day differs (7 Jun vs unspecified Jun 2023).
7. **Governor Maqpoon term end**: table says 11 April 2022; page's own timeline plot says 10/04/2022. Table value used.

## 5. Explicit UNKNOWN / gap list

- Full **pre-2009 Chief Executive (Northern Areas) succession list**: UNKNOWN from fetched sources (only Mir Ghazanfar Ali Khan as Deputy Chief Executive immediately pre-2009 is documented). Task window "1975–2026" cannot be filled for 1975–2009 heads of government from fetched pages.
- **Party-level votes and vote share, 2020 election**: null (source shows "-"). Provincewide `votes1=` etc. empty in wikitext.
- **Votes cast / turnout for GBA-1, GBA-5, GBA-7, GBA-9, GBA-11, GBA-19, GBA-20 (2020)**: blank in source table → null.
- **Winner vote-% for most 2020 constituencies**: blank in source (only GBA-2, GBA-8, GBA-10 have winner %, and GBA-2/8/10 runner-up %).
- **Governor term-end party affiliations beyond those stated**; **exact day Shama Khalid's governorship ended** (died in office is commonly reported but NOT stated on the fetched Governor page — not recorded).
- **ecgb.gov.pk**: inaccessible — no ECGB-primary data could be captured this session.
- **2015 election winners table**: fetched (29.7 KB) but NOT transcribed into deliverables (out of scope); available in /tmp/civitas/wt_2015.txt for Team follow-up.
- Task-premise "2023 GB election": no such election found in fetched sources; recorded as uncorroborated (see 3.3).

## 6. Deliverables produced

| File | Content | Rows |
|---|---|---|
| /home/z/my-project/public/data/research/gbla_2020.json | 2020 election: 24 constituency rows + 9 reserved-seat rows; 12 party totals | 33 rows, 12 partyTotals |
| /home/z/my-project/public/data/research/gb_officeholders.json | governors (8), chiefExecutives (2 incl. 1 UNKNOWN placeholder), chiefMinisters (8) + currentStatus + nextElectionStatus | 18 officeholder records |
| /home/z/my-project/public/data/research/gb_2020_evidence.md | this file | — |

All data points above carry source URLs and retrieval date 2026-12-21 in the JSON files.
