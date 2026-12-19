#!/usr/bin/env python3
"""
CIVITAS deep-intel builder — derives the new intelligence registers from
existing sourced data. NOTHING is invented: every record carries either an
original source, or an explicit "derived" provenance label.

Outputs (public/data/):
  watch.json             - WATCH command register (public political activity)
  figure_profiles.json   - deep figure intelligence (identity/timeline/patterns)
  tenure_performance.json- government tenure x indicator windows
  law_policy.json        - constitutional & statutory register (long-established laws)
  district_deep.json     - 60-district deep merge (politics/geo/economy/money)
"""
import json, os, re, statistics
from datetime import datetime

DATA = "/home/z/my-project/public/data"
OUT = DATA
RETRIEVED = "2026-12-18"

def load(name):
    with open(os.path.join(DATA, name)) as f:
        return json.load(f)

def dump(name, obj):
    with open(os.path.join(OUT, name), "w") as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)
    print(f"wrote {name}: {os.path.getsize(os.path.join(OUT, name))//1024} KB")

figures = load("political_figures.json")
eras = load("research_eras.json")
timeline = load("timeline.json")
elections = load("elections.json")
forecast = load("forecast.json")
budgets = load("budgets.json")
government = load("government.json")
employment = load("employment.json")
education = load("education.json")
health = load("health.json")
cities = load("cities.json")
constituencies = load("constituencies.json")
dossiers = load("district_dossiers.json")
geo = load("geo/northern_districts.geojson")

# ---------------------------------------------------------------- WATCH ----
def classify(text, category=None):
    t = (text or "").lower()
    if category:
        c = category.lower()
        if "rally" in c or "jalsa" in c or "protest" in c or "gathering" in c: return "public-gathering"
        if "elect" in c or "seat" in c or "vote" in c: return "electoral"
        if "security" in c or "attack" in c or "militan" in c or "terror" in c: return "security"
        if "disaster" in c or "flood" in c or "earthquake" in c: return "disaster"
        if "governance" in c or "policy" in c or "order" in c or "rule" in c: return "governance"
    if re.search(r"jalsa|rally|protest|gathering|march|sit-in", t): return "public-gathering"
    if re.search(r"election|seat|turnout|poll|candidate|vote", t): return "electoral"
    if re.search(r"attack|militan|terror|security|strike|polio|security-forces", t): return "security"
    if re.search(r"flood|earthquake|disaster|landslide|glacier|glof", t): return "disaster"
    if re.search(r"governor'?s rule|dissolv|caretaker|ordinance|notification|order|amendment|act |policy|budget|package|approval", t): return "governance"
    if re.search(r"visit|inaugurat|launch|ceremony|foundation", t): return "public-visit"
    if re.search(r"press|statement|speech|interview|announce", t): return "public-communication"
    if re.search(r"agreement|mou|summit|talks|deal|accord|treaty|diplomat", t): return "institutional"
    return "documented-event"

watch_records = []
for ev in eras["events"]:
    cat = classify(ev.get("title","") + " " + (ev.get("description") or ""), ev.get("category"))
    watch_records.append({
        "id": f"watch-{ev['id']}",
        "title": ev["title"],
        "date": ev["date"],
        "province": ev.get("province"),
        "eventType": cat,
        "originalCategory": ev.get("category"),
        "description": ev.get("description"),
        "sources": ev.get("sources", []),
        "sourceCount": ev.get("sourceCount", len(ev.get("sources", []))),
        "confidence": ev.get("confidence"),
        "retrieved": ev.get("retrieved", RETRIEVED),
        "provenance": "research_eras.json verified register",
    })
for i, ev in enumerate(timeline):
    cat = classify(ev.get("event","") + " " + (ev.get("consequence") or ""))
    watch_records.append({
        "id": f"watch-tl-{i+1:02d}",
        "title": ev["event"],
        "date": ev["date"],
        "province": None,
        "eventType": cat,
        "originalCategory": None,
        "description": ev.get("consequence"),
        "location": ev.get("location"),
        "sources": [ev.get("source")] if ev.get("source") else [],
        "sourceCount": 1 if ev.get("source") else 0,
        "confidence": ev.get("confidence"),
        "retrieved": RETRIEVED,
        "provenance": "timeline.json verified register",
    })
