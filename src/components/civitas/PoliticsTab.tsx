"use client";

import { useEffect, useState } from "react";
import { fetchJson, PARTY_META } from "@/lib/civitas";

type PartyRow = { party: string; seats_won: number; votes?: number; vote_pct?: number; general?: number; women?: number; technocrat?: number; cm?: boolean; note?: string };
type DistrictSeat = { division: string; district: string; seats: number; PTI: number; JUI_F: number; PML_N: number; PPP: number; PTI_P: number; ANP: number; IND: number; Others: number };
type Elections = {
  kp_2024_general: { date: string; contested_seats: number; total_seats: number; registered_voters: number; turnout_pct: number; parties: PartyRow[]; districts: DistrictSeat[]; source: string; confidence: string };
  gb_2020: { date: string; total_seats: number; registered_voters: number; turnout_pct: number; parties: PartyRow[]; status_dec2026: string; source: string };
  gb_2026?: { date: string; assembly: string; total_seats: number; registered_voters: number; turnout_pct: number; ballots_cast: number; parties: PartyRow[]; caretaker_period: string; government_formed: string; status_dec2026: string; source: string; confidence: string };
  ajk_2021: { date: string; total_seats: number; registered_voters: number; turnout_pct: number; parties: PartyRow[]; source: string };
  ajk_2026: { date: string; total_seats: number; parties: PartyRow[]; postponed: string; key_change: string; source: string; registered_turnout_note: string };
  meta: { retrieved: string; retrieval_method: string; note: string };
};

