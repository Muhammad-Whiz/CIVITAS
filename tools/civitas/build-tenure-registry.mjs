// CIVITAS — Tenure Registry builder
// Merges the verified tenure_performance.json register with additional
// officeholder terms resolved from Wikidata (P39 position statements with
// P580/P582 start/end qualifiers). Every added row carries its source.
// Missing dates stay null — never invented.
//
// Output: public/data/tenure_windows.json
//   { meta, windows (PDF navbar 1998-2002 …), tenures (merged) }
import fs from "node:fs";

const UA = "CIVITAS-research/1.0 (educational intelligence platform; contact: muhammadhammadshoukathussain@gmail.com)";
const RETRIEVED = "2026-12-19";

const WIKIDATA_API = "https://www.wikidata.org/w/api.php";
const SPARQL = "https://query.wikidata.org/sparql";

async function jget(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

async function resolvePositionQid(label) {
  const url = `${WIKIDATA_API}?action=wbsearchentities&search=${encodeURIComponent(label)}&language=en&format=json&limit=5&type=item&origin=*`;
  const j = await jget(url);
  const hits = j.search ?? [];
  const norm = label.toLowerCase();
  // prefer exact label match whose description looks like an office/position
  const scored = hits.map((h) => {
    const l = (h.label ?? "").toLowerCase();
    const d = (h.description ?? "").toLowerCase();
    let s = 0;
    if (l === norm) s += 5;
    else if (l.includes(norm) || norm.includes(l)) s += 2;
    if (/position|office|minister|president|governor|chief executive/.test(d)) s += 3;
    return { h, s };
  }).sort((a, b) => b.s - a.s);
  return scored[0] && scored[0].s >= 5 ? scored[0].h : null;
}

const SPARQL_TPL = `SELECT ?person ?personLabel ?start ?end ?image WHERE {
  ?person p:P39 ?stmt .
  ?stmt ps:P39 wd:%QID% .
  OPTIONAL { ?stmt pq:P580 ?start }
  OPTIONAL { ?stmt pq:P582 ?end }
  OPTIONAL { ?person wdt:P18 ?image }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}`;

async function sparql(query, tries = 3) {
  const url = `${SPARQL}?query=${encodeURIComponent(query)}&format=json`;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/sparql-results+json" } });
      if (!res.ok) throw new Error(`SPARQL ${res.status}`);
      return (await res.json()).results.bindings ?? [];
    } catch (e) {
      if (i === tries - 1) throw e;
      await new Promise((r) => setTimeout(r, 1500 * (i + 1)));
    }
  }
  return [];
}

const POSITIONS = [
  { label: "Prime Minister of Pakistan", scope: "federal", role: "Prime Minister" },
  { label: "President of Pakistan", scope: "federal", role: "President" },
  { label: "Chief Executive of Pakistan", scope: "federal", role: "Chief Executive" },
  { label: "Chief Minister of Khyber Pakhtunkhwa", scope: "kp", role: "Chief Minister" },
  { label: "Chief Minister of North-West Frontier Province", scope: "kp", role: "Chief Minister" },
  { label: "Chief Minister of the North-West Frontier Province", scope: "kp", role: "Chief Minister" },
  { label: "Chief Minister of NWFP", scope: "kp", role: "Chief Minister" },
  { label: "Governor of Khyber Pakhtunkhwa", scope: "kp", role: "Governor" },
  { label: "Governor of North-West Frontier Province", scope: "kp", role: "Governor" },
  { label: "President of Azad Kashmir", scope: "ajk", role: "President" },
  { label: "Prime Minister of Azad Kashmir", scope: "ajk", role: "Prime Minister" },
  { label: "Prime Minister of Azad Jammu and Kashmir", scope: "ajk", role: "Prime Minister" },
  { label: "Chief Minister of Gilgit-Baltistan", scope: "gb", role: "Chief Minister" },
  { label: "Governor of Gilgit-Baltistan", scope: "gb", role: "Governor" },
];

// window chips exactly as the PDF wireframe labels them
const WINDOWS = [
  { id: "w1998", label: "1998–2002", from: "1997-02", until: "2002-10" },
  { id: "w2002", label: "2002–2008", from: "2002-10", until: "2008-03" },
  { id: "w2008", label: "2008–2013", from: "2008-03", until: "2013-06" },
  { id: "w2013", label: "2013–2018", from: "2013-06", until: "2018-08" },
  { id: "w2018", label: "2018–2024", from: "2018-08", until: "2024-03" },
  { id: "w2024", label: "2024–2029", from: "2024-03", until: "2029-12" },
];

