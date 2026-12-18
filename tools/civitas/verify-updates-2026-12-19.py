#!/usr/bin/env python3
"""CIVITAS verification update 2026-12-19: add only live-web-verified facts.
Sources fetched/checked today: Reuters (2026-10-11), Al Jazeera (2026-10-12), Dawn (Dec 2026),
bexpress (Art 234(1)), Nation (effect 11 Dec), Dunya News (GB LG schedule), Pamir Times,
The High Asia, Dawn FB + Pakistan Observer (GBA-09 poll 5 Sep 2026), picss.net, sixty.pk,
Business Recorder (PICSS Jan data). LA-15 Bagh 'by-election' found to be a June 2023 Geo article -> NOT added."""
import json

# ---------- timeline.json ----------
tl = json.load(open("public/data/timeline.json"))
evs = tl["events"] if isinstance(tl, dict) and "events" in tl else tl
RET = "(retrieved 2026-12-19)"

new_events = [
    {
        "date": "2026-08-02",
        "event": "Gilgit-Baltistan local government elections polling day (first such polls in ~22 years)",
        "location": "Gilgit-Baltistan",
        "consequence": "Schedule announced by ECP GB on 3 Jun 2026 (nominations 9-15 Jun; scrutiny 17-22 Jun; symbols 8 Jul); polls initially slated for 14 Feb 2026 and delayed. Post-poll outcome not yet in register (unknown).",
        "source": f"Dunya News (schedule detail); Pamir Times ('after 22-year gap'); The High Asia; ibex media (initial Feb-14 announcement) {RET}",
        "confidence": "high",
    },
    {
        "date": "2026-09-05",
        "event": "By-election polling in GBA-09 (Skardu-III) held at 61 polling stations, 8am-5pm",
        "location": "GB Skardu district (GBA-09)",
        "consequence": "Turnout and winner not yet in register (unknown); polling itself confirmed by multiple outlets.",
        "source": f"Dawn; Pakistan Observer; Pamir Times syndication {RET}",
        "confidence": "high",
    },
    {
        "date": "2026-10-11",
        "event": "President Asif Ali Zardari declares state of emergency in KP and imposes Governor's Rule under Article 234(1), suspending the PTI-led provincial government",
        "location": "KP (province-wide)",
        "consequence": "Province administered by a governor with military deployment; CM Sohail Afridi's government suspended. Opposition (incl. Al Jazeera-cited statement) questioned province-wide scope when 'emergency needed in 12 districts'.",
        "source": f"Reuters (2026-10-11); Al Jazeera (2026-10-12); Indian Express; Dawn {RET}",
        "confidence": "high",
    },
    {
        "date": "2026-12-05",
        "event": "Municipal corporation elections in Gilgit, Skardu and Chilas under revised GB schedule",
        "location": "Gilgit, Skardu, Chilas (GB)",
        "consequence": "Coverage reported only via syndicated regional-media posts; seat/ward outcomes not in register (unknown).",
        "source": f"Pamir Times syndication; ibex media syndication (two independent social posts) {RET}",
        "confidence": "medium",
    },
]
existing_dates = {str(e.get("date")) for e in evs}
added = 0
for e in new_events:
    if e["date"] not in existing_dates:
        evs.append(e)
        added += 1
# upgrade the existing 2026-12-08 extension event with directly-verified sources
for e in evs:
    if str(e.get("date")) == "2026-12-08":
        e["source"] = f"Dawn ('KP Assembly to be restored after governor's rule, but not PTI government' - minister); Business Express (two-month extension of proclamation issued 11 Oct 2026 under Article 234(1)); The Nation (effect from 11 Dec 2026) {RET}"
        e["confidence"] = "high"
evs.sort(key=lambda x: str(x.get("date")))
if isinstance(tl, dict):
    tl["events"] = evs
    json.dump(tl, open("public/data/timeline.json", "w"), ensure_ascii=False, indent=1)
else:
    json.dump(evs, open("public/data/timeline.json", "w"), ensure_ascii=False, indent=1)
print(f"timeline: +{added} new events -> {len(evs)} total")

# ---------- elections.json ----------
el = json.load(open("public/data/elections.json"))
el["gb_local_govt_2026"] = {
    "election": "Gilgit-Baltistan local government elections (first since ~2004)",
    "schedule_announced": "2026-06-03 (Election Commission GB)",
    "polling_day": "2026-08-02",
    "key_dates": {
        "nominations": "2026-06-09 to 2026-06-15",
        "candidates_list": "2026-06-16",
        "scrutiny": "2026-06-17 to 2026-06-22",
        "appeals": "2026-06-28 to 2026-07-04",
        "withdrawal": "2026-07-07",
        "symbols": "2026-07-08",
    },
    "history": "Initially announced for 2026-02-14 after a 20+ year gap; delayed; re-announced 3 Jun 2026 with 2 Aug polling. Municipal corporation elections for Gilgit, Skardu and Chilas reported for 2026-12-05 under a revised schedule (medium confidence).",
    "status_dec2026": "Schedule and polling dates verified against multiple outlets; outcome/results data not yet in register (unknown stays unknown).",
    "source": f"Dunya News (full schedule); Pamir Times ('after 22-year gap', polling day); The High Asia; ibex media (initial Feb-14 announcement) {RET}",
    "confidence": "high",
}
el["gb_2026_by_elections"] = {
    "election": "GBA-09 (Skardu-III) Assembly by-election",
    "polling_day": "2026-09-05",
    "polling_stations": 61,
    "hours": "08:00-17:00",
    "result": "unknown (winner and turnout not verified into register)",
    "source": f"Dawn; Pakistan Observer; Pamir Times syndication {RET}",
    "confidence": "high",
}
json.dump(el, open("public/data/elections.json", "w"), ensure_ascii=False, indent=1)
print(f"elections.json: added gb_local_govt_2026 + gb_2026_by_elections -> {len(el)} election records")

# ---------- security_context.json ----------
sc = json.load(open("public/data/security_context.json"))
sc.extend([
    {
        "Period": "2026-01",
        "Aggregate finding": "87 militant attacks nationally in January 2026 (+28% vs 68 in December 2025) - year began with resurgence",
        "Source": f"PICSS monthly data via Business Recorder {RET}",
        "Confidence": "medium",
    },
    {
        "Period": "2026-07",
        "Aggregate finding": "Deadliest month of 2026 to date: 606 fatalities; PICSS recorded a 241% increase in deaths during July",
        "Source": f"PICSS July 2026 data via Global Politics CW Note {RET}",
        "Confidence": "medium",
    },
    {
        "Period": "2026-11 (to 22 Nov)",
        "Aggregate finding": "1,492 militant attacks by 22 Nov 2026 with 581 civilian deaths; November: 135 attacks (down from 154 in October) but KP attacks rose 12% (77 to 86)",
        "Source": f"PICSS via sixty.pk; airnewsalerts citing PICSS {RET}",
        "Confidence": "medium",
    },
    {
        "Period": "2026-12-04 to 12-10",
        "Aggregate finding": "Militant attacks fell 19% and fatalities declined 42% week-on-week - notable decline",
        "Source": f"PICSS weekly report 'Militant Attacks in Pakistan Fall 19%' (picss.net) {RET}",
        "Confidence": "high",
    },
])
json.dump(sc, open("public/data/security_context.json", "w"), ensure_ascii=False, indent=1)
print(f"security_context.json: +4 PICSS records -> {len(sc)} total")
