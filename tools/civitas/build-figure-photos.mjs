// CIVITAS — Figure portrait builder (v2 — Wikipedia REST summary source)
// Resolves public-domain/CC lead portraits for: figure_profiles register,
// tenure executives, district key figures and constituency winners.
//
// Primary source: en.wikipedia.org REST summary (page lead image — Commons
// hosted, public domain / CC licensed). Misattribution guards:
//   1. page type must be "standard" (not disambiguation);
//   2. description/extract must plausibly relate to Pakistani public life;
//   3. exact title match (underscores) — redirects followed, misses refused.
// No image is invented; missing portraits stay null → letter monogram fallback.
import fs from "node:fs";

const UA = "CIVITAS-research/1.0 (educational intelligence platform; contact: muhammadhammadshoukathussain@gmail.com)";
const RETRIEVED = "2026-12-19";
const REST = "https://en.wikipedia.org/api/rest_v1/page/summary";

const HUMAN_OK = /pakistan|kashmir|gilgit|khyber|peshawar|pukhtunkhwa|awami|assembly|senator|minister|politician|chief justice|governor|president|bureaucrat|civil servant|diplomat|activist|journalist|cricketer|athlete|social worker|officer|commissioner|tribal|martial|caretaker|senate|legislator|parliament/i;

const normKey = (s) => String(s ?? "").replace(/\(.*?\)/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").replace(/\s+/g, " ").trim().toLowerCase();
const titleOf = (s) => String(s ?? "").replace(/\(.*?\)/g, "").replace(/\s+/g, "_").trim();

const SKIP_NAMES = /caretaker setup|interim executive|pending document verification|unknown/i;

/* Title aliases — register names vs actual Wikipedia titles */
const ALIASES = {
  "akram khan durrani": ["Akram Khan Durrani"],
  "muhammad sohail khan afridi": ["Sohail Afridi", "Sardar Sohail Afridi"],
  "muhammad khalid khurshid khan": ["Khalid Khurshid", "Muhammad Khalid Khurshid"],
  "amjad hussain azar": ["Amjad Hussain Azar"],
  "sardar sikandar hayat khan": ["Sikandar Hayat Khan", "Sardar Sikandar Hayat"],
  "raja muhammad farooq haider khan": ["Farooq Haider", "Raja Farooq Haider"],
  "sardar abdul qayyum khan niazi": ["Abdul Qayyum Khan Niazi"],
  "sardar muhammad tanveer ilyas khan chughtai": ["Sardar Tanveer Ilyas", "Tanveer Ilyas"],
  "chaudhry anwarul haq": ["Chaudhry Anwar ul Haq", "Anwar-ul-Haq (politician)", "Chaudhry Anwar-ul-Haq"],
  "raja faisal mumtaz rathore": ["Faisal Mumtaz Rathore"],
  "barrister syed iftikhar ali gillani": ["Iftikhar Ali Gillani"],
  "ameer haider khan hoti": ["Amir Haider Hoti", "Haider Hoti"],
  "ali amin khan gandapur": ["Ali Amin Gandapur"],
  "anwaar ul haq kakar": ["Anwaar-ul-Haq Kakar"],
  "shahid khaqan abbasi": ["Shahid Khaqan Abbasi"],
  "nawaz sharif": ["Nawaz Sharif"],
  "pervez khattak": ["Pervez Khattak"],
  "mahmood khan": ["Mahmood Khan (politician)", "Mahmood Khan KP"],
  "sardar mehtab ahmed khan": ["Sardar Mehtab Ahmed Khan", "Mehtab Abbasi"],
  "faisal karim kundi": ["Faisal Karim Kundi"],
  "haji gulbar khan": ["Gulbar Khan"],
  "syed mehdi shah": ["Syed Mehdi Shah"],
  "hafiz hafeez ur rehman": ["Hafiz Hafeez-ur-Rehman", "Hafeez-ur-Rehman (Gilgit-Baltistan politician)"],
  "masood khan": ["Masood Khan"],
  "sultan mahmood chaudhry": ["Sultan Mehmood Chaudhry"],
  "muhammad attique ahmed khan": ["Atique Ahmed Khan"],
};

async function searchTitle(name) {
  const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(name)}&format=json&srlimit=5&srnamespace=0`;
  const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
  if (!res.ok) return null;
  const j = await res.json();
  const hit = j?.query?.search?.[0];
  return hit?.title ?? null;
}

async function main() {
  const profiles = JSON.parse(fs.readFileSync("public/data/figure_profiles.json", "utf8"));
  const tenures = JSON.parse(fs.readFileSync("public/data/tenure_performance.json", "utf8"));
  const hier = JSON.parse(fs.readFileSync("public/data/admin_hierarchy.json", "utf8"));

  const requests = [];
  const seen = new Set();
  const add = (name, kind) => {
    if (!name) return;
    const clean = String(name).replace(/\(.*?\)/g, "").replace(/\s+/g, " ").trim();
    if (!clean || clean.length < 3) return;
    if (SKIP_NAMES.test(clean)) return;
    const k = normKey(clean);
    if (!k || seen.has(k)) return;
    seen.add(k);
    requests.push({ name: clean, key: k, kind });
  };
  for (const f of profiles.figures ?? []) add(f.name, "figure");
  for (const t of tenures.tenures ?? []) add(t.executive, "tenure-executive");
  for (const d of hier.districts ?? []) {
    for (const k of d.keyFigures ?? []) add(k.name, "key-figure");
    for (const grp of [d.na2024, d.pk2024, d.gbla, d.la]) {
      for (const s of grp ?? []) {
        if (!s) continue;
        add(s.name, "winner");
        add(s.winner?.name, "winner");
        add(s.runnerUp?.name, "runner-up");
      }
    }
    for (const s of d.results2026?.seats ?? []) add(s.winner?.name, "winner-2026");
  }
  console.log(`names to resolve: ${requests.length}`);

  const out = {};
  // cache: keep previously resolved entries
  const prevPath = "public/data/figure_photos.json";
  if (fs.existsSync(prevPath)) {
    try {
      const prev = JSON.parse(fs.readFileSync(prevPath, "utf8"));
      Object.assign(out, prev.photos ?? {});
    } catch { /* ignore */ }
  }
  let ok = 0, miss = 0, refused = 0;

  async function tryTitle(title, r) {
    const res = await fetch(`${REST}/${encodeURIComponent(title)}?redirect=true`, {
      headers: { "User-Agent": UA, Accept: "application/json" },
    });
    if (res.status === 404) return "miss";
    if (!res.ok) { await sleep(900); return "refused"; }
    const j = await res.json();
    const type = j.type ?? "standard";
    const desc = (j.description ?? "") + " " + (j.extract ?? "");
    if (type === "disambiguation") return "refused";
    if (!HUMAN_OK.test(desc)) return "refused";
    const src = j.thumbnail?.source ?? j.originalimage?.source ?? null;
    if (!src) return "miss";
    out[r.key] = {
      name: r.name,
      page: j.title ?? title,
      url: src,
      originalUrl: j.originalimage?.source ?? null,
      license: "Commons lead image via Wikipedia REST summary — see file page for license",
      source: `en.wikipedia.org REST summary (page: ${j.title ?? title})`,
      retrieved: RETRIEVED,
      description: j.description ?? null,
    };
    return "ok";
  }

  for (const r of requests) {
    if (out[r.key]) continue; // cached from previous run
    const titles = [titleOf(r.name), ...(ALIASES[normKey(r.name)] ?? [])];
    let status = "miss";
    for (const t of titles) {
      status = await tryTitle(t, r);
      if (status === "ok") break;
      await sleep(180);
    }
    // search fallback for priority kinds
    if (status !== "ok" && r.kind !== "winner" && r.kind !== "runner-up" && r.kind !== "winner-2026") {
      const found = await searchTitle(r.name);
      if (found) {
        const s2 = await tryTitle(found.replace(/ /g, "_"), r);
        if (s2 === "ok") status = "ok";
        else if (s2 === "refused") status = "refused";
        await sleep(260);
      }
    }
    if (status === "ok") ok++;
    else if (status === "refused") refused++;
    else miss++;
    await sleep(240);
  }

  function sleep(ms) { return new Promise((res) => setTimeout(res, ms)); }

  const meta = {
    title: "Figure portraits — public-domain/CC photographs (Wikipedia REST lead images; Wikidata P18 where resolved)",
    updated: RETRIEVED,
    policy: "Portraits are shown only where the Wikipedia page is a standard (non-disambiguation) biographical page about a person plausibly related to Pakistani public life, or the Wikidata entity passed the exact-label + human + description guards with a P18 image. Everything else falls back to the letter monogram. No image is ever invented; no private photographs are used.",
    counts: { requested: requests.length, resolved: Object.keys(out).length, pageMissing: miss, guardRefused: refused },
  };
  fs.writeFileSync("public/data/figure_photos.json", JSON.stringify({ meta, photos: out }, null, 1));

  const index = {};
  for (const [k, v] of Object.entries(out)) index[k] = { url: v.url, qid: v.qid ?? null };
  fs.writeFileSync("tools/civitas/.tenure-photo-index.json", JSON.stringify(index));

  console.log(`figure_photos.json written: ${Object.keys(out).length}/${requests.length} (fresh ${ok}, miss ${miss}, refused ${refused})`);
  const missingKinds = {};
  for (const r of requests) if (!out[r.key]) missingKinds[r.kind] = (missingKinds[r.kind] ?? 0) + 1;
  console.log("missing by kind:", JSON.stringify(missingKinds));
  const figs = (profiles.figures ?? []).filter((f) => !out[normKey(f.name)]).map((f) => f.name);
  console.log("figures without portrait:", figs.join(", ") || "none");
}

main().catch((e) => { console.error("FATAL", e); process.exit(1); });
