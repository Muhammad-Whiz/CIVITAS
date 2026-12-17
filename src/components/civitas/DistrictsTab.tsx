"use client";

import { useEffect, useMemo, useState } from "react";
import { fetchJson, fmtNum, PARTY_META, type DistrictProps } from "@/lib/civitas";

type FC = { features: { properties: DistrictProps; labelPoint?: [number, number] }[] };

type SortKey = "name" | "pop" | "density" | "literacy" | "growth" | "area";

export default function DistrictsTab() {
  const [fc, setFc] = useState<FC | null>(null);
  const [q, setQ] = useState("");
  const [region, setRegion] = useState<"ALL" | "KP" | "GB" | "AJK">("ALL");
  const [sort, setSort] = useState<SortKey>("pop");
  const [detail, setDetail] = useState<DistrictProps | null>(null);

  useEffect(() => {
    fetchJson<FC>("/data/geo/northern_districts.geojson").then(setFc).catch(() => {});
  }, []);

  const rows = useMemo(() => {
    if (!fc) return [];
    let list = fc.features.map((f) => f.properties);
    if (region !== "ALL") list = list.filter((p) => p.region === region);
    if (q.trim()) {
      const needle = q.trim().toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(needle) || (p.division ?? "").toLowerCase().includes(needle) || (p.hq ?? "").toLowerCase().includes(needle));
    }
    const val = (p: DistrictProps): number | string => {
      switch (sort) {
        case "name": return p.name;
        case "pop": return p.pop2023 ?? p.pop2017 ?? -1;
        case "density": return p.density ?? -1;
        case "literacy": return p.literacy ?? -1;
        case "growth": return p.growth1998_2023 ?? -1;
        case "area": return p.areaKm2 ?? p.areaKm2Wiki ?? -1;
      }
    };
    return list.sort((a, b) => {
      const va = val(a), vb = val(b);
      if (typeof va === "string" || typeof vb === "string") return String(va).localeCompare(String(vb));
      return vb - va;
    });
  }, [fc, q, region, sort]);

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">District intelligence profiles</h1>
          <p className="mt-1.5 text-[12.5px] text-[#9aa69b]">
            {rows.length} districts · census series 1998→2023 · 2024 election control · every row sourced
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="search district / division / HQ…"
            className="px-3 py-2 rounded-lg bg-[#121814] border border-[#26302a] text-[12.5px] w-56 focus:outline-none focus:border-[#d6ad58]"
            aria-label="Search districts"
          />
          {(["ALL", "KP", "GB", "AJK"] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRegion(r)}
              className={`px-3 py-2 rounded-lg text-[12px] border ${region === r ? "border-[#d6ad58] text-[#d6ad58] bg-[#1a221c] font-semibold" : "border-[#26302a] text-[#9aa69b] hover:text-[#edf2ec]"}`}
            >
              {r}
            </button>
          ))}
        </div>
      </header>

      <div className="border border-[#26302a] rounded-xl overflow-hidden bg-[#121814]">
        <div className="max-h-[640px] overflow-y-auto scroll-slim">
          <table className="w-full text-[12px]">
            <thead className="sticky top-0 bg-[#0a0e0b] z-10">
              <tr className="text-left text-[#7d8a7f]">
                {([
                  ["name", "District"], ["pop", "Population (latest)"], ["density", "Density /km²"],
                  ["literacy", "Literacy %"], ["growth", "Growth 98→23"], ["area", "Area km²"],
                ] as [SortKey, string][]).map(([k, label]) => (
                  <th key={k} className="px-3 py-2.5 font-medium cursor-pointer hover:text-[#d6ad58] whitespace-nowrap" onClick={() => setSort(k)}>
                    {label} {sort === k ? "▾" : ""}
                  </th>
                ))}
                <th className="px-3 py-2.5 font-medium">HQ</th>
                <th className="px-3 py-2.5 font-medium">2024 winner</th>
                <th className="px-3 py-2.5 font-medium">Conf.</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => {
                const wm = p.winnerParty2024 ? (PARTY_META[p.winnerParty2024] ?? PARTY_META.IND) : null;
                return (
                  <tr key={p.pcode || p.name} className="border-t border-[#1a221c] hover:bg-[#0a0e0b] cursor-pointer" onClick={() => setDetail(p)}>
                    <td className="px-3 py-1.5">
                      <span className="text-[#edf2ec] font-medium">{p.name}</span>
                      <span className="ml-2 font-data text-[9.5px] px-1.5 py-0.5 rounded border border-[#3a463d] text-[#7d8a7f]">{p.region}</span>
                    </td>
                    <td className="px-3 py-1.5 font-data">
                      {p.pop2023 ? fmtNum(p.pop2023) : p.pop2017 ? <span className="text-[#9aa69b]">{fmtNum(p.pop2017)} (2017)</span> : "—"}
                    </td>
                    <td className="px-3 py-1.5 font-data">{p.density ?? "—"}</td>
                    <td className="px-3 py-1.5 font-data">{p.literacy !== undefined && p.literacy !== null ? `${p.literacy}%` : "—"}</td>
                    <td className="px-3 py-1.5 font-data">{p.growth1998_2023 ? `+${p.growth1998_2023}%` : "—"}</td>
                    <td className="px-3 py-1.5 font-data">{p.areaKm2 ? fmtNum(Math.round(p.areaKm2)) : p.areaKm2Wiki ? fmtNum(p.areaKm2Wiki) : "—"}</td>
                    <td className="px-3 py-1.5 text-[#9aa69b]">{p.hq ?? "—"}</td>
                    <td className="px-3 py-1.5 font-data" style={{ color: wm?.color ?? "#3a463d" }}>{wm?.short ?? (p.region === "KP" ? "—" : "n/a")}</td>
                    <td className="px-3 py-1.5 font-data text-[10px] text-[#5f6d60]">{p.dataConfidence?.split(" ")[0] ?? "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail modal */}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => setDetail(null)}>
          <div className="bg-[#121814] border border-[#3a463d] rounded-2xl max-w-lg w-full max-h-[80vh] overflow-y-auto scroll-slim p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-display text-2xl">{detail.name}</h2>
                <div className="font-data text-[11px] text-[#7d8a7f]">{detail.region} · {detail.division} division · {detail.pcode}</div>
              </div>
              <button onClick={() => setDetail(null)} className="text-[#7d8a7f] hover:text-[#edf2ec]" aria-label="Close">✕</button>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1.5 text-[12.5px]">
              {[
                ["Population 2023", detail.pop2023 ? fmtNum(detail.pop2023) : "pending / n.a."],
                ["Population 2017", detail.pop2017 ? fmtNum(detail.pop2017) : "—"],
                ["Population 1998", detail.pop1998 ? fmtNum(detail.pop1998) : "—"],
                ["Growth 1998→2023", detail.growth1998_2023 ? `+${detail.growth1998_2023}%` : "—"],
                ["Density", detail.density ? `${detail.density} /km²` : "—"],
                ["Literacy 2023", detail.literacy ? `${detail.literacy}%` : "—"],
                ["Area", detail.areaKm2 ? `${fmtNum(Math.round(detail.areaKm2))} km²` : detail.areaKm2Wiki ? `${fmtNum(detail.areaKm2Wiki)} km²` : "—"],
                ["Tehsils", detail.tehsils ? String(detail.tehsils) : "—"],
                ["Headquarters", detail.hq ?? "—"],
              ].map(([k, v]) => (
                <div key={k as string} className="flex justify-between border-b border-[#1a221c] py-1">
                  <dt className="text-[#7d8a7f]">{k}</dt>
                  <dd className="font-data text-[#edf2ec]">{v}</dd>
                </div>
              ))}
            </dl>
            {detail.election2024 && (
              <div className="mt-4">
                <div className="font-data text-[10px] text-[#7d8a7f] uppercase tracking-wider mb-2">2024 general election — district seats</div>
                <div className="flex gap-1.5 flex-wrap">
                  {Object.entries(detail.election2024).filter(([k]) => k !== "seats" && (detail.election2024 as unknown as Record<string, number>)[k] > 0).map(([k, v]) => {
                    const pm = PARTY_META[k] ?? PARTY_META.IND;
                    return (
                      <span key={k} className="px-2.5 py-1 rounded-lg text-[11px] font-data" style={{ background: `${pm.color}22`, color: pm.color, border: `1px solid ${pm.color}44` }}>
                        {pm.short} {v as number}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
            <div className="mt-4 text-[10.5px] text-[#5f6d60] leading-snug border-t border-[#26302a] pt-3">
              <div><b>Population source:</b> {detail.popSource ?? "—"}</div>
              <div className="mt-1"><b>Confidence:</b> {detail.dataConfidence ?? "—"} · <b>Boundaries:</b> {detail.src}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
