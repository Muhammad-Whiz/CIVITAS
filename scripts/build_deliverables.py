#!/usr/bin/env python3
"""Build CIVITAS KP deliverable JSONs from parsed wikitext tables fetched on 2026-12-21.

Inputs (fetched in this session):
  /tmp/kp_research/na_rows.json      - NA constituency rows (2024 Pakistani general election page)
  /tmp/kp_research/pk_rows.json      - PK constituency rows (2024 Khyber Pakhtunkhwa provincial election page)
  /tmp/kp_research/cmlist_raw.txt    - List of chief ministers of Khyber Pakhtunkhwa (raw wikitext)
  /tmp/kp_research/gov_raw.txt       - Governor of Khyber Pakhtunkhwa (raw wikitext)

Outputs:
  /home/z/my-project/public/data/research/kp_2024_na_results.json
  /home/z/my-project/public/data/research/kp_2024_pk_results.json
  /home/z/my-project/public/data/research/kp_officeholders.json
"""
import json, re, sys

sys.path.insert(0, '/home/z/my-project/scripts')
from parse_tables import split_cells, clean, is_style_cell

RETRIEVED = "2026-12-21"
OUTDIR = '/home/z/my-project/public/data/research'

URL_NA_MAIN = "https://en.wikipedia.org/wiki/2024_Pakistani_general_election"
URL_NA8 = "https://en.wikipedia.org/wiki/NA-8_Bajaur"
URL_PK = "https://en.wikipedia.org/wiki/2024_Khyber_Pakhtunkhwa_provincial_election"
URL_CM_MAIN = "https://en.wikipedia.org/wiki/Chief_Minister_of_Khyber_Pakhtunkhwa"
URL_CM_LIST = "https://en.wikipedia.org/wiki/List_of_chief_ministers_of_Khyber_Pakhtunkhwa"
URL_GOV = "https://en.wikipedia.org/wiki/Governor_of_Khyber_Pakhtunkhwa"

MONTHS = {'January': 1, 'February': 2, 'March': 3, 'April': 4, 'May': 5, 'June': 6,
          'July': 7, 'August': 8, 'September': 9, 'October': 10, 'November': 11, 'December': 12}

def to_iso(s):
    s = s.strip().rstrip('.')
    s = re.sub(r'<ref[^>]*>.*?</ref>', '', s, flags=re.S)
    s = re.sub(r'<[^>]+>', '', s).strip()
    if not s or re.match(r'(?i)incumbent|present', s):
        return None
    m = re.match(r'(\w+)\s+(\d{1,2}),?\s+(\d{4})$', s)  # March 1, 1972
    if m and m.group(1) in MONTHS:
        return f"{m.group(3)}-{MONTHS[m.group(1)]:02d}-{int(m.group(2)):02d}"
    m = re.match(r'(\d{1,2})\s+(\w+),?\s+(\d{4})$', s)  # 15 August 1947
    if m and m.group(2) in MONTHS:
        return f"{m.group(3)}-{MONTHS[m.group(2)]:02d}-{int(m.group(1)):02d}"
    return 'UNKNOWN:' + s

def clean_with_dts(cell):
    """clean() but convert {{dts|date}} to date text instead of dropping it."""
    c = cell.strip()
    c = re.sub(r'<ref[^>]*/>', '', c)
    c = re.sub(r'<ref[^>]*>.*?</ref>', '', c, flags=re.S)
    c = re.sub(r'\{\{dts\|(.*?)\}\}', r'\1', c)
    c = re.sub(r'\{\{small\|(.*?)\}\}', r' \1', c)   # keep (caretaker) etc.
    c = re.sub(r'\[\[([^|\]]*)\|([^\]]*)\]\]', r'\2', c)
    c = re.sub(r'\[\[([^\]|]*)\]\]', r'\1', c)
    c = re.sub(r'\{\{[^{}]*\}\}', '', c)
    c = c.replace("'''", '').replace("''", '')
    c = re.sub(r'<br\s*/?>', ' ', c)
    c = re.sub(r'<[^>]+>', '', c)
    c = re.sub(r'\s+', ' ', c).strip()
    return c

