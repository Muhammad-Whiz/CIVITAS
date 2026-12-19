import { Cta, PageHero, PlannedCard, SectionHead } from "@/components/kit";

export const metadata = {
  title: "Humane Pulse",
  description:
    "MEAL done honestly: indicator registry, disaggregation by design, data quality gates, community feedback loops and dashboards derived only from validated events — with DHIS2 alignment and HXL tagging as planned export paths.",
};

const PROBLEMS = [
  { t: "Numbers that were retyped into existence", d: "MEAL figures are compiled: field data in one tool, aggregation in a spreadsheet, retyping into a report. Nobody can trace a published number back to the event that produced it — so nobody can fully defend it." },
  { t: "Disaggregation reconstructed, not captured", d: "Sex, age, disability and location are split apart after the fact from data that was never structured for it. Retrofitted disaggregation is guesswork wearing a chart." },
  { t: "Quality checks happen after publication", d: "Outliers and inconsistencies surface in donor meetings instead of at validation. A dashboard built on unvalidated data is a liability wearing a UI." },
  { t: "Feedback dies in an inbox", d: "Community feedback and complaints land in mail accounts and paper boxes, disconnected from the data that should change because of them — the accountability loop the sector's own standards ask for." },
  { t: "Privacy ends where the chart begins", d: "Aggregated exports can re-identify people when thresholds are too low or locations too precise. Aggregation thresholds are treated here as a protection requirement, not a display preference." },
];

const STEPS = [
  { t: "Define the registry", d: "Indicators, formulas, disaggregation dimensions and collection sources are defined once per workspace and versioned — so two offices cannot quietly compute different numbers under the same name." },
  { t: "Collect at the edge", d: "Monitoring visits and community feedback are captured offline through Humane Field patterns, landing as append-only events on the shared core." },
  { t: "Gate for quality", d: "Server validation, rule checks and human outlier review decide what is approved. Rejected records return as visible conflict cards; nothing unvalidated reaches a dashboard." },
  { t: "Aggregate approved events only", d: "Indicator values compute from approved, hash-chained events. Aggregation thresholds prevent re-identification before anything is displayed, cached or exported." },
  { t: "Close the feedback loop", d: "Feedback items are triaged, assigned, answered and tracked to resolution — a workflow with a clock and an audit trail, not a suggestion box." },
  { t: "Publish and export", d: "Dashboards render approved aggregates with source freshness labeled. Exports carry HXL tags and follow DHIS2-aligned structures — planned paths, clearly marked." },
];

const ARCH = [
  { t: "Edge-first intake", d: "Monitoring visits and community feedback are captured offline first; their submission queues reconcile like every other module's. The edge is where MEAL data is born, so that is where integrity starts." },
  { t: "Event ledger", d: "Every published number traces to approved, hash-chained events. Corrections are compensating events that ripple through derived indicators reproducibly — a restated number has a visible cause." },
  { t: "Permission scope", d: "Sensitivity classification is a first-class attribute. Aggregated exports pass a privacy review gate that strips personal data by default; cached and simulated data are labeled as such, always." },
  { t: "Sync & conflict", d: "Derivation is deterministic from the approved event stream. Source-data conflicts resolve upstream in Field and Supply — Pulse never invents a number to fill a gap." },
];

const USERS = [
  { t: "MEAL officers", d: "An indicator registry, quality gates and reproducible aggregates — instead of spreadsheet custody at midnight before a deadline." },
  { t: "Program managers", d: "Dashboards whose every number can be traced to validated events, including what changed and why." },
  { t: "Community feedback focal points", d: "Feedback loops as tracked workflows — intake, triage, response, resolution — aligned with the CHS's participation and complaints commitments." },
  { t: "Data-protection focal points", d: "Aggregation thresholds and a privacy review gate as defaults, with the audit trail to inspect both." },
  { t: "Coordination & donor-facing staff", d: "Tagged, machine-readable aggregates for cluster exchange and donor views derived from the same approved events — reproducible on request." },
];

const INTEGRATIONS = [
  { t: "DHIS2 data alignment", d: "Aggregate data alignment via the documented DHIS2 Web API — an adapter research task, planned. DHIS2 stays the national health backbone; Pulse aligns, it does not replace." },
  { t: "HXL tagging", d: "Exports tagged with HXL hashtags per the HXL spec so cross-agency spreadsheet-class exchange stays machine-readable." },
  { t: "HDX publication", d: "Anonymized, aggregated datasets publishable to the Humanitarian Data Exchange — manual publish path first, API automation later." },
  { t: "Humane Field", d: "Validated submissions become indicator inputs inside the same event core — an internal relationship, unbuilt." },
  { t: "Humane Grants", d: "Logframe indicator values for outcome measurement derive from the same approved aggregates — internal, unbuilt." },
];

const STATUS: [string, string, string][] = [
  ["Humane Pulse module software", "The registry, quality gates, feedback workflows and derived dashboards described on this page.", "PLANNED"],
  ["Aggregation-threshold & privacy-gate engineering", "Data-responsibility principles are adopted into the design; the engineering pattern is under research.", "RESEARCHING"],
  ["Public specification page (this page)", "The page you are reading: problem, workflow, architecture and honest status.", "IMPLEMENTED"],
  ["Shared program database & public APIs", "The Turso/libSQL store and public status endpoints this site already runs on.", "IMPLEMENTED"],
  ["380-task roadmap coverage", "MEAL, GIS & disaster intelligence workstream of the numbered execution roadmap.", "PLANNED"],
];

