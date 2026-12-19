#!/usr/bin/env node
/**
 * CIVITAS research: parse cached Wikipedia NA constituency wikitext into
 * kp_na_history.json — REAL winners per election (1997..2018) per constituency.
 * Policy: parse only what pages state; missing = absent; no invention.
 */
const fs = require("fs");
const path = require("path");

const CACHE = "/home/z/my-project/research/cache";
const OUT = "/home/z/my-project/public/data/research/kp_na_history.json";

const hier = JSON.parse(fs.readFileSync("/home/z/my-project/public/data/admin_hierarchy.json", "utf8"));
const kpDistricts = hier.regions.KP.districts.map((d) => d.name);
const alias = {
  "chitral": ["Upper Chitral", "Lower Chitral"],
  "chitral district": ["Upper Chitral", "Lower Chitral"],
  "upper chitral": ["Upper Chitral"], "lower chitral": ["Lower Chitral"],
  "swat": ["Swat"], "swat district": ["Swat"], "shangla": ["Shangla"], "buner": ["Buner"],
  "malakand": ["Malakand"], "malakand protected area": ["Malakand"],
  "upper dir": ["Upper Dir"], "lower dir": ["Lower Dir"], "dir": ["Upper Dir", "Lower Dir"],
  "mansehra": ["Mansehra"], "torghar": ["Torghar"], "mansehra-cum-torghar": ["Mansehra", "Torghar"],
  "haripur": ["Haripur"], "abbottabad": ["Abbottabad"], "battagram": ["Battagram"],
  "kohistan": ["Kohistan"], "kolai palas": ["Kolai Palas"], "lower kohistan": ["Lower Kohistan"],
  "kohistan-cum-lower kohistan-cum-kolai palas kohistan": ["Kohistan", "Lower Kohistan", "Kolai Palas"],
  "kohistan-cum-lower kohistan-cum-kolai palas": ["Kohistan", "Lower Kohistan", "Kolai Palas"],
  "mardan": ["Mardan"], "swabi": ["Swabi"], "charsadda": ["Charsadda"], "nowshera": ["Nowshera"],
  "peshawar": ["Peshawar"], "khyber": ["Khyber"], "khyber agency": ["Khyber"],
  "bajaur": ["Bajaur"], "bajaur agency": ["Bajaur"], "mohmand": ["Mohmand"], "mohmand agency": ["Mohmand"],
  "kurram": ["Kurram"], "kurram agency": ["Kurram"], "orakzai": ["Orakzai"], "orakzai agency": ["Orakzai"],
  "hangu": ["Hangu"], "hangu-cum-orakzai": ["Hangu", "Orakzai"],
  "north waziristan": ["North Waziristan"], "north waziristan agency": ["North Waziristan"],
  "south waziristan": ["South Waziristan"],
  "south waziristan upper": ["Upper South Waziristan"], "south waziristan lower": ["Lower South Waziristan"],
  "south waziristan upper-cum-south waziristan lower": ["Upper South Waziristan", "Lower South Waziristan"],
  "lakki marwat": ["Lakki Marwat"], "karak": ["Karak"], "bannu": ["Bannu"],
  "dera ismail khan": ["Dera Ismail Khan"], "tank": ["Tank"],
  "dera ismail khan-cum-tank": ["Dera Ismail Khan", "Tank"],
  "tank-cum-dera ismail khan": ["Tank", "Dera Ismail Khan"],
  "tribal area": ["Khyber"],
};
function mapDistrict(rawField) {
  if (!rawField) return null;
  const parts = String(rawField).split(/<br\s*\/?>|\n/).map((s) => {
    let t = s.trim();
    const m = t.match(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/);
    t = m ? (m[2] || m[1]) : t;
    t = t.replace(/<!--.*?-->/g, "").replace(/\s*District\s*$/i, "").trim();
    return t;
  }).filter(Boolean);
  const out = [];
  for (const p of parts) {
    const key = p.toLowerCase().replace(/\s+/g, " ").trim();
    const mapped = alias[key];
    const candidates = mapped || [p];
    for (const c of candidates) {
      const hit = kpDistricts.find((d) => d.toLowerCase() === String(c).toLowerCase());
      if (hit && !out.includes(hit)) out.push(hit);
    }
  }
  return out.length ? out : null;
}

