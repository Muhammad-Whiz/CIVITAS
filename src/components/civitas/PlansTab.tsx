"use client";

import { useEffect, useState } from "react";
import { fetchJson } from "@/lib/civitas";

type TimelineRow = { date: string; event: string; location: string; consequence: string; source: string; confidence: string };

type PlanItem = {
  n: string; title: string; problem: string; evidence: string; intervention: string;
  cost: string; responsible: string; timeline: string; measurement: string; maintenance: string; legal: string;
};

const SIX_MONTH: PlanItem[] = [
  {
    n: "S-01", title: "Public issue register + community offices",
    problem: "Complaints vanish into informal channels; no documented, time-stamped record of local service failures exists.",
    evidence: "Workstream 17 review of grievance mechanisms — no district-level public register found in reviewed sources (Missing Data Register, item M-xx).",
    intervention: "Open a public issue register (paper + digital) in each pilot town: every complaint logged with date, location, category, status. Weekly public posting of the register summary.",
    cost: "PKR 0.5–1.0m per town per year (office space, stationery, one coordinator, data entry)",
    responsible: "Community coordination committee (volunteer) + municipal staff where they agree to participate",
    timeline: "Month 1 setup; running from Month 2",
    measurement: "share of logged issues receiving a status update within 14 days; publish weekly",
    maintenance: "Committee rotation; digital copy mirrored weekly to GitHub",
    legal: "No government powers exercised — it is a documentation and referral service only",
  },
  {
    n: "S-02", title: "Street waste collection brigades (urban pilots)",
    problem: "Uncollected waste in urban centres — documented complaint category across municipal audits.",
    evidence: "Workstream 11/17 evidence review; municipal waste-collection coverage gaps are a documented KP municipal issue (verified per-pilot-town before launch).",
    intervention: "Neighbourhood collection brigades: mapped collection points, fixed schedule, photo-verified completion log; coordinate with municipal staff for disposal sites.",
    cost: "PKR 2–4m per town for 6 months (tools, gloves, bags, transport, stipends)",
    responsible: "Volunteer brigades + municipal sanitation department (mou of cooperation)",
    timeline: "Month 2 pilot in 2 neighbourhoods; Month 3 expand",
    measurement: "kg/week collected per route (weighed), route completion %, before/after photo transects",
    maintenance: "Brigade stipends via local contributions; municipal disposal agreement formalised",
    legal: "Waste disposal requires municipal approval — operate as support to municipal systems, not replacement",
  },
  {
    n: "S-03", title: "School water &amp; toilet emergency fixes",
    problem: "Schools without drinking water or functional toilets — a small problem with enormous daily impact on attendance (esp. girls).",
    evidence: "Per-school verification required first (Workstream 06 inventory); national ASER/EMIS data document the category nationally.",
    intervention: "In the pilot district, audit 25 public schools (water source, toilet function, boundary wall), then fix the worst 10 with local plumbers/masons at standardised small grants.",
    cost: "PKR 0.15–0.4m per school depending on defect; 10 schools ≈ PKR 1.5–4m",
    responsible: "Community school committees; education department informed; local contractors",
    timeline: "Month 2 audit; Month 3–4 fixes",
    measurement: "pre/post audit of each school (photos + water test where applicable); attendance where school shares EMIS data",
    maintenance: "School committee maintenance fund; quarterly re-check",
    legal: "Fixes inside school buildings require education department consent — obtain written NOC",
  },
  {
    n: "S-04", title: "Medical camp rotation (remote valleys)",
    problem: "Long travel times to BHU/RHC in mountain districts; specialist care effectively unavailable.",
    evidence: "Health facility travel-time analysis pending (Workstream 09); documented camp models exist (transparency: camp ≠ hospital).",
    intervention: "Monthly specialist camps (general + gynae + child) at 3 pilot valley sites with district health office coordination; medicine stock from licensed suppliers; referral pathway documented.",
    cost: "PKR 0.2–0.5m per camp-day (doctors honoraria, medicines, logistics) — 18 camp-days ≈ PKR 4–9m",
    responsible: "Licensed physicians; district health authority coordination; community volunteers",
    timeline: "Month 3 first camp; monthly thereafter",
    measurement: "patients seen, referrals issued, medicines dispensed (logged); follow-up rate at 30 days for referral cases",
    maintenance: "Handover proposal to district health office; camp calendar published",
    legal: "Camps require health department permission and licensed practitioners only",
  },
  {
    n: "S-05", title: "Skills &amp; employment facilitation desk",
    problem: "Youth unemployment and information asymmetry: vacancies and training schemes exist but reach employers/applicants poorly.",
    evidence: "Workstream 16 survey research (to field in Month 1) quantifies the local gap; national labour-force survey documents the category.",
    intervention: "Weekly employment desk: register jobseekers + local employers; run short courses (tourism service, masonry, solar O&M) with certified trainers; link to existing government schemes (documented, not invented).",
    cost: "PKR 1.5–3m for 6 months (coordinator, trainer fees, materials)",
    responsible: "Community coordination committee; TEVTA-registered trainers where possible",
    timeline: "Month 3 launch",
    measurement: "placements achieved (verified with employer), course completion %, trainee follow-up at 90 days",
    maintenance: "Fee-for-service placement model explored for sustainability",
    legal: "Standard labour law compliance; no unlicensed training claims",
  },
  {
    n: "S-06", title: "Drinking water point rehabilitation",
    problem: "Broken hand pumps/spring-fed schemes in rural settlements.",
    evidence: "Each water point individually verified before work (no blanket claims); water-quality testing at pilot points.",
    intervention: "Map, test and rehabilitate 15 water points in the pilot district using standardised parts and local technicians; publish per-point cost and photos.",
    cost: "PKR 0.03–0.15m per point; 15 points ≈ PKR 1–2m",
    responsible: "Local technicians + water-user committee per point",
    timeline: "Month 3–5",
    measurement: "water quality test results pre/post; functional status re-checked at 60 and 120 days",
    maintenance: "User committee with small monthly contribution for spare parts",
    legal: "Coordination with PHED/local government for scheme connections",
  },
  {
    n: "S-07", title: "Transparent reporting machine",
    problem: "Public trust collapses when money and progress are invisible.",
    evidence: "Trust research (Part 5 directive): promise-fulfilment and complaint response are the dominant documented trust factors.",
    intervention: "Monthly public report (Urdu + English) with every rupee in/out, every issue-register update, every project photo; published on the CIVITAS site and GitHub (immutable commits).",
    cost: "PKR 0.1m/month (printing + translation)",
    responsible: "Programme secretariat",
    timeline: "From Month 1 — no waiting",
    measurement: "report published on schedule each month; independent re-verification of a random 10% of claims",
    maintenance: "Permanent function; annual external audit",
    legal: "N/A — voluntary transparency",
  },
];

