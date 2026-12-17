"use client";

import { useEffect, useMemo, useState } from "react";
import { fetchJson, fmtPop, PARTY_META } from "@/lib/civitas";
import type { DistrictProps } from "@/lib/civitas";

type DistrictSeat = { division: string; district: string; seats: number; PTI: number; JUI_F: number; PML_N: number; PPP: number; PTI_P: number; ANP: number; IND: number; Others: number };
type Elections = {
  kp_2024_general: { date: string; contested_seats: number; total_seats: number; registered_voters: number; turnout_pct: number; districts: DistrictSeat[]; source: string; confidence: string };
  gb_2020: { parties: { party: string; seats_won: number }[]; status_dec2026: string };
  ajk_2026: { parties: { party: string; seats_won: number }[]; key_change: string };
  meta: { retrieved: string };
};

// ---- The 12 plays (strategy frameworks, not predictions) ----
type Play = {
  id: number;
  pillar: "Serve & Prove" | "Organize" | "Persuade" | "Mobilize";
  title: string;
  principle: string;
  actions: string[];
  kpi: string;
  caution?: string;
};

const PLAYS: Play[] = [
  {
    id: 1, pillar: "Serve & Prove", title: "Fix the water tank first",
    principle: "Voters remember who fixed the thing they touch daily. Three visible micro-repairs per union council beat one mega-announcement.",
    actions: [
      "Pick 3 visible failures per UC: water supply, school roof, road patch",
      "Publish before / after photographs with dates and cost",
      "Close every promise within 30 days or say publicly why not",
    ],
    kpi: "% of published micro-promises closed within 30 days",
  },
  {
    id: 2, pillar: "Serve & Prove", title: "Open the budget book",
    principle: "Allocations are not spending. Publishing ADP allocation vs actual utilisation builds trust that cannot be bought.",
    actions: [
      "Publish scheme-level ADP allocation vs utilisation each quarter",
      "Hold a weekly khuli katcheri (open public hearing) in each tehsil",
      "Report pending liabilities honestly, including carried-over schemes",
    ],
    kpi: "schemes published vs total district ADP schemes",
  },
  {
    id: 3, pillar: "Serve & Prove", title: "Proof-of-life audits",
    principle: "A hospital with walls but no staffed beds is not a hospital. Functional-output audits separate credibility from ribbon-cutting.",
    actions: [
      "Monthly scorecard: teachers present, staffed beds, ambulances operational",
      "Photograph + date + named official for every entry",
      "Publish the bad months too — honesty is the differentiator",
    ],
    kpi: "unbroken monthly scorecard streak per district",
    caution: "Never present a proposed project as completed (CIVITAS honesty contract).",
  },
  {
    id: 4, pillar: "Organize", title: "Ten-person cell network",
    principle: "Winner margins are thin — machinery wins. A listening cell in every union council turns grievance into loyalty.",
    actions: [
      "One registered cell per UC: named lead, 10 members, weekly report",
      "Door-to-door listening drives; log issues into the ward register",
      "Monthly cell review with the district organiser",
    ],
    kpi: "% of union councils with an active reporting cell",
  },
  {
    id: 5, pillar: "Organize", title: "Jirga & mosque protocol",
    principle: "Institutional respect is non-negotiable in the North. Attend, listen, help solve — never use sectarian framing for gain.",
    actions: [
      "Scheduled courtesy visits to elders and clergy; no requests during first visits",
      "Neutrality protocol: no party symbols inside worship spaces without invitation",
      "Conflict-resolution desk that works with (not against) the jirga system",
    ],
    kpi: "structured engagement visits per month per tehsil",
    caution: "Zero sectarian appeals, zero doxxing, zero personal attacks — spec §security.",
  },
  {
    id: 6, pillar: "Organize", title: "Polling-station machinery",
    principle: "Turnout gaps are won at the station, not on TV. Trained polling agents protect every vote and build the Form-45 record.",
    actions: [
      "Recruit + train 1+ agent per station; drills with sample Form-45 flow",
      "Aggregate-station result log after each poll (public-level only)",
      "Legal-awareness session on ECP rules for agents",
    ],
    kpi: "% of stations with a trained agent on duty",
  },
  {
    id: 7, pillar: "Persuade", title: "Youth services ledger",
    principle: "The largest bloc in the North is young. Grounds, exam-prep camps and free internet points are visible daily proof.",
    actions: [
      "One youth space per city: cricket/football ground upkeep, exam camp, WiFi point",
      "Publish a quarterly youth services ledger with costs",
      "Youth advisory board with published minutes",
    ],
    kpi: "registrations + programme attendance per quarter",
  },
  {
    id: 8, pillar: "Persuade", title: "Close the women's vote gap",
    principle: "Historically low female turnout in parts of KP/GB means entire blocs stay home. Women-led desks open them legally and respectfully.",
    actions: [
      "Women-only campaign desks with female organisers",
      "Female polling agent coverage for women's station queues",
      "Transport + ID-support drives for women voters (ECP-compliant)",
    ],
    kpi: "female agents per station; women's queue length vs prior election",
    caution: "Needs ECP polling-station gender data (Form-D) — pending in dataset, fill when verified.",
  },
  {
    id: 9, pillar: "Persuade", title: "Narrative discipline",
    principle: "One measurable promise per month, correct errors publicly within 24 hours. Discipline compounds into trust.",
    actions: [
      "Promise tracker: 1 commitment / month with date + metric",
      "24-hour public correction policy for wrong claims",
      "Never attack individuals — critique records only",
    ],
    kpi: "promise-tracker accuracy and correction turnaround",
  },
  {
    id: 10, pillar: "Mobilize", title: "Turnout maths",
    principle: "Aggregate polling-station results reveal soft abstention without profiling any individual. GOTV where abstention is highest.",
    actions: [
      "Station-level aggregate turnout analysis after each poll",
      "GOTV micro-plan for the lowest-turnout stations only",
      "Reminder network through cell leads (Play 4)",
    ],
    kpi: "turnout delta vs previous election at station-aggregate level",
  },
  {
    id: 11, pillar: "Mobilize", title: "Winback desks",
    principle: "AJK 2026 proved blocs move fast (PTI boycott → PML(N) +23 seats). Win-back is listening, not lecturing.",
    actions: [
      "Past-supporter winback desks: listen-first conversations, no loyalty oaths",
      "Grievance register with named follow-up and closure",
      "Report closures monthly in public",
    ],
    kpi: "grievances closed vs opened per month",
  },
  {
    id: 12, pillar: "Mobilize", title: "Alliance arithmetic",
    principle: "Where the runner-up vote concentrates in one other party, a written pact changes the outcome. Clarity beats vibes.",
    actions: [
      "Identify districts where opposition seats concentrate in one party",
      "Negotiate formal, written, published seat-adjustment terms",
      "Deliver the pact on time — credibility of pacts is future capital",
    ],
    kpi: "number of pacts with published terms; delivery rate on pact items",
  },
];