def parse_pipe_table(raw_text, first_line_re=None):
    """Yield rows (lists of raw line contents) from a wikitext table block.
    Lines starting with '!' (header/label cells) are normalized to '|' so they split like data cells.
    """
    rows, current = [], None
    for ln in raw_text.split('\n'):
        if re.match(r'^\|\-', ln):
            if current is not None:
                rows.append(current)
            current = []
        elif re.match(r'^\{\|', ln) or re.match(r'^\|\}', ln):
            continue
        else:
            if current is not None and ln.strip():
                if ln.startswith('!'):
                    ln = '|' + ln[1:]
                current.append(ln)
    if current:
        rows.append(current)
    return rows

def cells_of(row_lines, keep_dts=False):
    cfn = clean_with_dts if keep_dts else clean
    raw_cells = split_cells('\n'.join(row_lines))
    out = []
    for rc in raw_cells:
        if '[[File:' in rc or '[[Image:' in rc:
            continue  # portrait/image cells
        v = cfn(rc)
        if is_style_cell(v):
            continue
        out.append(v)
    return out

DATE_RE = re.compile(r'^\w+ \d{1,2},? \d{4}$')

# ---------------------------------------------------------------- CM list ----
def parse_cm():
    raw = open('/tmp/kp_research/cmlist_raw.txt', encoding='utf-8').read()
    m = re.search(r'\{\|class="wikitable sortable".*?\n\|\}', raw, re.S)
    table = m.group(0)
    INTERVALS = ["Governor's rule and military administration", "Governor's rule",
                 'Office abolished', 'Office vacant under martial-law administration',
                 'Martial-law administration']
    out = []
    for row_lines in parse_pipe_table(table):
        cells = cells_of(row_lines, keep_dts=True)
        if not cells:
            continue
        joined = ' | '.join(cells)
        if re.search(r'Term of office|Time in office|Portrait|Took office', joined):
            continue  # header rows
        dates = [c for c in cells if DATE_RE.match(c)]
        interval = next((p for p in INTERVALS if p in joined and 'caretaker' not in joined.lower()), None)
        if interval:
            label = next((c for c in cells if interval in c and not DATE_RE.match(c)), interval)
            out.append({'type': 'interval', 'name': None, 'party': None,
                        'termStart': to_iso(dates[0]) if dates else None,
                        'termEnd': to_iso(dates[1]) if len(dates) > 1 else None,
                        'note': label + ' (no chief minister; interval row as printed in list table)',
                        'source': URL_CM_LIST})
            continue
        # person rows: [tenureNo, name, party, start, end, ...]
        ten_no = cells[0] if not DATE_RE.match(cells[0]) else None
        name_cell = cells[1]
        typ, note = 'substantive', None
        nm = name_cell
        if '(caretaker)' in nm:
            typ = 'caretaker'
            nm = nm.replace('(caretaker)', '').strip()
        for tag in ('(first tenure)', '(second tenure)'):
            if tag in nm:
                note = tag.strip('()')
                nm = nm.replace(tag, '').strip()
        party = cells[2] if len(cells) > 2 and not DATE_RE.match(cells[2]) else None
        out.append({'type': typ, 'tenureNo': ten_no, 'name': nm, 'party': party,
                    'termStart': to_iso(dates[0]) if dates else None,
                    'termEnd': to_iso(dates[1]) if len(dates) > 1 else None,
                    'note': note, 'source': URL_CM_LIST})
    return out

