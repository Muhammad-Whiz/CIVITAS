#!/usr/bin/env node
/* CIVITAS cycle 4 — PHASE B: merge /tmp/c4-raw/*.json category dumps.
 *  - keep pages with coords + QID
 *  - dedupe vs register (QID + normalized name) and within batch
 *  - point-in-polygon gate vs northern_districts.geojson (authoritative)
 *  - batched P1082 populations (50/call via wbgetentities, backoff; stays null on failure — never invented)
 *  - append to cities.json + cities.geojson, update counts + lastExpanded
 */
import fs from "fs";

const UA = { "User-Agent": "CIVITAS/1.0 (contact: research@example.org)", "Accept-Encoding": "identity" };
const WD = "https://www.wikidata.org/w/api.php";
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const districts = JSON.parse(fs.readFileSync("/home/z/my-project/public/data/geo/northern_districts.geojson", "utf8"));
function inRing(pt, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
    const intersect = (yi > pt.lat) !== (yj > pt.lat) && pt.lng < ((xj - xi) * (pt.lat - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}
function districtFor(lat, lng) {
  const pt = { lat, lng };
  for (const f of districts.features) {
    const g = f.geometry;
    if (g.type === "Polygon" && inRing(pt, g.coordinates[0])) {
      let hole = false;
      for (let k = 1; k < g.coordinates.length; k++) if (inRing(pt, g.coordinates[k])) { hole = true; break; }
      if (!hole) return f.properties;
    }
    if (g.type === "MultiPolygon") {
      for (const poly of g.coordinates) {
        if (inRing(pt, poly[0])) {
          let hole = false;
          for (let k = 1; k < poly.length; k++) if (inRing(pt, poly[k])) { hole = true; break; }
          if (!hole) return f.properties;
        }
      }
    }
  }
  return null;
}
const norm = (s) => (s || "").toLowerCase().replace(/[^a-z]/g, "");

async function wdPopulations(qids) {
  const map = new Map();
  for (let i = 0; i < qids.length; i += 50) {
    const chunk = qids.slice(i, i + 50);
    const u = `${WD}?action=wbgetentities&ids=${chunk.join("%7C")}&props=claims&languages=en&format=json`;
    let ok = false;
    for (let a = 1; a <= 3 && !ok; a++) {
      try {
        const r = await fetch(u, { headers: UA });
        if (!r.ok) { await sleep(6000 * a); continue; }
        const text = await r.text();
        let j;
        try { j = JSON.parse(text); } catch { await sleep(6000 * a); continue; }
        if (j.error) { await sleep(6000 * a); continue; }
        for (const [id, ent] of Object.entries(j.entities ?? {})) {
          let best = null;
          for (const cl of ent.claims?.P1082 ?? []) {
            const v = cl.mainsnak?.datavalue?.value?.amount;
            if (v === undefined) continue;
            const n = parseInt(String(v).replace("+", ""), 10);
            if (Number.isNaN(n)) continue;
            const stamp = cl.qualifiers?.P585?.[0]?.datavalue?.value?.time ?? "";
            const year = stamp ? parseInt(stamp.replace(/[^0-9]/g, "").slice(0, 4), 10) : 0;
            if (!best || year >= (best.year ?? 0)) best = { pop: n, year: year || null };
          }
          if (best) map.set(id, best);
        }
        ok = true;
      } catch { await sleep(6000 * a); }
    }
    console.log(`P1082 chunk ${Math.floor(i / 50) + 1}: ${ok ? "ok" : "unavailable (populations stay null)"}`);
    await sleep(3000);
  }
  return map;
}

async function main() {
  const today = new Date().toISOString().slice(0, 10);
  const files = fs.readdirSync("/tmp/c4-raw").filter(f => f.endsWith(".json"));
  const candidates = [];
  for (const f of files) {
    const districtName = f.replace(".json", "").replace(/_/g, " ");
    let d;
    try { d = JSON.parse(fs.readFileSync(`/tmp/c4-raw/${f}`, "utf8")); } catch { continue; }
    for (const p of Object.values(d.query?.pages ?? {})) {
      const c = (p.coordinates ?? [])[0];
      const qid = p.pageprops?.wikibase_item ?? null;
      const shortdesc = p.pageprops?.["wikibase-shortdesc"] ?? null;
      if (!c || !qid) continue;
      candidates.push({ title: p.title, lat: c.lat, lng: c.lon, qid, shortdesc, catDistrict: districtName });
    }
  }
  console.log("files:", files.length, "| pages with coords+QID:", candidates.length);

  const reg = JSON.parse(fs.readFileSync("/home/z/my-project/public/data/cities.json", "utf8"));
  const regQids = new Set(reg.filter(x => x.id && x.id.startsWith("Q")).map(x => x.id));
  const regNames = new Set(reg.map(x => norm(x.name)));

  const seen = new Set();
  const gated = [];
  let noQid = 0, dupQid = 0, dupName = 0, outside = 0, dupInBatch = 0;
  for (const c of candidates) {
    if (regQids.has(c.qid)) { dupQid++; continue; }
    const cleanTitle = c.title.replace(/\s*\(.*\)$/, "");
    if (regNames.has(norm(cleanTitle)) || regNames.has(norm(c.title))) { dupName++; continue; }
    if (seen.has(c.qid)) { dupInBatch++; continue; }
    seen.add(c.qid);
    const poly = districtFor(c.lat, c.lng);
    if (!poly) { outside++; continue; }
    gated.push({ ...c, cleanTitle, poly });
  }
  console.log(`gated: ${gated.length} | dupQid:${dupQid} dupName:${dupName} dupInBatch:${dupInBatch} outsidePolygons:${outside}`);

  if (gated.length === 0) { console.log("nothing new"); return; }

  const pops = await wdPopulations(gated.map(g => g.qid));
  console.log("populations retrieved:", pops.size, "/", gated.length);

  const added = gated.map(g => {
    const sd = (g.shortdesc ?? "").toLowerCase();
    const type = sd.startsWith("village") ? "village" : sd.startsWith("town") ? "town" : sd.startsWith("city") ? "city" : "settlement";
    return {
      id: g.qid,
      name: g.cleanTitle,
      type,
      region: g.poly.region,
      district: g.poly.name,
      lat: +g.lat.toFixed(6),
      lng: +g.lng.toFixed(6),
      population: pops.get(g.qid)?.pop ?? null,
      populationYear: pops.get(g.qid)?.year ? String(pops.get(g.qid).year) : null,
      popConfidence: pops.has(g.qid) ? "high" : null,
      coordSource: `English Wikipedia coordinates (en.wikipedia.org page "${g.title}", retrieved ${today})`,
      popSource: pops.has(g.qid) ? "Wikidata P1082 via wbgetentities (point-in-time qualifier)" : null,
      districtMapMethod: "point-in-polygon vs northern_districts.geojson (HDX COD-AB derived); Wikipedia category: Populated places in " + g.catDistrict + " District",
      retrieved: today,
    };
  });

  console.log("\nNEW settlements added:", added.length);
  const byRegion = {};
  for (const a of added) { byRegion[a.region] = (byRegion[a.region] ?? 0) + 1; console.log(`  + ${a.name} (${a.type}) -> ${a.district} [${a.region}] pop=${a.population ?? "unknown"} (${a.populationYear ?? "n/a"})`); }
  console.log("by region:", JSON.stringify(byRegion));

  const next = [...reg, ...added];
  fs.writeFileSync("/home/z/my-project/public/data/cities.json", JSON.stringify(next, null, 2) + "\n");

  const geoPath = "/home/z/my-project/public/data/geo/cities.geojson";
  const geo = JSON.parse(fs.readFileSync(geoPath, "utf8"));
  let geoAdded = 0;
  for (const a of added) {
    if (geo.features.some(f => f.properties.id === a.id)) continue;
    geo.features.push({
      type: "Feature",
      properties: { id: a.id, name: a.name, type: a.type, region: a.region, district: a.district, population: a.population, populationYear: a.populationYear, popConfidence: a.popConfidence, coordSource: a.coordSource, retrieved: a.retrieved },
      geometry: { type: "Point", coordinates: [a.lng, a.lat] },
    });
    geoAdded++;
  }
  geo.meta = { ...(geo.meta || {}), counts: { ...(geo.meta?.counts || {}), settlements: next.length }, lastExpanded: today };
  fs.writeFileSync(geoPath, JSON.stringify(geo, null, 2) + "\n");

  console.log("\nregister total:", next.length, "| geojson features added:", geoAdded, "| geojson total:", geo.features.length);
}

main().catch(e => { console.error("FAIL", e.message); process.exit(1); });
