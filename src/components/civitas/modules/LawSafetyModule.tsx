"use client";

/**
 * CIVITAS — DEPARTMENT 08 · Law & Policy — Legal and Institutional Research
 * Constitutional intelligence + statutory register (directive §18) with the
 * preserved public-safety register (law_safety / security_context) kept as a
 * dedicated sub-tab. Every instrument links to its original document; AI
 * summaries are never treated as legal authority (meta.rule, verbatim).
 */
import { useEffect, useMemo, useState } from "react";
import { fetchJson, fmtNum } from "@/lib/civitas";
import {
  Panel,
  SectionTitle,
  Stat,
  GradeChip,
  StatusChip,
  SourceNote,
  HonestEmpty,
  Loading,
  MonoTag,
} from "@/components/civitas/ui/primitives";
import {
  ExternalLink,
  Landmark,
  Network,
  Scale,
  ScrollText,
  Search,
  ShieldAlert,
  X,
} from "lucide-react";

/* ------------------------------------------------------------------ types */

type LawRecord = {
  id: string;
  title: string;
  year: number;
  type: string;
  jurisdiction: string;
  issuingInstitution: string;
  status: string;
  summary: string;
  relevance: string;
  source: string;
  confidence: string;
  grade: string;
  retrieved: string;
  amendments?: string;
};

type LawPolicyData = {
  meta: { title: string; updated: string; recordCount: number; rule: string };
  laws: LawRecord[];
};

type LawSafetyData = {
  meta: { title: string; retrieved: string; honesty: string; sources: string[] };
  kp: {
    policeStrength: { value: number; grade: string; source: string; note: string };
    crimeTable2024: { status: string; source: string; note: string };
    structure: string[];
  };
  securityContext: {
    aggregate2024: {
      nationalAttacks: number;
      nationalDeaths: number;
      kpShareOfViolenceDeaths: string;
      grade: string;
      note: string;
    };
    rule: string;
  };
  courts: { status: string; unknowns: string[] };
  roadSafety: { status: string; unknowns: string[] };
};

type SecurityRow = {
  Period?: string;
  "Aggregate finding"?: string;
  Source?: string;
  Confidence?: string;
};

type JurBucket = "Federal" | "KP" | "GB" | "AJK";
type StatusBucket = "in-force" | "superseded" | "repealed" | "context";
type TabId = "register" | "architecture" | "safety";
type Focus = { label: string; ids: string[] };

const NAVY_BODY = "text-[color:rgba(226,232,240,0.78)]";

/* --------------------------------------------------- bucketing + styling */

function jurBucket(j: string): JurBucket {
  if (/gilgit/i.test(j)) return "GB";
  if (/azad|ajk/i.test(j)) return "AJK";
  if (/kp|khyber/i.test(j)) return "KP";
  return "Federal";
}

function statusBucket(s: string): StatusBucket {
  const l = s.toLowerCase();
  if (l.includes("context")) return "context";
  if (l.includes("repealed")) return "repealed";
  if (l.includes("superseded")) return "superseded";
  return "in-force";
}

const STATUS_CLASS: Record<StatusBucket, string> = {
  "in-force": "border-[var(--cv-verified)]/30 bg-[var(--cv-verified)]/10 text-[var(--cv-verified)]",
  superseded: "border-[var(--cv-pending)]/30 bg-[var(--cv-pending)]/10 text-[var(--cv-pending)]",
  repealed: "border-[var(--cv-hazard)]/30 bg-[var(--cv-hazard)]/10 text-[var(--cv-hazard)]",
  context: "border-dashed border-[var(--cv-unknown)]/40 bg-transparent text-[var(--cv-unknown)]",
};

