// CIVITAS DIVINE search tool — takes a query as argv, prints JSON results.
// Usage: node tools/civitas/search-divine.mjs "your query" [num]
import ZAI from "z-ai-web-dev-sdk";

const query = process.argv[2];
if (!query) {
  console.error("Usage: node search-divine.mjs \"query\" [num]");
  process.exit(1);
}
const num = parseInt(process.argv[3] || "8", 10);

const zai = await ZAI.create();
const res = await zai.functions.invoke("web_search", { query, num });
console.log(JSON.stringify(res, null, 2));
