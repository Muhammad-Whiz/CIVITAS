// TEMP research script (will be removed): extract 2002/2008 member-table rows + election boxes
// from Wikipedia constituency pages cached in research/cache/na_history/
import fs from 'fs';
import path from 'path';

const DIR = '/home/z/my-project/research/cache/na_history';

function stripRefs(s) {
  let o = s.replace(/<ref[^>]*\/>/g, '');
  o = o.replace(/<ref[\s\S]*?<\/ref>/g, '');
  o = o.replace(/<ref[^>]*>/g, '');
  o = o.replace(/<!--[\s\S]*?-->/g, '');
  return o;
}

function extractTemplate(s, i) {
  let depth = 0, j = i;
  while (j < s.length - 1) {
    if (s[j] === '{' && s[j + 1] === '{') { depth += 2; j += 2; continue; }
    if (s[j] === '}' && s[j + 1] === '}') { depth -= 2; j += 2; if (depth <= 0) return s.slice(i, j); continue; }
    j += 1;
  }
  return s.slice(i);
}

function parseTemplate(tpl) {
  const inner = tpl.slice(2, -2);
  let depth = 0, brk = 0, parts = [], cur = '';
  for (let i = 0; i < inner.length; i++) {
    const c = inner[i];
    if (c === '[' && inner[i + 1] === '[') { brk++; cur += '[['; i++; continue; }
    if (c === ']' && inner[i + 1] === ']') { brk--; cur += ']]'; i++; continue; }
    if (c === '{') { depth++; cur += c; }
    else if (c === '}') { depth--; cur += c; }
    else if (c === '|' && depth === 0 && brk === 0) { parts.push(cur); cur = ''; }
    else cur += c;
  }
  parts.push(cur);
  const name = parts[0].trim();
  const named = {}, anon = [];
  for (const p of parts.slice(1)) {
    const eq = p.indexOf('=');
    if (eq > -1 && eq < 40) {
      const k = p.slice(0, eq).trim();
      if (/^[a-z .\-]+$/i.test(k)) { named[k.trim()] = p.slice(eq + 1).trim(); continue; }
    }
    anon.push(p.trim());
  }
  return { name, named, anon };
}

function disp(v) {
  let s = String(v == null ? '' : v);
  s = s.replace(/\[\[(File|Image):[^\]]*\]\]/gi, '');
  s = s.replace(/\{\{[^{}]*\}\}/g, '');
  s = s.replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, '$2');
  s = s.replace(/\[\[([^\]]*)\]\]/g, '$1');
  s = s.replace(/'''/g, '').replace(/''/g, '');
  s = s.replace(/<sup[\s\S]*?<\/sup>/g, '').replace(/<\/?small>/g, '');
  return s.replace(/\s+/g, ' ').trim();
}

function cleanParty(v) { return disp(v).replace(/^Image:.*$/i, '').trim(); }

const out = {};
for (const f of fs.readdirSync(DIR).sort()) {
  if (!/^NA-.*\.txt$/.test(f)) continue;
  const raw = stripRefs(fs.readFileSync(path.join(DIR, f), 'utf8'));
  const page = { file: f, seats: [], boxes: [] };

  const secRe = /={2,}\s*((?:19|20)\d{2})\s*[–—-]\s*((?:19|20)\d{2})\s*:?\s*(NA-\d+[^=\n]*?)\s*={2,}/g;
  let m;
  const marks = [];
  while ((m = secRe.exec(raw)) !== null) marks.push({ start: m.index, y1: m[1], y2: m[2], name: m[3].trim() });
  for (let i = 0; i < marks.length; i++) {
    const seg = raw.slice(marks[i].start, i + 1 < marks.length ? marks[i + 1].start : undefined);
    const rows = seg.split(/\|\-\s*\n/).slice(1);
    const seat = { oldName: marks[i].name, rows: {} };
    let carry = null;
    for (const r of rows) {
      if (!/\|/.test(r)) continue;
      const ym = r.match(/\[\[(\d{4}) Pakistani general election\|(\d{4})\]\]/) || r.match(/\|\|\s*(\d{4})\s*(?:\||\n)/);
      if (!ym) continue;
      const year = ym[1];
      if (!/^200[28]$/.test(year)) continue;
      const line = r.replace(/\n\|/g, '||');
      const cells = line.split(/\|\|/).map(c => c.replace(/^\|/, '').trim());
      let member = '', party = '';
      for (const c0 of cells) {
        const c = c0.replace(/^rowspan="?\d+"?\s*\|?\s*/i, '').trim();
        if (!c) continue;
        if (/200[28] Pakistani general election/.test(c) || /^\s*200[28]\s*$/.test(c)) continue;
        if (/^style=|^colspan|^!/.test(c)) continue;
        if (member && !party) { party = c; break; }
        if (!member) { member = c; }
      }
      member = disp(member); party = cleanParty(party);
      if (!member && carry) { member = carry.member; party = party || carry.party; }
      carry = { member, party };
      seat.rows[year] = { member, party };
    }
    if (Object.keys(seat.rows).length) page.seats.push(seat);
  }

  let idx = 0;
  while (true) {
    const bi = raw.indexOf('{{Election box begin', idx);
    if (bi === -1) break;
    const endI = raw.indexOf('{{Election box end}}', bi);
    if (endI === -1) break;
    const block = raw.slice(bi, endI);
    idx = endI + 20;
    const beginTpl = parseTemplate(extractTemplate(raw, bi));
    let title = beginTpl.named.title || '';
    if (/by[- ]election/i.test(title)) continue;
    let year = null;
    if (/2002/.test(title) && /general election|General Election/i.test(title)) year = '2002';
    if (/2008/.test(title) && /general election|General Election/i.test(title)) year = '2008';
    if (/General Election 2002/.test(title)) year = year || '2002';
    if (/General Election 2008/.test(title)) year = year || '2008';
    if (!year) continue;
    const cands = [];
    let ci = 0;
    while (true) {
      const cI = block.indexOf('{{Election box', ci);
      if (cI === -1) break;
      const tpl = parseTemplate(extractTemplate(block, cI));
      ci = cI + 14;
      if (/Election box (winning )?candidate/i.test(tpl.name)) {
        cands.push({
          n: disp(tpl.named.candidate || ''),
          p: cleanParty(tpl.named.party || ''),
          v: (tpl.named.votes || '').replace(/[',]/g, '').trim(),
          pct: (tpl.named.percentage || '').replace(/'/g, '').trim(),
          w: /winning/i.test(tpl.name) || /'''/.test(tpl.named.candidate || '')
        });
      }
    }
    page.boxes.push({ year, title: disp(title), cands });
  }
  out[f] = page;
}
fs.writeFileSync('/home/z/my-project/research/cache/na_extract_2002_2008.json', JSON.stringify(out, null, 1));
console.log('files parsed:', Object.keys(out).length);
for (const [f, p] of Object.entries(out)) {
  const seats = p.seats.map(s => `${s.oldName} [${Object.keys(s.rows).join(',')}]`).join(' ; ');
  const boxes = p.boxes.map(b => `${b.year}«${b.title}»`).join(' ; ');
  console.log(`\n## ${f}\n  SEATS: ${seats || '-'}\n  BOXES: ${boxes || '-'}`);
}