# ------------------------------------------------------------- Governors ----
def parse_gov():
    raw = open('/tmp/kp_research/gov_raw.txt', encoding='utf-8').read()
    m = re.search(r'==List of governors==.*?(\{\| class="wikitable".*?\n\|\})', raw, re.S)
    table = m.group(1)
    out = []
    for row_lines in parse_pipe_table(table):
        cells = cells_of(row_lines, keep_dts=False)
        if not cells:
            continue
        joined = ' | '.join(cells)
        if 'Took office' in joined or 'Affiliation' in joined:
            continue  # header
        if re.search(r'Provinces merged to form West Pakistan', joined):
            dates = re.search(r'\((.*?)\)', joined)
            d1, d2 = None, None
            if dates:
                parts = [p.strip() for p in dates.group(1).split('–')]
                d1, d2 = to_iso(parts[0]), to_iso(parts[1])
            out.append({'type': 'interval', 'name': None, 'party': None,
                        'termStart': d1, 'termEnd': d2,
                        'note': joined + ' (no governor; interval row in list table)',
                        'source': URL_GOV})
            continue
        # person row: [no, name, start, end, affiliation, termlength]
        dates = [c for c in cells if re.match(r'^\d{1,2} \w+,? \d{4}$', c)]
        no = cells[0]
        name = cells[1]
        # party: cell after end date (last date cell) index
        idx = cells.index(dates[-1]) if dates else 4
        party = cells[idx + 1] if idx + 1 < len(cells) else None
        if party and re.match(r'(?i)^incumbent', party):
            party = cells[idx + 2] if idx + 2 < len(cells) else None
        term_end = to_iso(dates[1]) if len(dates) > 1 else None
        note = None
        if party and 'Governor Rule' in party:
            note = 'Affiliation cell as printed: "%s"' % party
            party = party.split('Governor Rule')[0].strip()
        out.append({'type': 'substantive', 'termNo': no, 'name': name, 'party': party,
                    'termStart': to_iso(dates[0]) if dates else None,
                    'termEnd': term_end, 'note': note, 'source': URL_GOV})
    return out

# ---------------------------------------------------------------- build ----
cm_rows = parse_cm()
gov_rows = parse_gov()

# manual documented rows (from fetched page infoboxes; flagged)
cm_rows.append({
    'type': 'interval', 'name': None, 'party': None,
    'termStart': '2026-10-11', 'termEnd': None,
    'note': "Infobox of the CM list page states incumbent = 'Governor's rule', incumbent_since 11 October 2026 (after Sohail Afridi's listed term end of 11 October 2026). Conflicting claim on Chief_Minister_of_Khyber_Pakhtunkhwa page lists Pir Sabir Shah as incumbent since 10 December 2026 - unresolved conflict between fetched pages.",
    'source': URL_CM_LIST})
cm_rows.append({
    'type': 'conflicting-claim', 'name': 'Pir Sabir Shah', 'party': None,
    'termStart': '2026-12-10', 'termEnd': None,
    'note': "Infobox of 'Chief Minister of Khyber Pakhtunkhwa' page (fetched 2026-12-21) lists incumbent = Pir Sabir Shah, incumbent_since 10 December 2026. CONFLICTS with the 'List of chief ministers of Khyber Pakhtunkhwa' page infobox (incumbent = Governor's rule since 11 October 2026). Recorded as a documented claim; not corroborated by the CM list table; treat as unverified.",
    'source': URL_CM_MAIN})

gov_rows.append({
    'type': 'note', 'name': 'Faisal Karim Kundi (infobox date variant)', 'party': None,
    'termStart': '2024-05-04', 'termEnd': None,
    'note': "Governor page infobox lists incumbent Faisal Karim Kundi, incumbent_since 4 May 2024, while the list table row 34 lists took office 5 May 2024 - date discrepancy recorded as found. Infobox also confirms incumbency (term end null).",
    'source': URL_GOV})

