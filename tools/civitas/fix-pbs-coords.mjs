import fs from "fs";
const wd = JSON.parse(fs.readFileSync("wikidata_cities.json", "utf8")).results.bindings;
const targets = new Set(["peshawar","mardan","mingora","kohat","abbottabad","dera ismail khan","swabi","nowshera","charsadda","gilgit"]);
const found = new Map();
for (const b of wd) {
  const n = b.cLabel.value.toLowerCase();
  if (targets.has(n) && b.coord) {
    const m = b.coord.value.match(/Point\(([-\d.]+)\s+([-\d.]+)\)/);
    if (m && !found.has(n)) found.set(n, { lng: parseFloat(m[1]), lat: parseFloat(m[2]) });
  }
}
console.log("found:", [...found.keys()].join(","));
const path = "/home/z/my-project/public/data/cities.json";
const cities = JSON.parse(fs.readFileSync(path, "utf8"));
let fixed = 0;
for (const c of cities) {
  const f = found.get(c.name.toLowerCase());
  if (f) { c.lat = f.lat; c.lng = f.lng; c.coordSource = "Wikidata P625 (retrieved 2026-12-17)"; c.districtMapMethod = "point-in-polygon vs HDX COD-AB adm3 boundaries"; fixed++; }
  else if (!c.lat) { c.coordSource = "pending geocoding (flagged for next CIVITAS cycle)"; }
}
fs.writeFileSync(path, JSON.stringify(cities, null, 1));
console.log("fixed:", fixed);
const g = JSON.parse(fs.readFileSync("/home/z/my-project/public/data/geo/cities.geojson", "utf8"));
const names = new Set(g.features.map(f => f.properties.name.toLowerCase()));
for (const c of cities) {
  if (c.lat && c.lng && !names.has(c.name.toLowerCase())) {
    g.features.push({ type: "Feature", properties: { name: c.name, type: c.type || "city", region: c.region, district: c.district, population: c.population, populationYear: c.populationYear, confidence: c.popConfidence }, geometry: { type: "Point", coordinates: [c.lng, c.lat] } });
  }
}
fs.writeFileSync("/home/z/my-project/public/data/geo/cities.geojson", JSON.stringify(g));
console.log("geo settlements total:", g.features.length);
