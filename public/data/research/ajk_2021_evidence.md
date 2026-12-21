# AJK 2021 Election + Officeholders — Evidence Log (Task 2-a)

Retrieval date for all items: **2026-12-21**. Researcher: CIVITAS Research Team A.

## 1. Pages fetched this session

| # | URL | Status | Notes |
|---|-----|--------|-------|
| 1 | `https://en.wikipedia.org/w/index.php?title=2021_Azad_Kashmiri_general_election&action=raw` (raw wikitext, 32,699 bytes) | OK | Primary source for Deliverable 1 |
| 2 | `https://en.wikipedia.org/api/rest_v1/page/summary/2021_Azad_Kashmiri_general_election` | OK | Page existence/QID check (Q104902344) |
| 3 | `https://en.wikipedia.org/w/index.php?title=President_of_Azad_Kashmir&action=raw` (13,578 bytes) | OK | Primary source for presidents register |
| 4 | `https://en.wikipedia.org/w/index.php?title=Prime_Minister_of_Azad_Kashmir&action=raw` (10,544 bytes) | OK | Primary source for PM register |
| 5 | `https://en.wikipedia.org/w/index.php?title=2016_Azad_Kashmiri_general_election&action=raw` (5,459 bytes) | OK | Cross-check of 2016 baseline |
| 6 | `https://www.ec.ajk.gov.pk/` | **FAILED — HTTP 000, connection failure in ~0.007 s** | Recorded as INACCESSIBLE from sandbox. Wikipedia cites `ec.ajk.gov.pk/party-position` and `/election-results` for party positions and registered-voter counts; those underlying pages could not be fetched directly. |
| 7 | `https://ajkassembly.gok.pk/` (95,849 bytes) | OK (HTTP 200) | Homepage fetched. It is a navigation/menu page (Members, Former Speakers, Former Prime Ministers sections exist) but contains **no structured election data on the homepage**; deeper pages were not fetched this session. Recorded as reachable but not data-mined. |

## 2. What was found

### 2.1 2021 Azad Kashmiri general election (held 25 July 2021, 53 seats, turnout 61.30%)
- Full constituency table **LA-1 to LA-45** extracted from the "By constituency" wikitable (winner, winner party, winner votes + share, runner-up, runner-up party, runner-up votes + share, margin, registered voters, votes cast, turnout). 45 rows written to `ajk_la_2021.json`.
- Seat composition per the page: 45 general seats = 33 within Azad Kashmir (LA-1–LA-33) + 12 refugee seats in Pakistan: 6 "Jammu & Others" (LA-34–LA-39, encoded `refugee-jammu`) + 6 "Kashmir Valley" (LA-40–LA-45, encoded `refugee-valley`). Remaining 8 seats (5 women + 3 Ulema/technocrat/overseas) are **not individually documented** on the page — see UNKNOWN list.
- Party totals (Election results template on the page, sourced there to EC-AJK "Party Positions"): PTI 32 (26 general + 3 women + 3 ulema/technocrat/overseas), PPP 12 (11 + 1 + 0), PML(N) 7 (6 + 1 + 0), AJKMC 1, JKPP 1 → total 53. Vote totals: PTI 613,590; PML(N) 491,091; PPP 349,895; AJKMC 153,861; JKPP 119,048; TLP 96,697; Independents 133,136; invalid 17,000; electorate 3,221,793.
- Arithmetic cross-checks performed: general-seat winners in the constituency table sum to 45 (PTI 26 + PPP 11 + PML(N) 6 + AJKMC 1 + JKPP 1) — **matches** the template; total seats 53 — **matches**.
- Background section of the page independently states "PTI won 26, PPP 11, PML-N 6, AJKMC 1, JKPP 1" — consistent.

### 2.2 Officeholders
- Presidents register: **32 entries** (23 numbered presidents + 9 interim/acting entries marked [A] in the source table), 1947 → incumbent Muhammad Najeeb Naqi Khan (24 Sep 2026–). Written to `ajk_officeholders.json`.
- Prime ministers register: **17 entries**, 5 Jul 1975 → incumbent Iftikhar Gilani (28 Aug 2026–). Written to `ajk_officeholders.json`.
- The PM page also lists **Prime ministers of the Princely State of Jammu and Kashmir (1917–1947)** (13 entries, Daljit Singh → Mehr Chand Mahajan). Out of scope for the AJK register (different polity); **excluded** and recorded here.

## 3. Cross-source checks and contradictions