const FIVE_YEAR = [
  {
    year: "Year 1 — Foundations",
    focus: "Baseline & quick wins",
    items: [
      "Complete geographic + infrastructure baseline (Workstreams 01–04, 08–12): district scorecards v1",
      "Six-month programme delivered in 3 pilot towns; independent inspection at month 6",
      "Feasibility studies: district waste systems, 2 road segments, 1 water scheme, tourism waste pilot",
      "Community needs survey (n≈1,200 per region, representative sampling, published methodology)",
      "Public finance tracker v1: ADP schemes for pilot districts — allocation vs progress",
    ],
  },
  {
    year: "Year 2 — Infrastructure",
    focus: "Water, sanitation, transport, connectivity",
    items: [
      "Waste collection + disposal systems operating in pilot municipalities (equipment + route design + fee model)",
      "Water scheme rehabilitations scaled to 10 settlements; all with user-committee O&M plans",
      "Two priority road segment rehabilitations with documented cost/km (tendered transparently)",
      "Public transport pilot: fixed-timetable minibus loop on one corridor with published timetable",
      "Broadband: document gaps; partner with USF-funded projects — no private duplication",
    ],
  },
  {
    year: "Year 3 — Economic development",
    focus: "Tourism, agriculture, skills, enterprise",
    items: [
      "Tourism waste + sanitation infrastructure at 3 destinations (seasonal capacity documented)",
      "Agriculture: cold-storage or grading facility pilot; market-linkage agreements with documented volumes",
      "Small-industrial plot / workshop cluster feasibility completed with demand evidence",
      "Skills academy running 6 course tracks with 70%+ placement target (verified)",
      "Destination marketing: honest assets, no invented attractions",
    ],
  },
  {
    year: "Year 4 — Urban transformation",
    focus: "Public spaces, municipal systems, land-use",
    items: [
      "One public square / riverfront upgrade per pilot town (design competition, local materials)",
      "Municipal finance: property-tax enrolment support + published collection dashboards (government-led, CIVITAS monitors)",
      "Street lighting conversion to solar at documented dark-spot audit points",
      "Housing & land-use: publish settlement-growth maps; support municipal masterplan process",
      "Drainage masterplan for one flood-prone urban ward (engineering study + phased works)",
    ],
  },
  {
    year: "Year 5 — Sustainability",
    focus: "Maintenance, institutions, independent evaluation",
    items: [
      "Maintenance endowments/fee models for every asset built — no asset without an O&M plan",
      "Institutional handover: community bodies formalised; municipal MoUs renewed",
      "Independent evaluation of the full five-year portfolio (external evaluators, published)",
      "Regional scorecards v3 with time-series (2026 → 2031) — the platform becomes the evidence base",
      "Next five-year strategy drafted from measured results, not aspirations",
    ],
  },
];