# row-level conflict annotations (from the fetched pages themselves)
for r in cm_rows:
    if r.get('name') == 'Imran Ahmed Khan Niazi':
        r['note'] = ("Name as printed on the CM list page; the reference cited in the same row is titled "
                     "'Justice Tariq Parvez named as K-P interim chief minister' (The Express Tribune, 15 Mar 2013) - "
                     "internal contradiction on the source page; recorded as printed, flagged as unverified/conflicting.")
    if r.get('name') == 'Mufti Mahmud':
        r['note'] = "Era name as documented: province was North-West Frontier Province (NWFP) at this time."
for r in gov_rows:
    if r.get('termNo') == '10':
        r['note'] = "Table lists took office 29 Apr 1972, overlapping predecessor Hayat Sherpao's listed left-office date of 30 Apr 1972 (as printed on page)."
    if r.get('termNo') == '34':
        r['note'] = (r['note'] or '') + (' ' if r.get('note') else '') + (
            "Infobox of same page lists incumbent since 4 May 2024 vs table took-office 5 May 2024; "
            "affiliation cell also carries 'Governor Rule (October 11 - Present)' (2026).")

# ---- NA deliverable ----
na_src = json.load(open('/tmp/kp_research/na_rows.json'))
kp_na = [r for r in na_src if r['code'].startswith('NA-') and 1 <= int(r['code'].split('-')[1]) <= 45]
kp_na.sort(key=lambda r: int(r['code'].split('-')[1]))

NA_NOTES = {
    'NA-8': ("General election in this constituency (scheduled 8 Feb 2024) was postponed after the assassination of independent candidate Rehan Zeb Khan; "
             "a by-election was held 21 Apr 2024 won by Mubarak Zeb Khan as an Independent with 74,008 votes (documented on NA-8 Bajaur page). "
             "The main page's results-by-province summary table counted this seat as 'Postponed' while its own constituency table lists this result - internal inconsistency on source page. "
             "NA-8 Bajaur infobox lists the sitting member's party as ANP (later affiliation); at the by-election he ran as Independent."),
    'NA-43': ("Re-polling was ordered in six polling stations of this constituency, held 17 Feb 2024, after election materials were destroyed (documented on the same source page)."),
    'NA-37': ("Winner party printed as 'MWM' (link target on page: Majlis Wahdat-e-Muslimeen)."),
    'NA-34': ("Runner-up party printed as 'Pakistan Tehreek-e-Insaf Parliamentarians'."),
    'NA-13': ("Runner-up name printed as 'Muhanmad Yousuf' on source page (spelling preserved as found)."),
}

def int_or_null(s):
    s = s.replace(',', '').strip()
    m = re.search(r'^-?\d+$', s)
    return int(s) if m else None

na_rows_out = []
for r in kp_na:
    c = r['cells']  # [code, name, winner, party, votes, pct, runnerUp, ruParty, ruVotes, ruPct, margin, turnout]
    code = c[0]
    na_rows_out.append({
        'constituency': code,
        'constituencyName': c[1],
        'district': r['district'],
        'winner': c[2],
        'winnerParty': c[3],
        'winnerVotes': int_or_null(c[4]),
        'winnerVotesPct': c[5],
        'runnerUp': c[6],
        'runnerUpParty': c[7],
        'runnerUpVotes': int_or_null(c[8]),
        'runnerUpVotesPct': c[9],
        'margin': int_or_null(c[10]),
        'turnout': c[11],
        'notes': NA_NOTES.get(code),
        'source': URL_NA_MAIN,
        'retrieved': RETRIEVED,
    })

from collections import Counter
na_tally = Counter(r['winnerParty'] for r in na_rows_out)
na_party_totals = [{'party': p, 'seats': n} for p, n in na_tally.most_common()]

