#!/usr/bin/env python3
"""Parse the 'Results by constituency' wikitext table from the 2024 Pakistani general election page.
Handles wikitext tables with rowspan by splitting rows on |- and cells on | respecting [[..]] and {{..}} nesting.
Outputs /tmp/kp_research/na_rows.json with all rows plus province/district tracking.
"""
import json, re, sys

RAW = open('/tmp/kp_research/na2024_main_raw.txt', encoding='utf-8').read()

# Locate the constituency table
m = re.search(r'=== Results by constituency ===.*?\{\|class="wikitable sortable static-row-numbers"', RAW, re.S)
if not m:
    print("TABLE START NOT FOUND", file=sys.stderr); sys.exit(1)
start = m.end() - len('{|class="wikitable sortable static-row-numbers"')
rest = RAW[start:]
# table ends at a line that is exactly |}
endm = re.search(r'^\|\}\s*$', rest, re.M)
table = rest[:endm.end()]

def split_cells(text):
    """Split wikitext row text on pipes, respecting [[ ]] {{ }} nesting."""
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
    """Extract display text from a wikitext cell."""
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

# Build rows: split on lines starting with |- (row separator)
rows = []
current = None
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

out_rows = []
cur_province = None
cur_district = None
for row_lines in rows:
    text = '\n'.join(row_lines)
    if any(re.match(r'^!', l) for l in row_lines):
        continue  # header
    cells_raw = split_cells(text)
    vals = [clean(c) for c in cells_raw]
    if not any(vals):
        continue
    na_i = None
    for i, v in enumerate(vals):
        if re.match(r'^NA-\d+', v):
            na_i = i; break
    if na_i is None:
        continue
    pre = vals[:na_i]
    for p in pre:
        if p in ('Khyber Pakhtunkhwa', 'Punjab', 'Sindh', 'Balochistan', 'Islamabad Capital Territory', 'Islamabad'):
            cur_province = p
        elif p and not re.match(r'^NA-\d+', p):
            cur_district = p
    na_no = re.match(r'^(NA-\d+)', vals[na_i]).group(1)
    rest = vals[na_i+1:]
    out_rows.append({
        'province': cur_province,
        'district': cur_district,
        'na_no': na_no,
        'rest': rest,
    })

json.dump(out_rows, open('/tmp/kp_research/na_rows.json', 'w'), indent=1)
print("parsed rows:", len(out_rows))
kp = [r for r in out_rows if r['province'] == 'Khyber Pakhtunkhwa']
print("KP rows:", len(kp))
for r in kp:
    print(r['na_no'], '|', r['district'], '|', r['rest'])