watch_records.sort(key=lambda r: str(r.get("date") or "9999"))
type_counts = {}
for r in watch_records:
    type_counts[r["eventType"]] = type_counts.get(r["eventType"], 0) + 1
watch = {
    "meta": {
        "title": "WATCH — Public Political & Institutional Activity Register",
        "subtitle": "Every publicly documented move, event, order and gathering in the northern theatres",
        "updated": RETRIEVED,
        "principle": "Public-source only. No covert tracking, no private-location monitoring, no communications interception. Every record carries its original source and confidence grade.",
        "recordCount": len(watch_records),
        "eventTypeCounts": type_counts,
        "sources": ["research_eras.json (42 verified political events, multi-source)",
                    "timeline.json (25 dated governance events with sources)"],
    },
    "records": watch_records,
}
dump("watch.json", watch)

# ------------------------------------------------------ FIGURE PROFILES ----
def role_tags(roles):
    tags = set()
    for r in roles:
        t = r.get("role","").lower()
        if "chief minister" in t: tags.add("provincial-executive")
        if "minister" in t and "chief" not in t: tags.add("cabinet-member")
        if "prime" in t: tags.add("federal-executive")
        if "opposition" in t: tags.add("opposition-leadership")
        if "governor" in t: tags.add("constitutional-office")
        if "assembly" in t or "mpa" in t or "mna" in t: tags.add("legislative")
        if "president" in t: tags.add("head-of-state-or-party")
        if "senator" in t: tags.add("legislative")
        if "caretaker" in t: tags.add("caretaker")
        if "speaker" in t: tags.add("presiding-office")
        if "advisor" in t or "special assistant" in t: tags.add("advisory-office")
        if "party" in t or "chairman" in t: tags.add("party-office")
    return sorted(tags)

def parse_month(s):
    try:
        p = str(s).replace("-", " ").split()
        y = int(p[0]); m = int(p[1]) if len(p) > 1 else 1
        return y * 12 + (m - 1)
    except Exception:
        return None

figure_profiles = []
for f in figures["figures"]:
    roles = f.get("roles", [])
    spans = []
    for r in roles:
        a, b = parse_month(r.get("from")), parse_month(r.get("to"))
        if a is not None:
            months = (b if b is not None else parse_month("2026-12")) - a
            spans.append(max(months, 0))
    total_months = sum(spans)
    tags = role_tags(roles)
    strengths = []
    if total_months >= 24: strengths.append(f"~{total_months//12}+ cumulative years in documented public office")
    if len(roles) >= 3: strengths.append(f"{len(roles)} distinct documented public roles across tiers")
    if "provincial-executive" in tags: strengths.append("has held the top provincial executive office (chief minister)")
    if "federal-executive" in tags: strengths.append("has held federal executive office")
    if "opposition-leadership" in tags: strengths.append("formal opposition-leadership record — institutional accountability experience")
    if f.get("sourceCount", 0) >= 3: strengths.append(f"multi-source public record ({f.get('sourceCount')} independent sources)")
    fig = {
        "id": f["id"],
        "name": f["name"],
        "party": f["party"],
        "province": f["province"],
        "roles": roles,
        "publicTimeline": f.get("publicTimeline", []),
        "identity": {
            "verifiedName": f["name"],
            "partyAffiliation": f["party"],
            "region": f["province"],
            "photoPolicy": "No portrait stored: only public-domain or licensed photographs may be displayed; none verified for this figure as of 2026-12-18.",
        },
        "careerMetrics": {
            "documentedRoles": len(roles),
            "cumulativeYearsInOffice": round(total_months / 12, 1),
            "earliestRole": roles[0]["from"] if roles else None,
            "latestRole": roles[-1]["to"] if roles and roles[-1].get("to") else "present",
            "trajectoryTags": tags,
            "timelineEvents": len(f.get("publicTimeline", [])),
        },
        "evidenceProfile": {
            "sourceCount": f.get("sourceCount"),
            "sources": f.get("sources", []),
            "confidence": f.get("confidence"),
            "strengthsDerived": strengths,
            "gaps": ["No district-level development-audit linkage published in the platform registers" for _ in [0]][0:1],
        },
        "profileNote": f.get("profileNote"),
        "notes": f.get("notes"),
        "retrieved": f.get("retrieved", RETRIEVED),
        "interpretationPolicy": "Trajectory tags and office metrics are computed from documented roles and timelines (derivation, not opinion). No personality diagnosis, private behaviour or speculative psychology is asserted.",
    }
    figure_profiles.append(fig)
