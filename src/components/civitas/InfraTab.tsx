"use client";

import { useEffect, useState } from "react";
import { fetchJson, fmtNum } from "@/lib/civitas";

type Infra = { Asset: string; Type: string; Location: string; Status: string; "Verified facts": string; Source: string; Confidence: string; "Last verified": string };
type Budget = { Government: string; "Fiscal year": string; Item: string; "Value (PKR billion)": number; Source: string; "Pub. date": string; Confidence: string };

const STATUS_COLOR: Record<string, string> = {
  Operational: "#4e9c6f",
  "Under construction": "#d6ad58",
  "Partially operational": "#c97a5a",
  Ongoing: "#d6ad58",
};

export default function InfraTab() {
  const [infra, setInfra] = useState<Infra[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  useEffect(() => {
    fetchJson<Infra[]>("/data/infra.json").then(setInfra).catch(() => {});
    fetchJson<Budget[]>("/data/budgets.json").then(setBudgets).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-3xl">Infrastructure &amp; public finance</h1>
        <p className="mt-1.5 text-[12.5px] text-[#9aa69b] max-w-3xl">
          Design capacity is never confused with actual output. A facility appears here only when commissioning,
          generation, staffing or utilisation evidence exists — mapped or announced facilities without evidence are
          deliberately excluded.
        </p>
      </header>

      <section aria-label="Verified infrastructure landmarks">
        <h2 className="font-display text-xl mb-3">Verified infrastructure landmarks <span className="text-[#7d8a7f] text-[12px] font-sans">({infra.length} with evidence)</span></h2>
        <div className="grid md:grid-cols-2 gap-4">
          {infra.map((i) => (
            <div key={i.Asset} className="border border-[#26302a] bg-[#121814] rounded-xl p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-[14px] font-semibold text-[#edf2ec]">{i.Asset}</h3>
                <span className="font-data text-[9.5px] px-2 py-0.5 rounded-full border shrink-0" style={{ color: STATUS_COLOR[i.Status] ?? "#9aa69b", borderColor: `${STATUS_COLOR[i.Status] ?? "#9aa69b"}55` }}>
                  {i.Status}
                </span>
              </div>
              <div className="font-data text-[10.5px] text-[#7d8a7f] mt-0.5">{i.Type} · {i.Location}</div>
              <p className="mt-2.5 text-[12px] text-[#c3cdc2] leading-snug">{i["Verified facts"]}</p>
              <div className="mt-2.5 pt-2 border-t border-[#1a221c] font-data text-[10px] text-[#5f6d60] leading-snug">
                source: {i.Source} · confidence: {i.Confidence} · last verified: {i["Last verified"]}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-label="Public budgets">
        <h2 className="font-display text-xl mb-1">Public budgets — allocations on record</h2>
        <p className="text-[11.5px] text-[#7d8a7f] mb-3">These are allocations, not audited expenditure. Comparing allocation → expenditure → physical progress is a core CIVITAS research task (Workstream 18).</p>
        <div className="border border-[#26302a] rounded-xl overflow-hidden bg-[#121814]">
          <div className="max-h-[420px] overflow-y-auto scroll-slim">
            <table className="w-full text-[12px]">
              <thead className="sticky top-0 bg-[#0a0e0b]">
                <tr className="text-left text-[#7d8a7f]">
                  <th className="px-4 py-2.5 font-medium">Government</th>
                  <th className="px-3 py-2.5 font-medium">Fiscal year</th>
                  <th className="px-3 py-2.5 font-medium">Item</th>
                  <th className="px-3 py-2.5 font-medium text-right">PKR bn</th>
                  <th className="px-3 py-2.5 font-medium">Source</th>
                  <th className="px-3 py-2.5 font-medium">Conf.</th>
                </tr>
              </thead>
              <tbody>
                {budgets.map((b, idx) => (
                  <tr key={idx} className="border-t border-[#1a221c] hover:bg-[#0a0e0b]">
                    <td className="px-4 py-1.5 font-medium text-[#edf2ec]">{b.Government}</td>
                    <td className="px-3 py-1.5 font-data">{b["Fiscal year"]}</td>
                    <td className="px-3 py-1.5 text-[#c3cdc2]">{b.Item}</td>
                    <td className="px-3 py-1.5 text-right font-data text-[#d6ad58]">{fmtNum(b["Value (PKR billion)"])}</td>
                    <td className="px-3 py-1.5 text-[10.5px] text-[#7d8a7f] max-w-[220px] truncate" title={b.Source}>{b.Source}</td>
                    <td className="px-3 py-1.5 font-data text-[10px] text-[#5f6d60]">{b.Confidence}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="border border-[#26302a] rounded-xl bg-[#0a0e0b] p-5">
        <h2 className="font-display text-lg mb-2">Project health scoring — the standard every public project will be audited against</h2>
        <div className="grid sm:grid-cols-4 lg:grid-cols-7 gap-2 text-[11px]">
          {[
            ["Physical progress", "20%"], ["Financial progress", "15%"], ["Timeline performance", "15%"],
            ["Functional output", "20%"], ["Maintenance condition", "10%"], ["Public benefit", "10%"], ["Documentation quality", "10%"],
          ].map(([k, w]) => (
            <div key={k} className="border border-[#26302a] rounded-lg p-2.5 bg-[#121814]">
              <div className="font-data text-[10px] text-[#d6ad58]">{w}</div>
              <div className="mt-0.5 text-[#c3cdc2] leading-tight">{k}</div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-[#5f6d60] leading-snug">
          Classifications: healthy · on track · at risk · delayed · incomplete · non-operational · abandoned · under
          investigation · insufficient evidence. A score is only published when sufficient evidence exists — missing
          indicators are shown separately, never imputed.
        </p>
      </section>
    </div>
  );
}
