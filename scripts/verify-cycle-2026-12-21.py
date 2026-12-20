#!/usr/bin/env python3
"""CIVITAS verification-cycle update 2026-12-21.

Adds only live-web-verified facts (source + retrieval date + confidence):
1. timeline.json: new event — AJK re-polling in seven constituencies on 2027-01-31
   (AJK EC revised schedule; Dunya News / Shafaqna / Arab News).
2. timeline.json: enrich the 2026-12-08 governor's-rule extension event with the
   federal-minister position that CM Sohail Afridi will not return to office
   (Dawn / Tribune / Business Recorder, retrieved 2026-12-21).
3. timeline.json: enrich the 2026-10-11 event with Article 232 emergency detail
   (12 districts) alongside Article 234 governor's rule (whole province),
   Article 245 deployment and the 11-member advisory council.
4. elections.json ajk_2026: postponed -> seven constituencies (Poonch +
   Sudhnoti); new re_polling_schedule field.
5. elections.json: new kp_governors_rule_2026 block (fully sourced).
Unknowns stay unknown; nothing invented.
"""
import json
from pathlib import Path

TODAY = "2026-12-21"
t_path = Path("/home/z/my-project/public/data/timeline.json")
e_path = Path("/home/z/my-project/public/data/elections.json")

t = json.loads(t_path.read_text())

# 1. AJK re-polling scheduled 31 Jan 2027
new_ev = {
    "date": "2027-01-31",
    "event": "AJK re-polling scheduled in seven constituencies (Poonch and Sudhnoti districts)",
    "location": "AJK",
    "consequence": "AJK Election Commission issued a revised schedule in December 2026: polling in the seven postponed constituencies of Poonch and Sudhnoti districts will be held on Sunday, 31 January 2027; the districts' polling had been postponed on 7 Aug 2026 over the law-and-order situation",
    "source": "Dunya News 'New schedule for AJK polls in seven constituencies issued'; Shafaqna Pakistan (fresh schedule for seven AJK seats); Arab News (revised schedule of general election in seven regional constituencies) (retrieved " + TODAY + ")",
    "confidence": "high",
}
if not any("31 January 2027" in str(e.get("consequence", "")) or e.get("date") == "2027-01-31" for e in t):
    # insert sorted by date: after 2026-12-09 event (last), since date 2027-01-31
    insert_at = len(t)
    for i, e in enumerate(t):
        if str(e.get("date", "")) > "2027-01-31":
            insert_at = i
            break
    t.insert(insert_at, new_ev)
    print("timeline: inserted AJK re-poll event at", insert_at)
else:
    print("timeline: AJK re-poll event already present")

# 2. enrich 2026-12-08 extension event
for e in t:
    if e.get("date") == "2026-12-08" and "Governor" in e.get("event", ""):
        extra = " Federal ministers (Tariq Fazal Chaudhry) state the KP Assembly will be restored with limited powers after six months but CM Sohail Afridi will not return to office (Dawn; Express Tribune; Business Recorder, retrieved " + TODAY + ")"
        if "Afridi will not return to office" not in e["consequence"]:
            e["consequence"] += extra
            e["source"] += "; Dawn news/2052308 ('Afridi won't be CM after governor's rule ends'); Express Tribune story/2646205; Business Recorder news/40454305 (retrieved " + TODAY + ")"
            print("timeline: enriched 2026-12-08 extension event")

# 3. enrich 2026-10-11 imposition event
for e in t:
    if e.get("date") == "2026-10-11" and "Governor" in e.get("event", ""):
        add = " Emergency under Article 232 imposed the same day covering 12 districts (the eight merged tribal districts plus Dera Ismail Khan, Tank, Bannu and Lakki Marwat); governor's rule under Article 234 covers the whole province; army deployed under Article 245; CM and cabinet powers moved to an 11-member advisory council under Governor Kundi; ratified by joint sitting 15 Oct 2026"
        if "Article 232" not in e["consequence"]:
            e["consequence"] += add
            e["source"] += "; Business Recorder (president approves measures under Articles 232 and 234); The Nation 2026-12-03; compiled constitutional notes (retrieved " + TODAY + ")"
            print("timeline: enriched 2026-10-11 imposition event")

t_path.write_text(json.dumps(t, ensure_ascii=False, indent=2) + "\n")

# 4. elections.json ajk_2026
el = json.loads(e_path.read_text())
ajk = el["ajk_2026"]
ajk["postponed"] = ("Polling in Poonch and Sudhnoti districts (seven constituencies) postponed on 7 Aug 2026 over the law-and-order situation; the remaining districts polled 27 Jul - 10 Aug 2026")
ajk["re_polling_schedule"] = {
    "polling_day": "2027-01-31",
    "constituencies": 7,
    "districts": ["Poonch", "Sudhnoti"],
    "note": "AJK Election Commission issued the revised schedule in December 2026 (exact issuance day not on record)",
    "source": "Dunya News AJK-Elections-2026 tag page ('New schedule for AJK polls in seven constituencies issued'); Shafaqna Pakistan; Arab News (retrieved " + TODAY + ")",
    "retrieved": TODAY,
    "confidence": "high",
}
print("elections.json: ajk_2026 postponed + re_polling_schedule updated")

# 5. kp_governors_rule_2026
el["kp_governors_rule_2026"] = {
    "imposed": "2026-10-11",
    "constitutional_basis": "Governor's rule under Article 234 (whole province) plus emergency under Article 232 (12 districts: the eight merged tribal districts plus Dera Ismail Khan, Tank, Bannu and Lakki Marwat); army deployment under Article 245",
    "ratified_by_joint_sitting": "2026-10-15",
    "extended": "2026-12-08 joint sitting approved two-month extension to 2027-02-11 (first period would have lapsed 2026-12-11); one further extension possible to a hard limit of 2027-04-11",
    "administrative_arrangement": "CM and cabinet powers moved to Governor Faisal Karim Kundi working with an 11-member advisory council",
    "cm_status": "Sohail Afridi (PTI) non-functional; taken into police custody 11 Oct 2026 per compiled notes; federal ministers state he will not return to office even after the assembly is restored with limited powers",
    "trigger_per_government": "Sharp rise in terrorist activity and the PTI-led provincial government's disengagement from counter-terrorism work; PTI rejects both grounds and filed a petition in the Peshawar High Court on 12 Oct 2026",
    "source": "Business Recorder (Articles 232/234 approval); The Nation 2026-12-03; Arab News (parliament okays two-month extension); Dawn news/2052308; Express Tribune story/2646205; Business Recorder news/40454305; Daily Insight Hub 2026-12-10 chronology (secondary) (retrieved " + TODAY + ")",
    "retrieved": TODAY,
    "confidence": "high",
}
print("elections.json: kp_governors_rule_2026 block added")

e_path.write_text(json.dumps(el, ensure_ascii=False, indent=2) + "\n")
print("done")