function SeatBar({ rows, total }: { rows: PartyRow[]; total: number }) {
  const colors = [
    "#b3543c", "#2e7d5b", "#d6ad58", "#a8323e", "#c97a5a", "#8a9188", "#7a8a5a", "#5a7d6b", "#9c6a3c",
  ];
  return (
    <div>
      <div className="flex h-9 rounded-lg overflow-hidden border border-[#26302a]">
        {rows.map((r, i) => (
          <div
            key={r.party}
            className="h-full relative"
            style={{ width: `${(r.seats_won / total) * 100}%`, background: colors[i % colors.length] }}
            title={`${r.party}: ${r.seats_won} seats`}
          />
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        {rows.map((r, i) => (
          <span key={r.party} className="text-[11px] text-[#9aa69b] inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ background: colors[i % colors.length] }} />
            {r.party} <b className="font-data text-[#edf2ec]">{r.seats_won}</b>
            {r.vote_pct ? <span className="text-[#5f6d60] font-data">({r.vote_pct}%)</span> : null}
          </span>
        ))}
      </div>
    </div>
  );
}

function ElectionCard({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="border border-[#26302a] bg-[#121814] rounded-xl p-5">
      <div className="font-data text-[10px] text-[#d6ad58] uppercase tracking-wider">{subtitle}</div>
      <h3 className="font-display text-xl mt-0.5 mb-4">{title}</h3>
      {children}
    </div>
  );
}

export default function PoliticsTab() {
  const [el, setEl] = useState<Elections | null>(null);
  const [sortDistricts, setSortDistricts] = useState<"name" | "seats">("name");
  useEffect(() => {
    fetchJson<Elections>("/data/elections.json").then(setEl).catch(() => {});
  }, []);

  if (!el) return <div className="py-20 text-center font-data text-[12px] text-[#7d8a7f]">loading verified electoral data…</div>;

  const kp = el.kp_2024_general;
  const districts = [...kp.districts].sort((a, b) =>
    sortDistricts === "name" ? a.district.localeCompare(b.district) : b.seats - a.seats
  );

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-3xl">Political geography — who holds power</h1>
        <p className="mt-2 text-[13px] text-[#9aa69b] max-w-3xl leading-relaxed">
          Verified aggregate results from the Election Commission of Pakistan, retrieved live on 17–18 Dec 2026. This module
          shows institutional power, not predictions. It never profiles individuals — constituency results and party seat
          counts are public records.
        </p>
        <div className="mt-2 font-data text-[10.5px] text-[#5f6d60]">{el.meta.note}</div>
      </header>

      <div className="grid lg:grid-cols-2 gap-4">
        <ElectionCard subtitle="Khyber Pakhtunkhwa · 8 Feb 2024" title="KP Assembly — PTI (as independents) 93 / 115">
          <SeatBar rows={kp.parties} total={115} />
          <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="border border-[#26302a] rounded-lg py-2"><dt className="text-[10px] text-[#7d8a7f]">Registered</dt><dd className="font-data text-[13px]">{kp.registered_voters.toLocaleString()}</dd></div>
            <div className="border border-[#26302a] rounded-lg py-2"><dt className="text-[10px] text-[#7d8a7f]">Turnout</dt><dd className="font-data text-[13px]">{kp.turnout_pct}%</dd></div>
            <div className="border border-[#26302a] rounded-lg py-2"><dt className="text-[10px] text-[#7d8a7f]">Majority line</dt><dd className="font-data text-[13px]">73 seats</dd></div>
          </dl>
          <p className="mt-3 text-[11.5px] text-[#9aa69b] leading-snug">
            PTI candidates were barred from using the party symbol and contested on independent tickets, later joining PTI.
            The party holds a two-thirds majority in the 145-seat house (with reserved seats). <b className="text-[#edf2ec]">As of 18 Dec 2026 the province is under Governor&apos;s Rule</b> — the federal government removed CM Sohail Afridi on 11 Oct 2026; Governor Faisal Karim Kundi (PPP) rules as constitutional administrator. On 8 Dec 2026 parliament approved a two-month extension running to 11 Feb 2027, with one further extension possible to 11 Apr 2027 under Article 234. Next election due 2029.
          </p>
          <div className="mt-2 font-data text-[10px] text-[#5f6d60]">source: {kp.source} · confidence: {kp.confidence}</div>
        </ElectionCard>

        <ElectionCard subtitle="Azad Jammu & Kashmir · Jul–Aug 2026" title="AJK 13th Assembly — PML(N) 31 / 53">
          <SeatBar rows={el.ajk_2026.parties} total={53} />
          <p className="mt-3 text-[11.5px] text-[#9aa69b] leading-snug">
            The decisive event of 2026 in the region: <b className="text-[#edf2ec]">PTI boycotted</b> the election, and PML(N)
            surged from 7 to 31 seats on a 44.46% vote share. PPP fell from 12 to 14 (12 general + 2 women&apos;s seats).
            {el.ajk_2026.key_change}
          </p>
          <div className="mt-2 font-data text-[10px] text-[#5f6d60]">
            {el.ajk_2026.registered_turnout_note} · {el.ajk_2026.postponed}
          </div>
          <div className="mt-2 font-data text-[10px] text-[#5f6d60]">source: {el.ajk_2026.source}</div>
        </ElectionCard>

        <ElectionCard subtitle="Azad Jammu & Kashmir · 25 Jul 2021" title="AJK 12th Assembly — PTI 32 / 53 (dissolved)">
          <SeatBar rows={el.ajk_2021.parties} total={53} />
          <p className="mt-3 text-[11.5px] text-[#9aa69b] leading-snug">
            The assembly that PTI dominated (61.3% turnout) completed its term in 2026 — during which large defections
            shifted nominal party standings before dissolution. Superseded by the 2026 result above; retained for
            longitudinal comparison.
          </p>
          <div className="mt-2 font-data text-[10px] text-[#5f6d60]">source: {el.ajk_2021.source}</div>
        </ElectionCard>

        {el.gb_2026 ? (
        <ElectionCard subtitle="Gilgit-Baltistan · 7 Jun 2026" title="GB 4th Assembly — PPP 15 / 33">
          <SeatBar rows={el.gb_2026!.parties} total={33} />
          <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="border border-[#26302a] rounded-lg py-2"><dt className="text-[10px] text-[#7d8a7f]">Registered</dt><dd className="font-data text-[13px]">{el.gb_2026!.registered_voters.toLocaleString()}</dd></div>
            <div className="border border-[#26302a] rounded-lg py-2"><dt className="text-[10px] text-[#7d8a7f]">Turnout</dt><dd className="font-data text-[13px]">{el.gb_2026!.turnout_pct}%</dd></div>
            <div className="border border-[#26302a] rounded-lg py-2"><dt className="text-[10px] text-[#7d8a7f]">Majority line</dt><dd className="font-data text-[13px]">17 seats</dd></div>
          </dl>
          <p className="mt-3 text-[11.5px] text-[#9aa69b] leading-snug">
            <b className="text-[#edf2ec]">Verified 18 Dec 2026:</b> the election was held on 7 June 2026 after a weather postponement of the original 24 January date (fresh schedule announced 11 Apr 2026; re-polling 12 Jul). PPP&apos;s Amjad Hussain is Chief Minister — elected 22 Jun 2026 (Dawn), in office since 6 Jul 2026. PTI collapsed from 22 seats in 2020 to a single PTI-backed independent.
          </p>
          <div className="mt-2 font-data text-[10px] text-[#5f6d60]">source: {el.gb_2026!.source} · confidence: {el.gb_2026!.confidence}</div>
        </ElectionCard>
        ) : null}

        <ElectionCard subtitle="Gilgit-Baltistan · 15 Nov 2020" title="GB Assembly — PTI 22 / 33 (superseded)">
          <SeatBar rows={el.gb_2020.parties} total={33} />
          <p className="mt-3 text-[11.5px] text-[#9aa69b] leading-snug">{el.gb_2020.status_dec2026}</p>
          <div className="mt-2 font-data text-[10px] text-[#5f6d60]">source: {el.gb_2020.source} · turnout 48.12% of 745,362 registered</div>
        </ElectionCard>
      </div>

      {/* KP district table */}
      <section className="border border-[#26302a] rounded-xl bg-[#121814] overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#26302a] flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="font-display text-xl">KP 2024 — district-level seat control</h2>
            <p className="text-[11.5px] text-[#7d8a7f] mt-0.5">General seats aggregated by ECP district (36 districts; pre-Oct-2025 splits). PTI-backed candidates swept {kp.districts.filter((d) => d.PTI === d.seats).length} districts outright.</p>
          </div>
          <button onClick={() => setSortDistricts((s) => (s === "name" ? "seats" : "name"))} className="font-data text-[11px] px-3 py-1.5 rounded-lg border border-[#3a463d] text-[#9aa69b] hover:text-[#edf2ec]">
            sort: {sortDistricts === "name" ? "district" : "seats"}
          </button>
        </div>
        <div className="max-h-[420px] overflow-y-auto scroll-slim">
          <table className="w-full text-[11.5px]">
            <thead className="sticky top-0 bg-[#0a0e0b]">
              <tr className="text-left text-[#7d8a7f]">
                <th className="px-4 py-2 font-medium">District</th>
                <th className="px-3 py-2 font-medium">Division</th>
                <th className="px-3 py-2 font-medium text-center">Seats</th>
                <th className="px-3 py-2 font-medium text-center">PTI</th>
                <th className="px-3 py-2 font-medium text-center">JUI-F</th>
                <th className="px-3 py-2 font-medium text-center">PML-N</th>
                <th className="px-3 py-2 font-medium text-center">PPP</th>
                <th className="px-3 py-2 font-medium text-center">PTI-P</th>
                <th className="px-3 py-2 font-medium text-center">ANP</th>
                <th className="px-3 py-2 font-medium text-center">IND</th>
                <th className="px-4 py-2 font-medium">Winner</th>
              </tr>
            </thead>
            <tbody>
              {districts.map((d) => {
                const entries: [string, number][] = [["PTI", d.PTI], ["JUI_F", d.JUI_F], ["PML_N", d.PML_N], ["PPP", d.PPP], ["PTI_P", d.PTI_P], ["ANP", d.ANP], ["IND", d.IND]];
                const winner = entries.sort((a, b) => b[1] - a[1])[0];
                const wm = PARTY_META[winner[0]] ?? PARTY_META.IND;
                return (
                  <tr key={d.district} className="border-t border-[#1a221c] hover:bg-[#0a0e0b]">
                    <td className="px-4 py-1.5 text-[#edf2ec] font-medium">{d.district}</td>
                    <td className="px-3 py-1.5 text-[#7d8a7f]">{d.division}</td>
                    <td className="px-3 py-1.5 text-center font-data">{d.seats}</td>
                    {[["PTI", d.PTI], ["JUI_F", d.JUI_F], ["PML_N", d.PML_N], ["PPP", d.PPP], ["PTI_P", d.PTI_P], ["ANP", d.ANP], ["IND", d.IND]].map(([k, v]) => (
                      <td key={k as string} className="px-3 py-1.5 text-center font-data" style={{ color: (v as number) > 0 ? (PARTY_META[k as string] ?? PARTY_META.IND).color : "#3a463d" }}>
                        {v as number}
                      </td>
                    ))}
                    <td className="px-4 py-1.5 font-data" style={{ color: wm.color }}>{wm.short}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="p-3 border-t border-[#26302a] font-data text-[10px] text-[#5f6d60]">
          Source: ECP 2024 results aggregated by district, via Wikipedia &quot;2024 Khyber Pakhtunkhwa provincial election&quot; (retrieved 17 Dec 2026). Districts are pre-2025 splits — Swat includes Upper Swat, Upper Dir includes Central Dir, Battagram includes Allai, D.I. Khan includes Paharpur.
        </div>
      </section>

      {/* Accountability framework */}
      <section className="border border-[#26302a] rounded-xl bg-[#0a0e0b] p-5">
        <h2 className="font-display text-xl mb-1">Accountability framework — promise to verified result</h2>
        <p className="text-[12px] text-[#9aa69b] mb-4 max-w-3xl">Every political commitment can be traced through a public, evidence-based pipeline. All five stages must be documented before any performance claim is made.</p>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
          {["PROMISE — published manifesto / announcement", "OFFICIAL DOCUMENT — ADP scheme / PC-I / tender", "BUDGET — allocation with fiscal year", "IMPLEMENTATION — tender award, physical progress", "VERIFIED RESULT — utilisation + functional output"].map((s, i) => (
            <div key={i} className="border border-[#26302a] rounded-lg p-3 bg-[#121814] text-[11px] text-[#c3cdc2] leading-snug">
              <div className="font-data text-[10px] text-[#d6ad58] mb-1">{String(i + 1).padStart(2, "0")}</div>
              {s}
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-[#5f6d60] leading-snug">
          Rules: no allegation without documents · announced ≠ approved ≠ funded ≠ completed · completion claims require functional-output evidence (e.g. a hospital must have staffed beds, not just walls) · comparisons across administrations state their own bias controls.
        </p>
      </section>
    </div>
  );
}