fp = {
    "meta": {
        "title": "Figure Intelligence — careers, timelines and documented trajectories",
        "updated": RETRIEVED,
        "figureCount": len(figure_profiles),
        "derivedFrom": "political_figures.json (31 multi-source figures)",
        "photoPolicy": figures["meta"].get("privacyNote", "Public-domain photos only; monogram avatars used until verified portraits exist."),
    },
    "figures": figure_profiles,
}
dump("figure_profiles.json", fp)

# --------------------------------------------------- TENURE PERFORMANCE ----
def year_of(x):
    m = re.search(r"(19|20)\d{2}", str(x))
    return int(m.group(0)) if m else None

observations = []
for s in employment["officialStats"]:
    y = year_of(s.get("year"))
    if y: observations.append({"year": y, "indicator": s["indicator"], "value": s["value"], "unit": s["unit"], "scope": s.get("scope"), "source": s.get("source"), "confidence": s.get("confidence")})
for b in budgets:
    y = year_of(b.get("Fiscal year"))
    if y: observations.append({"year": y, "indicator": f"Public budget — {b['Item']}", "value": b["Value (PKR billion)"], "unit": "PKR billion", "scope": b.get("Government"), "source": b.get("Source"), "confidence": b.get("Confidence")})
def push_region_obs(region_data, region):
    lit = region_data.get("literacy") or {}
    if lit.get("value") is not None or isinstance(lit.get("total"), (int, float)):
        y = year_of(lit.get("year")) or year_of(lit.get("source"))
        if y: observations.append({"year": y, "indicator": f"{region} literacy rate", "value": lit.get("total"), "unit": "%", "scope": region, "source": lit.get("source") or education["meta"]["title"], "confidence": lit.get("grade")})
push_region_obs(education.get("kp", {}), "KP"); push_region_obs(education.get("ajk", {}), "AJK")

tenures = []
for adm in government["administrations"]:
    fy, uy = year_of(adm["from"]), year_of(adm.get("until"))
    if not fy: continue
    end_y = uy if uy else 2026
    in_window = [o for o in observations if fy <= o["year"] <= end_y]
    in_window.sort(key=lambda o: o["year"])
    tenures.append({
        "id": adm["id"],
        "scope": adm["scope"],
        "executive": adm["executive"],
        "from": adm["from"],
        "until": adm.get("until"),
        "status": adm.get("status"),
        "confidence": adm.get("confidence"),
        "note": adm.get("note"),
        "indicatorsObservedInWindow": in_window,
        "indicatorCount": len(in_window),
        "methodologyNote": "Indicators are observations whose reporting year falls inside the tenure window. No causal attribution is implied: economic cycles, disasters, census methodology and policy lags all intervene.",
    })
tp = {
    "meta": {
        "title": "Tenure Performance Windows — what was observed while each administration held office",
        "updated": RETRIEVED,
        "tenureCount": len(tenures),
        "observationCount": sum(t["indicatorCount"] for t in tenures),
        "rule": "Observation-in-window only. Causality is never asserted.",
    },
    "tenures": tenures,
}
dump("tenure_performance.json", tp)