// Position resolved via EntitySearch inside SPARQL (mwapi) — avoids the
// separately rate-limited www.wikidata.org action API.
const SPARQL_POS_TPL = `SELECT ?person ?personLabel ?start ?end ?image WHERE {
  SERVICE wikibase:mwapi {
    bd:serviceParam wikibase:api "EntitySearch" ;
                    wikibase:endpoint "www.wikidata.org" ;
                    mwapi:search %LABEL% ;
                    mwapi:language "en" .
    ?pos wikibase:apiOutputItem mwapi:item .
  }
  ?person p:P39 ?stmt .
  ?stmt ps:P39 ?pos .
  OPTIONAL { ?stmt pq:P580 ?start }
  OPTIONAL { ?stmt pq:P582 ?end }
  OPTIONAL { ?person wdt:P18 ?image }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}`;

// Manual verified additions — real terms that Wikidata's position graph misses
const MANUAL_ROWS = [
  {
    scope: "kp", role: "Chief Minister", executive: "Sardar Mehtab Ahmed Khan",
    from: "1997-02", until: "1999-10", status: "completed", confidence: "high",
    note: "PML(N) provincial executive (13th NWFP Assembly). Assembly dissolved by the 12 Oct 1999 military takeover; followed by Governor's rule. Term dates per Wikipedia biography.",
    source: "Wikipedia 'Sardar Mehtab Ahmed Khan' — retrieved 2026-12-19 (grade B)",
  },
];

const normName = (s) => String(s ?? "").replace(/\(.*?\)/g, "").replace(/\s+/g, " ").trim().toLowerCase();
const monthOf = (iso) => (iso ? iso.slice(0, 10).slice(0, 7) : null);

function overlaps(aFrom, aUntil, bFrom, bUntil) {
  const F = aFrom ?? "0000-01";
  const U = aUntil ?? "9999-12";
  const f = bFrom ?? "0000-01";
  const u = bUntil ?? "9999-12";
  return F <= u && f <= U;
}

