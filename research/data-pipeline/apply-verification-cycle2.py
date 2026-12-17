#!/usr/bin/env python3
"""CIVITAS cycle-2 verification updates (2026-12-18).
Writes ONLY facts verified via live web retrieval today. Sources embedded per record."""
import json

D = "/home/z/my-project/public/data"

# ---------- elections.json ----------
e = json.load(open(f"{D}/elections.json"))
e["meta"]["retrieved"] = "2026-12-17 (initial) + 2026-12-18 (GB 2026 verification cycle)"
e["meta"]["note"] += " GB 2026: election verified as HELD on 7 Jun 2026 (re-polling 12 Jul); caretaker period Nov 2025 - Jun 2026 confirmed."

e["gb_2020"]["status_dec2026"] = ("Superseded: the 4th GB Assembly election was held 7 Jun 2026 (see gb_2026). "
                                  "Retained for longitudinal comparison — PTI's 2020 majority (22/33) collapsed to 1 PTI-backed independent seat in 2026.")

e["gb_2026"] = {
    "date": "2026-06-07 (re-polling in some constituencies 2026-07-12)",
    "assembly": "Gilgit-Baltistan Assembly (4th)",
    "total_seats": 33,
    "majority_needed": 17,
    "registered_voters": 960496,
    "turnout_pct": 57.69,
    "ballots_cast": 554066,
    "parties": [
        {"party": "PPP", "seats_won": 15, "cm": True},
        {"party": "PML (N)", "seats_won": 9},
        {"party": "IPP", "seats_won": 7},
        {"party": "MWM", "seats_won": 1},
        {"party": "PTI-backed independents", "seats_won": 1},
    ],
    "caretaker_period": "Poll originally scheduled 24 Jan 2026, postponed (weather/budget); caretaker CM Justice (retd) Yar Muhammad appointed 24 Nov 2025, oath 26 Nov 2025, 12-minister cabinet sworn in 6 Jan 2026; fresh schedule announced 11 Apr 2026",
    "government_formed": "PPP's Amjad Hussain elected CM 22 Jun 2026 (Dawn); Wikipedia infobox lists incumbent since 6 Jul 2026; Governor Syed Mehdi Shah administered the oath",
    "status_dec2026": "PPP governs with 15/33; PML(N) 9 + IPP 7 give the declared coalition bloc 31 seats. PTI fell from 22 seats (2020) to 1 PTI-backed independent (2026).",
    "source": "Wikipedia '2026 Gilgit-Baltistan Assembly election' (retrieved live 2026-12-18); 'Chief Minister of Gilgit-Baltistan' Wikipedia page citing Dawn 2026-06-22; Dawn + Daily Meezan oath reports",
    "confidence": "high",
}
json.dump(e, open(f"{D}/elections.json", "w"), indent=1, ensure_ascii=False)

# ---------- timeline.json ----------
t = json.load(open(f"{D}/timeline.json"))
events = t if isinstance(t, list) else t.get("events", [])
for x in events:
    if x.get("date") == "2025-11" and "GB Assembly" in x.get("event", ""):
        x["consequence"] = ("Caretaker arrangement: Justice (retd) Yar Muhammad appointed CM 24 Nov 2025 (oath 26 Nov); "
                            "election was ultimately HELD 7 Jun 2026 — this entry corrected in the 2026-12-18 verification cycle")
        x["source"] = "Wikipedia '2026 GB Assembly election' (caretaker section, retrieved 2026-12-18)"
        x["confidence"] = "high"

events += [
    {"date": "2026-04-11", "event": "GB election schedule announced: poll set for 7 June 2026",
     "location": "GB", "consequence": "Ended 5-month schedule vacuum after the 24 Jan 2026 postponement",
     "source": "Wikipedia '2026 Gilgit-Baltistan Assembly election' (retrieved 2026-12-18)", "confidence": "high"},
    {"date": "2026-06-07", "event": "GB Assembly election held — 4th Assembly, 33 seats; turnout 57.69% of 960,496 registered (554,066 cast)",
     "location": "GB", "consequence": "PPP 15, PML(N) 9, IPP 7, MWM 1, PTI-backed independents 1; re-polling in some constituencies 12 Jul 2026",
     "source": "Wikipedia '2026 Gilgit-Baltistan Assembly election' (retrieved live 2026-12-18)", "confidence": "high"},
    {"date": "2026-07-06", "event": "Amjad Hussain (PPP) becomes GB Chief Minister",
     "location": "GB", "consequence": "PPP returns to power in GB after PTI's 2020-2025 term; Governor Syed Mehdi Shah administered oath; elected CM 22 Jun 2026 per Dawn",
     "source": "Wikipedia CM-of-GB page citing Dawn 2026-06-22; Dawn/Daily Meezan oath reports (retrieved 2026-12-18)", "confidence": "high"},
    {"date": "2026-12-08", "event": "Parliament approves two-month extension of Governor's Rule in KP",
     "location": "KP", "consequence": "Governor's rule (imposed 11 Oct 2026, CM Sohail Afridi removed) extended to 11 Feb 2027; one further extension possible up to 11 Apr 2027 under Article 234",
     "source": "Pakistan Matters; Daily Insight Hub; nepalnews syndication (retrieved 2026-12-18)", "confidence": "medium"},
    {"date": "2026-12-09", "event": "JAAC six-month sit-in in AJK formally ends",
     "location": "AJK", "consequence": "Announcement by JKJAAC leader Umar Nazir Kashmiri; protest movement began 7 Jun 2026; Al Jazeera reports apparent calm masks lingering tensions; AJK govt had reinstated 177 cases against JAAC members on 11 Jun",
     "source": "Al Jazeera analysis 15 Dec 2026; Wikipedia '2026 Azad Kashmir protests'; The Current (retrieved 2026-12-18)", "confidence": "medium"},
]
json.dump(t, open(f"{D}/timeline.json", "w"), indent=1, ensure_ascii=False)

# ---------- missing_data_register.json ----------
m = json.load(open(f"{D}/missing_data_register.json"))
items = m if isinstance(m, list) else m.get("items", m.get("missing", []))
print("missing_data_register type:", type(m).__name__, "| items:", len(items), "| keys:", list(items[0].keys()) if items else "none")
new_item = {
    "id": "PENDING-ECP-FORM45-DISTRICT-TURNOUT",
    "field": "Per-district 2024 turnout from ECP Form-45 (polling-station level)",
    "why_needed": "Politics tab currently shows constituency-aggregate turnout; Form-45 station-level sums would give district turnout denominators directly from the official count record",
    "known_source": "Kaggle 'Forms-45 Pakistan General Elections 2024' (polling-station rows: station, constituency, registered voters, votes); ECP Form-45 archive ecp.gov.pk/general-elections-2024",
    "obstacle": "Kaggle download requires authenticated API; queued for a later cycle with the FAFEN/ANFREL cross-check (national turnout 47.6% in 2024 vs 52.1% in 2018 per FAFEN analysis)",
    "recorded": "2026-12-18",
    "confidence": "n/a (pending)",
}
if isinstance(m, list):
    m.append(new_item)
else:
    key = "items" if "items" in m else ("missing" if "missing" in m else list(m.keys())[0])
    if isinstance(m[key], list):
        m[key].append(new_item)
    else:
        m["pending"] = m.get("pending", []) + [new_item]
json.dump(m, open(f"{D}/missing_data_register.json", "w"), indent=1, ensure_ascii=False)

print("elections.json: gb_2026 added, meta+gb_2020 updated")
print("timeline.json: 5 events added, 2025-11 entry corrected; total events:", len(events))
print("missing_data_register.json: Form-45 pending item appended")