function LegalStatusChip({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-[2px] font-data text-[9.5px] uppercase tracking-[0.08em] ${STATUS_CLASS[statusBucket(status)]}`}
      title={`Legal status: ${status}`}
    >
      {status}
    </span>
  );
}

function ConfidenceChip({ value }: { value: string }) {
  const v = value.toLowerCase();
  const tone: "verified" | "pending" | "unknown" = v === "high" ? "verified" : v === "medium" ? "pending" : "unknown";
  return <StatusChip tone={tone}>conf {value}</StatusChip>;
}

function TypeBadge({ type }: { type: string }) {
  const special = type === "constitution" || type === "interim-constitution";
  return (
    <span
      className={`inline-flex items-center rounded-[3px] border px-1.5 py-[1px] font-data text-[9px] uppercase tracking-[0.1em] ${
        special
          ? "border-[var(--cv-gold)]/45 bg-[var(--cv-gold)]/10 text-[var(--cv-gold-bright)]"
          : "border-[var(--cv-line-strong)] bg-[var(--cv-surface-2)]/60 text-[var(--cv-ink-soft)]"
      }`}
    >
      {type.replaceAll("-", " ")}
    </span>
  );
}

/* ------------------------------------------------- architecture graph data */

type ArchNode = { id: string; kicker: string; label: string; sub: string; laws: string[]; special?: boolean };

const NODE_FEDERAL: ArchNode = {
  id: "federal",
  kicker: "federal layer",
  label: "Federal Government",
  sub: "NFC Article 160 · Parliament · NAB (Ordinance 1999) · ECP (Election Act 2017)",
  laws: ["constitution-1973", "election-act-2017", "nab-1999", "ata-1997"],
};
const NODE_PROVINCES: ArchNode = {
  id: "provinces",
  kicker: "provincial layer",
  label: "Provinces",
  sub: "18th Amendment devolution — education · health · local government (Art. 140-A)",
  laws: ["amendment-18", "amendment-25", "article-160-nfc", "kp-rti-2013", "kp-rts-2014"],
};
const NODE_LOCAL: ArchNode = {
  id: "local",
  kicker: "local layer",
  label: "Local Government",
  sub: "KP LG Acts 2013 / 2019 · pre-2013 framework record",
  laws: ["kp-lg-2013", "kp-lg-2019", "lpcca-2012"],
};
const NODE_GB: ArchNode = {
  id: "gb",
  kicker: "special path",
  label: "Gilgit-Baltistan",
  sub: "GB Order 2018 — Governor + GB Council; 2009 Order superseded",
  laws: ["gb-order-2018", "gb-order-2009"],
  special: true,
};
const NODE_AJK: ArchNode = {
  id: "ajk",
  kicker: "special path",
  label: "Azad Jammu & Kashmir",
  sub: "Interim Constitution Act 1974 — Section 56 federal reservations",
  laws: ["ajk-interim-1974"],
  special: true,
};

const TIMELINE: { year: string; label: string; detail: string; ids: string[] }[] = [
  { year: "1973", label: "Constitution adopted", detail: "Federation, provinces, NFC (Art. 160)", ids: ["constitution-1973", "article-160-nfc"] },
  { year: "2009", label: "GB Empowerment & Self-Governance Order", detail: "First full self-governance framework for GB", ids: ["gb-order-2009"] },
  { year: "2010", label: "18th Amendment", detail: "Devolution: education, health, LG to provinces", ids: ["amendment-18"] },
  { year: "2013", label: "KP LG Act (RTS 2014 follows)", detail: "Elected councils; service-delivery timeframes", ids: ["kp-lg-2013", "kp-rts-2014"] },
  { year: "2018", label: "FATA merger (25A) + GB Order 2018", detail: "KP map redrawn; GB framework replaced", ids: ["amendment-25", "gb-order-2018"] },
  { year: "2024", label: "26th Amendment (Oct 2024)", detail: "Latest amendment tracked on the 1973 Constitution", ids: ["constitution-1973"] },
];

const EXPLAINER_IDS = [
  "constitution-1973",
  "amendment-18",
  "article-160-nfc",
  "election-act-2017",
  "nab-1999",
  "kp-lg-2019",
  "gb-order-2018",
  "ajk-interim-1974",
];

/* ------------------------------------------------------------- component */

export default function LawSafetyModule() {
  const [lawPolicy, setLawPolicy] = useState<LawPolicyData | null>(null);
  const [safety, setSafety] = useState<LawSafetyData | null>(null);
  const [security, setSecurity] = useState<SecurityRow[] | null>(null);
  const [errs, setErrs] = useState({ lawPolicy: false, safety: false, security: false });
  const [ready, setReady] = useState(false);

  const [tab, setTab] = useState<TabId>("register");
  const [q, setQ] = useState("");
  const [typeF, setTypeF] = useState("all");
  const [jurF, setJurF] = useState<"all" | JurBucket>("all");
  const [statusF, setStatusF] = useState<"all" | StatusBucket>("all");
  const [focus, setFocus] = useState<Focus | null>(null);

  useEffect(() => {
    let alive = true;
    Promise.allSettled([
      fetchJson<LawPolicyData>("/data/law_policy.json"),
      fetchJson<LawSafetyData>("/data/law_safety.json"),
      fetchJson<SecurityRow[]>("/data/security_context.json"),
    ]).then(([a, b, c]) => {
      if (!alive) return;
      setLawPolicy(a.status === "fulfilled" ? a.value : null);
      setSafety(b.status === "fulfilled" ? b.value : null);
      setSecurity(c.status === "fulfilled" ? c.value : null);
      setErrs({ lawPolicy: a.status === "rejected", safety: b.status === "rejected", security: c.status === "rejected" });
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const laws = lawPolicy?.laws ?? [];
  const lawById = useMemo(() => {
    const m = new Map<string, LawRecord>();
    laws.forEach((l) => m.set(l.id, l));
    return m;
  }, [laws]);

  const typeOptions = useMemo(() => Array.from(new Set(laws.map((l) => l.type))).sort(), [laws]);

  const filtered = useMemo(() => {
    return laws.filter((l) => {
      if (typeF !== "all" && l.type !== typeF) return false;
      if (jurF !== "all" && jurBucket(l.jurisdiction) !== jurF) return false;
      if (statusF !== "all" && statusBucket(l.status) !== statusF) return false;
      if (focus && !focus.ids.includes(l.id)) return false;
      if (q.trim()) {
        const hay = `${l.title} ${l.summary} ${l.jurisdiction} ${l.issuingInstitution} ${l.type}`.toLowerCase();
        if (!hay.includes(q.trim().toLowerCase())) return false;
      }
      return true;
    });
  }, [laws, q, typeF, jurF, statusF, focus]);

  const statusCounts = useMemo(() => {
    const c: Record<StatusBucket, number> = { "in-force": 0, superseded: 0, repealed: 0, context: 0 };
    laws.forEach((l) => (c[statusBucket(l.status)] += 1));
    return c;
  }, [laws]);

  const gradeACount = laws.filter((l) => (l.grade || "").toUpperCase().startsWith("A")).length;

  const openInRegister = (f: Focus) => {
    setFocus(f);
    setTab("register");
  };

  if (!ready) return <Loading what="law & policy registers" />;

  const meta = lawPolicy?.meta;

  return (
    <div className="space-y-5">
      {/* hero strip */}
      <Panel navy className="px-4 py-4 sm:px-5">
        <div className="mb-1 flex items-center gap-2">
          <span className="h-[2px] w-5 rounded bg-[var(--cv-gold)]" />
          <span className="font-data text-[9.5px] uppercase tracking-[0.18em] text-[var(--cv-gold-bright)]">
            Department 08
          </span>
          <span className="ml-auto font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-gold-bright)]/70">
            {meta ? `updated ${meta.updated} · ${fmtNum(laws.length)} instruments` : "registers loading"}
          </span>
        </div>
        <h1 className="text-[17px] font-bold uppercase leading-tight tracking-tight text-[var(--cv-gold-bright)]">
          Law &amp; Policy — Legal and Institutional Research
        </h1>
        <p className={`mt-1.5 max-w-3xl text-[12px] leading-relaxed ${NAVY_BODY}`}>
          Constitutional intelligence for KP · GB · AJK: the statutory register, the powers-flow architecture, and the
          preserved public-safety context. Every instrument is linked to its original document; AI summaries are never
          treated as legal authority.
        </p>
      </Panel>

      {/* sub-tab bar */}
      <div role="tablist" aria-label="Law and policy views" className="scroll-slim flex items-center gap-1 overflow-x-auto border-b border-[var(--cv-line)]">
        {(
          [
            { id: "register", label: "Law & Policy Register", icon: ScrollText },
            { id: "architecture", label: "Constitutional Architecture", icon: Network },
            { id: "safety", label: "Public Safety Context", icon: ShieldAlert },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2 font-data text-[10px] uppercase tracking-[0.14em] transition-colors ${
                active
                  ? "border-[var(--cv-gold)] text-[var(--cv-gold-bright)]"
                  : "border-transparent text-[var(--cv-ink-soft)] hover:text-[var(--cv-ink)]"
              }`}
            >
              <Icon size={13} aria-hidden />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* ============================================ TAB 1 · REGISTER */}
      {tab === "register" && (
        <div className="space-y-4" role="tabpanel" aria-label="Law and policy register">
          {errs.lawPolicy || !lawPolicy ? (
            <HonestEmpty
              what="Law & policy register unavailable — /data/law_policy.json could not be loaded this cycle. No instruments can be shown from cache or reconstruction."
              why="fetch of /data/law_policy.json failed"
              how="Re-run the 57-minute data cycle and republish the register."
            />
          ) : (
            <>
              {/* meta.rule — verbatim */}
              <Panel navy className="px-4 py-3.5 sm:px-5">
                <div className="flex items-start gap-2.5">
                  <Scale size={15} className="mt-0.5 shrink-0 text-[var(--cv-gold-bright)]" aria-hidden />
                  <div>
                    <MonoTag>
                      <span className="text-[var(--cv-gold-bright)]">register rule — verbatim</span>
                    </MonoTag>
                    <p className={`mt-1 text-[12.5px] leading-relaxed ${NAVY_BODY}`}>{lawPolicy.meta.rule}</p>
                  </div>
                </div>
              </Panel>

              {/* stat strip */}
              <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
                <Stat
                  label="instruments on register"
                  value={fmtNum(laws.length)}
                  tone="gold"
                  sub={`${fmtNum(lawPolicy.meta.recordCount)} declared in meta · verified pass ${lawPolicy.meta.updated}`}
                />
                <Stat label="in-force" value={fmtNum(statusCounts["in-force"])} tone="verified" sub="status as of the platform verification pass" />
                <Stat
                  label="superseded / repealed"
                  value={fmtNum(statusCounts.superseded + statusCounts.repealed)}
                  tone="hazard"
                  sub="historical layers kept for legal continuity"
                />
                <Stat label="grade-A instruments" value={fmtNum(gradeACount)} tone="ink" sub="primary constitutional / statutory sources" />
              </div>

              {/* filters */}
              <Panel className="p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search size={12} className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[var(--cv-grey)]" aria-hidden />
                    <input
                      value={q}
                      onChange={(e) => {
                        setQ(e.target.value);
                        if (focus) setFocus(null);
                      }}
                      placeholder="search instruments…"
                      aria-label="Search instruments"
                      className="w-44 rounded-[6px] border border-[var(--cv-line)] bg-[var(--cv-surface)] py-1 pl-7 pr-2 text-[11.5px] text-[var(--cv-ink)] placeholder:text-[var(--cv-grey)] focus:outline-none focus:ring-1 focus:ring-[var(--cv-gold)]/40"
                    />
                  </div>
                  {(
                    [
                      { value: typeF, set: setTypeF, label: "type", options: ["all", ...typeOptions] },
                      { value: jurF, set: setJurF, label: "jurisdiction", options: ["all", "Federal", "KP", "GB", "AJK"] },
                      { value: statusF, set: setStatusF, label: "status", options: ["all", "in-force", "superseded", "repealed", "context"] },
                    ] as const
                  ).map((f) => (
                    <select
                      key={f.label}
                      value={f.value}
                      onChange={(e) => f.set(e.target.value as never)}
                      aria-label={`Filter by ${f.label}`}
                      className="rounded-[6px] border border-[var(--cv-line)] bg-[var(--cv-surface)] px-2 py-1 font-data text-[10.5px] uppercase tracking-[0.06em] text-[var(--cv-ink)] focus:outline-none focus:ring-1 focus:ring-[var(--cv-gold)]/40"
                    >
                      {f.options.map((o) => (
                        <option key={o} value={o}>
                          {o === "all" ? `all ${f.label === "type" ? "types" : f.label + "s"}` : o.replaceAll("-", " ")}
                        </option>
                      ))}
                    </select>
                  ))}
                  {focus && (
                    <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--cv-gold)]/50 bg-[var(--cv-gold)]/10 px-2 py-1 font-data text-[9.5px] uppercase tracking-[0.1em] text-[var(--cv-gold-bright)]">
                      scope: {focus.label}
                      <button onClick={() => setFocus(null)} aria-label="Clear architecture scope filter" className="hover:text-[var(--cv-ink)]">
                        <X size={11} aria-hidden />
                      </button>
                    </span>
                  )}
                  <span className="ml-auto font-data text-[9.5px] uppercase tracking-[0.12em] text-[var(--cv-ink-soft)]">
                    {fmtNum(filtered.length)} / {fmtNum(laws.length)} shown
                  </span>
                </div>
              </Panel>

              {/* dossier cards */}
              {filtered.length === 0 ? (
                <HonestEmpty
                  what="No instrument matches the active filters — the register holds no reconstructed or inferred entries to fill the gap."
                  how="Widen the type / jurisdiction / status filters or clear the search."
                />
              ) : (
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                  {filtered.map((l) => (
                    <article key={l.id} className="rounded-[10px] border border-[var(--cv-line)] bg-[var(--cv-surface)] p-3.5" style={{ boxShadow: "var(--cv-shadow)" }}>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[13.5px] font-bold leading-snug text-[var(--cv-ink)]">{l.title}</h3>
                        <span className="shrink-0 font-data text-[11px] font-semibold text-[var(--cv-gold-bright)]">{l.year}</span>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <TypeBadge type={l.type} />
                        <LegalStatusChip status={l.status} />
                        <ConfidenceChip value={l.confidence} />
                        <GradeChip grade={l.grade} title={`Evidence grade ${l.grade} for ${l.title}`} />
                      </div>
                      <dl className="mt-2.5 grid grid-cols-1 gap-x-3 gap-y-1 sm:grid-cols-2">
                        {(
                          [
                            ["issuing institution", l.issuingInstitution],
                            ["legal jurisdiction", l.jurisdiction],
                            ["record id", l.id],
                            ["retrieved", l.retrieved],
                          ] as const
                        ).map(([k, v]) => (
                          <div key={k} className="flex min-w-0 gap-1.5 text-[11px]">
                            <dt className="shrink-0 font-data uppercase tracking-[0.08em] text-[var(--cv-grey)]">{k}</dt>
                            <dd className="min-w-0 truncate font-data text-[var(--cv-ink-soft)]" title={v}>
                              {v}
                            </dd>
                          </div>
                        ))}
                      </dl>
                      <p className="mt-2.5 text-[12px] leading-relaxed text-[var(--cv-ink-soft)]">{l.summary}</p>
                      <p className="mt-2 border-l-2 border-[var(--cv-gold)]/60 pl-2 text-[11.5px] leading-relaxed text-[var(--cv-ink)]">
                        <span className="font-data text-[9px] uppercase tracking-[0.14em] text-[var(--cv-gold)]">relevance </span>
                        {l.relevance}
                      </p>
                      {l.amendments && (
                        <p className="mt-2 font-data text-[10px] uppercase tracking-[0.06em] text-[var(--cv-pending)]">
                          amendments — {l.amendments}
                        </p>
                      )}
                      <div className="mt-2.5 border-t border-[var(--cv-line)] pt-2">
                        {l.source.startsWith("http") ? (
                          <a
                            href={l.source}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-data text-[10px] uppercase tracking-[0.1em] text-[var(--cv-gold-bright)] hover:underline"
                          >
                            <ExternalLink size={11} aria-hidden />
                            original document
                          </a>
                        ) : (
                          <span className="inline-flex flex-wrap items-center gap-1.5 font-data text-[10px] text-[var(--cv-unknown)]">
                            no external document — {l.source}
                          </span>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}

              <Panel className="p-4">
                <MonoTag>register provenance note</MonoTag>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-[var(--cv-ink-soft)]">
                  Every instrument above links to its original document where one is published online; the single
                  &ldquo;platform research register&rdquo; item has no external primary document and is marked
                  unknown / grade-C accordingly. Record ids are CIVITAS internal identifiers, not official document numbers.
                </p>
              </Panel>
            </>
          )}
        </div>
      )}

      {/* ====================================== TAB 2 · ARCHITECTURE */}
      {tab === "architecture" && (
        <div className="space-y-4" role="tabpanel" aria-label="Constitutional architecture">
          {!lawPolicy ? (
            <HonestEmpty
              what="Constitutional architecture unavailable — /data/law_policy.json could not be loaded this cycle."
              why="the powers-flow diagram is drawn strictly from the verified law register"
            />
          ) : (
            <>
              {/* powers-flow diagram — the visual anchor */}
              <Panel className="p-4 sm:p-5">
                <SectionTitle
                  kicker="powers flow"
                  title="Who holds what — federal → provincial → local, with special paths"
                  right={<GradeChip grade="A" title="Drawn only from the grade-A constitutional register" />}
                />
                <p className="mb-4 text-[11.5px] leading-relaxed text-[var(--cv-ink-soft)]">
                  Click any node to filter the register to the instruments that create that layer. Gold lines trace the
                  chain of constitutional authority; dashed nodes mark the GB / AJK special-status paths.
                </p>

                <div className="relative">
                  {/* federal node */}
                  <ArchNodeButton node={NODE_FEDERAL} lawById={lawById} active={focus?.label === NODE_FEDERAL.label} onOpen={openInRegister} className="mx-auto max-w-lg" />
                  <ConnectorLine />
                  <div className="mx-auto hidden h-px w-[68%] bg-[var(--cv-gold)]/40 sm:block" aria-hidden />
                  {/* branches */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                    <div className="order-2 flex flex-col sm:order-1">
                      <ConnectorLine />
                      <ArchNodeButton node={NODE_AJK} lawById={lawById} active={focus?.label === NODE_AJK.label} onOpen={openInRegister} />
                    </div>
                    <div className="order-1 flex flex-col sm:order-2">
                      <ConnectorLine />
                      <ArchNodeButton node={NODE_PROVINCES} lawById={lawById} active={focus?.label === NODE_PROVINCES.label} onOpen={openInRegister} />
                      <ConnectorLine />
                      <ArchNodeButton node={NODE_LOCAL} lawById={lawById} active={focus?.label === NODE_LOCAL.label} onOpen={openInRegister} />
                    </div>
                    <div className="order-3 flex flex-col">
                      <ConnectorLine />
                      <ArchNodeButton node={NODE_GB} lawById={lawById} active={focus?.label === NODE_GB.label} onOpen={openInRegister} />
                    </div>
                  </div>
                </div>
              </Panel>

              {/* devolution timeline */}
              <Panel className="p-4 sm:p-5">
                <SectionTitle kicker="devolution timeline" title="1973 → 2024 — how power moved" right={<MonoTag>click an event to scope the register</MonoTag>} />
                <div className="scroll-slim overflow-x-auto pb-1">
                  <div className="relative flex min-w-[720px]">
                    <div className="absolute left-0 right-0 top-[7px] h-[2px] rounded bg-[var(--cv-gold)]/30" aria-hidden />
                    {TIMELINE.map((t) => (
                      <div key={t.year} className="min-w-[128px] flex-1 pl-2 pr-3">
                        <span className="relative z-10 block h-[10px] w-[10px] rounded-full border border-[var(--cv-gold)] bg-[var(--cv-navy-2)] sm:mx-auto sm:ml-1" aria-hidden />
                        <button
                          onClick={() => openInRegister({ label: t.label, ids: t.ids })}
                          className="mt-2 block w-full text-left sm:text-center"
                        >
                          <span className="block font-data text-[13px] font-bold text-[var(--cv-gold-bright)]">{t.year}</span>
                          <span className="mt-0.5 block text-[11.5px] font-semibold leading-snug text-[var(--cv-ink)]">{t.label}</span>
                          <span className="mt-0.5 block text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">{t.detail}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </Panel>

              {/* verbatim explainer bullets */}
              <Panel className="p-4 sm:p-5">
                <SectionTitle kicker="explainer" title="What each instrument actually does — verbatim from the register" />
                <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
                  {EXPLAINER_IDS.map((id) => {
                    const l = lawById.get(id);
                    if (!l) return null;
                    return (
                      <div key={id} className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3">
                        <div className="mb-1 flex items-center justify-between gap-2">
                          <span className="font-data text-[9.5px] uppercase tracking-[0.12em] text-[var(--cv-gold)]">
                            {l.title} · {l.year}
                          </span>
                          <GradeChip grade={l.grade} title={`Evidence grade ${l.grade}`} />
                        </div>
                        <p className="text-[11.5px] leading-relaxed text-[var(--cv-ink-soft)]">{l.summary}</p>
                        <p className="mt-1.5 border-l-2 border-[var(--cv-gold)]/50 pl-2 text-[11px] leading-relaxed text-[var(--cv-ink)]">
                          <span className="font-data text-[8.5px] uppercase tracking-[0.14em] text-[var(--cv-gold)]">relevance </span>
                          {l.relevance}
                        </p>
                      </div>
                    );
                  })}
                </div>
                <SourceNote>
                  All explainer text is copied verbatim from the summary / relevance fields of /data/law_policy.json —
                  no paraphrase, no legal interpretation added by CIVITAS.
                </SourceNote>
              </Panel>
            </>
          )}
        </div>
      )}

      {/* ===================================== TAB 3 · PUBLIC SAFETY */}
      {tab === "safety" && <SafetyPanel safety={safety} safetyErr={errs.safety} security={security} securityErr={errs.security} />}
    </div>
  );
}

/* ------------------------------------------------------ architecture bits */

function ConnectorLine({ className = "" }: { className?: string }) {
  return <div className={`mx-auto h-6 w-px bg-[var(--cv-gold)]/40 ${className}`} aria-hidden />;
}

function ArchNodeButton({
  node,
  lawById,
  active,
  onOpen,
  className = "",
}: {
  node: ArchNode;
  lawById: Map<string, LawRecord>;
  active: boolean;
  onOpen: (f: Focus) => void;
  className?: string;
}) {
  const linked = node.laws.map((id) => lawById.get(id)).filter((l): l is LawRecord => Boolean(l));
  return (
    <button
      onClick={() => onOpen({ label: node.label, ids: node.laws })}
      aria-label={`Filter register to ${node.label} instruments`}
      className={`block w-full rounded-[10px] border p-3 text-left transition-colors ${
        active
          ? "border-[var(--cv-gold)] bg-[var(--cv-navy-2)] ring-1 ring-[var(--cv-gold)]/50"
          : node.special
            ? "border-dashed border-[var(--cv-gold-bright)]/55 bg-[var(--cv-surface)] hover:border-[var(--cv-gold)]"
            : "border-[var(--cv-line-strong)] bg-[var(--cv-surface)] hover:border-[var(--cv-gold)]/60"
      } ${className}`}
      style={{ boxShadow: active ? undefined : "var(--cv-shadow)" }}
    >
      <span className="flex items-center gap-1.5">
        <Landmark size={12} className={active ? "text-[var(--cv-gold-bright)]" : "text-[var(--cv-gold)]"} aria-hidden />
        <span className="font-data text-[8.5px] uppercase tracking-[0.16em] text-[var(--cv-gold)]">{node.kicker}</span>
      </span>
      <span className="mt-1 block text-[13.5px] font-bold leading-tight text-[var(--cv-ink)]">{node.label}</span>
      <span className="mt-1 block text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">{node.sub}</span>
      <span className="mt-1.5 block font-data text-[9px] uppercase tracking-[0.12em] text-[var(--cv-gold-bright)]">
        {linked.length} linked instrument{linked.length === 1 ? "" : "s"} — view in register
      </span>
    </button>
  );
}

/* ---------------------------------------------------- preserved safety tab */

function SafetyPanel({
  safety,
  safetyErr,
  security,
  securityErr,
}: {
  safety: LawSafetyData | null;
  safetyErr: boolean;
  security: SecurityRow[] | null;
  securityErr: boolean;
}) {
  if (!safety) {
    return (
      <div className="space-y-4" role="tabpanel" aria-label="Public safety context">
        <HonestEmpty
          what="Public-safety registers unavailable — /data/law_safety.json could not be loaded this cycle. No safety figures are reconstructed from cache."
          why={safetyErr ? "fetch of /data/law_safety.json failed" : "still loading"}
          how="Re-run the 57-minute data cycle and republish the register."
        />
      </div>
    );
  }

  const kp = safety.kp;
  const sec = safety.securityContext.aggregate2024;

  return (
    <div className="space-y-5" role="tabpanel" aria-label="Public safety context">
      {/* (a) KP police strength — preserved */}
      <section>
        <SectionTitle
          kicker="police establishment"
          title="KP Police strength on record"
          right={<GradeChip grade={kp.policeStrength.grade} title="UK Home Office country note" />}
        />
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <Stat
            label="KP police strength (approx.)"
            value={`~${fmtNum(kp.policeStrength.value)}`}
            unit="personnel"
            tone="gold"
            sub={`${kp.policeStrength.source}. ${kp.policeStrength.note}`}
          />
          <Panel className="p-3 sm:col-span-2 lg:col-span-3">
            <MonoTag>KP policing structure (components on record)</MonoTag>
            <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {kp.structure.map((s) => (
                <div key={s} className="flex items-center gap-2 rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-2.5 py-1.5 text-[12px] text-[var(--cv-ink-soft)]">
                  <span className="h-1 w-1 shrink-0 rounded-full bg-[var(--cv-gold)]" aria-hidden />
                  {s}
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </section>

      {/* (b) security context 2024 — preserved */}
      <section>
        <SectionTitle
          kicker="security context 2024"
          title="Aggregate militant-violence indicators — national totals, KP share"
          right={<GradeChip grade={sec.grade} title="PIPS / CRSS annual assessments" />}
        />
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Militant attacks — Pakistan 2024" value={fmtNum(sec.nationalAttacks)} tone="hazard" sub="PIPS annual security assessment (+23% YoY)" />
          <Stat label="Violence deaths — Pakistan 2024" value={fmtNum(sec.nationalDeaths)} tone="hazard" sub="PIPS annual security assessment" />
          <Stat label="Violence-deaths share carried by KP" value={sec.kpShareOfViolenceDeaths} tone="hazard" sub="CRSS 2024" />
          <Panel navy className="flex flex-col justify-center p-3">
            <MonoTag>framing</MonoTag>
            <p className={`mt-1.5 text-[11.5px] leading-snug ${NAVY_BODY}`}>
              Civilian-protection framing only — no tactical police vulnerabilities, no private suspect profiles, no
              individual targeting.
            </p>
          </Panel>
        </div>
        <Panel className="mt-2.5 p-3">
          <p className="text-[12px] leading-snug text-[var(--cv-ink-soft)]">
            <span className="font-semibold text-[var(--cv-ink)]">Geographic concentration:</span> {sec.note}
          </p>
          <p className="mt-1.5 text-[12px] leading-snug text-[var(--cv-ink-soft)]">
            <span className="font-semibold text-[var(--cv-ink)]">Cross-year caution:</span> {safety.securityContext.rule}
          </p>
        </Panel>
      </section>

      {/* (b2) aggregate findings register — security_context.json (mirror of security.json) */}
      <section>
        <SectionTitle
          kicker="security register"
          title="Aggregate findings — verbatim rows"
          right={<StatusChip tone="gold">aggregate only</StatusChip>}
        />
        {securityErr || !security ? (
          <HonestEmpty
            what="The aggregate-findings register (/data/security_context.json) could not be loaded this cycle — no rows are reconstructed."
            why="fetch failed; rows remain unknown"
          />
        ) : (
          <Panel className="p-0">
            <div className="scroll-slim overflow-x-auto rounded-[10px]">
              <table className="w-full min-w-[680px] text-left">
                <thead className="bg-[var(--cv-navy)]">
                  <tr className="font-data text-[9px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                    <th className="px-3 py-2">Period</th>
                    <th className="px-3 py-2">Aggregate finding</th>
                    <th className="px-3 py-2">Source</th>
                    <th className="px-3 py-2">Confidence</th>
                  </tr>
                </thead>
                <tbody>
                  {security.map((row, i) =>
                    row["Aggregate finding"] ? (
                      <tr key={i} className="border-t border-[var(--cv-line)] hover:bg-[var(--cv-surface-2)]/60">
                        <td className="px-3 py-1.5 align-top font-data text-[10.5px] uppercase tracking-[0.06em] text-[var(--cv-gold)]">{row.Period ?? "—"}</td>
                        <td className="px-3 py-1.5 align-top text-[11.5px] leading-snug text-[var(--cv-ink)]">{row["Aggregate finding"]}</td>
                        <td className="px-3 py-1.5 align-top text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">{row.Source ?? "—"}</td>
                        <td className="px-3 py-1.5 align-top font-data text-[10px] text-[var(--cv-ink-soft)]">{row.Confidence ?? "—"}</td>
                      </tr>
                    ) : (
                      <tr key={i} className="border-t border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40">
                        <td colSpan={4} className="px-3 py-1.5 text-[11.5px] leading-snug text-[var(--cv-ink-soft)]">
                          <span className="font-data text-[9px] uppercase tracking-[0.14em] text-[var(--cv-gold)]">scope note </span>
                          {row.Period}
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          </Panel>
        )}
        <SourceNote>
          Rows are rendered verbatim from /data/security_context.json, which as of the 2026-12-18 verification pass
          mirrors /data/security.json exactly — rendered once to avoid double counting.
        </SourceNote>
      </section>

      {/* (c) HRCP crime table — identified, not extracted — preserved */}
      <section>
        <SectionTitle
          kicker="recorded crime 2024"
          title="HRCP crime statistics table — identified, transcription pending"
          right={<StatusChip tone="unknown">{kp.crimeTable2024.status}</StatusChip>}
        />
        <HonestEmpty
          what="The HRCP 'State of Human Rights in 2024' KP crime table exists (murder, robbery, kidnapping and other registered cases, with female/male/trans/minor victim splits) but its cells have not yet been transcribed. No crime figures are shown or reconstructed here."
          why={`${kp.crimeTable2024.source}. ${kp.crimeTable2024.note}`}
          how="Extract the HRCP table cell-by-cell against the printed original, then publish with the source page reference and a grade-A evidence chip."
        />
      </section>

      {/* (d) interpretive caution — preserved */}
      <section>
        <SectionTitle kicker="interpretive caution" title="Recorded crime increase is not actual crime increase" />
        <Panel navy className="p-4 sm:p-5">
          <p className={`text-[13px] font-semibold leading-snug ${NAVY_BODY}`}>
            An increase in recorded crime is not automatically an increase in actual crime — reporting and registration
            changes move the numbers.
          </p>
          <div className="gold-rule my-3" />
          <p className={`text-[12.5px] leading-relaxed ${NAVY_BODY}`}>{safety.meta.honesty}</p>
        </Panel>
      </section>

      {/* (e) courts / road safety — honest empties — preserved */}
      <section>
        <SectionTitle kicker="adjacent registers" title="Courts &amp; road safety — pending ingestion" />
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <Panel className="p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <MonoTag>courts &amp; judiciary</MonoTag>
              <StatusChip tone="unknown">{safety.courts.status}</StatusChip>
            </div>
            <HonestEmpty
              what="Court-system intelligence is not yet loaded: no district caseloads, disposal rates or judicial-delay figures are available."
              why={`Register status: ${safety.courts.status}.`}
              how={safety.courts.unknowns.join("; ")}
            />
          </Panel>
          <Panel className="p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <MonoTag>road safety</MonoTag>
              <StatusChip tone="unknown">{safety.roadSafety.status}</StatusChip>
            </div>
            <HonestEmpty
              what="Road-safety intelligence is not yet loaded: accident counts by corridor are unknown."
              why={`Register status: ${safety.roadSafety.status}.`}
              how={safety.roadSafety.unknowns.join("; ")}
            />
          </Panel>
        </div>
      </section>

      {/* (f) sources — preserved */}
      <Panel className="p-4">
        <MonoTag>evidence ledger</MonoTag>
        {safety.meta.sources.map((s) => (
          <SourceNote key={s}>{s}</SourceNote>
        ))}
      </Panel>
    </div>
  );
}

