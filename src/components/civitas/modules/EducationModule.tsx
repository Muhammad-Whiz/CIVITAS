"use client";

/**
 * CIVITAS — DEPARTMENT 06 · Education Intelligence
 * Literacy, teachers, human capital. Literacy figures are census values as
 * published; district table reads /data/geo/northern_districts.geojson (PBS 2023).
 */
import { useEffect, useState } from "react";
import { fetchJson, fmtNum, REGION_COLORS, type DistrictProps } from "@/lib/civitas";
import {
  Panel,
  SectionTitle,
  Stat,
  GradeChip,
  StatusChip,
  UnknownChip,
  SourceNote,
  HonestEmpty,
  Loading,
  MonoTag,
  MiniBar,
} from "@/components/civitas/ui/primitives";

type EduDistrictRow = { district: string; literacy: number; year: number; grade: string };

type EducationData = {
  meta: { title: string; retrieved: string; honesty: string; sources: string[] };
  kp: {
    literacy: { total: number; male: number; female: number; year: number; grade: string; source: string };
    teachers: { total: number; male: number; female: number; grade: string; source: string };
    schoolsApprox: { count: number; precision: string; grade: string };
    gap: string;
    unknowns: string[];
  };
  gb: {
    literacy: { total: number | null; grade: string; note: string };
    schemeNote: { text: string; grade: string; source: string };
  };
  ajk: {
    literacy: { total: number; grade: string; year: number; source: string; note: string };
    unknowns: string[];
  };
  humanCapital: { investigations: string[]; status: string; note: string };
  highestLiteracyDistricts: EduDistrictRow[];
  lowestLiteracyDistricts: EduDistrictRow[];
};

const NAVY_BODY = "text-[color:rgba(226,232,240,0.78)]";

/** Horizontal diverging bar — female (left of axis) vs male (right of axis). */
function DivergingLiteracyBar({ male, female, total }: { male: number; female: number; total: number }) {
  const max = Math.max(male, female);
  const maleW = (male / max) * 50;
  const femaleW = (female / max) * 50;
  return (
    <div>
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="w-[70px] shrink-0 text-right">
          <div className="font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">female</div>
          <div className="font-data text-[15px] font-bold leading-tight text-[var(--cv-blue)]">{female}%</div>
        </div>
        <div className="relative h-[26px] min-w-[120px] flex-1">
          <div className="absolute left-1/2 top-0 h-full w-px bg-[var(--cv-line-strong)]" />
          <div
            className="absolute right-1/2 top-[6px] h-[14px] rounded-l-full"
            style={{ width: `${femaleW}%`, background: "var(--cv-blue)" }}
          />
          <div
            className="absolute left-1/2 top-[6px] h-[14px] rounded-r-full"
            style={{ width: `${maleW}%`, background: "var(--cv-gold)" }}
          />
        </div>
        <div className="w-[70px] shrink-0">
          <div className="font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">male</div>
          <div className="font-data text-[15px] font-bold leading-tight text-[var(--cv-gold)]">{male}%</div>
        </div>
      </div>
      <div className="mt-1.5 text-center font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
        provincial total {total}% · gap axis scaled to max {max}%
      </div>
    </div>
  );
}

function RegionTag({ region }: { region: string }) {
  const c = REGION_COLORS[region] ?? "var(--cv-unknown)";
  return (
    <span
      className="inline-flex h-[16px] items-center rounded-[3px] border px-1 font-data text-[9px] font-semibold uppercase"
      style={{ color: c, borderColor: "color-mix(in srgb, currentColor 35%, transparent)" }}
    >
      {region}
    </span>
  );
}