const PILLAR_COLOR: Record<Play["pillar"], string> = {
  "Serve & Prove": "#4e9c6f",
  Organize: "#d6ad58",
  Persuade: "#c97a5a",
  Mobilize: "#a8323e",
};

function hhi(seats: number[]): number {
  const total = seats.reduce((a, b) => a + b, 0);
  if (total <= 0) return 0;
  return seats.reduce((s, x) => s + (x / total) ** 2, 0);
}

export default function PartyGrowthTab() {
  const [el, setEl] = useState<Elections | null>(null);
  const [feats, setFeats] = useState<DistrictProps[]>([]);
  const [sel, setSel] = useState<string>("");
  const [pillarFilter, setPillarFilter] = useState<string>("ALL");

  useEffect(() => {
    fetchJson<Elections>("/data/elections.json").then(setEl).catch(() => {});
    fetchJson<{ features: { properties: DistrictProps }[] }>("/data/geo/northern_districts.geojson")
      .then((g) => setFeats(g.features.map((f) => f.properties)))
      .catch(() => {});
  }, []);

  const kpRows = useMemo(() => {
    if (!el) return [];
    const litVals = feats.filter((f) => f.region === "KP" && f.literacy).map((f) => f.literacy as number);
    const litMean = litVals.length ? litVals.reduce((a, b) => a + b, 0) / litVals.length : 0;
    const maxPop = Math.max(...feats.filter((f) => f.region === "KP").map((f) => f.pop2023 ?? 0), 1);

    return el.kp_2024_general.districts.map((d) => {
      const parts = [d.PTI, d.JUI_F, d.PML_N, d.PPP, d.PTI_P, d.ANP, d.IND, d.Others];
      const comp = 1 - hhi(parts); // 0 = one-party dominance, 1 = perfectly fragmented
      const entries: [string, number][] = [["PTI", d.PTI], ["JUI_F", d.JUI_F], ["PML_N", d.PML_N], ["PPP", d.PPP], ["PTI_P", d.PTI_P], ["ANP", d.ANP], ["IND", d.IND]];
      const sorted = [...entries].sort((a, b) => b[1] - a[1]);
      const winner = sorted[0];
      const runner = sorted[1];
      const oppSeats = d.seats - winner[1];
      const oppConc = oppSeats > 0 && runner[1] > 0 ? runner[1] / oppSeats : 0;
      const prop = feats.find((f) => f.name === d.district);
      const pop = prop?.pop2023 ?? 0;
      const lit = prop?.literacy ?? null;
      const margin = winner[1] - runner[1];
      // Opportunity score — formula published below the table
      const popW = pop / maxPop;
      const litGap = lit ? Math.min(1, Math.abs(lit - litMean) / 40) : 0;
      const score = Math.round(comp * 30 + oppConc * 20 + popW * 30 + litGap * 20);
      return { ...d, comp, oppConc, pop, lit, margin, winner, runner, score };
    }).sort((a, b) => b.score - a.score);
  }, [el, feats]);

  const selRow = kpRows.find((r) => r.district === sel);

  const recommendedPlays = useMemo(() => {
    if (!selRow) return [];
    const picks = new Set<number>();
    if (selRow.margin <= 1) { picks.add(4); picks.add(6); picks.add(10); picks.add(11); }
    else if (selRow.oppConc >= 0.6) { picks.add(12); picks.add(9); picks.add(1); }
    else { picks.add(1); picks.add(2); picks.add(9); }
    if (selRow.lit != null && selRow.lit < 50) { picks.add(1); picks.add(3); picks.add(5); }
    if (selRow.lit != null && selRow.lit >= 50) { picks.add(2); picks.add(8); picks.add(9); }
    if (selRow.pop > 1_000_000) { picks.add(7); }
    else { picks.add(4); picks.add(5); }
    return PLAYS.filter((p) => picks.has(p.id));
  }, [selRow]);

  if (!el) return <div className="py-20 text-center font-data text-[12px] text-[#7d8a7f]">loading electoral dataset…</div>;

  const pillars = [...new Set(PLAYS.map((p) => p.pillar))];

  return (
    <div className="space-y-8">
      <header>
        <div className="font-data text-[10px] tracking-[0.25em] uppercase text-[#d6ad58]">Party growth planner</div>
        <h1 className="font-display text-3xl mt-1">How parties win the North — and how to grow there</h1>
        <p className="mt-2 text-[13px] text-[#9aa69b] max-w-3xl leading-relaxed">
          A lawful, public-records-based growth planner: what the verified seat data says, where opportunity concentrates,
          and which organising plays historically earn trust. <b className="text-[#edf2ec]">Strategic guidance, not prediction.</b>{" "}
          No individual voter profiling is used or permitted.
        </p>
      </header>

      {/* Region standing */}
      <section className="grid md:grid-cols-3 gap-3 text-[12.5px]">
        <div className="border border-[#26302a] rounded-xl bg-[#121814] p-4">
          <div className="font-data text-[10px] text-[#7d8a7f] uppercase">KP · under Governor&apos;s Rule since 11 Oct 2026</div>
          <div className="mt-1.5 font-display text-lg text-[#edf2ec]">PTI 93 / 115 general seats</div>
          <p className="mt-1.5 text-[#9aa69b] leading-snug">Dominated by one bloc — growth here is defensive for PTI, alliance arithmetic for everyone else.</p>
        </div>
        <div className="border border-[#26302a] rounded-xl bg-[#121814] p-4">
          <div className="font-data text-[10px] text-[#7d8a7f] uppercase">GB · PPP government since Jul 2026</div>
          <div className="mt-1.5 font-display text-lg text-[#edf2ec]">PPP 15 / 33 (Jun 2026) · CM Amjad Hussain</div>
          <p className="mt-1.5 text-[#9aa69b] leading-snug">PTI&apos;s incumbency collapsed 22 → 1 while turnout rose 48.12% → 57.69% — organisation and consolidation beat an absent party.</p>
        </div>
        <div className="border border-[#26302a] rounded-xl bg-[#121814] p-4">
          <div className="font-data text-[10px] text-[#7d8a7f] uppercase">AJK · after Jul–Aug 2026 election</div>
          <div className="mt-1.5 font-display text-lg text-[#edf2ec]">PML(N) 31 / 53 · PPP 14</div>
          <p className="mt-1.5 text-[#9aa69b] leading-snug">{el.ajk_2026.key_change.slice(0, 160)} Growth requires rebuilding from boycott damage.</p>
        </div>
      </section>

      {/* Verified shifts — evidence base */}
      <section className="border border-[#26302a] rounded-xl bg-[#121814] p-5">
        <h2 className="font-display text-xl">Verified shifts — the 2026 evidence base</h2>
        <p className="text-[11.5px] text-[#7d8a7f] mt-0.5 mb-4">Real, sourced movements in party fortune. Each row is a lesson the plays above operationalise. Sources: Wikipedia election pages (GB 2026, AJK 2026), Al Jazeera 15 Dec 2026 — retrieved 18 Dec 2026.</p>
        <div className="grid md:grid-cols-3 gap-3">
          <div className="border border-[#26302a] rounded-lg p-4">
            <div className="font-data text-[10px] text-[#d6ad58] uppercase tracking-wider">GB · Jun 2026 · verified</div>
            <div className="mt-1.5 text-[13.5px] font-medium text-[#edf2ec]">PTI 22 → 1; PPP 5 → 15</div>
            <p className="mt-1.5 text-[11.5px] text-[#9aa69b] leading-snug">A five-month caretaker gap did not suppress the vote — turnout climbed to 57.69%. A party that stops showing up loses an entire assembly in one cycle, even with no incumbent to run against it. PML(N) + IPP consolidated the anti-incumbent bloc (31/33 combined).</p>
          </div>
          <div className="border border-[#26302a] rounded-lg p-4">
            <div className="font-data text-[10px] text-[#d6ad58] uppercase tracking-wider">AJK · Jul–Aug 2026 · verified</div>
            <div className="mt-1.5 text-[13.5px] font-medium text-[#edf2ec]">Boycott cost PTI everything: PML(N) 7 → 31</div>
            <p className="mt-1.5 text-[11.5px] text-[#9aa69b] leading-snug">Boycotting cedes the field: seats flow to whoever contests. Play 11 (winback desks) and Play 12 (alliance arithmetic) exist because of this result — grievance channels must stay open inside the assembly, not outside it.</p>
          </div>
          <div className="border border-[#26302a] rounded-lg p-4">
            <div className="font-data text-[10px] text-[#d6ad58] uppercase tracking-wider">KP &amp; AJK streets · Oct–Dec 2026 · verified</div>
            <div className="mt-1.5 text-[13.5px] font-medium text-[#edf2ec]">Governor&apos;s rule extended to 11 Feb 2027; JAAC sit-in ended 9 Dec</div>
            <p className="mt-1.5 text-[11.5px] text-[#9aa69b] leading-snug">Six months of organised grievance (JAAC, from 7 Jun) forced an agenda onto Islamabad — then ended in a negotiated stand-down with tensions lingering. Movements convert to power only when paired with service delivery and legal organisation (Plays 1–3).</p>
          </div>
        </div>
      </section>

      {/* Opportunity table */}
      <section className="border border-[#26302a] rounded-xl bg-[#121814] overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#26302a]">
          <h2 className="font-display text-xl">KP district opportunity index</h2>
          <p className="text-[11.5px] text-[#7d8a7f] mt-0.5">
            Score = competition 30% + opposition concentration 20% + population weight 30% + literacy-gap 20% — computed
            only from fields in this dataset. Higher = bigger organising prize.
          </p>
        </div>
        <div className="max-h-[420px] overflow-y-auto scroll-slim">
          <table className="w-full text-[11.5px]">
            <thead className="sticky top-0 bg-[#0a0e0b]">
              <tr className="text-left text-[#7d8a7f]">
                <th className="px-4 py-2 font-medium">District</th>
                <th className="px-3 py-2 text-center font-medium">Score</th>
                <th className="px-3 py-2 text-center font-medium">Seats</th>
                <th className="px-3 py-2 font-medium">Leader</th>
                <th className="px-3 py-2 text-center font-medium">Margin</th>
                <th className="px-3 py-2 text-center font-medium">Opp conc.</th>
                <th className="px-3 py-2 text-right font-medium">Pop (2023)</th>
                <th className="px-3 py-2 text-center font-medium">Lit.</th>
                <th className="px-3 py-2 font-medium">Playbook</th>
              </tr>
            </thead>
            <tbody>
              {kpRows.map((r) => {
                const wm = PARTY_META[r.winner[0]] ?? PARTY_META.IND;
                return (
                  <tr key={r.district} className={`border-t border-[#1a221c] hover:bg-[#0a0e0b] ${sel === r.district ? "bg-[#0a0e0b]" : ""}`}>
                    <td className="px-4 py-1.5 text-[#edf2ec] font-medium">{r.district}</td>
                    <td className="px-3 py-1.5 text-center font-data text-[#d6ad58]">{r.score}</td>
                    <td className="px-3 py-1.5 text-center font-data">{r.seats}</td>
                    <td className="px-3 py-1.5 font-data" style={{ color: wm.color }}>{wm.short} {r.winner[1]}</td>
                    <td className="px-3 py-1.5 text-center font-data">{r.margin}</td>
                    <td className="px-3 py-1.5 text-center font-data">{r.oppConc > 0 ? `${Math.round(r.oppConc * 100)}%` : "—"}</td>
                    <td className="px-3 py-1.5 text-right font-data">{fmtPop(r.pop)}</td>
                    <td className="px-3 py-1.5 text-center font-data">{r.lit ?? "?"}%</td>
                    <td className="px-3 py-1.5">
                      <button onClick={() => setSel(sel === r.district ? "" : r.district)} className="font-data text-[10px] px-2 py-1 rounded border border-[#3a463d] text-[#9aa69b] hover:text-[#d6ad58] hover:border-[#d6ad58]">
                        {sel === r.district ? "close" : "open"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="p-3 border-t border-[#26302a] font-data text-[10px] text-[#5f6d60]">
          Source: ECP 2024 district aggregates + PBS 2023 census join · per-district turnout and gender-split data pending ECP Form-45/Form-D verification — marked unknown until then.
        </div>
      </section>

      {/* District playbook */}
      {selRow && (
        <section className="border border-[#d6ad58]/40 rounded-xl bg-[#0a0e0b] p-5">
          <div className="flex items-baseline justify-between flex-wrap gap-2">
            <h3 className="font-display text-xl">{selRow.district} — growth playbook</h3>
            <span className="font-data text-[11px] text-[#d6ad58]">score {selRow.score}/100 · margin {selRow.margin} · {selRow.seats} seats</span>
          </div>
          <p className="mt-1 text-[12px] text-[#9aa69b]">
            Leader {((PARTY_META[selRow.winner[0]] ?? PARTY_META.IND).short)} ({selRow.winner[1]}), runner-up {(PARTY_META[selRow.runner[0]] ?? PARTY_META.IND).short} ({selRow.runner[1]}).{" "}
            {selRow.margin <= 1
              ? "Thin margin → defend with machinery plays (cells, polling agents, turnout maths)."
              : selRow.oppConc >= 0.6
                ? "Opposition concentrated in one bloc → alliance arithmetic applies."
                : "Comfortable lead → grow through delivery credibility and narrative discipline."}
          </p>
          <div className="mt-4 grid sm:grid-cols-2 gap-3">
            {recommendedPlays.map((p) => (
              <div key={p.id} className="border border-[#26302a] rounded-lg p-3.5 bg-[#121814]">
                <div className="font-data text-[9.5px] uppercase tracking-wider" style={{ color: PILLAR_COLOR[p.pillar] }}>{p.pillar}</div>
                <div className="font-display text-[15px] mt-0.5">{p.title}</div>
                <p className="text-[11.5px] text-[#9aa69b] mt-1 leading-snug">{p.principle}</p>
                <div className="mt-2 font-data text-[10px] text-[#5f6d60]">KPI: {p.kpi}</div>
              </div>
            ))}
          </div>
          <p className="mt-3 font-data text-[10px] text-[#5f6d60]">
            Recommendation rules are published: margin ≤1 → defend set · opposition concentration ≥60% → alliance set · literacy &lt;50% → delivery-credibility set · pop &gt;1M → youth-led set.
          </p>
        </section>
      )}

      {/* 12 plays */}
      <section>
        <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
          <h2 className="font-display text-2xl">The 12 plays of winning people</h2>
          <div className="flex gap-1 flex-wrap">
            {["ALL", ...pillars].map((p) => (
              <button
                key={p}
                onClick={() => setPillarFilter(p)}
                className={`px-3 py-1.5 rounded-lg text-[11.5px] font-data border transition-colors ${
                  pillarFilter === p ? "border-[#d6ad58] text-[#d6ad58] bg-[#d6ad58]/10" : "border-[#3a463d] text-[#9aa69b] hover:text-[#edf2ec]"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-3">
          {PLAYS.filter((p) => pillarFilter === "ALL" || p.pillar === pillarFilter).map((p) => (
            <article key={p.id} className="border border-[#26302a] rounded-xl bg-[#121814] p-5 hover:border-[#3a463d] transition-colors">
              <div className="flex items-center justify-between">
                <span className="font-data text-[9.5px] uppercase tracking-wider px-2 py-0.5 rounded border" style={{ color: PILLAR_COLOR[p.pillar], borderColor: `${PILLAR_COLOR[p.pillar]}55` }}>
                  {p.pillar}
                </span>
                <span className="font-data text-[11px] text-[#5f6d60]">play {String(p.id).padStart(2, "0")}</span>
              </div>
              <h3 className="font-display text-lg mt-2 text-[#edf2ec]">{p.title}</h3>
              <p className="text-[12px] text-[#9aa69b] mt-1.5 leading-relaxed">{p.principle}</p>
              <ul className="mt-3 space-y-1 text-[11.5px] text-[#c3cdc2]">
                {p.actions.map((a, i) => (
                  <li key={i} className="flex gap-2"><span className="text-[#d6ad58] font-data">→</span>{a}</li>
                ))}
              </ul>
              <div className="mt-3 pt-3 border-t border-[#26302a] font-data text-[10.5px] text-[#7d8a7f]">measure: {p.kpi}</div>
              {p.caution && <div className="mt-1.5 font-data text-[10.5px] text-[#c97a5a]">caution: {p.caution}</div>}
            </article>
          ))}
        </div>
      </section>

      <section className="border border-[#26302a] rounded-xl bg-[#0a0e0b] p-5">
        <h2 className="font-display text-lg mb-2">Ethics floor — non-negotiable</h2>
        <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-1.5 text-[12px] text-[#9aa69b]">
          <li>• Public, legal, ECP-compliant campaigning only.</li>
          <li>• No individual voter profiling or surveillance.</li>
          <li>• No sectarian, ethnic-hatred or intimidation tactics.</li>
          <li>• Every public claim links to a document in this platform.</li>
          <li>• Polling-agent data stays at aggregate level.</li>
          <li>• Win-back means listening — never pressure or patronage-for-votes.</li>
        </ul>
      </section>
    </div>
  );
}