/* tehsil -> district lookup from the verified tehsils layer (space-stripped fuzzy) */
const tehsilsFC = JSON.parse(fs.readFileSync("/home/z/my-project/public/data/geo/tehsils.geojson", "utf8"));
const TEH = {};
for (const f of tehsilsFC.features) TEH[String(f.properties.name).toLowerCase().replace(/\s+/g, "")] = f.properties.district;

function districtScan(text) {
  /* find known platform district names mentioned as "X District" or standalone */
  const out = [];
  const plain = String(text).replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2").replace(/[\[\]]/g, "");
  for (const d of kpDistricts) {
    const re = new RegExp(d.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s+District", "i");
    if (re.test(plain) && !out.includes(d)) out.push(d);
  }
  if (out.length) return out;
  /* tehsil names -> district */
  for (const [k, dist] of Object.entries(TEH)) {
    const re = new RegExp(k.split("").join("\\s*") + "\\s+Tehsil|Tehsil\\s+" + k.split("").join("\\s*"), "i");
    if (re.test(plain) && dist && !out.includes(dist)) out.push(dist);
  }
  return out.length ? out : null;
}

function titleDistrict(name) {
  /* "NA-28 Peshawar-I" / "NA-5 Upper Dir" / "NA-9 (Malakand)" -> district from title */
  const seg = String(name).replace(/^NA-?\d+\s*/, "").replace(/[()]/g, "").trim();
  const base = seg.split(/[-]/)[0].trim();
  const hit = kpDistricts.find((d) => d.toLowerCase() === base.toLowerCase());
  if (hit) return [hit];
  const hit2 = kpDistricts.find((d) => seg.toLowerCase().includes(d.toLowerCase()));
  return hit2 ? [hit2] : null;
}

function cleanWiki(t) {
  return String(t ?? "")
    .replace(/\{\{efn[\s\S]*?\}\}/g, "")
    .replace(/\{\{[^{}]*\}\}/g, "")
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2")
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    .replace(/<ref[\s\S]*?<\/ref>/g, "").replace(/<ref[^/>]*\/>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
    .replace(/\s+/g, " ").trim();
}

function parseMpRows(body) {
  const rows = [];
  const norm = body.replace(/\|\|/g, "\n|");
  const trs = norm.split(/\|-\s*\n?/);
  let carry = null; /* rowspan continuation: {member, party, remaining} */
  for (const tr of trs) {
    const yearM = tr.match(/\[\[(\d{4})\s+Pakistani general election\s*(?:\|\s*\d{4})?\]\]/);
    if (!yearM) continue;
    const year = yearM[1];
    const cells = tr.split(/\n(?=\|)/).map((c) => c.replace(/^\|/, "").trim()).filter(Boolean);
    const idx = cells.findIndex((c) => c.includes("Pakistani general election"));
    if (idx === -1) continue;
    let member = null, party = null, rowspanRemaining = 0;
    for (let j = idx + 1; j < cells.length; j++) {
      const raw = cells[j].replace(/^[\|>\s]+/, "").replace(/colspan\s*=\s*"?\d+"?\s*\|\s*/i, "");
      const rs = raw.match(/^rowspan\s*=\s*"?(\d+)"?\s*\|\s*([\s\S]*)$/i);
      const val = rs ? rs[2] : raw;
      const txt = cleanWiki(val);
      if (!txt) continue;
      if (!member) {
        /* rowspan continuation row: first cell after election repeats the PREVIOUS party text */
        if (carry && carry.remaining > 0 && txt === carry.party) { member = null; break; }
        member = txt;
        if (rs) rowspanRemaining = parseInt(rs[1], 10) - 1;
      } else { party = txt; break; }
    }
    if (member && /[A-Za-z\u0600-\u06FF]/.test(member) && !/^[{}|<>=\s]+$/.test(member)) {
      rows.push({ year, member, party: party || null });
      if (rowspanRemaining > 0) carry = { member, party, remaining: rowspanRemaining };
    } else if (carry && carry.remaining > 0) {
      rows.push({ year, member: carry.member, party: carry.party });
      carry.remaining -= 1;
      if (carry.remaining === 0) carry = null;
    }
  }
  return rows;
}

function parsePage(text, fileTitle) {
  const doc = { fileTitle, name: null, districtField: null, periods: [], mpRows: [], boxes: [] };
  const ib = text.match(/\{\{Infobox constituency([\s\S]*?)^\}\}/m);
  if (ib) {
    const nameM = ib[1].match(/\|\s*name\s*=\s*([^\n]+)/);
    if (nameM) doc.name = cleanWiki(nameM[1].split(/\{\{/)[0]).trim();
    const dM = ib[1].match(/\|\s*district\s*=\s*([\s\S]*?)(?=\n\|[a-z_]+\s*=|\n\}\})/);
    if (dM) doc.districtField = dM[1];
  }
  if (!doc.name) doc.name = cleanWiki(fileTitle.replace(/_/g, " "));
  /* district resolution chain: infobox field -> lead sentence -> title */
  doc.district = doc.districtField ? districtScan(doc.districtField) : null;
  if (!doc.district) {
    const lead = text.slice(0, 1500);
    doc.district = districtScan(lead);
  }
  if (!doc.district) doc.district = titleDistrict(doc.name);

  const mpRe = /^===+\s*(.+?)\s*===+\s*$/gm;
  let mh;
  while ((mh = mpRe.exec(text))) {
    const head = mh[1];
    if (!/Election|Member/i.test(text.slice(mh.index, mh.index + 800))) continue;
    const start = mh.index + mh[0].length;
    const end = text.indexOf("==", start);
    const body = text.slice(start, end === -1 ? start + 8000 : end);
    const period = head.match(/(\d{4})\s*[–—-]\s*(\d{4})/);
    const seatPart = head.includes(":") ? head.split(":").slice(1).join(":").trim() : head.trim();
    const rows = parseMpRows(body);
    for (const r of rows) doc.mpRows.push({ ...r, periodFrom: period ? period[1] : null, periodTo: period ? period[2] : null, seatName: seatPart });
  }

  const boxRe = /\{\{Election box begin\s*\|\s*title\s*=\s*([^\n]*?)\}\}([\s\S]*?)\{\{Election box end\}\}/g;
  let br;
  while ((br = boxRe.exec(text))) {
    const title = br[1];
    const yM = title.match(/General election\s*(\d{4})|(\d{4})\s+(?:Pakistani\s+)?general election|by-?election\s*(\d{4})/i);
    if (!yM) continue;
    const year = yM[1] || yM[2] || yM[3];
    const block = br[2];
    const win = block.match(/\{\{Election box winning candidate(?: with party link)?\s*\|([\s\S]*?)\}\}/);
    if (!win) continue;
    const w = win[1];
    const get = (k) => { const m = w.match(new RegExp(`\\|\\s*${k}\\s*=\\s*([\\s\\S]*?)(?:\\|\\s*(?:votes|percentage|change|party|candidate)\\s*=|$)`)); return m ? m[1].trim() : null; };
    const runnerM = block.match(/\{\{Election box candidate(?: with party link)?\s*\|([\s\S]*?)\}\}/);
    let runner = null;
    if (runnerM) {
      const r = runnerM[1];
      const rg = (k) => { const m = r.match(new RegExp(`\\|\\s*${k}\\s*=\\s*([\\s\\S]*?)(?:\\|\\s*(?:votes|percentage|change|party|candidate)\\s*=|$)`)); return m ? m[1].trim() : null; };
      runner = { name: cleanWiki(rg("candidate")), party: cleanWiki(rg("party")), votes: rg("votes") ? parseInt(rg("votes").replace(/,/g, ""), 10) : null };
    }
    const votes = get("votes") ? parseInt(get("votes").replace(/,/g, ""), 10) : null;
    const pct = get("percentage") ? parseFloat(get("percentage")) : null;
    doc.boxes.push({ year, title: cleanWiki(title), winner: { name: cleanWiki(get("candidate")), party: cleanWiki(get("party")), votes, pct }, runnerUp: runner && runner.name ? runner : null, byElection: /by-?election/i.test(title) });
  }
  return doc;
}

/* -------- main -------- */
const files = fs.readdirSync(CACHE).filter((f) => /^NA-.*\.txt$/.test(f));
const byName = new Map();
for (const f of files) {
  try {
    const raw = fs.readFileSync(path.join(CACHE, f), "utf8");
    const doc = parsePage(raw, f);
    if (!byName.has(doc.name)) byName.set(doc.name, doc);
    else if (doc.mpRows.length > byName.get(doc.name).mpRows.length) byName.set(doc.name, doc);
  } catch (e) { console.error("SKIP", f, e.message); }
}
console.log("unique constituency pages:", byName.size);

const rows = [];
const sources = new Set();
const PARTY_CANON = {
  "MMA": "Muttahida Majlis-e-Amal", "Muttahida Majlis-e-Amal": "Muttahida Majlis-e-Amal",
  "PPP": "Pakistan Peoples Party", "PPPP": "Pakistan Peoples Party", "Pakistan People's Party": "Pakistan Peoples Party",
  "PML(N)": "Pakistan Muslim League (N)", "PML-N": "Pakistan Muslim League (N)", "Pakistan Muslim League (N)": "Pakistan Muslim League (N)",
  "PML(Q)": "Pakistan Muslim League (Q)", "Pakistan Muslim League (Q)": "Pakistan Muslim League (Q)",
  "ANP": "Awami National Party", "IND": "Independent", "Independent politician": "Independent",
  "PTI": "Pakistan Tehreek-e-Insaf", "JI": "Jamaat-e-Islami Pakistan",
  "IJI": "Islami Jamhoori Ittehad", "PDA": "Pakistan Democratic Alliance", "APML": "All Pakistan Muslim League",
  "PML": "Pakistan Muslim League", "PML (N)": "Pakistan Muslim League (N)", "PML-N": "Pakistan Muslim League (N)",
  "PML (Q)": "Pakistan Muslim League (Q)", "PML-Q": "Pakistan Muslim League (Q)",
  "JUI (F)": "Jamiat Ulema-e-Islam (F)", "JUI-F": "Jamiat Ulema-e-Islam (F)",
  "PPP-S": "PPP (Sherpao)", "PPP (S)": "PPP (Sherpao)",
  "TBC": null,
};
const canon = (p) => {
  if (!p) return p;
  let s = String(p)
    .replace(/\}\s*\{\|[\s\S]*/g, "")
    .replace(/rowspan\s*=\s*"?\d+"?\s*\|\s*/gi, "")
    .replace(/class="wikitable"/g, "")
    .replace(/[{}|]/g, " ")
    .replace(/\s+/g, " ").trim();
  if (!s) return null;
  if (s in PARTY_CANON) return PARTY_CANON[s];
  return s;
};

for (const [name, doc] of byName) {
  const boxes = {};
  for (const b of doc.boxes) if (!b.byElection && !boxes[b.year]) boxes[b.year] = b;
  const perYear = new Map();
  for (const r of doc.mpRows) if (!perYear.has(r.year)) perYear.set(r.year, r);
  for (const [year, r] of perYear) {
    if (!["1997", "2002", "2008", "2013", "2018"].includes(year)) continue;
    if (!r.member || /^TBC$/i.test(r.member)) continue; /* Wikipedia itself marks TBC — honest gap */
    const b = boxes[year];
    rows.push({
      constituency: name,
      historicalName: r.seatName && cleanWiki(r.seatName) !== name ? cleanWiki(r.seatName) : null,
      election: year,
      region: "KP",
      district: doc.district || mapDistrict(doc.districtField),
      winner: { name: b && b.winner.name ? b.winner.name : r.member, party: canon(b && b.winner.party ? b.winner.party : r.party) },
      votes: b && b.winner.votes != null ? b.winner.votes : null,
      pct: b && b.winner.pct != null ? b.winner.pct : null,
      runnerUp: b && b.runnerUp ? { name: b.runnerUp.name, party: canon(b.runnerUp.party), votes: b.runnerUp.votes ?? null } : null,
      source: `https://en.wikipedia.org/wiki/${encodeURIComponent(name.replace(/ /g, "_"))}`,
      confidence: b ? "A" : "B",
      note: b ? null : "winner from Members of Parliament table (no detailed result box parsed)",
    });
    sources.add(rows[rows.length - 1].source);
  }
}
rows.sort((a, b) => (a.constituency.localeCompare(b.constituency) || a.election.localeCompare(b.election)));
const byElection = {};
for (const r of rows) byElection[r.election] = (byElection[r.election] || 0) + 1;
const out = {
  meta: {
    title: "KP NA constituency winners 1997-2018 (parsed from cached Wikipedia constituency pages)",
    retrieved: "2026-12-19",
    policy: "Real winners only, parsed from Wikipedia constituency pages (Members of Parliament tables + election boxes). Missing = absent, never invented.",
    parsedPages: byName.size,
    districtCoverage: { mapped: rows.filter((r) => r.district).length, unmapped: rows.filter((r) => !r.district).length },
    sources: [...sources].slice(0, 400),
    counts: { rows: rows.length, byElection },
  },
  rows,
};
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
console.log("rows:", rows.length, JSON.stringify(byElection));
console.log("wrote", OUT);