function LiteracyTable({ rows, title }: { rows: (DistrictProps & { literacy: number })[]; title: string }) {
  return (
    <Panel className="overflow-hidden">
      <div className="border-b border-[var(--cv-line)] px-3 py-2">
        <MonoTag>{title}</MonoTag>
      </div>
      <div className="overflow-x-auto scroll-slim">
        <table className="w-full min-w-[420px] text-[12px]">
          <thead>
            <tr className="border-b border-[var(--cv-line)] text-left">
              {["#", "District", "Region", "Literacy %"].map((h) => (
                <th
                  key={h}
                  className="px-3 py-2 font-data text-[9.5px] font-medium uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((d, i) => (
              <tr key={d.name} className="border-b border-[var(--cv-line)] last:border-b-0">
                <td className="px-3 py-1.5 font-data text-[10.5px] text-[var(--cv-ink-soft)]">{i + 1}</td>
                <td className="px-3 py-1.5 font-medium text-[var(--cv-ink)]">{d.name}</td>
                <td className="px-3 py-1.5">
                  <RegionTag region={d.region} />
                </td>
                <td className="px-3 py-1.5 font-data text-[var(--cv-gold)]">{d.literacy}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

export default function EducationModule() {
  const [data, setData] = useState<EducationData | null>(null);
  const [districts, setDistricts] = useState<DistrictProps[] | null>(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    fetchJson<EducationData>("/data/education.json")
      .then(setData)
      .catch(() => setErr(true));
    fetchJson<{ features: { properties: DistrictProps }[] }>("/data/geo/northern_districts.geojson")
      .then((g) => setDistricts(g.features.map((f) => f.properties)))
      .catch(() => setDistricts([]));
  }, []);

  if (err)
    return (
      <HonestEmpty what="Education register unavailable — /data/education.json could not be loaded this cycle." />
    );
  if (!data) return <Loading what="education registers" />;

  const kp = data.kp;
  const litRows = (districts ?? []).filter(
    (d): d is DistrictProps & { literacy: number } => typeof d.literacy === "number",
  );
  const sorted = [...litRows].sort((a, b) => b.literacy - a.literacy);
  const top8 = sorted.slice(0, 8);
  const bottom8 = [...sorted].slice(-8).reverse();
  const geoPending = districts === null;

  return (
    <div className="space-y-5">
      {/* hero strip */}
      <Panel navy className="px-4 py-4 sm:px-5">
        <div className="mb-1 flex items-center gap-2">
          <span className="h-[2px] w-5 rounded bg-[var(--cv-gold)]" />
          <span className="font-data text-[9.5px] uppercase tracking-[0.18em] text-[var(--cv-gold-bright)]">
            DEPARTMENT 06
          </span>
          <span className="ml-auto font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-gold-bright)]/70">
            retrieved {data.meta.retrieved}
          </span>
        </div>
        <h1 className="text-[17px] font-bold leading-tight tracking-tight text-[var(--cv-gold-bright)]">
          Education Intelligence
        </h1>
        <p className={`mt-1.5 max-w-3xl text-[12px] leading-relaxed ${NAVY_BODY}`}>{data.meta.honesty}</p>
      </Panel>

      {/* (a) KP literacy trio + diverging bar */}
      <section>
        <SectionTitle
          kicker="KP literacy baseline"
          title="The gender gap is the province's central human-capital constraint"
          right={<GradeChip grade={kp.literacy.grade} title={`Evidence grade ${kp.literacy.grade} — GPE citing census`} />}
        />
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="KP literacy — total" value={kp.literacy.total} unit="%" tone="ink" sub={<span className="font-data">{kp.literacy.year} census</span>} />
          <Stat label="KP literacy — male" value={kp.literacy.male} unit="%" tone="gold" sub="GPE document citing census" />
          <Stat label="KP literacy — female" value={kp.literacy.female} unit="%" tone="blue" sub="roughly half the male rate" />
          <Panel className="px-3 py-2.5">
            <MonoTag>Diverging gap view</MonoTag>
            <div className="mt-2">
              <DivergingLiteracyBar male={kp.literacy.male} female={kp.literacy.female} total={kp.literacy.total} />
            </div>
          </Panel>
        </div>
        <p className="mt-2 text-[12px] leading-snug text-[var(--cv-ink-soft)]">{kp.gap}</p>
      </section>

      {/* (b) teachers */}
      <section>
        <SectionTitle
          kicker="teaching workforce"
          title="Teachers on record — reporting-year figures"
          right={<GradeChip grade={kp.teachers.grade} />}
        />
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="KP teachers — total" value={fmtNum(kp.teachers.total)} tone="gold" sub={kp.teachers.source} />
          <Panel className="p-3 sm:col-span-2 lg:col-span-3">
            <MonoTag>teacher workforce composition (count)</MonoTag>
            <div className="mt-2.5 space-y-2.5">
              <div className="flex items-center gap-3">
                <span className="w-[64px] shrink-0 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">male</span>
                <span className="w-[72px] shrink-0 text-right font-data text-[13px] font-bold text-[var(--cv-gold)]">
                  {fmtNum(kp.teachers.male)}
                </span>
                <div className="min-w-[52px] flex-1">
                  <MiniBar value={kp.teachers.male} max={kp.teachers.total} tone="gold" />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-[64px] shrink-0 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">female</span>
                <span className="w-[72px] shrink-0 text-right font-data text-[13px] font-bold text-[var(--cv-blue)]">
                  {fmtNum(kp.teachers.female)}
                </span>
                <div className="min-w-[52px] flex-1">
                  <MiniBar value={kp.teachers.female} max={kp.teachers.total} tone="blue" />
                </div>
              </div>
            </div>
            <p className="mt-2 text-[10.5px] text-[var(--cv-ink-soft)]">
              in ~<span className="font-data">{fmtNum(kp.schoolsApprox.count)}</span> schools · {kp.schoolsApprox.precision} · grade {kp.schoolsApprox.grade}
            </p>
          </Panel>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <MonoTag>registered unknowns</MonoTag>
          {kp.unknowns.map((u) => (
            <UnknownChip key={u} label={u} />
          ))}
        </div>
      </section>

      {/* (c) highest / lowest literacy districts (JSON) + geojson top/bottom table */}
      <section>
        <SectionTitle
          kicker="district spread"
          title="Highest and lowest literacy districts"
          right={<MonoTag>PBS 2023 · grade A</MonoTag>}
        />
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {data.highestLiteracyDistricts.map((d) => (
            <Panel key={d.district} className="p-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <MonoTag>highest literacy</MonoTag>
                <GradeChip grade={d.grade} title={`Evidence grade ${d.grade} — PBS census`} />
              </div>
              <p className="text-[13px] font-semibold text-[var(--cv-ink)]">{d.district}</p>
              <div className="mt-1.5 flex items-center gap-2">
                <span className="font-data text-[19px] font-bold leading-none text-[var(--cv-verified)]">{d.literacy}%</span>
                <div className="min-w-[52px] flex-1">
                  <MiniBar value={d.literacy} max={100} tone="verified" />
                </div>
              </div>
              <p className="mt-1 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">{d.year} census</p>
            </Panel>
          ))}
          {data.lowestLiteracyDistricts.map((d) => (
            <Panel key={d.district} className="p-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <MonoTag>lowest literacy</MonoTag>
                <GradeChip grade={d.grade} title={`Evidence grade ${d.grade} — PBS census`} />
              </div>
              <p className="text-[13px] font-semibold text-[var(--cv-ink)]">{d.district}</p>
              <div className="mt-1.5 flex items-center gap-2">
                <span className="font-data text-[19px] font-bold leading-none text-[var(--cv-hazard)]">{d.literacy}%</span>
                <div className="min-w-[52px] flex-1">
                  <MiniBar value={d.literacy} max={100} tone="hazard" />
                </div>
              </div>
              <p className="mt-1 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">{d.year} census</p>
            </Panel>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
          {geoPending || litRows.length === 0 ? (
            <>
              <Panel className="p-4">
                <HonestEmpty
                  what={
                    geoPending
                      ? "District literacy table (top 8) pending — /data/geo/northern_districts.geojson still loading."
                      : "No platform districts carry a published literacy value this cycle — ranking withheld, nothing imputed."
                  }
                />
              </Panel>
              <Panel className="p-4">
                <HonestEmpty
                  what={
                    geoPending
                      ? "District literacy table (bottom 8) pending — /data/geo/northern_districts.geojson still loading."
                      : "No platform districts carry a published literacy value this cycle — ranking withheld, nothing imputed."
                  }
                />
              </Panel>
            </>
          ) : (
            <>
              <LiteracyTable rows={top8} title="district literacy — top 8 (geojson · PBS 2023)" />
              <LiteracyTable rows={bottom8} title="district literacy — bottom 8 (geojson · PBS 2023)" />
            </>
          )}
        </div>
        <p className="mt-2 text-[10.5px] text-[var(--cv-ink-soft)]">
          Districts without a published literacy value are excluded from the ranking — <span className="font-data">{litRows.length}</span> of <span className="font-data">{(districts ?? []).length}</span> platform districts carry a number; AJK district splits (2023) are among the excluded.
        </p>
      </section>

      {/* (d) human-capital investigations */}
      <section>
        <SectionTitle kicker="human-capital workstream" title="Open investigations — outcomes not claimed" />
        <Panel className="p-4">
          <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {data.humanCapital.investigations.map((inv) => (
              <li
                key={inv}
                className="flex items-center justify-between gap-2 rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-2.5 py-1.5 text-[12px] text-[var(--cv-ink-soft)]"
              >
                <span>{inv}</span>
                <StatusChip tone="pending">hypothesis</StatusChip>
              </li>
            ))}
          </ul>
          <p className="mt-2.5 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-unknown)]">
            status: {data.humanCapital.status}
          </p>
          <div className="mt-2 border-t border-[var(--cv-line)] pt-2">
            <p className="text-[12px] leading-snug text-[var(--cv-ink-soft)]">{data.humanCapital.note}</p>
          </div>
        </Panel>
      </section>

      {/* (e) GB / AJK panels */}
      <section>
        <SectionTitle kicker="regional coverage" title="Gilgit-Baltistan &amp; Azad Jammu Kashmir" />
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <Panel className="p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <MonoTag>AJK education</MonoTag>
              <GradeChip grade={data.ajk.literacy.grade} />
            </div>
            <div className="flex items-end gap-2">
              <span className="font-data text-[19px] font-bold leading-none text-[var(--cv-ink)]">
                {data.ajk.literacy.total}%
              </span>
              <span className="pb-[2px] font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                regional literacy · {data.ajk.literacy.year} own-census
              </span>
            </div>
            <p className="mt-2 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">{data.ajk.literacy.note}</p>
            <p className="mt-1 font-data text-[10px] text-[var(--cv-ink-soft)]">{data.ajk.literacy.source}</p>
            <div className="mt-2.5 border-t border-[var(--cv-line)] pt-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <MonoTag>registered unknowns</MonoTag>
                {data.ajk.unknowns.map((u) => (
                  <UnknownChip key={u} label={u} />
                ))}
              </div>
            </div>
          </Panel>
          <Panel className="p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <MonoTag>GB education</MonoTag>
              <GradeChip grade={data.gb.schemeNote.grade} />
            </div>
            <p className="text-[12.5px] leading-snug text-[var(--cv-ink)]">{data.gb.schemeNote.text}</p>
            <p className="mt-1 font-data text-[10px] text-[var(--cv-ink-soft)]">{data.gb.schemeNote.source}</p>
            <div className="mt-2.5">
              <HonestEmpty
                what="GB regional literacy aggregate is not published in this cycle; district-level values exist in the platform geojson where published."
                why={data.gb.literacy.note}
              />
            </div>
          </Panel>
        </div>
      </section>

      {/* (f) sources */}
      <Panel className="p-4">
        <MonoTag>evidence ledger</MonoTag>
        {data.meta.sources.map((s) => (
          <SourceNote key={s}>{s}</SourceNote>
        ))}
      </Panel>
    </div>
  );
}
