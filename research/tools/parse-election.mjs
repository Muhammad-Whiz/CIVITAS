#!/usr/bin/env node
// Parse the "By constituency" results table from the 2021 AJK general election wikitext.
import fs from 'fs';

const raw = JSON.parse(fs.readFileSync('/home/z/my-project/research/wikitext/election_2021.json', 'utf8'));
const w = raw.parse.wikitext['*'];

const secIdx = w.indexOf('=== By constituency ===');
const tableStart = w.indexOf('{|', secIdx);
const tableEnd = w.indexOf('|}', tableStart);
const table = w.slice(tableStart, tableEnd);

// split rows
const rows = table.split(/^\|-.*$/m).slice(1); // drop header block(s)
const out = [];
let currentDistrict = null;

function clean(x) {
  if (x == null) return null;
  return x
    .replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, '$1') // [[link|label]] -> label ; [[link]] -> link
    .replace(/''+/g, '')
    .replace(/<ref[^>]*>.*?<\/ref>/g, '')
    .replace(/<ref[^>]*\/>/g, '')
    .replace(/{{[^}]*}}/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

for (const row of rows) {
  // district rowspan cell
  const dm = row.match(/!\s*rowspan="\d+"\s*\|\s*\[\[([^\]|]+)\|([^\]]+)\]\]/);
  if (dm) currentDistrict = dm[2].trim();

  // constituency cell: ![[LA-1 Mirpur-I|LA-1]]
  const cm = row.match(/!\s*\[\[(LA-\d+)\s+([^|\]]+)\|LA-\d+\]\]/) || row.match(/!\s*\[\[(LA-\d+)\|/);
  if (!cm) continue;
  const id = cm[1];
  const seatName = cm[2] ? cm[2].trim() : null;

  // Candidate party pattern repeated: candidate, bgcolor, party
  const lines = row.split('\n').map(l => l.trim()).filter(Boolean);
  // locate constituency line
  const ci = lines.findIndex(l => l.startsWith('!') && l.includes(id));
  if (ci < 0) continue;
  // winner candidate = next non-empty line starting with ! or |
  let cand = null, party = null;
  for (let i = ci + 1; i < lines.length; i++) {
    const l = lines[i];
    if (/^!\s*(rowspan|data-sort)/.test(l) || /^!\s*colspan/.test(l)) continue;
    if (l.startsWith('!') || l.startsWith('|')) { cand = l.replace(/^[!|]\s*/, ''); break; }
  }
  // party: find the line after candidate that contains [[..|XX]] party pattern (first one before runner-up candidate)
  const pi = lines.findIndex((l, i) => i > ci && /\[\[[^\]|]+\|[A-Z][A-Z()\s&'.-]*\]\]/.test(l));
  if (pi > -1) {
    const pm = lines[pi].match(/\[\[([^|\]]+)\|([^\]]+)\]\]/);
    if (pm) party = pm[1].trim();
  }
  out.push({
    constituency: id,
    seatName: seatName ? clean(seatName) : null,
    district: currentDistrict ? clean(currentDistrict) : null,
    winner: { name: clean(cand), party: party ? clean(party) : null },
  });
}

console.log(JSON.stringify(out, null, 1));
fs.writeFileSync('/home/z/my-project/research/wikitext/election2021_constituencies_raw.json', JSON.stringify(out, null, 1));
console.error(`parsed ${out.length} constituency rows`);