export default function Page() {
  return (
    <>
      <PageHero
        eyebrow="HUMANE PULSE · PLANNED MODULE"
        title={<>Evidence from <em className="font-display font-normal italic text-sage">validated events</em> — not recycled spreadsheets.</>}
        lede="Indicators, disaggregation, data quality and community feedback, derived only from approved events on the shared core — with DHIS2 alignment, HXL tagging and HDX publication as planned, clearly marked export paths."
      />

      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.01" sub="The problem" title="A dashboard is only as honest as its weakest copy step." />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink/75">
          MEAL is where an organization&apos;s credibility is tested, and it is usually the least engineered function:
          numbers compiled by hand, disaggregation retrofitted, quality checked too late, feedback collected and
          ignored. The design principle here is stricter than convention: a dashboard may only display what a
          validated event supports, and every aggregation must protect the people the data describes.
        </p>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROBLEMS.map((p) => (
            <PlannedCard key={p.t} title={p.t} tag="Planned">{p.d}</PlannedCard>
          ))}
        </div>
      </section>

      <section className="bg-ivory-2">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <SectionHead n="S.02" sub="Planned workflow" title="From registry definition to tagged export, gated at every step." />
          <div className="mt-12 grid gap-px bg-ink/10 sm:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={s.t} className="bg-ivory-2 p-8">
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-brass">
                  P.{String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-3 font-sans text-lg font-extrabold">{s.t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink/70">{s.d}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.2em] text-mute">
            Planned workflow — design intent, clearly distinguished from functioning software
          </p>
        </div>
      </section>

      <section className="bg-ink-2 text-ivory">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <div className="border-t border-ivory/10 pt-8">
            <p className="eyebrow">S.03 · Architecture</p>
            <h2 className="mt-4 max-w-3xl font-sans text-2xl font-extrabold sm:text-4xl">
              Derived, reproducible, and labeled when it isn&apos;t.
            </h2>
          </div>
          <div className="mt-12 grid gap-px bg-ivory/10 sm:grid-cols-2 lg:grid-cols-4">
            {ARCH.map((a) => (
              <div key={a.t} className="bg-ink-2 p-8">
                <h3 className="font-mono text-[10px] uppercase tracking-[0.22em] text-sage">{a.t}</h3>
                <p className="mt-4 text-sm leading-relaxed text-ivory/70">{a.d}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 max-w-3xl text-sm leading-relaxed text-ivory/60">
            The feed-status doctrine applies to Pulse&apos;s own outputs: cached data is labeled cached, simulated
            data is labeled simulated, and no chart claims authority its source events cannot support.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.04" sub="Who it serves" title="The people who must stand behind the numbers." />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink/75">
          Pulse serves MEAL officers and program managers first, feedback focal points and data-protection
          focal points equally — and, downstream, coordination and donor-facing staff who get views derived
          from the same approved events, not a parallel truth.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {USERS.map((u) => (
            <div key={u.t} className="border hairline bg-white/60 p-6">
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-moss">{u.t}</p>
              <p className="mt-3 text-sm leading-relaxed text-ink/70">{u.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.05" sub="Integrations" title="Align, tag, publish — nothing connected yet." />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink/75">
          Pulse&apos;s external posture respects existing infrastructure: DHIS2 remains the national health backbone
          and Pulse aligns with it; HXL and HDX make aggregates exchangeable. Every relationship below is
          planned — none is connected, tested or working today.
        </p>
        <div className="mt-10 border-b hairline">
          {INTEGRATIONS.map((x) => (
            <div key={x.t} className="flex flex-col gap-3 border-t hairline py-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-3xl">
                <h3 className="font-sans text-[15px] font-extrabold">{x.t}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink/70">{x.d}</p>
              </div>
              <span className="chip chip-planned shrink-0">Planned</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.06" sub="Honest status" title="What exists today." />
        <div className="mt-8 overflow-hidden border hairline">
          <table className="w-full text-sm">
            <tbody>
              {STATUS.map((r) => (
                <tr key={r[0]} className="border-b hairline last:border-b-0">
                  <th scope="row" className="w-1/3 bg-ivory-2/60 px-4 py-3 text-left font-mono text-[10px] uppercase tracking-[0.16em] text-mute">{r[0]}</th>
                  <td className="px-4 py-3 text-ink/75">{r[1]}</td>
                  <td className="w-28 px-4 py-3 font-mono text-[9px] uppercase tracking-[0.18em] text-brass">{r[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
          <Cta label="The 380-task roadmap" href="/roadmap" />
          <Cta label="The open protocol" href="/protocol" />
          <Cta label="Developer documentation" href="/developers" />
        </div>
      </section>

      <section className="border-t hairline">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-16">
          <p className="eyebrow">Continue</p>
          <div className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
            <Cta label="Humane Field — validated submissions feeding indicators" href="/field" />
            <Cta label="Humane Grants — logframe evidence from the same events" href="/grants" />
            <Cta label="See the crisis sandbox — clearly marked simulation" href="/demo" />
          </div>
        </div>
      </section>
    </>
  );
}
