"use client";

import { useEffect, useMemo, useState } from "react";
import { fetchJson, fmtNum, REGION_COLORS } from "@/lib/civitas";

type CityRow = {
  id: string;
  name: string;
  type: string;
  region: "KP" | "GB" | "AJK";
  district: string;
  lat: number | null;
  lng: number | null;
  population: number | null;
  populationYear: string | null;
  popConfidence: string;
  coordSource: string;
  popSource: string;
  districtMapMethod?: string;
  notes?: string;
};

const TYPE_BADGE: Record<string, string> = {
  city: "bg-[#d6ad58]/15 text-[#d6ad58] border-[#d6ad58]/30",
  town: "bg-[#4e9c6f]/15 text-[#8fc79f] border-[#4e9c6f]/30",
  tehsil: "bg-[#c97a5a]/15 text-[#e0a982] border-[#c97a5a]/30",
  village: "bg-[#6f9c8f]/15 text-[#a3cdbd] border-[#6f9c8f]/30",
  "union council": "bg-[#9a8f6f]/15 text-[#cdbf9a] border-[#9a8f6f]/30",
  cantonment: "bg-[#b56a6a]/15 text-[#dfa3a3] border-[#b56a6a]/30",
};

export default function CitiesTab() {
  const [cities, setCities] = useState<CityRow[]>([]);
  const [q, setQ] = useState("");
  const [region, setRegion] = useState<"ALL" | "KP" | "GB" | "AJK">("ALL");
  const [type, setType] = useState<"ALL" | "city" | "town" | "tehsil" | "village" | "union council" | "cantonment">("ALL");
  const [sort, setSort] = useState<"pop" | "name">("pop");
  const [openId, setOpenId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchJson<CityRow[]>("/data/cities.json")
      .then((rows) => setCities(rows.filter((r) => r.name && r.name.length < 60)))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    let rows = cities;
    if (term) rows = rows.filter((c) => c.name.toLowerCase().includes(term) || c.district.toLowerCase().includes(term));
    if (region !== "ALL") rows = rows.filter((c) => c.region === region);
    if (type !== "ALL") rows = rows.filter((c) => c.type === type);
    return [...rows].sort((a, b) =>
      sort === "name" ? a.name.localeCompare(b.name) : (b.population ?? -1) - (a.population ?? -1)
    );
  }, [cities, q, region, type, sort]);

  const stats = useMemo(() => {
    const byRegion = { KP: 0, GB: 0, AJK: 0 } as Record<string, number>;
    for (const c of cities) byRegion[c.region] = (byRegion[c.region] || 0) + 1;
    return {
      total: cities.length,
      withPop: cities.filter((c) => c.population).length,
      unknowns: cities.filter((c) => !c.population).length,
      byRegion,
    };
  }, [cities]);

  const open = openId ? cities.find((c) => c.id === openId) : null;

  return (
    <div className="space-y-6">
      <header>
        <div className="font-data text-[10px] tracking-[0.25em] uppercase text-[#d6ad58]">City intelligence register</div>
        <h1 className="font-display text-3xl mt-1">Every town has a file</h1>
        <p className="mt-2 text-[13px] text-[#9aa69b] max-w-3xl leading-relaxed">
          {stats.total} settlements across KP, GB and AJK — coordinates from Wikidata (P625), mapped to districts by
          point-in-polygon against UN OCHA HDX boundaries. Where a population has not been published, the register says
          <b className="text-[#edf2ec]"> unknown</b> instead of inventing one.
        </p>
      </header>

      {/* stats */}
      <section className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="border border-[#26302a] bg-[#121814] rounded-xl p-4">
          <div className="font-data text-2xl text-[#d6ad58]">{stats.total}</div>
          <div className="text-[11px] text-[#7d8a7f] mt-1">settlements registered</div>
        </div>
        <div className="border border-[#26302a] bg-[#121814] rounded-xl p-4">
          <div className="font-data text-2xl text-[#4e9c6f]">{stats.byRegion.KP ?? 0}</div>
          <div className="text-[11px] text-[#7d8a7f] mt-1">Khyber Pakhtunkhwa</div>
        </div>
        <div className="border border-[#26302a] bg-[#121814] rounded-xl p-4">
          <div className="font-data text-2xl text-[#4e9c6f]">{stats.byRegion.GB ?? 0}</div>
          <div className="text-[11px] text-[#7d8a7f] mt-1">Gilgit-Baltistan</div>
        </div>
        <div className="border border-[#26302a] bg-[#121814] rounded-xl p-4">
          <div className="font-data text-2xl text-[#4e9c6f]">{stats.byRegion.AJK ?? 0}</div>
          <div className="text-[11px] text-[#7d8a7f] mt-1">Azad Jammu &amp; Kashmir</div>
        </div>
        <div className="border border-[#26302a] bg-[#121814] rounded-xl p-4">
          <div className="font-data text-2xl text-[#d6ad58]">
            {stats.withPop}
            <span className="text-[13px] text-[#5f6d60]"> / {stats.total}</span>
          </div>
          <div className="text-[11px] text-[#7d8a7f] mt-1">with published population</div>
        </div>
      </section>

      {/* filters */}
      <section className="border border-[#26302a] rounded-xl bg-[#121814] p-4 flex flex-wrap gap-3 items-center">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search city, town or district…"
          aria-label="Search settlements"
          className="flex-1 min-w-[200px] bg-[#0a0e0b] border border-[#3a463d] rounded-lg px-3 py-2 text-[13px] text-[#edf2ec] placeholder-[#5f6d60] focus:outline-none focus:border-[#d6ad58]"
        />
        <div className="flex gap-1" role="group" aria-label="Region filter">
          {(["ALL", "KP", "GB", "AJK"] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRegion(r)}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-data border transition-colors ${
                region === r ? "border-[#d6ad58] text-[#d6ad58] bg-[#d6ad58]/10" : "border-[#3a463d] text-[#9aa69b] hover:text-[#edf2ec]"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
        <select
          value={type}
          onChange={(e) => setType(e.target.value as typeof type)}
          aria-label="Settlement type"
          className="bg-[#0a0e0b] border border-[#3a463d] rounded-lg px-3 py-2 text-[12px] text-[#c3cdc2]"
        >
          <option value="ALL">all types</option>
          <option value="city">cities</option>
          <option value="town">towns</option>
          <option value="tehsil">tehsils</option>
          <option value="village">villages</option>
          <option value="union council">union councils</option>
          <option value="cantonment">cantonments</option>
        </select>
        <button
          onClick={() => setSort((s) => (s === "pop" ? "name" : "pop"))}
          className="font-data text-[11px] px-3 py-2 rounded-lg border border-[#3a463d] text-[#9aa69b] hover:text-[#edf2ec]"
        >
          sort: {sort === "pop" ? "population" : "name"}
        </button>
        <span className="font-data text-[11px] text-[#5f6d60]">{filtered.length} shown</span>
      </section>

      {/* city grid */}
      <section aria-label="Settlement register" className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[560px] overflow-y-auto scroll-slim pr-1">
        {loading && <div className="col-span-full py-12 text-center font-data text-[12px] text-[#7d8a7f]">loading register…</div>}
        {filtered.map((c) => (
          <button
            key={c.id}
            onClick={() => setOpenId(openId === c.id ? null : c.id)}
            className={`text-left border rounded-xl p-4 transition-colors ${
              openId === c.id ? "border-[#d6ad58] bg-[#0a0e0b]" : "border-[#26302a] bg-[#121814] hover:border-[#3a463d]"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-display text-[16px] text-[#edf2ec] leading-tight">{c.name}</div>
                <div className="text-[11px] text-[#7d8a7f] mt-0.5">
                  {c.district && c.district !== "—" ? `${c.district} · ` : ""}
                  <span style={{ color: REGION_COLORS[c.region] }}>{c.region}</span>
                </div>
              </div>
              <span className={`font-data text-[9.5px] px-2 py-0.5 rounded border uppercase tracking-wider ${TYPE_BADGE[c.type] ?? TYPE_BADGE.town}`}>
                {c.type}
              </span>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="font-data text-[15px] text-[#d6ad58]">
                {c.population ? fmtNum(c.population) : <span className="text-[#5f6d60]">unknown</span>}
              </span>
              {c.populationYear && <span className="font-data text-[10px] text-[#5f6d60]">ref {c.populationYear}</span>}
            </div>
            {openId === c.id && (
              <div className="mt-3 pt-3 border-t border-[#26302a] space-y-1.5 text-[11px] text-[#9aa69b]">
                <div><span className="text-[#5f6d60] font-data">coords </span>{c.lat ?? "—"}, {c.lng ?? "—"}</div>
                <div><span className="text-[#5f6d60] font-data">pop source </span>{c.popSource}</div>
                <div><span className="text-[#5f6d60] font-data">coord source </span>{c.coordSource}</div>
                {c.districtMapMethod && <div><span className="text-[#5f6d60] font-data">district join </span>{c.districtMapMethod}</div>}
                {c.notes && <p className="leading-snug text-[#c3cdc2]">{c.notes}</p>}
              </div>
            )}
          </button>
        ))}
        {!loading && filtered.length === 0 && (
          <div className="col-span-full py-12 text-center font-data text-[12px] text-[#7d8a7f]">no settlement matches those filters</div>
        )}
      </section>
      {open && (
        <p className="font-data text-[10px] text-[#5f6d60]">
          selected: {open.name} ({open.id}) · confidence of population: {open.popConfidence} · unknowns are preserved, never filled with estimates
        </p>
      )}
    </div>
  );
}
