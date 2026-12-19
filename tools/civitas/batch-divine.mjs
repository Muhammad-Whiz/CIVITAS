// CIVITAS DIVINE batch runner — runs queries with a delay, appends to divine-search-results.json
// Usage: node tools/civitas/batch-divine.mjs
import ZAI from "z-ai-web-dev-sdk";
import fs from "fs";

const OUT = "/home/z/my-project/tools/civitas/divine-search-results.json";
const queries = JSON.parse(fs.readFileSync(process.argv[2] || "/home/z/my-project/tools/civitas/divine-queries.json", "utf8"));

let results = {};
try { results = JSON.parse(fs.readFileSync(OUT, "utf8")); } catch { results = {}; }

const zai = await ZAI.create();
for (const q of queries) {
  if (results[q]) { console.log("SKIP (cached):", q); continue; }
  try {
    const res = await zai.functions.invoke("web_search", { query: q, num: 6 });
    results[q] = { retrieved: new Date().toISOString().slice(0, 10), res };
    console.log("OK:", q, "→", Array.isArray(res) ? res.length + " hits" : typeof res);
  } catch (e) {
    results[q] = { retrieved: new Date().toISOString().slice(0, 10), error: e.message };
    console.log("ERR:", q, "→", e.message);
  }
  fs.writeFileSync(OUT, JSON.stringify(results, null, 1));
  await new Promise(r => setTimeout(r, 700));
}
console.log("DONE. Total queries cached:", Object.keys(results).length);