1. **2016 baseline vs 2021 page's "last election" fields** — 2016 page infobox: PML(N) 36 seats / 44.4%; PPP 4 / 21.2%; PTI 2 / 12.7%; AJKMC 3 / 10.3%. The 2021 page quotes exactly these as "last_election" for PML(N), PPP and PTI. **Consistent, no conflict.**
2. **PM #13 (Abdul Qayyum Khan Niazi) start date** — source table: 4 Aug 2021; same page's timeline chart bar: 31/07/2021. Internal discrepancy on one page; table value recorded in JSON, discrepancy noted in that entry's note. (2021 election page infobox only says `after_election = Abdul Qayyum Khan Niazi`, no date — no conflict.)
3. **Vote share rounding** — 2021 infobox: PTI 31.4%, PML(N) 25.1%, PPP 17.9%; page's own pie chart: 31.35 / 25.09 / 17.88. Rounding variants of the same numbers; partyTotals uses the pie-chart (more precise) values.
4. **Spelling variance "JKPP"** — Background section spells it "JK PPP" once, elsewhere "JKPP"/"Jammu Kashmir Peoples Party". Same party, noted.
5. **LA-7 turnout** printed as `69.60` without a "%" sign (all other rows carry "%"). Recorded verbatim with a note.
6. **President #23 (Muhammad Najeeb Naqi Khan) party** — President page: "Pakistan Muslim League(N)" (wikitext links "Pakistan Muslim League – Nawaz"); the 2021 election page records him as **AJKMC** runner-up in LA-31. Party affiliation change is not explained on either page; both records preserved (JSON uses the President page value with a note).
7. **Name-spelling variants preserved in notes**: "Sardar Muhammad Yaqoob Khan" / link target "Muhammad Yaqoob Khan (politician)" (LA-20); "Raja Muhammad Siddique" / "Raja Muhammad Siddique Khan" (LA-39); "Muhammad Ahmad Raza Qadri" / "Muhammad Ahmed Raza Qadri" (LA-44); "Aamir Abdul Ghaffar Lone" / "Amir Abdul Ghaffar Lone" (LA-40); "Raja Mumtaz Hussain" / "Raja Mumtaz Hussain Rathore" (PM #3, timeline chart has double-m "Mummtaz"); "Chaudhry Anwarul Haq" / "Chaudhry Anwar-ul-Haq" (PM #15); "Tanveer Ilyas" / "Sardar Tanveer Ilyas" (PM #14).
8. **LA-32/LA-33 district grouping** — constituencies named Muzaffarabad-VI/VII are grouped under "Hattian Bala" district rowspan in the source table. Recorded verbatim; not corrected or "fixed".

## 4. Explicit UNKNOWN list

- Individual winners of the **8 reserved seats** (5 women, 3 Ulema/technocrat/overseas) in 2021: NOT documented on the fetched page → not in JSON (partyTotals only counts them).
- **Who filled the PM post 31 Aug 1977 – 17 Jun 1985** (between Abdul Hamid Khan and Sardar Sikandar Hayat): the source table shows no entry; reason for the vacancy/abolition is not documented on the page → left as gap, nothing invented.
- President #9 Abdul Hamid Khan (1964–1969) and several interim entries: party cell is "-" (no party documented) → party = null.
- Acting President Sheikh Manzar Masaud (Apr–Jun 1975): party cell blank → null.
- Exact day-level start date of PM #13 alternative (31/07/2021 vs 4 Aug 2021) cannot be resolved from fetched sources alone.
- EC-AJK's own results pages (`ec.ajk.gov.pk/party-position`, `/election-results`): content UNVERIFIED (site unreachable) — all 2021 figures trace to Wikipedia's rendering which cites EC-AJK.
- "Jammu & Others" refugee bloc (LA-34–39): exact definition of "Others" (beyond Jammu division and Ladakh) not defined on the page.
- ajkassembly.gok.pk member directory / former-PM pages: exist per site menu but were not fetched this session → content UNVERIFIED.

## 5. Data-quality statement

- Every row in both JSON files carries `source` URL and `retrieved: 2026-12-21`.
- No votes, dates, or names were estimated; all nulls are genuine gaps per source pages.
- Distinction maintained: documented fact (tables above) vs media-reported (none used beyond Wikipedia citations) vs allegation (none encountered).
- Intermediate raw wikitext saved at `/tmp/civitas/` (2021_election_raw.txt, pres_raw.txt, pm_raw.txt, 2016_election_raw.txt, ajkasm.html); parser/build scripts at `/home/z/my-project/tool-results/civitas_build.py`.
