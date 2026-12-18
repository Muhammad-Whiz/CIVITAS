"use client";

/**
 * MODULE: Population Intelligence — census history engine (spec module 10).
 * Growth %, CAGR, density, urbanisation (unknown), service-capacity gap flags.
 */
import { useEffect, useMemo, useState } from "react";
import { fetchJson, fmtNum, type DistrictProps } from "@/lib/civitas";
import { Panel, SectionTitle, Stat, StatusChip, UnknownChip, SourceNote, HonestEmpty, Loading, MonoTag, MiniBar } from "../ui/primitives";

type RegionRow = { Region: string; Population: number; "Pop. reference year": string; "Area (km2)": number };

export default function PopulationModule({ regionFilter, yearFilter }: { regionFilter: string; yearFilter: number }) {
  const [geo, setGeo] = useState<{ features: { properties: DistrictProps }[] } | null>(null);
  const [regions, setRegions] = useState<RegionRow[] | null>(null);

  useEffect(() => {
    fetchJson<{ features: { properties: DistrictProps }[] }>("/data/geo/northern_districts.geojson").then(setGeo).catch(() => setGeo(null));
    fetchJson<RegionRow[]>("/data/regions.json").then(setRegions).catch(() => setRegions(null));
  }, []);

  const districts = useMemo(() => {
    const list = geo?.features.map((f) => f.properties) ?? [];
    return list.filter((d) => regionFilter === "ALL" || d.region === regionFilter);
  }, [geo, regionFilter]);

  // census series completeness across the register
  const seriesStats = useMemo(() => {
    const all = geo?.features.map((f) => f.properties) ?? [];
    const count = (k: keyof DistrictProps) => all.filter((d) => typeof d[k] === "number").length;
    return {
      total: all.length,
      pop2023: count("pop2023"),
      pop2017: count("pop2017"),
      pop1998: count("pop1998"),
      pop1981: count("pop1981"),
      pop1971: count("pop1971"),
      pop1961: count("pop1961"),
      literacy: count("literacy"),
      density: count("density"),
    };
  }, [geo]);

  // fastest growing (declared data only) + capacity-gap flags
  const ranked = useMemo(() => {
    return districts
      .filter((d) => typeof d.pop1998 === "number" && typeof d.pop2023 === "number" && d.pop1998 > 0)
      .map((d) => {
        const growth = ((d.pop2023! - d.pop1998!) / d.pop1998!) * 100;
        const cagr = (Math.pow(d.pop2023! / d.pop1998!, 1 / 25) - 1) * 100;
        return { d, growth, cagr };
      })
      .sort((a, b) => b.growth - a.growth);
  }, [districts]);

  if (!geo) return <Loading what="census engine" />;

  const selectedYear = yearFilter;
  const yearNote =
    selectedYear <= 1998 ? "1998 census — oldest comparable boundary set in the register"
    : selectedYear <= 2017 ? "2017 census set"
    : selectedYear <= 2023 ? "2023 census — latest full series"
    : "Post-2023: no published census; projections are model territory and stay null until a method is declared";

  return (
    <div className="space-y-6">
      {/* regional totals */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {(regions ?? []).slice(0, 3).map((r) => (
          <Stat key={r.Region} label={r.Region} value={fmtNum(r.Population)} sub={`(${r["Pop. reference year"]}) · ${fmtNum(r["Area (km2)"])} km²`} tone={r.Region === "KP" ? "gold" : "blue"} />
        ))}
        <Stat label="Districts" value={seriesStats.total} sub="boundary-versioned" />
        <Stat label="2023 series" value={`${seriesStats.pop2023}/${seriesStats.total}`} tone="verified" sub="districts with published 2023 population" />
        <Stat label="Literacy values" value={`${seriesStats.literacy}/${seriesStats.total}`} tone="blue" sub="rest unknown — never imputed" />
      </div>

      <Panel navy className="px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <MonoTag>historical year selector</MonoTag>
          <span className="font-data text-[11px] text-[var(--cv-gold)]">{selectedYear}</span>
          <span className="text-[11.5px] text-[var(--cv-ink-soft)]">{yearNote}</span>
        </div>
      </Panel>

      {/* census series completeness */}
      <Panel>
        <div className="p-4">
          <SectionTitle kicker="temporal database" title="Census series completeness — 1961 → 2023" right={<MonoTag>geographic comparability declared per boundary version</MonoTag>} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {([["1961", seriesStats.pop1961], ["1971", seriesStats.pop1971], ["1981", seriesStats.pop1981], ["1998", seriesStats.pop1998], ["2017", seriesStats.pop2017], ["2023", seriesStats.pop2023]] as [string, number][]).map(([yr, n]) => (
              <div key={yr} className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/50 px-3 py-2.5">
                <div className="font-data text-[9px] uppercase tracking-[0.16em] text-[var(--cv-ink-soft)]">{yr} census</div>
                <div className="mt-1 text-[18px] font-bold text-[var(--cv-ink)]">{n}<span className="ml-1 text-[10.5px] font-semibold text-[var(--cv-grey)]">/{seriesStats.total}</span></div>
                <div className="mt-1.5"><MiniBar value={n} max={seriesStats.total} tone={n / seriesStats.total > 0.6 ? "verified" : n > 0 ? "gold" : "hazard"} /></div>
              </div>
            ))}
          </div>
          <SourceNote>district polygons carry pop1961–pop2023 where PBS published comparable values; missing years preserved as unknown</SourceNote>
        </div>
      </Panel>

      {/* growth ranking + capacity gap flags */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <div className="p-4">
            <SectionTitle kicker="growth engine" title="Fastest-growing districts (1998 → 2023)" />
            {ranked.length === 0 ? <HonestEmpty what="No district has both 1998 and 2023 census values." /> : (
              <ul className="scroll-slim max-h-[340px] space-y-1.5 overflow-y-auto">
                {ranked.slice(0, 12).map(({ d, growth, cagr }) => (
                  <li key={d.pcode ?? d.rawName} className="flex items-center gap-2.5 rounded-[7px] border border-[var(--cv-line)] px-3 py-1.5">
                    <span className="w-28 shrink-0 truncate text-[12px] font-semibold text-[var(--cv-ink)]">{d.name}</span>
                    <MiniBar value={growth} max={ranked[0].growth} tone={growth > 150 ? "hazard" : "gold"} />
                    <span className="w-16 shrink-0 text-right font-data text-[10.5px] text-[var(--cv-ink)]">+{growth.toFixed(0)}%</span>
                    <span className="w-16 shrink-0 text-right font-data text-[9.5px] text-[var(--cv-grey)]">CAGR {cagr.toFixed(1)}%</span>
                  </li>
                ))}
              </ul>
            )}
            <SourceNote>Growth % = (P2023 − P1998)/P1998 × 100; CAGR = (P2023/P1998)^(1/25) − 1 — formulas published per spec</SourceNote>
          </div>
        </Panel>

        <Panel>
          <div className="p-4">
            <SectionTitle kicker="capacity intelligence" title="Population growth vs public-service capacity" />
            <div className="space-y-2.5">
              <div className="rounded-[8px] border border-[var(--cv-hazard)]/30 bg-[var(--cv-hazard)]/5 px-3 py-2.5">
                <div className="flex items-center gap-2"><StatusChip tone="hazard">flag</StatusChip><span className="text-[12px] font-bold text-[var(--cv-ink)]">Capacity series missing</span></div>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--cv-ink-soft)]">
                  Hospital beds, doctors, schools and teachers per district are not yet ingested (KP beds only provincial: 0.54/1,000 in 2020). The flag engine will fire automatically once the series exists — it is never approximated from provincial averages.
                </p>
              </div>
              <div className="rounded-[8px] border border-[var(--cv-line)] px-3 py-2.5">
                <div className="flex items-center gap-2"><StatusChip tone="blue">proxy evidence</StatusChip><span className="text-[12px] font-bold text-[var(--cv-ink)]">Literacy movement as human-capital signal</span></div>
                <p className="mt-1 text-[11px] text-[var(--cv-ink-soft)]">
                  District literacy 2023 is published for {seriesStats.literacy}/{seriesStats.total} districts; historical literacy series pending EMIS/PBS ingestion.
                </p>
              </div>
              <div className="rounded-[8px] border border-dashed border-[var(--cv-unknown)]/40 px-3 py-2.5">
                <div className="flex items-center gap-2"><UnknownChip label="urbanisation" /><span className="text-[12px] font-semibold text-[var(--cv-ink-soft)]">Urban/rural split — not yet ingested</span></div>
              </div>
            </div>
            <SourceNote>rule: missing historical figures are never treated as zero; incompatible boundary sets never combined without adjustment</SourceNote>
          </div>
        </Panel>
      </div>
    </div>
  );
}
