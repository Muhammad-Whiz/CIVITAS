#!/usr/bin/env node
/* CIVITAS cycle 4 — PHASE A: collect raw settlement candidates from English
 * Wikipedia categories, appending incrementally to /tmp/c4-members.json after
 * EVERY category so partial progress survives. GB + AJK districts first (the
 * core CIVITAS regions), then KP. One prop module per call (no pipes).
 * Usage: node tools/civitas/c4-collect.mjs [maxDistricts]
 */
import fs from "fs";

const WIKI = "https://en.wikipedia.org/w/api.php";
const UA = { "User-Agent": "CIVITAS/1.0 (contact: research@example.org)", "Accept-Encoding": "identity" };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const OUT = "/tmp/c4-members.json";

const districts = JSON.parse(fs.readFileSync("/home/z/my-project/public/data/geo/northern_districts.geojson", "utf8"));
const byRegion = new Map();
for (const f of districts.features) {
  const p = f.properties;
  if (!byRegion.has(p.region)) byRegion.set(p.region, new Set());
  byRegion.get(p.region).add(p.name);
}
/* core regions first, then the rest of KP */
const ordered = [
  ...[...byRegion.get("GB") ?? []].map(n => ["GB", n]),
  ...[...byRegion.get("AJK") ?? []].map(n => ["AJK", n]),
  ...[...byRegion.get("KP") ?? []].map(n => ["KP", n]),
];

async function getJSON(url, tries = 3) {
  for (let i = 1; i <= tries; i++) {
    let r;
    try { r = await fetch(url, { headers: UA }); } catch { await sleep(4000 * i); continue; }
    if (r.status === 429 || r.status === 503) { await sleep(5000 * i); continue; }
    if (!r.ok) { await sleep(4000 * i); continue; }
    const text = await r.text();
    let j;
    try { j = JSON.parse(text); } catch { await sleep(5000 * i); continue; }
    if (j.error) { await sleep(4000 * i); continue; }
    return j;
  }
  return null;
}

async function membersOf(cat, prop) {
  const out = [];
  let cont = "";
  do {
    const u = `${WIKI}?action=query&generator=categorymembers&gcmtitle=${encodeURIComponent(cat)}&gcmtype=page&gcmlimit=500&prop=${prop}&coprimary=all&format=json${cont ? "&gcmcontinue=" + encodeURIComponent(cont) : ""}`;
    const j = await getJSON(u);
    if (!j) return null;
    for (const p of Object.values(j.query?.pages ?? {})) out.push(p);
    cont = j.continue?.gcmcontinue ?? "";
    if (cont) await sleep(2200);
  } while (cont);
  return out;
}

async function main() {
  const max = Number(process.argv[2] ?? ordered.length);
  const bag = JSON.parse(fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : "{}");
  let done = 0;
  for (const [region, name] of ordered.slice(0, max)) {
    const cat = `Populated places in ${name} District`;
    if (bag[cat]) { console.log(`cached ${cat}`); continue; }
    const coords = await membersOf(cat, "coordinates");
    if (coords === null) { console.log(`MISS coords ${cat}`); continue; }
    await sleep(2200);
    const pps = await membersOf(cat, "pageprops");
    if (pps === null) { console.log(`MISS pageprops ${cat}`); continue; }
    const byId = new Map();
    for (const p of coords) {
      const c = (p.coordinates ?? [])[0];
      byId.set(p.pageid, { title: p.title, lat: c?.lat ?? null, lng: c?.lon ?? null, qid: null, shortdesc: null, region });
    }
    for (const p of pps) {
      const prev = byId.get(p.pageid);
      if (!prev) continue;
      prev.qid = p.pageprops?.wikibase_item ?? null;
      prev.shortdesc = p.pageprops?.["wikibase-shortdesc"] ?? null;
    }
    bag[cat] = [...byId.values()];
    fs.writeFileSync(OUT, JSON.stringify(bag));
    const n = bag[cat].length;
    const nc = bag[cat].filter(x => x.lat !== null).length;
    console.log(`OK ${cat}: ${n} pages (${nc} with coords)`);
    done++;
    await sleep(2200);
  }
  const totals = Object.values(bag).reduce((a, v) => a + v.length, 0);
  console.log(`DONE categories fetched this run: ${done} | total member records: ${totals}`);
}
main().catch(e => { console.error("FAIL", e.message); process.exit(1); });