na_doc = {
    'meta': {
        'title': 'KP National Assembly constituencies 2024 general election — winners',
        'retrieved': RETRIEVED,
        'policy': 'Real winners only. null when not found - never invented. Every row sourced. '
                  'Affiliations recorded exactly as printed on the fetched source page. '
                  'PTI-labelled winners contested as PTI-backed independent candidates because the PTI lost its electoral symbol '
                  '(documented on the fetched pages); the source table prints their affiliation as "PTI". '
                  'Extra fields (constituencyName, winnerVotesPct, runnerUpVotesPct, margin) preserve all documented columns of the source table.',
        'sources': [
            {'name': 'Wikipedia: 2024 Pakistani general election (Results by constituency table; the page "2024 Pakistani general election in Khyber Pakhtunkhwa" does not exist - HTTP 404 on fetch attempt)',
             'url': URL_NA_MAIN, 'retrieved': RETRIEVED},
            {'name': 'Wikipedia: NA-8 Bajaur (by-election detail for the postponed NA-8 general seat)',
             'url': URL_NA8, 'retrieved': RETRIEVED},
        ],
        'conflictNotes': [
            "Main page results-by-province summary table for KP reads: PTI 37, PML(N) 3, PPP 1, MQM-P 0, JUI(F) 2, PML(Q) 0, IND 0, Others 1, Postponed 1 (sum 45). "
            "The same page's per-constituency table yields: PTI 37, PML(N) 3, PPP 1, JUI(F) 2, MWM 1, Ind. 1 (NA-8 by-election). The 'Postponed 1' in the summary appears to be a pre-by-election snapshot; the constituency table (used here) carries the 21 Apr 2024 NA-8 by-election result. 'Others 1' corresponds to MWM (NA-37).",
            "Main page lead states: 'In the final election results, independent candidates ended up winning 103 general seats including 93 backed by the PTI ... Independent candidates backed by the PTI won the most number of seats in Khyber Pakhtunkhwa.'",
        ],
    },
    'rows': na_rows_out,
    'partyTotals': na_party_totals,
}

# ---- PK deliverable ----
pk_src = json.load(open('/tmp/kp_research/pk_rows.json'))
pk_src.sort(key=lambda r: int(r['code'].split('-')[1]))

PK_NOTES = {
    'PK-22': ("General election postponed (independent candidate Rehan Zeb Khan assassinated by ISIS-K) per page footnote. "
              "Footnote continues: 'Mubarak Zeb, an independent candidate won the subsequent by-election but then vacated the seat. The ANP won the subsequent by-election.' "
              "Row documents the by-election result (winner ANP). By-elections for PK-22 and PK-91 were held 21 Apr 2024 (page Schedule section). "
              "Turnout printed as '2.91' on the page. Runner-up party printed 'BPP' (link target: Barabri Party Pakistan)."),
    'PK-91': ("General election postponed as ANP candidate Asmatullah Khattak died of a heart attack on 30 Jan 2024 (page footnote); by-election held 21 Apr 2024 (page Schedule section). "
              "Row documents the by-election result. Turnout printed as '24' on the page (ambiguous formatting preserved as found)."),
    'PK-40': ("Winner printed 'Shahjahan Yousuf'; PK-40 Mansehra-V constituency-page infobox (fetched) lists member 'Sardar Shahjahan Yousaf' (PML(N)) - spelling variants preserved as found."),
    'PK-33': ("Winner name printed as wiki link display 'Muhammad Riaz (Pakistani politician)'."),
}

pk_rows_out = []
for r in pk_src:
    c = r['cells']  # [code, name, winner, party, votes, pct, ru, ruParty, ruVotes, ruPct, margin, turnout]
    pk_rows_out.append({
        'constituency': c[0],
        'constituencyName': c[1],
        'district': r['district'],
        'winner': c[2],
        'winnerParty': c[3],
        'winnerVotes': int_or_null(c[4]),
        'winnerVotesPct': c[5],
        'runnerUp': c[6],
        'runnerUpParty': c[7],
        'runnerUpVotes': int_or_null(c[8]),
        'runnerUpVotesPct': c[9],
        'margin': int_or_null(c[10]),
        'turnout': c[11],
        'notes': PK_NOTES.get(c[0]),
        'source': URL_PK,
        'retrieved': RETRIEVED,
    })