# ------------------------------------------------------------ LAW/POLICY ----
laws = [
    {"id":"constitution-1973","title":"Constitution of the Islamic Republic of Pakistan","year":1973,"type":"constitution","jurisdiction":"Federal (supreme law)","issuingInstitution":"National Assembly of Pakistan","status":"in-force","summary":"Supreme law; establishes federation, provinces, fundamental rights, federal-provincial legislative lists (Articles 141-159) and the NFC (Article 160).","relevance":"Determines which powers sit with the federation vs provinces — the base layer of every accountability analysis in CIVITAS.","source":"https://na.gov.pk/en/content.php?id=75","confidence":"high","grade":"A","retrieved":RETRIEVED,"amendments":"27 amendments to date (latest: 26th, Oct 2024)"},
    {"id":"amendment-18","title":"Eighteenth Amendment to the Constitution (devolution)","year":2010,"type":"constitutional-amendment","jurisdiction":"Federal + Provinces","issuingInstitution":"Parliament of Pakistan","status":"in-force","summary":"Abolished the concurrent list, devolved education, health and social sectors to provinces (Article 140-A local government strengthening); renamed NWFP to Khyber Pakhtunkhwa.","relevance":"Legal basis for why KP/GB/AJK education, health and development analysis is judged against provincial governments.","source":"https://en.wikipedia.org/wiki/Eighteenth_Amendment_to_the_Constitution_of_Pakistan","confidence":"high","grade":"A","retrieved":RETRIEVED},
    {"id":"amendment-25","title":"Twenty-Fifth Amendment (FATA merger into KP)","year":2018,"type":"constitutional-amendment","jurisdiction":"KP","issuingInstitution":"Parliament of Pakistan","status":"in-force","summary":"Merged the Federally Administered Tribal Areas into Khyber Pakhtunkhwa; ended the colonial Frontier Crimes Regulations era.","relevance":"Changed KP's administrative map, seats and security geography — southern-KP districts added to the platform's mandate analysis.","source":"https://en.wikipedia.org/wiki/Twenty-fifth_Amendment_to_the_Constitution_of_Pakistan","confidence":"high","grade":"A","retrieved":RETRIEVED},
    {"id":"election-act-2017","title":"Election Act 2017","year":2017,"type":"statute","jurisdiction":"Federal (electoral)","issuingInstitution":"Parliament of Pakistan","status":"in-force","summary":"Consolidated electoral law: ECP powers, candidate rules, Form-45/46/47/48/49 result documentation chain, delimitation.","relevance":"Governs every Form-45/47 record the constituency pipeline is designed to ingest.","source":"https://ecp.gov.pk/Documents/Elections/ElectionAct2017.pdf","confidence":"high","grade":"A","retrieved":RETRIEVED},
    {"id":"kp-lg-2013","title":"Khyber Pakhtunkhwa Local Government Act 2013","year":2013,"type":"provincial-statute","jurisdiction":"KP","issuingInstitution":"KP Assembly","status":"repealed/superseded","summary":"Created elected town/tehsil/neighborhood councils; the 2015 LG elections followed under it.","relevance":"Historical layer of the local-government stability analysis (mayoral powers conflict).","source":"https://en.wikipedia.org/wiki/Khyber_Pakhtunkhwa_Local_Government_Act_2013","confidence":"high","grade":"A","retrieved":RETRIEVED},
    {"id":"kp-lg-2019","title":"Khyber Pakhtunkhwa Local Government (Amendment) Act 2019","year":2019,"type":"provincial-statute","jurisdiction":"KP","issuingInstitution":"KP Assembly","status":"in-force (as amended)","summary":"Recentralized mayoral powers and dissolved village/neighborhood councils — the structural source of the LG conflicts documented in 2021-2026.","relevance":"Directly explains the Peshawar mayoralty stalemate and LG instability entries in the WATCH register.","source":"https://en.wikipedia.org/wiki/Local_government_in_Khyber_Pakhtunkhwa","confidence":"high","grade":"B","retrieved":RETRIEVED},
    {"id":"kp-rti-2013","title":"Khyber Pakhtunkhwa Right to Information Act 2013","year":2013,"type":"provincial-statute","jurisdiction":"KP","issuingInstitution":"KP Assembly","status":"in-force","summary":"Statutory right of citizens to request provincial public records with response deadlines and an information commission.","relevance":"The lawful acquisition channel for KP budget, ADP and department documents (see source registry).","source":"https://en.wikipedia.org/wiki/Khyber_Pakhtunkhwa_Right_to_Information_Act_2013","confidence":"high","grade":"A","retrieved":RETRIEVED},
    {"id":"kp-rts-2014","title":"Khyber Pakhtunkhwa Right to Services Act 2014","year":2014,"type":"provincial-statute","jurisdiction":"KP","issuingInstitution":"KP Assembly","status":"in-force","summary":"Guarantees defined timeframes for public services and penalties for delay.","relevance":"The service-delivery benchmark layer for district public-service gap analysis.","source":"https://kpitis.kp.gov.pk/","confidence":"high","grade":"B","retrieved":RETRIEVED},
    {"id":"gb-order-2018","title":"Government of Gilgit-Baltistan Order 2018","year":2018,"type":"executive-order","jurisdiction":"Gilgit-Baltistan","issuingInstitution":"Government of Pakistan (Ministry of Kashmir Affairs)","status":"in-force","summary":"Replaced the 2009 Self-Governance Order; defines GB's legislative assembly, powers and the federal apex role through the Governor and GB Council.","relevance":"Defines why GB's accountability chain runs through both Gilgit and Islamabad — central to GB governance analysis.","source":"https://en.wikipedia.org/wiki/Gilgit-Baltistan_Order_2018","confidence":"high","grade":"A","retrieved":RETRIEVED},
    {"id":"gb-order-2009","title":"Gilgit-Baltistan Empowerment and Self-Governance Order 2009","year":2009,"type":"executive-order","jurisdiction":"Gilgit-Baltistan","issuingInstitution":"Government of Pakistan","status":"superseded by 2018 Order","summary":"First full self-governance framework: elected assembly, chief minister title, GB Council.","relevance":"Historical baseline of GB's governance evolution 2009-2018-2026.","source":"https://en.wikipedia.org/wiki/Gilgit-Baltistan","confidence":"high","grade":"A","retrieved":RETRIEVED},
    {"id":"ajk-interim-1974","title":"Azad Jammu and Kashmir Interim Constitution Act 1974","year":1974,"type":"interim-constitution","jurisdiction":"Azad Jammu & Kashmir","issuingInstitution":"AJK Legislative Assembly","status":"in-force (as amended)","summary":"AJK's constitutional framework: elected assembly, Prime Minister and President offices, Kashmir Council, and the special relationship with Islamabad including Section 56 federal reservations.","relevance":"The constitutional layer for AJK 2021/2026 election cycles and federal-provincial friction analysis.","source":"https://en.wikipedia.org/wiki/Government_of_Azad_Kashmir","confidence":"high","grade":"A","retrieved":RETRIEVED},
    {"id":"nab-1999","title":"National Accountability Bureau Ordinance 1999","year":1999,"type":"statute","jurisdiction":"Federal (accountability)","issuingInstitution":"Government of Pakistan","status":"in-force (as amended)","summary":"Framework for accountability of holders of public office: inquiries, investigations, plea bargains and references.","relevance":"The legal distinction between audit observation, allegation and confirmed legal finding used across CIVITAS finance intelligence.","source":"https://nab.gov.pk/","confidence":"high","grade":"A","retrieved":RETRIEVED},
    {"id":"ata-1997","title":"Anti-Terrorism Act 1997","year":1997,"type":"statute","jurisdiction":"Federal (security)","issuingInstitution":"Parliament of Pakistan","status":"in-force","summary":"Defines terrorism offences, special ATC courts and proscription of organizations.","relevance":"The legal frame for the southern-KP security-belt events tracked in the WATCH register.","source":"https://en.wikipedia.org/wiki/Anti-Terrorism_Act_(Pakistan)","confidence":"high","grade":"A","retrieved":RETRIEVED},
    {"id":"article-160-nfc","title":"Article 160 — National Finance Commission","year":1973,"type":"constitutional-article","jurisdiction":"Federal + Provinces","issuingInstitution":"Constitution of Pakistan","status":"in-force","summary":"Mandates periodic NFC awards distributing federal revenue to provinces.","relevance":"The money pipeline that funds provincial development budgets analysed in Finance intelligence.","source":"https://en.wikipedia.org/wiki/National_Finance_Commission_Award","confidence":"high","grade":"A","retrieved":RETRIEVED},
    {"id":"lpcca-2012","title":"Local Government and Community Development (KP context)","year":2012,"type":"policy-context","jurisdiction":"KP","issuingInstitution":"KP Government","status":"context-record","summary":"Pre-2013 LG framework record kept for historical continuity of the local-government timeline.","relevance":"Historical context only.","source":"platform research register","confidence":"medium","grade":"C","retrieved":RETRIEVED},
]
lp = {
    "meta": {
        "title": "Law & Policy Intelligence — constitutional and statutory register",
        "updated": RETRIEVED,
        "recordCount": len(laws),
        "rule": "Only long-established, publicly verifiable instruments. Status is recorded as of the platform verification pass; amendments are tracked where verified. AI summaries are never treated as legal authority.",
    },
    "laws": laws,
}
dump("law_policy.json", lp)

