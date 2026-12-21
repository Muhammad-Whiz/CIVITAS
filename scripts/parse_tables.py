#!/usr/bin/env python3
"""Parse wikitext 'Results by constituency' tables (NA 2024 main page + KP provincial 2024 page).
Outputs /tmp/kp_research/na_rows.json and /tmp/kp_research/pk_rows.json with cleaned cells.
"""
import json, re, sys

def split_cells(text):
    cells, depth_wik, depth_tpl, cur = [], 0, 0, []
    i = 0
    while i < len(text):
        two = text[i:i+2]
        if two == '[[':
            depth_wik += 1; cur.append(two); i += 2; continue
        if two == ']]' and depth_wik > 0:
            depth_wik -= 1; cur.append(two); i += 2; continue
        if two == '{{':
            depth_tpl += 1; cur.append(two); i += 2; continue
        if two == '}}' and depth_tpl > 0:
            depth_tpl -= 1; cur.append(two); i += 2; continue
        ch = text[i]
        if ch == '|' and depth_wik == 0 and depth_tpl == 0:
            cells.append(''.join(cur)); cur = []
        else:
            cur.append(ch)
        i += 1
    cells.append(''.join(cur))
    return cells

def clean(cell):
    c = cell.strip()
    c = re.sub(r'<ref[^>]*/>', '', c)
    c = re.sub(r'<ref[^>]*>.*?</ref>', '', c, flags=re.S)
    c = re.sub(r'\[\[([^|\]]*)\|([^\]]*)\]\]', r'\2', c)
    c = re.sub(r'\[\[([^\]|]*)\]\]', r'\1', c)
    c = re.sub(r'\{\{[^{}]*\}\}', '', c)
    c = c.replace("'''", '').replace("''", '')
    c = re.sub(r'<br\s*/?>', ' ', c)
    c = re.sub(r'<[^>]+>', '', c)
    c = re.sub(r'\s+', ' ', c).strip()
    return c

def is_style_cell(c):
    return (c == '' or re.match(r'^(style|bgcolor|class|colspan|rowspan|width|background)\s*=', c)
            or re.match(r'^background:', c))

def extract_table(raw, header_regex):
    m = re.search(header_regex, raw, re.S)
    if not m:
        raise RuntimeError('table start not found: %s' % header_regex)
    tm = re.search(r'\{\|', raw[m.end():])
    start = m.end() + tm.start()
    rest = raw[start:]
    endm = re.search(r'^\|\}\s*$', rest, re.M)
    return rest[:endm.end()]

def parse_rows(table):
    rows, current = [], None
    for ln in table.split('\n'):
        if re.match(r'^\|\-', ln):
            if current is not None:
                rows.append(current)
            current = []
        elif re.match(r'^\{\|', ln) or re.match(r'^\|\}', ln):
            continue
        else:
            if current is not None and ln.strip():
                current.append(ln)
    if current:
        rows.append(current)
    return rows

def parse_constituency_table(raw, header_regex, const_pattern):
    """const_pattern: regex matching constituency code at start of cell, e.g. ^NA-\d+ or ^PK-\d+"""
    table = extract_table(raw, header_regex)
    out, cur_district = [], None
    for row_lines in parse_rows(table):
        if any(re.match(r'^!', l) for l in row_lines):
            continue
        vals = [clean(c) for c in split_cells('\n'.join(row_lines))]
        if not any(vals):
            continue
        ci = None
        for i, v in enumerate(vals):
            if re.match(const_pattern, v):
                ci = i; break
        if ci is None:
            continue
        for p in vals[:ci]:
            if p and not is_style_cell(p):
                cur_district = p  # last non-style cell before code is the district (rowspan'd)
        out.append({
            'district': cur_district,
            'code': re.match(const_pattern, vals[ci]).group(0),
            'cells': [v for v in vals[ci:] if not is_style_cell(v)],
        })
    return out

NA_RAW = open('/tmp/kp_research/na2024_main_raw.txt', encoding='utf-8').read()
PK_RAW = open('/tmp/kp_research/pk2024_raw.txt', encoding='utf-8').read()

na_rows = parse_constituency_table(
    NA_RAW,
    r'=== Results by constituency ===\s*\n',
    r'^NA-\d+')
json.dump(na_rows, open('/tmp/kp_research/na_rows.json', 'w'), indent=1)
print('NA rows:', len(na_rows))

pk_rows = parse_constituency_table(
    PK_RAW,
    r'=== Results by constituency\{\{Static row numbers\}\} ===\s*\n',
    r'^PK-\d+')
json.dump(pk_rows, open('/tmp/kp_research/pk_rows.json', 'w'), indent=1)
print('PK rows:', len(pk_rows))
for r in pk_rows:
    print(r['code'], '|', r['district'], '|', r['cells'])
