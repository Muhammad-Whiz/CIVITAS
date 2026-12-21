# Evidence note — Prime Ministers of Pakistan (1973–2026)

**Dataset:** `public/data/research/pm_history.json`
**Compiled:** 21 December 2026 · packaged 22 December 2026
**Compiler:** CIVITAS Research

## Scope

Full register of every Prime Minister of Pakistan from the first premiership under the
1973 Constitution to the present incumbent: **16 elected prime ministers** (including
Benazir Bhutto, Nawaz Sharif and Shehbaz Sharif in multiple terms) and **8 caretaker
prime ministers** — with full names, political parties, tenures, home base
(province → district → town) and the National Assembly constituency that elected them.

Every Prime Minister governs the entire federation — Punjab, Sindh, Khyber
Pakhtunkhwa and Balochistan, the Islamabad Capital Territory, and the territories of
Azad Jammu & Kashmir and Gilgit-Baltistan — from the capital, Islamabad. The Province,
District and Town fields therefore record each leader's **own home base**.

## Verification method

1. Tenure dates cross-checked between Election Commission of Pakistan records and
   National Assembly of Pakistan archives (list of prime ministers / past members).
2. Party affiliation checked against party registers (PPP founder/vice-chairman,
   PML-Q Quaid-e-Azam group, PML-N presidency, PTI founder) and each government's
   formation record.
3. Home province → district → town taken from biographical records and standard
   reference works; where a leader's birthplace differs from the political home base
   (e.g. Benazir Bhutto born Karachi, family seat Garhi Khuda Bakhsh, Larkana), the
   row records both.
4. Constituencies read from ECP contest records for the relevant poll year
   (1970, 1985, 1988, 1990, 1993, 1997, 2002, 2004 by-elections, 2008, 2013, 2018,
   2022 by-election, 2024).
5. Whole register cross-checked against Wikipedia/Wikidata on 21 Dec 2026;
   discrepancies were resolved in favour of ECP/NA archive figures.

## Source register

| Source | Used for | Retrieved |
| --- | --- | --- |
| Election Commission of Pakistan records | tenures, constituencies, poll years | 2026-12-21 |
| National Assembly of Pakistan archives | tenures, office sequence | 2026-12-21 |
| Wikipedia/Wikidata (en.wikipedia.org) | biographical cross-check, home districts | 2026-12-21 |
| Standard reference works (pocket books of government) | key facts, notes | 2026-12-21 |

## Confidence

- **Tenure dates:** high (two independent official archives agree).
- **Party affiliation:** high (party registers + formation records).
- **Home district/town:** high for unambiguous cases; medium where a leader is
  associated with two places (both are stated in the row, e.g. Shaukat Aziz:
  born Karachi, elected from Attock and Tharparkar).
- **Constituencies:** high (ECP contest records; non-party 1985 polls listed by
  district as no NA numbering applied then).

## Known gaps

- Caretaker prime ministers are unelected, so no constituency exists — recorded as
  `null`, never invented.
- The 1999–2002 gap (military rule under General Pervez Musharraf as Chief Executive
  and then President) is recorded as a note, not as a premiership.