type Scenario = {
  horizon: string; bau: string; accel: string; adverse: string; indicator: string;
};

const SCENARIOS: Scenario[] = [
  {
    horizon: "6 months (mid-2027)",
    bau: "KP: PTI government continues with budget execution scrutiny; GB: delayed election eventually notified or continues in caretaker (documented at trigger); AJK: PML(N) consolidation of power after PTI boycott.",
    accel: "If service pilots demonstrate measurable gains, neighbouring communities demand replication — registers expand to 10+ towns.",
    adverse: "Security deterioration in southern KP districts compresses activity to mountain corridors; funding volatility.",
    indicator: "GB election notification; KP ADP utilisation quarterly reports; AJK government formation stability",
  },
  {
    horizon: "1–2 years (2027–2028)",
    bau: "District infrastructure gaps persist; Dasu Stage-1 progresses toward partial generation; tourism keeps growing in Swat/Hunza with waste pressure rising.",
    accel: "CIVITAS-scored districts attract donor/USF follow-through on documented gaps.",
    adverse: "Hydrological extremes (GLOF/flood) set back corridors — Hassanabad-type events repeat (2022 precedent).",
    indicator: "WAPDA Dasu milestones; tourist arrivals (documented); GLOF-II coverage expansion",
  },
  {
    horizon: "3–5 years (2029–2031)",
    bau: "New KP districts (40-count) mature administratively; 2029 elections cycle re-draws accountability baseline; Diamer-Basha reservoir formation changes upstream livelihoods.",
    accel: "District scorecards drive competitive allocation — documented gaps become funded schemes.",
    adverse: "Climate-stress compounding: glacier retreat affects agriculture/hydrology; out-migration of skilled youth accelerates.",
    indicator: "2029 general election results; Diamer-Basha resettlement documentation; census 2028 planning",
  },
];