pk_tally = Counter(r['winnerParty'] for r in pk_rows_out)
pk_tally_list = [{'party': p, 'seats': n} for p, n in pk_tally.most_common()]

# Party totals from the page's "Election results" template (sourced on page to ECP + Gallup):
pk_party_totals = [
    {'party': 'PTI', 'seats': 87, 'votes': 3160946, 'voteShare': '38.44',
     'seatsInclReserved': 91, 'independentsJoined': 4,
     'note': 'PTI could not contest under its own symbol; general seats won by PTI-backed independents (page footnote: "Contesting as independent candidates in all constituencies").'},
    {'party': 'JUI(F)', 'seats': 7, 'votes': 1269230, 'voteShare': '15.44', 'seatsInclReserved': 9, 'independentsJoined': 0},
    {'party': 'ANP', 'seats': 1, 'votes': 695738, 'voteShare': '8.46', 'seatsInclReserved': 2, 'independentsJoined': 0},
    {'party': 'JI (JIP)', 'seats': 0, 'votes': 436383, 'voteShare': '5.31', 'seatsInclReserved': 0, 'independentsJoined': 0},
    {'party': 'PMLN', 'seats': 5, 'votes': 625515, 'voteShare': '7.61', 'seatsInclReserved': 9, 'independentsJoined': 2},
    {'party': 'PPP', 'seats': 4, 'votes': 510982, 'voteShare': '6.21', 'seatsInclReserved': 5, 'independentsJoined': 0},
    {'party': 'PTI-P', 'seats': 2, 'votes': 319026, 'voteShare': '3.88', 'seatsInclReserved': 2, 'independentsJoined': 0},
    {'party': 'IPP', 'seats': 0, 'votes': 1205007, 'voteShare': '14.65', 'seatsInclReserved': 0, 'independentsJoined': 0},
    {'party': 'TLP', 'seats': 0, 'votes': None, 'voteShare': None,
     'note': "Votes field malformed on page ('12558,26789') - recorded as null; 0 seats."},
]

pk_doc = {
    'meta': {
        'title': 'KP Provincial Assembly 2024 election — available documented results',
        'retrieved': RETRIEVED,
        'policy': 'Per-PK-constituency winners only where documented on the fetched page; null when not found - never invented. '
                  'The fetched provincial-election page documents a full per-constituency table (PK-1..PK-115), so all 115 rows are included. '
                  'PK-22 and PK-91 rows document 21 Apr 2024 by-elections (general elections there were postponed). '
                  'Affiliations printed as on page; PTI-labelled winners were PTI-backed independents (PTI stripped of electoral symbol, documented on page). '
                  'partyTotals use the page "Election results" template (sourced there to ECP elections.gov.pk and Gallup); seats = general seats. '
                  'An independent tally of the per-constituency table is stored in meta.tallyFromConstituencyTable for cross-checking.',
        'sources': [
            {'name': 'Wikipedia: 2024 Khyber Pakhtunkhwa provincial election (Results by constituency table; Result by party / Election results template; footnotes for PK-22 and PK-91)',
             'url': URL_PK, 'retrieved': RETRIEVED},
            {'name': 'ECP https://www.elections.gov.pk/kp-assembly - cited as source on the fetched page but NOT fetched directly (ecp.gov.pk returned HTTP 500 in this session)',
             'url': 'https://www.elections.gov.pk/kp-assembly', 'retrieved': None},
        ],
        'assemblyStructure': '145 seats: 115 general FPTP seats, 26 women reserved, 8 non-Muslim reserved (documented on fetched page, Electoral system section).',
        'tallyFromConstituencyTable': {'tally': dict(pk_tally), 'total': len(pk_rows_out),
            'note': 'Tally of winner-party labels in the per-constituency table, including the two 21 Apr 2024 by-election rows (PK-22 ANP, PK-91 PTI). '
                    'Differs from the Election results template (PTI 87 + 4 independents joined = 91; ANP 1) primarily by by-election timing and classification of PTI-backed independents - unresolved discrepancy, recorded not resolved.'},
        'conflictNotes': [
            "Same page 'Result by party' seat bar graphic reads: PTI 58, JUI(F) 9, PML(N) 9, PPP 5, PTI(P) 2, ANP 2, IND 31 (sums to 116 of 115 general seats) - internally inconsistent with both the Election results template and the constituency table; recorded as a contradiction found on the page.",
            "Dawn report cited on the main 2024 election page: of MPAs sworn in on 28 Feb 2024, 87 were PTI-backed SIC lawmakers, 9 JUI-F, 8 PML-N, 5 PPP, 2 PTI-Parliamentarians, 4 independents (sums to 115).",
            "Election results template vote counts for PTI (3,160,946), IPP (1,205,007) etc. carry no per-candidate breakdown on the fetched page; TLP votes cell malformed ('12558,26789').",
        ],
    },
    'partyTotals': pk_party_totals,
    'rows': pk_rows_out,
}

