#!/usr/bin/env node
/* CIVITAS cycle 4 — geojson REPAIR: rebuild cities.geojson = HEAD's 248 features
 * (id-less scheme, preserved verbatim) + one feature per cycle-4 register row
 * (index >= 248, id = Wikidata QID), deduped by name+district against HEAD.
 */
import fs from "fs";
import { execSync } from "child_process";

const head = JSON.parse(execSync("git show HEAD:public/data/geo/cities.geojson", { encoding: "utf8", cwd: "/home/z/my-project" }));
const reg = JSON.parse(fs.readFileSync("/home/z/my-project/public/data/cities.json", "utf8"));

const existing = new Set(head.features.map(f => (f.properties.name ?? "").toLowerCase() + "|" + (f.properties.district ?? "")));
const added = [];
for (const r of reg.slice(248)) {
  const key = (r.name ?? "").toLowerCase() + "|" + (r.district ?? "");
  if (existing.has(key)) continue;
  existing.add(key);
  added.push({
    type: "Feature",
    properties: { id: r.id, name: r.name, type: r.type, region: r.region, district: r.district, population: r.population, populationYear: r.populationYear, popConfidence: r.popConfidence, coordSource: r.coordSource, retrieved: r.retrieved },
    geometry: { type: "Point", coordinates: [r.lng, r.lat] },
  });
}

const out = {
  ...head,
  features: [...head.features, ...added],
  meta: { ...head.meta, counts: { ...(head.meta?.counts || {}), settlements: head.features.length + added.length }, lastExpanded: "2026-12-22" },
};
fs.writeFileSync("/home/z/my-project/public/data/geo/cities.geojson", JSON.stringify(out, null, 2) + "\n");
console.log("rebuilt: HEAD features", head.features.length, "+ new", added.length, "=", out.features.length, "features");
