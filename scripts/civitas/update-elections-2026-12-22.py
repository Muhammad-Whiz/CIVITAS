#!/usr/bin/env python3
"""CIVITAS cycle 2026-12-22: verified-data updates (step 2).
Adds only NEW, sourced facts newer than the 2026-12-21 retrieval:
  1. gb_local_govt_2026: phase-1 (5 Dec 2026, Gilgit/Chilas/Skardu) postponement — Thursday Times editorial, 1 Dec 2026.
  2. kp_governors_rule_2026: 18 Dec 2026 floor statement detail — Dawn (assembly restored with limited powers,
     Afridi government not restored, Feb 2027 expected extension, 40% incident-decline claim, preventive detention).
  3. timeline.json: +4 events (2026-12-01 GB LG postponement; 2026-12-19 JUI-F protests in Khyber/Mohmand;
     2026-12-20 AJK land-cases committee; 2026-12-21 Skardu power-crisis notice).
Every record carries source + retrieved date + confidence. Unknown stays unknown.
"""
import json

BASE = "/home/z/my-project/public/data/"
TODAY = "2026-12-22"

# ---------- elections.json ----------
with open(BASE + "elections.json") as f:
    el = json.load(f)

gb_lg = el["gb_local_govt_2026"]
gb_lg["status_dec2026"] = (
    "Phase 1 (municipal corporations Gilgit, Chilas, Skardu) due 5 Dec 2026 was POSTPONED without a firm replacement "
    "date (editorial: 'Gilgit-Baltistan local polls need a firm date'); outcome/results data not yet in register "
    "(unknown stays unknown)."
)
gb_lg["history"] = gb_lg["history"] + " Phase-1 polling (5 Dec 2026) subsequently postponed; editorial pressure for a firm date (retrieved 2026-12-22)."
gb_lg["source"] = gb_lg["source"] + "; Thursday Times editorial 'Gilgit-Baltistan local polls need a firm date' (retrieved " + TODAY + ", medium-high confidence)"
gb_lg["retrieved"] = gb_lg.get("retrieved", "") + " + " + TODAY + " (phase-1 postponement)"

kp_gr = el["kp_governors_rule_2026"]
kp_gr["floor_statement_dec18"] = {
    "date": "2026-12-18",
    "speaker": "Parliamentary Affairs Minister Tariq Fazal Chaudhry (National Assembly)",
    "content": "KP Assembly will be restored at the end of governor's rule, but not the PTI government: CM Sohail Afridi's government will not be restored; parliament is expected to extend governor's rule by two further months in February (reaching the constitutional six-month limit, Apr 11 2027); the assembly would be restored 'although with limited powers'; the emergency continues until the 'complete elimination of terrorism'; minister cited a 40% decline in terrorist incidents in KP since governor's rule was imposed (government claim, not independently verified).",
    "pti_response": "PTI Chairman Barrister Gohar Ali Khan: 'today, for the first time, the government has said on the floor of the House that even after six months, the government in KP will not be restored.'",
    "detention_note": "CM Sohail Afridi, KP Assembly Speaker Babar Saleem Swati and other PTI lawmakers have been in preventive detention since governor's rule was imposed (11 Oct 2026).",
    "source": "Dawn, 'KP Assembly to be restored after governor's rule, but not PTI government: minister' (dawn.com/news/2052133, published 18 Dec 2026)",
    "retrieved": TODAY,
    "confidence": "high (national daily, on-record parliamentary statement)",
}
el["meta"]["retrieved"] = str(el["meta"].get("retrieved", "")) + " + " + TODAY + " (GB LG phase-1 postponement; KP governor's-rule floor statement)"

with open(BASE + "elections.json", "w") as f:
    json.dump(el, f, indent=2, ensure_ascii=False)
    f.write("\n")

# ---------- timeline.json ----------
with open(BASE + "timeline.json") as f:
    tl = json.load(f)

new_events = [
    {
        "date": "2026-12-01",
        "event": "GB local government phase-1 elections (due 5 Dec in Gilgit, Chilas, Skardu) postponed",
        "location": "GB",
        "consequence": "First municipal polls in ~20 years slip again; editorial demands a firm date instead of another postponement; no replacement date on record at retrieval (unknown stays unknown).",
        "source": "Thursday Times editorial 'Gilgit-Baltistan local polls need a firm date' (thursdaytimes.com, 1 Dec 2026, retrieved " + TODAY + ")",
        "confidence": "medium-high (single-outlet editorial reporting a postponement; corroborating notification not retrieved)",
    },
    {
        "date": "2026-12-19",
        "event": "JUI-F stages protests in Khyber and Mohmand districts over alleged detention of party chief Maulana Fazlur Rehman; ordinances to lift immunity of KP lawmakers tabled in Senate",
        "location": "KP",
        "consequence": "Adds a fifth major-party voice (after PTI) against the federal security operations in KP; Senate ordinances target legislative immunity during the emergency.",
        "source": "The Nation, 'JUI-F stages protests in Khyber, Mohmand over alleged detention of party chief' (nation.com.pk, 19 Dec 2026, retrieved " + TODAY + ") + The Nation 'Ordinances to lift immunity of KP lawmakers tabled in Senate' (19 Dec 2026)",
        "confidence": "high (national daily, staff report)",
    },
    {
        "date": "2026-12-20",
        "event": "AJK Prime Minister forms high-powered committee to address thousands of pending land cases",
        "location": "AJK",
        "consequence": "Administrative reform track on land-records backlog in Azad Jammu & Kashmir; committee composition and deadline not yet on record (unknown stays unknown).",
        "source": "APP via UrduPoint, 'AJK Prime Minister Forms Committee to Address Thousands of Pending Land Cases' (urdupoint.com, 20 Dec 2026, retrieved " + TODAY + ")",
        "confidence": "high (state news agency copy)",
    },
    {
        "date": "2026-12-21",
        "event": "GB Chief Minister takes notice of Skardu power crisis — Skardu city receiving only one hour of electricity at night",
        "location": "GB",
        "consequence": "Winter power-supply failure in Skardu escalates to CM notice; supply improvement measures not yet on record (unknown stays unknown).",
        "source": "The Nation, 'GB CM takes notice of power crisis in Skardu' (nation.com.pk, 21 Dec 2026, retrieved " + TODAY + ")",
        "confidence": "high (national daily)",
    },
]

for ev in new_events:
    # insert chronologically: first index whose date is strictly greater
    idx = len(tl)
    for i, e in enumerate(tl):
        if str(e.get("date", "")) > ev["date"]:
            idx = i
            break
    tl.insert(idx, ev)

with open(BASE + "timeline.json", "w") as f:
    json.dump(tl, f, indent=2, ensure_ascii=False)
    f.write("\n")

print("elections.json updated: gb_local_govt_2026 + kp_governors_rule_2026.floor_statement_dec18")
print("timeline.json:", len(tl), "events (added 4, chronological order preserved)")