# ---- Officeholders deliverable ----
off_doc = {
    'meta': {
        'title': 'KP political officeholders 1970-2026',
        'retrieved': RETRIEVED,
        'policy': 'Full registers as documented on the fetched Wikipedia list pages, including pre-1970 NWFP-era entries shown on those pages, '
                  'caretakers and interval rows (Governor\'s rule / martial law / office abolished). Names spelled exactly as printed (incl. era names NWFP). '
                  'Documented conflicts are preserved and flagged, never silently resolved. Dates normalized to ISO where the page gave a complete date; "UNKNOWN:" prefix marks unparseable dates.',
        'sources': [
            {'name': 'Wikipedia: List of chief ministers of Khyber Pakhtunkhwa', 'url': URL_CM_LIST, 'retrieved': RETRIEVED},
            {'name': 'Wikipedia: Chief Minister of Khyber Pakhtunkhwa', 'url': URL_CM_MAIN, 'retrieved': RETRIEVED},
            {'name': 'Wikipedia: Governor of Khyber Pakhtunkhwa', 'url': URL_GOV, 'retrieved': RETRIEVED},
        ],
        'conflictNotes': [
            "2013 caretaker CM: list page prints 'Imran Ahmed Khan Niazi (caretaker)' (20 Mar - 31 May 2013) but the reference cited in the same row is titled 'Justice Tariq Parvez named as K-P interim chief minister' - internal contradiction on the source page, preserved as printed and flagged.",
            "Current KP executive (as of fetch date 2026-12-21): CM list page infobox says incumbent = 'Governor's rule' since 11 Oct 2026; Chief Minister of KP page infobox says incumbent = Pir Sabir Shah since 10 Dec 2026; Governor page row 34 affiliation cell says 'Governor Rule (October 11 - Present)'. Conflict preserved.",
            "Governor Faisal Karim Kundi took office: 5 May 2024 (list table) vs 4 May 2024 (page infobox). Both recorded.",
            "Governor table lists Arbab Sikandar Khan took office 29 Apr 1972 while predecessor Hayat Sherpao's left-office is listed 30 Apr 1972 - overlap preserved as printed.",
        ],
    },
    'chiefMinisters': cm_rows,
    'governors': gov_rows,
}

import os
os.makedirs(OUTDIR, exist_ok=True)
for name, doc in [('kp_2024_na_results.json', na_doc),
                  ('kp_2024_pk_results.json', pk_doc),
                  ('kp_officeholders.json', off_doc)]:
    path = os.path.join(OUTDIR, name)
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(doc, f, indent=2, ensure_ascii=False)
    print('wrote', path)

print('NA rows:', len(na_rows_out), '| NA partyTotals:', na_party_totals)
print('PK rows:', len(pk_rows_out), '| PK tally:', dict(pk_tally))
print('CM entries:', len(cm_rows), '| Governor entries:', len(gov_rows))