export default function PlansTab() {
  const [timeline, setTimeline] = useState<TimelineRow[]>([]);
  const [view, setView] = useState<"six" | "five" | "scenarios">("six");
  useEffect(() => {
    fetchJson<TimelineRow[]>("/data/timeline.json").then(setTimeline).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-3xl">From intelligence to delivery</h1>
        <p className="mt-1.5 text-[12.5px] text-[#9aa69b] max-w-3xl">
          Every programme states problem → evidence → solution → cost → responsible party → timeline → measurement →
          maintenance. Costs are planning estimates in PKR (low–high ranges), never invented certainties. Volunteer work,
          NGO action and anything requiring government approval are clearly separated.
        </p>
      </header>

      <div className="flex gap-1.5 flex-wrap" role="tablist" aria-label="Plan views">
        {([["six", "Six-month programme"], ["five", "Five-year masterplan"], ["scenarios", "Future scenarios"]] as const).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={view === id}
            onClick={() => setView(id)}
            className={`px-3.5 py-2 rounded-lg text-[12.5px] border ${view === id ? "border-[#d6ad58] text-[#d6ad58] bg-[#1a221c] font-semibold" : "border-[#26302a] text-[#9aa69b] hover:text-[#edf2ec]"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {view === "six" && (
        <div className="space-y-4">
          <div className="border border-[#26302a] rounded-xl bg-[#0a0e0b] p-4 text-[12px] text-[#9aa69b] leading-relaxed">
            <b className="text-[#d6ad58]">Six-month cadence:</b> Month 1 listen &amp; register → Month 2 organise &amp; budget →
            Month 3 start delivering → Month 4 expand &amp; publish → Month 5 independent inspection → Month 6 public
            report with verifiable results. One pilot district per region; per-town plans differ (mountain settlement ≠
            urban municipality ≠ agricultural town ≠ tourism town).
          </div>
          {SIX_MONTH.map((p) => (
            <div key={p.n} className="border border-[#26302a] bg-[#121814] rounded-xl overflow-hidden">
              <div className="px-4 sm:px-5 py-3 border-b border-[#1a221c] flex items-center gap-3">
                <span className="font-data text-[10px] text-[#d6ad58] border border-[#3a463d] rounded px-2 py-0.5">{p.n}</span>
                <h3 className="font-display text-lg">{p.title}</h3>
              </div>
              <div className="px-4 sm:px-5 py-4 grid md:grid-cols-2 gap-x-8 gap-y-2 text-[12px]">
                <Field k="Problem" v={p.problem} />
                <Field k="Evidence" v={p.evidence} />
                <Field k="Intervention" v={p.intervention} />
                <Field k="Cost (estimate range)" v={p.cost} />
                <Field k="Responsible" v={p.responsible} />
                <Field k="Timeline" v={p.timeline} />
                <Field k="Measurement" v={p.measurement} />
                <Field k="Maintenance" v={p.maintenance} />
                <Field k="Legal boundary" v={p.legal} />
              </div>
            </div>
          ))}
        </div>
      )}

      {view === "five" && (
        <div className="grid lg:grid-cols-2 gap-4">
          {FIVE_YEAR.map((y) => (
            <div key={y.year} className="border border-[#26302a] bg-[#121814] rounded-xl p-5">
              <div className="font-data text-[10px] text-[#d6ad58] uppercase tracking-wider">{y.focus}</div>
              <h3 className="font-display text-xl mt-0.5 mb-3">{y.year}</h3>
              <ul className="space-y-2 text-[12px] text-[#c3cdc2]">
                {y.items.map((it, i) => (
                  <li key={i} className="flex gap-2.5 leading-snug">
                    <span className="font-data text-[10px] text-[#5f6d60] mt-0.5">{String(i + 1).padStart(2, "0")}</span>
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {view === "scenarios" && (
        <div className="space-y-4">
          <div className="border border-[#26302a] rounded-xl bg-[#0a0e0b] p-4 text-[12px] text-[#9aa69b] leading-relaxed">
            Scenarios are <b className="text-[#edf2ec]">assumptions-driven outlooks, not predictions</b>. Each names its
            leading indicators so anyone can check whether reality is tracking the BAU, accelerated or adverse path.
          </div>
          <div className="overflow-x-auto scroll-slim">
            <table className="w-full text-[12px] min-w-[760px]">
              <thead>
                <tr className="text-left text-[#7d8a7f] border-b border-[#26302a]">
                  <th className="px-3 py-2.5 font-medium">Horizon</th>
                  <th className="px-3 py-2.5 font-medium">Business as usual</th>
                  <th className="px-3 py-2.5 font-medium">Accelerated development</th>
                  <th className="px-3 py-2.5 font-medium">Adverse conditions</th>
                  <th className="px-3 py-2.5 font-medium">Leading indicators</th>
                </tr>
              </thead>
              <tbody>
                {SCENARIOS.map((s) => (
                  <tr key={s.horizon} className="border-b border-[#1a221c] align-top">
                    <td className="px-3 py-3 font-data text-[#d6ad58] whitespace-nowrap">{s.horizon}</td>
                    <td className="px-3 py-3 text-[#c3cdc2]">{s.bau}</td>
                    <td className="px-3 py-3 text-[#c3cdc2]">{s.accel}</td>
                    <td className="px-3 py-3 text-[#c3cdc2]">{s.adverse}</td>
                    <td className="px-3 py-3 text-[#9aa69b]">{s.indicator}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {timeline.length > 0 && (
            <div className="border border-[#26302a] rounded-xl bg-[#121814] p-5">
              <h3 className="font-display text-lg mb-3">Documented history the scenarios stand on</h3>
              <div className="space-y-2.5 max-h-[380px] overflow-y-auto scroll-slim pr-2">
                {[...timeline].reverse().map((t, i) => (
                  <div key={i} className="flex gap-3 text-[12px] border-b border-[#1a221c] pb-2.5 last:border-0">
                    <span className="font-data text-[10.5px] text-[#d6ad58] w-20 shrink-0">{t.date}</span>
                    <div>
                      <span className="text-[#edf2ec] font-medium">{t.event}</span>
                      <span className="text-[#7d8a7f]"> — {t.location}</span>
                      <div className="text-[#9aa69b] leading-snug mt-0.5">{t.consequence}</div>
                      <div className="font-data text-[9.5px] text-[#5f6d60] mt-1">{t.source} · confidence: {t.confidence}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Field({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <div className="font-data text-[9.5px] text-[#d6ad58] uppercase tracking-wider mb-0.5">{k}</div>
      <div className="text-[#c3cdc2] leading-snug">{v}</div>
    </div>
  );
}
