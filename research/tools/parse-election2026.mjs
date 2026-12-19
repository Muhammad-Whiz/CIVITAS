#!/usr/bin/env node
// Parse by-constituency tables from 2026 AJK election wikitext (Phases I/II/III).
import fs from 'fs';

const raw = JSON.parse(fs.readFileSync('/home/z/my-project/research/wikitext/election_2026.json', 'utf8'));
const w = raw.parse.wikitext['*'];

const sec = w.indexOf('=== By constituency ===');
const endSec = w.indexOf('\n=== ', sec + 5);
const region = endSec > -1 ? w.slice(sec, endSec) : w.slice(sec);
const phaseSplit = region.split(/====\s*(Phase [IV]+[^=]*)\s*====/);

const results = []; // {phase, constituency, seatName, district, winner:{name,party}|null, status}
const phases = [];

for (let i = 1; i < phaseSplit.length; i += 2) {
  const phaseName = phaseSplit[i].trim();
  const body = phaseSplit[i + 1];
  const t0 = body.indexOf('{|');
  const t1 = body.indexOf('|}', t0);
  const table = body.slice(t0, t1);
  const rows = table.split(/^\|-.*$/m).slice(1);
  let currentDistrict = null;
  let added = 0;
  for (const row of rows) {
    const dm = row.match(/!\s*rowspan="\d+"\s*\|\s*\[\[([^\]|]+)\|([^\]]+)\]\]/);
    if (dm) currentDistrict = dm[2].trim();
    const cm = row.match(/!\s*\[\[(LA-\d+)\s+([^|\]]+)\|LA-\d+\]\]/);
    if (!cm) continue;
    const id = cm[1], seatName = cm[2].trim();
    const lines = row.split('\n').map(l => l.trim()).filter(Boolean);
    const ci = lines.findIndex(l => l.startsWith('!') && l.includes(id));
    if (ci < 0) continue;
    const rest = lines.slice(ci + 1);
    const postponed = /Elections postponed/i.test(row);
    let cand = null, party = null;
    if (!postponed) {
      for (const l of rest) {
        if (/^!\s*(rowspan|data-sort|colspan)/.test(l)) continue;
        if (l.startsWith('!') || l.startsWith('|')) { cand = l.replace(/^[!|]\s*/, ''); break; }
      }
      const pi = rest.findIndex(l => /\[\[[^|\]]+\|[^<]*<span/.test(l));
      if (pi > -1) {
        const pm = rest[pi].match(/\[\[([^|\]]+)\|/);
        if (pm) party = pm[1].trim();
      }
    }
    const isPostponed = postponed || !cand || !party;
    results.push({
      phase: phaseName,
      constituency: id,
      seatName,
      district: currentDistrict,
      status: isPostponed ? 'postponed' : 'decided',
      winner: isPostponed ? null : { name: cand, party },
    });
    added++;
  }
  phases.push({ phase: phaseName, rows: added });
}

console.log('phases:', JSON.stringify(phases));
const out = results.map(r => ({
  constituency: r.constituency,
  seatName: r.seatName,
  phase: r.phase,
  district: r.district,
  status: r.status,
  winner: r.winner ? {
    name: r.winner.name
      .replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, '$1')
      .replace(/''+/g, '').replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, '').replace(/<ref[^>]*\/>/g, '')
      .replace(/\s+/g, ' ').trim(),
    party: r.winner.party
      .replace(/''+/g, '').replace(/\s+/g, ' ').trim(),
  } : null,
}));
fs.writeFileSync('/home/z/my-project/research/wikitext/election2026_constituencies_raw.json', JSON.stringify(out, null, 1));
for (const r of out) console.log([r.constituency, r.seatName, r.district, r.status, r.winner ? r.winner.name + ' | ' + r.winner.party : 'POSTPONED'].join('  ::  '));
console.error(`parsed ${out.length} rows`);
