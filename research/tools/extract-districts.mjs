#!/usr/bin/env node
// Extract infobox + tehsil info from each AJK district page wikitext.
import fs from 'fs';

const files = {
  Muzaffarabad: 'dist_muzaffarabad.json',
  Neelum: 'dist_neelum.json',
  'Hattian Bala': 'dist_hattian.json',
  Bagh: 'dist_bagh.json',
  Haveli: 'dist_haveli.json',
  Poonch: 'dist_poonch.json',
  Sudhnoti: 'dist_sudhnoti.json',
  Kotli: 'dist_kotli.json',
  Mirpur: 'dist_mirpur.json',
  Bhimber: 'dist_bhimber.json',
};

const dir = '/home/z/my-project/research/wikitext/';

function infoboxField(w, keys) {
  // find infobox block
  const start = w.indexOf('{{Infobox');
  if (start < 0) return null;
  let depth = 0, end = start;
  for (let i = start; i < w.length - 1; i++) {
    if (w[i] === '{' && w[i + 1] === '{') { depth++; i++; }
    else if (w[i] === '}' && w[i + 1] === '}') { depth--; i++; if (depth === 0) { end = i; break; } }
  }
  const block = w.slice(start, end);
  for (const key of keys) {
    const re = new RegExp(`\\|\\s*${key}\\s*=\\s*([^\\n]*)`, 'i');
    const m = block.match(re);
    if (m && m[1].trim()) return m[1].trim();
  }
  return null;
}

function clean(x) {
  if (!x) return null;
  return x.replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, '$1')
    .replace(/{{[^}]*}}/g, '').replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, '')
    .replace(/<ref[^>]*\/>/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

for (const [name, file] of Object.entries(files)) {
  const raw = JSON.parse(fs.readFileSync(dir + file, 'utf8'));
  const w = raw.parse.wikitext['*'];
  const res = {
    pageTitle: raw.parse.title,
    division: clean(infoboxField(w, ['subdivision_name2'])),
    seatType: clean(infoboxField(w, ['seat_type', 'seat_type1'])),
    seat: clean(infoboxField(w, ['seat', 'seat1'])),
    tehsilCountField: clean(infoboxField(w, ['custom_data_sec1'])),
  };
  // tehsil heading sections
  const heads = [...w.matchAll(/^(={2,3})\s*([^=]*[Tt]ehsil[^=]*|[Aa]dministrative divisions|[Ss]ub-?divisions)\s*\1\s*$/gm)];
  res.tehsilSections = heads.map(h => {
    const start = h.index;
    const next = w.slice(start).slice(h[0].length);
    const nextHead = next.search(/^={2}[^=]/m);
    const body = nextHead > -1 ? next.slice(0, nextHead) : next.slice(0, 2500);
    const bullets = [...body.matchAll(/^\*\s*(.+)$/gm)].map(b => clean(b[1])).filter(x => /tehsil/i.test(x));
    const prose = clean(body.slice(0, 900));
    return { heading: h[2], bullets, prosePreview: prose };
  });
  console.log('='.repeat(70));
  console.log(JSON.stringify(res, null, 1));
}
