// CIVITAS — portrait top-up for figures missed by the bulk run
// (Wikipedia REST throttling windows caused some 403/429 losses).
// Gentle pacing (2.6s), explicit candidate titles, same misattribution guards.
import fs from "node:fs";

const UA = "CIVITAS-research/1.0 (educational intelligence platform; contact: muhammadhammadshoukathussain@gmail.com)";
const RETRIEVED = "2026-12-19";
const REST = "https://en.wikipedia.org/api/rest_v1/page/summary";
const HUMAN_OK = /pakistan|kashmir|gilgit|khyber|peshawar|pukhtunkhwa|awami|assembly|senator|minister|politician|governor|president|care\.?taker|legislator|parliament/i;

const TARGETS = [
  { key: "akram khan durrani", name: "Akram Khan Durrani", titles: ["Akram Khan Durrani"] },
  { key: "muhammad khalid khurshid khan", name: "Muhammad Khalid Khurshid Khan", titles: ["Khalid Khurshid", "Muhammad Khalid Khurshid"] },
  { key: "amjad hussain amjad hussain azar", name: "Amjad Hussain (Amjad Hussain Azar)", titles: ["Amjad Hussain Azar"] },
  { key: "justice retd yar muhammad", name: "Justice (retd) Yar Muhammad", titles: ["Yar Muhammad (Gilgit-Baltistan judge)", "Yar Muhammad (judge)"] },
  { key: "sardar abdul qayyum khan niazi", name: "Sardar Abdul Qayyum Khan Niazi", titles: ["Abdul Qayyum Niazi", "Abdul Qayyum Khan Niazi"] },
  { key: "sardar muhammad tanveer ilyas khan chughtai", name: "Sardar Muhammad Tanveer Ilyas Khan Chughtai", titles: ["Tanveer Ilyas", "Sardar Tanveer Ilyas"] },
  { key: "chaudhry anwarul haq", name: "Chaudhry Anwarul Haq", titles: ["Anwar ul Haq (Azad Kashmir politician)", "Chaudhry Anwar ul Haq", "Anwar-ul-Haq"] },
  { key: "raja faisal mumtaz rathore", name: "Raja Faisal Mumtaz Rathore", titles: ["Faisal Mumtaz Rathore"] },
  { key: "barrister syed iftikhar ali gillani", name: "Barrister Syed Iftikhar Ali Gillani", titles: ["Iftikhar Ali Gillani (Azad Kashmir politician)", "Iftikhar Ali Gillani"] },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const normKey = (s) => String(s ?? "").replace(/\(.*?\)/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").replace(/\s+/g, " ").trim().toLowerCase();

async function tryTitle(title) {
  const res = await fetch(`${REST}/${encodeURIComponent(title.replace(/ /g, "_"))}?redirect=true`, {
    headers: { "User-Agent": UA, Accept: "application/json" },
  });
  if (!res.ok) return { status: `http-${res.status}` };
  const j = await res.json();
  if ((j.type ?? "standard") === "disambiguation") return { status: "disambiguation" };
  const desc = (j.description ?? "") + " " + (j.extract ?? "");
  if (!HUMAN_OK.test(desc)) return { status: "guard-refused" };
  const src = j.thumbnail?.source ?? j.originalimage?.source ?? null;
  if (!src) return { status: "no-image" };
  return { status: "ok", j, src };
}

async function main() {
  const path = "public/data/figure_photos.json";
  const cur = JSON.parse(fs.readFileSync(path, "utf8"));
  const photos = cur.photos ?? {};
  let added = 0;
  for (const t of TARGETS) {
    if (photos[t.key]) { console.log(`already resolved: ${t.name}`); continue; }
    for (const title of t.titles) {
      try {
        const r = await tryTitle(title);
        if (r.status === "ok") {
          photos[t.key] = {
            name: t.name,
            page: r.j.title ?? title,
            url: r.src,
            originalUrl: r.j.originalimage?.source ?? null,
            license: "Commons lead image via Wikipedia REST summary — see file page for license",
            source: `en.wikipedia.org REST summary (page: ${r.j.title ?? title})`,
            retrieved: RETRIEVED,
            description: r.j.description ?? null,
          };
          added++;
          console.log(`resolved: ${t.name} -> ${r.j.title}`);
          break;
        }
        console.log(`  ${t.name} · ${title} -> ${r.status}`);
      } catch (e) {
        console.log(`  ${t.name} · ${title} -> ERR ${e.message}`);
      }
      await sleep(2600);
    }
    await sleep(1500);
  }
  cur.photos = photos;
  cur.meta.counts.resolved = Object.keys(photos).length;
  cur.meta.topUp = { at: RETRIEVED, added };
  fs.writeFileSync(path, JSON.stringify(cur, null, 1));

  const index = {};
  for (const [k, v] of Object.entries(photos)) index[k] = { url: v.url, qid: v.qid ?? null };
  fs.writeFileSync("tools/civitas/.tenure-photo-index.json", JSON.stringify(index));
  console.log(`done: +${added}, total ${Object.keys(photos).length}`);
}
main().catch((e) => { console.error("FATAL", e); process.exit(1); });
