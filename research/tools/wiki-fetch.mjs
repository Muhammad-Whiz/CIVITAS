#!/usr/bin/env node
// Sequential Wikipedia wikitext fetcher with retry/backoff for CIVITAS research.
// Usage: node wiki-fetch.mjs <PageTitle> <outfile.json> [delayMs]
import fs from 'fs';

const UA = 'CIVITAS-Research/1.0 (offline intelligence platform research; one-off fetch)';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const title = process.argv[2];
const out = process.argv[3];
const delay = Number(process.argv[4] || 6000);

if (!title || !out) { console.error('usage: node wiki-fetch.mjs <title> <out> [delayMs]'); process.exit(2); }

const api = (t) => `https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(t)}&format=json&prop=wikitext&redirects=1`;

async function tryFetch(t) {
  const res = await fetch(api(t), { headers: { 'User-Agent': UA, 'Accept': 'application/json' } });
  const text = await res.text();
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${text.slice(0, 200)}`);
  let json;
  try { json = JSON.parse(text); } catch { throw new Error(`Non-JSON response: ${text.slice(0, 200)}`); }
  if (json.error) throw new Error(`API error: ${json.error.code} ${json.error.info}`);
  if (!json.parse) throw new Error('No parse object (page missing?)');
  return json;
}

let attempt = 0, maxAttempts = 6;
while (attempt < maxAttempts) {
  attempt++;
  try {
    const json = await tryFetch(title);
    const payload = { title: json.parse.title, pageid: json.parse.pageid, fetchedAt: '2026-12-19', wikitext: json.parse.wikitext['*'] };
    fs.writeFileSync(out, JSON.stringify(payload, null, 1));
    console.log(`OK: "${title}" -> ${out} (${payload.wikitext.length} chars, pageid ${json.parse.pageid})`);
    await sleep(delay); // pace the NEXT request
    process.exit(0);
  } catch (e) {
    const wait = 8000 * attempt;
    console.error(`Attempt ${attempt} failed for "${title}": ${e.message.slice(0, 160)} — waiting ${wait / 1000}s`);
    await sleep(wait);
  }
}
console.error(`GIVEUP: "${title}" after ${maxAttempts} attempts`);
process.exit(1);
