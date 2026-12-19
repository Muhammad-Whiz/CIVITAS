import { Cta, PageHero, PlannedCard, SectionHead } from "@/components/kit";

export const metadata = {
  title: "Humane Grants",
  description:
    "Grant lifecycle as one chain: proposals to projects, donor compliance guardrails, logframes bound to validated events, budget-to-actual derived from Humane Ledger, and an IATI publisher pathway — planned, not shipped.",
};

const PROBLEMS = [
  { t: "A grant is four documents", d: "The proposal lives in one file, the budget in a spreadsheet, the logframe in a deck nobody updates, and the report is assembled at the deadline from whatever numbers can be found. Four artifacts, no chain." },
  { t: "Compliance lives in staff memory", d: "Donor rules — eligibility limits, documentation requirements, spend ceilings — are enforced by whoever remembers them. When memory fails, the violation is discovered at report time, when it is most expensive." },
  { t: "Logframes drift from reality", d: "Indicator targets are typed once and never reconciled with actual data. The narrative says one thing; the collected evidence, locked in spreadsheets, quietly says another." },
  { t: "Budget-to-actual is manual archaeology", d: "Expenditure is re-keyed from finance exports into budget trackers. Every copy drifts, and the version the donor sees is whichever spreadsheet was updated last." },
  { t: "Partners are report factories", d: "Local sub-grantees spend their week producing reports in each donor's format instead of managing projects — the reporting burden lands on the organizations with the least capacity." },
];

const STEPS = [
  { t: "Draft and review the proposal", d: "Problem statement, logframe and budget are drafted as versioned documents — CRDT-merged, reviewable offline in field offices and partner sites, with every review step attributable." },
  { t: "Record the award", d: "An award creates a project: compliance guardrails attached, team and partner workspaces scoped, and the budget imported into Humane Ledger's fund and cost-center structure." },
  { t: "Allocate the budget", d: "Budget lines map to funds and cost centers. Approval rules inherit the ledger's role model, so preparer and approver separation is structural, not customary." },
  { t: "Let expenditure flow", d: "Humane Ledger expenditure events stream into budget-to-actual. Variances surface as review items while they can still be acted on — not at report time." },
  { t: "Bind evidence to indicators", d: "Logframe indicator values derive from validated Humane Field and Humane Pulse events. Narrative claims point at auditable sources; the logframe and the data share one chain." },
  { t: "Report and emit", d: "Donor reports regenerate from events, with the reporting calendar tracked as project state. An IATI activity export path publishes the same activity and transaction data toward transparency standards." },
];

const ARCH = [
  { t: "Edge-first documents", d: "Proposals, reviews and reports are documents that travel: draftable offline in field offices and partner sites, merged as CRDTs when connectivity allows." },
  { t: "Event ledger", d: "Awards, amendments, budget revisions and report submissions are append-only, hash-chained events. Every donor report is regenerable from the event stream — reproducibility is the audit trail." },
  { t: "Permission scope", d: "Grant visibility is scoped by organization and partner workspace. Sub-grantees see their slice only; amendments are author-attributed and audit-logged." },
  { t: "Sync & conflict", d: "Narrative documents merge as CRDTs; budget figures are constrained entities reconciled deterministically against the ledger. Conflicts are visible review items — never silent merges of money." },
];

const USERS = [
  { t: "Grant writers & proposal teams", d: "One pipeline from draft to award, with versions and review trails instead of email attachments." },
  { t: "Program managers", d: "A single lifecycle where the logframe, the budget and the field data refer to the same project state." },
  { t: "Grant compliance & finance staff", d: "Guardrails surfaced before violations, and budget-to-actual derived from ledger events rather than re-keyed exports." },
  { t: "Local partner organizations", d: "Sub-grantees see and report on their slice only — and the Community Core tier keeps their tooling free and sovereign." },
  { t: "Donor-facing staff", d: "Reports that regenerate from source events, with derivations traceable line by line on request." },
];

const INTEGRATIONS = [
  { t: "IATI publisher pathway", d: "Emitting IATI activity and transaction XML for donor transparency — the schema study is scheduled and the emitter is planned for a later phase of the roadmap." },
  { t: "Humane Ledger", d: "Budget allocation and expenditure events flow between grant records and the ledger — an internal relationship, unbuilt." },
  { t: "Humane Pulse", d: "Logframe indicator values derive from validated event aggregates — internal, unbuilt." },
  { t: "Common donor template export", d: "Report data structured toward widely used donor templates — template-by-template work, all planned." },
];

const STATUS: [string, string, string][] = [
  ["Humane Grants module software", "The full lifecycle described on this page — pipeline, guardrails, logframes, budget-to-actual, reporting.", "PLANNED"],
  ["IATI emitter", "Schema study is scheduled as a roadmap task; the emitter is planned for a later phase. No XML is emitted today.", "PLANNED"],
  ["Public specification page (this page)", "The page you are reading: problem, workflow, architecture and honest status.", "IMPLEMENTED"],
  ["Shared program database & public APIs", "The Turso/libSQL store and public status endpoints this site already runs on.", "IMPLEMENTED"],
  ["380-task roadmap coverage", "Finance, grants & supply chain workstream of the numbered execution roadmap.", "PLANNED"],
];

export default function Page() {
  return (
    <>
      <PageHero
        eyebrow="HUMANE GRANTS · PLANNED MODULE"
        title={<>Grants where the logframe and the ledger <em className="font-display font-normal italic text-sage">tell one story.</em></>}
        lede="Proposal to project to final report as one auditable chain: compliance guardrails surfaced before violations, logframes bound to validated events, budget-to-actual derived from Humane Ledger — and an IATI publisher pathway."
      />

      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.01" sub="The problem" title="The gap between what was promised, spent and reported." />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink/75">
          Grant management fails in the seams between artifacts: the promised logframe, the actual expenditure
          and the submitted report are produced by different tools at different times from different sources.
          The remedy proposed here is structural — one event chain where awards, budgets, expenditure and
          indicator evidence all live, so the report is a derivation rather than a reconstruction.
        </p>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROBLEMS.map((p) => (
            <PlannedCard key={p.t} title={p.t} tag="Planned">{p.d}</PlannedCard>
          ))}
        </div>
      </section>

      <section className="bg-ivory-2">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <SectionHead n="S.02" sub="Planned workflow" title="Six steps from draft proposal to emitted report." />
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
              Reports regenerate from events. Amendments are events too.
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
            Design intent, stated plainly: if a donor report cannot be regenerated from the event stream,
            it is not trusted. Guardrails are configuration and workflow — this module makes no compliance
            certification claims of any kind.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.04" sub="Who it serves" title="Writers, watchers, and the partners doing the work." />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink/75">
          Grants serves the whole lifecycle&apos;s cast: proposal writers, program managers, compliance and finance
          staff — and, deliberately, local partner organizations, whose reporting burden the design treats as
          a cost to reduce, not a fee to collect.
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
        <SectionHead n="S.05" sub="Integrations" title="One transparency standard, three linked modules — all planned." />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink/75">
          Grants&apos; external posture is a single promise: emit IATI activity files when the pathway exists, and
          derive everything else from the platform&apos;s own event core. No connection, publisher or template
          export exists today — each row below is a design target, marked accordingly.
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
            <Cta label="Humane Ledger — expenditure events feeding budget-to-actual" href="/ledger" />
            <Cta label="Humane Pulse — logframe evidence from validated events" href="/pulse" />
            <Cta label="Request early access" href="/access" />
          </div>
        </div>
      </section>
    </>
  );
}