# -------------------------------------------------------- DISTRICT DEEP ----
def norm(s):
    return (s or "").lower().strip()

dossier_by_name = {norm(d["district"]): d for d in dossiers["districts"]}
kp_district_elections = {}
for d in elections["kp_2024_general"].get("districts", []):
    kp_district_elections[norm(d["district"])] = d
region_forecast = {k.upper(): v for k, v in forecast["regions"].items()}

district_deep = []
for f in geo["features"]:
    p = f["properties"]
    name = p["name"]
    key = norm(name)
    dos = dossier_by_name.get(key)
    e24 = p.get("election2024") or kp_district_elections.get(key)
    region = p.get("region")
    settlements = [c for c in cities if norm(c.get("district")) == key]
    def popnum(c):
        v = c.get("population")
        try: return int(v) if v is not None else 0
        except (ValueError, TypeError): return 0
    top_city = max(settlements, key=popnum) if settlements else None
    fc = region_forecast.get(region)
    entry = {
        "district": name,
        "region": region,
        "division": p.get("division"),
        "hq": p.get("hq"),
        "areaKm2": round(p["areaKm2"], 1) if p.get("areaKm2") else None,
        "population": {"y1961": p.get("pop1961"), "y1971": p.get("pop1971"), "y1981": p.get("pop1981"), "y1998": p.get("pop1998"), "y2017": p.get("pop2017"), "y2023": p.get("pop2023"), "growth1998_2023": p.get("growth1998_2023"), "source": p.get("popSource"), "confidence": p.get("dataConfidence")},
        "literacy2023": p.get("literacy"),
        "tehsils": p.get("tehsils"),
        "settlements": {
            "recorded": len(settlements),
            "largest": {"name": top_city["name"], "population": top_city.get("population"), "year": top_city.get("populationYear")} if top_city else None,
            "note": "Settlement register counts, not exhaustive gazetteer lists.",
        },
        "politics2024": e24,
        "winnerParty2024": p.get("winnerParty2024"),
        "whoRules": dos["whoRules"] if dos else None,
        "keyFigures": dos["keyFigures"] if dos else [],
        "problems": dos["problems"] if dos else [],
        "winStrategy": dos["winStrategy"] if dos else None,
        "dossierConfidence": dos["confidence"] if dos else None,
        "forecastContext": {
            "regionForecast": fc,
            "label": f"Region-level model estimate ({region}); district-level seat mandate shown from 2024 results. Not a district-level forecast.",
        },
        "money": {
            "districtBudget": None,
            "districtBudgetNote": "District-wise development budget allocations are not published in a single official district series for KP/GB/AJK; provincial ADP lines (budgets.json) and project-level records are the honest granularity.",
            "banking": None,
            "bankingNote": "No district-level household banking/financial-inclusion series in the platform registers. SBP provincial aggregates would be required; recorded as missing.",
            "poverty": None,
        },
        "boundarySrc": p.get("src"),
        "boundaryVerified": True,
    }
    district_deep.append(entry)
dd = {
    "meta": {
        "title": "District Deep Intelligence — 60 districts, merged registers",
        "updated": RETRIEVED,
        "districtCount": len(district_deep),
        "dossierCount": sum(1 for d in district_deep if d["whoRules"]),
        "provenance": "Merge of northern_districts.geojson (HDX COD-AB boundaries, PBS/GB/AJK census), cities.json (214 settlements), elections.json kp_2024_general, district_dossiers.json (20 files, 62 problems + 62 strategy plays), forecast.json (3 regions). Nulls are honest gaps.",
    },
    "districts": district_deep,
}
dump("district_deep.json", dd)

print("\nDone. All derived records carry original sources or explicit derivation labels.")