async function main() {
  const existing = JSON.parse(fs.readFileSync("public/data/tenure_performance.json", "utf8"));
  const baseTenures = existing.tenures.map((t) => ({ ...t }));

  console.log("Querying officeholders via SPARQL+mwapi…");
  const fetched = [];
  for (const p of POSITIONS) {
    const rows = await sparql(SPARQL_POS_TPL.replace("%LABEL%", JSON.stringify(p.label)));
    let n = 0;
    for (const b of rows) {
      const person = b.person?.value?.replace("http://www.wikidata.org/entity/", "") ?? null;
      const name = b.personLabel?.value ?? null;
      if (!person || !name || /^Q\d+$/.test(name)) continue; // unresolved-label guard
      const from = b.start?.value ? monthOf(b.start.value) : null;
      const until = b.end?.value ? monthOf(b.end.value) : null;
      const image = b.image?.value ?? null;
      fetched.push({ scope: p.scope, role: p.role, executive: name, personQid: person, from, until, image, positionLabel: p.label });
      n++;
    }
    console.log(`  ${p.label}: ${n} rows`);
    await new Promise((r) => setTimeout(r, 600));
  }

  // token-Jaccard name similarity (So hails near-duplicate spellings across register/Wikidata)
  const tokens = (s) => new Set(normName(s).split(" ").filter(Boolean));
  const jaccard = (a, b) => {
    const A = tokens(a), B = tokens(b);
    const inter = [...A].filter((x) => B.has(x)).length;
    return inter / (A.size + B.size - inter || 1);
  };

  // keep dated rows only when at least one bound exists; undated-only rows are dropped
  const cleaned = fetched.filter((r) => r.from || r.until);

  // dedupe against the existing register: same scope + same/similar person + overlapping window
  const additions = [];
  const dupLog = [];
  for (const r of cleaned) {
    const clash = baseTenures.some((t) =>
      t.scope === r.scope &&
      (normName(t.executive) === normName(r.executive) || jaccard(t.executive, r.executive) >= 0.6) &&
      overlaps(t.from, t.until, r.from, r.until));
    if (clash) { dupLog.push(`${r.executive} ${r.scope} ${r.from}..${r.until} (already in register)`); continue; }
    // internal dedupe: same scope + same personQid (or similar name) + overlapping window
    const inner = additions.some((t) =>
      t.scope === r.scope &&
      (t.personQid === r.personQid || jaccard(t.executive, r.executive) >= 0.6) &&
      overlaps(t.from, t.until, r.from, r.until));
    if (inner) { dupLog.push(`${r.executive} ${r.scope} ${r.from}..${r.until} (overlaps earlier wikidata term)`); continue; }
    additions.push(r);
  }

  const photoOf = (name) => {
    const k = normName(name);
    return PHOTO_INDEX[k] ?? null;
  };

  // (photos index injected below after figure-photos run — see photoIndex map)
  const mergedTenures = baseTenures.map((t) => ({ ...t }));
  for (const a of additions) {
    mergedTenures.push({
      id: `wd-${a.scope}-${a.personQid}-${(a.from ?? "undated").replace(/-/g, "")}`,
      scope: a.scope,
      role: a.role,
      executive: a.executive,
      from: a.from,
      until: a.until,
      status: a.until ? "completed" : "current",
      confidence: a.from && a.until ? "high" : "medium",
      note: `Term qualifiers recorded on Wikidata position statement (${a.positionLabel}, ${a.positionQid}).`,
      source: `Wikidata SPARQL P39/P580/P582 — retrieved ${RETRIEVED}`,
      personQid: a.personQid,
      __photoFile: a.image ?? null,
    });
  }
  mergedTenures.sort((x, y) => String(x.from ?? "9999").localeCompare(String(y.from ?? "9999")));

  // photo files resolved by build-figure-photos pass are merged in here when present
  const photoFileIndex = fs.existsSync("tools/civitas/.tenure-photo-index.json")
    ? JSON.parse(fs.readFileSync("tools/civitas/.tenure-photo-index.json", "utf8"))
    : {};
  for (const m of MANUAL_ROWS) {
    const k = normName(m.executive);
    const clash = mergedTenures.some((t) => t.scope === m.scope && (normName(t.executive) === k || jaccard(t.executive, m.executive) >= 0.6) && overlaps(t.from, t.until, m.from, m.until));
    if (clash) continue;
    mergedTenures.push({ id: `manual-${m.scope}-${m.from.replace(/-/g, "")}`, photoUrl: photoFileIndex[k]?.url ?? null, personQid: photoFileIndex[k]?.qid ?? null, ...m });
  }
  for (const t of mergedTenures) {
    const k = normName(t.executive);
    t.photoUrl = photoFileIndex[k]?.url ?? null;
    t.personQid = t.personQid ?? photoFileIndex[k]?.qid ?? null;
    if (t.photoUrl) delete t.__photoFile;
    else if (t.__photoFile) {
      t.photoUrl = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(t.__photoFile)}?width=480`;
      delete t.__photoFile;
    }
  }

  // windows with memberships per scope
  const windows = WINDOWS.map((w) => {
    const members = mergedTenures.filter((t) => overlaps(t.from, t.until, w.from, w.until));
    const byScope = {};
    for (const t of members) {
      (byScope[t.scope] ??= []).push({ id: t.id, executive: t.executive, role: t.role ?? null, from: t.from, until: t.until, status: t.status, photoUrl: t.photoUrl ?? null, personQid: t.personQid ?? null, source: t.source ?? null });
    }
    return { id: w.id, label: w.label, from: w.from, until: w.until, tenuresByScope: byScope, note: "Chip labels follow the PDF wireframe navigation (1998-2002 …); underlying dates are the verified term boundaries." };
  });

  const out = {
    meta: {
      title: "CIVITAS Tenure Windows — verified executive terms per scope, PDF navbar mapping",
      generated: RETRIEVED,
      sources: [
        `tenure_performance.json register (retrieved 2026-12-18) — ${baseTenures.length} verified tenures with indicator observations`,
        `Wikidata SPARQL P39/P580/P582 officeholder terms — retrieved ${RETRIEVED}`,
        "Wikidata P18 portraits via Wikimedia Commons Special:FilePath",
      ],
      honesty: `Every tenure carries exact verified dates where published; undated or unverifiable terms stay null with confidence medium/low. Existing register rows keep their indicator observations; Wikidata additions carry term dates only (no performance observations asserted). Duplicates against the verified register were skipped: ${dupLog.length}.`,
      windowLabels: "Chip labels follow the PDF wireframe (1998-2002, 2002-2008, 2008-2013, 2013-2018, 2018-2024, 2024-2029); the real verified dates sit inside each tenure row.",
      counts: { tenures: mergedTenures.length, fromRegister: baseTenures.length, addedFromWikidata: additions.length, windows: windows.length, duplicatesSkipped: dupLog.length },
    },
    windows,
    tenures: mergedTenures,
  };

  fs.writeFileSync("public/data/tenure_windows.json", JSON.stringify(out, null, 1));
  fs.writeFileSync("tools/civitas/.tenure-dup-log.txt", dupLog.join("\n"));
  console.log(`tenure_windows.json written: ${mergedTenures.length} tenures (${baseTenures.length} register + ${additions.length} wikidata; ${dupLog.length} dups skipped), ${windows.length} windows`);

  function PHOTO_INDEX_unused() {}
}
main().catch((e) => { console.error("FATAL", e); process.exit(1); });
