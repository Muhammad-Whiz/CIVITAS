import { Cta, PageHero, PlannedCard, SectionHead } from "@/components/kit";

export const metadata = {
  title: "Humane Ledger",
  description:
    "Multi-currency accounting for humanitarian operations: fund and cost-center accounting, hyperinflation-aware design, procurement-linked spend, audit-grade compensating corrections, donor reports derived from source events. A planned module — specification, not software.",
};

const PROBLEMS = [
  { t: "Multi-currency by nature", d: "Donor funds arrive in hard currency and are spent in local currencies that can move faster than reporting cycles. Budgets slice by fund, donor code and cost center — and every tool that ignores that reality pushes the burden back onto spreadsheets." },
  { t: "Spreadsheets permit silent edits", d: "A corrected cell leaves no trace. In finance, the difference between an auditable history and a snapshot is the difference between assurance and hope." },
  { t: "ERP is built for the office", d: "Enterprise finance suites assume office connectivity and implementation budgets far beyond local organizations. Field-first operations — requests, receipts, approvals away from the network — sit outside their design center." },
  { t: "Money and goods live apart", d: "Procurement commitments, goods receipts and payments are recorded in separate tools, so reconciliation is a periodic manual hunt instead of a property of the data model." },
  { t: "Donor reports are re-keyed", d: "Financial reports assembled by retyping numbers from exports inherit every error of every copy. Deriving reports from source events removes the retyping step entirely." },
];

const STEPS = [
  { t: "Configure the accounting spine", d: "Chart of accounts, currencies, funds, cost centers and approval workflows are set per organization and workspace — the axes every later report will aggregate along." },
  { t: "Raise and approve spend", d: "Requests capture amount, currency, fund and justification. Approval rules run server-side and offline-safe, with preparer and approver separated by role, not by convention." },
  { t: "Record the event", d: "An approved transaction becomes an append-only, hash-chained ledger event — written locally first, reconciled on sync, server-timestamped at ingestion." },
  { t: "Link goods to money", d: "Goods receipts from Humane Supply match against commitments. Variances surface as review items instead of being adjusted away into obscurity." },
  { t: "Correct by compensating event", d: "Errors and reversals add new events that reference the originals, with author, reason and timestamp. The ledger grows; it never rewrites." },
  { t: "Derive the reports", d: "Budget-to-actual, fund statements and donor-facing summaries regenerate from events. An IATI activity export path carries the same transactions toward transparency reporting." },
];

const ARCH = [
  { t: "Edge-first capture", d: "Requests, receipts and approvals are drafted offline in field offices — the documented unsolved half of offline-first work, and exactly where this module aims." },
  { t: "Event ledger", d: "Append-only, hash-chained events in the shared core. Client captured-at is kept separate from server-assigned time; event UUIDs make sync idempotent." },
  { t: "Permission scope", d: "Finance roles scoped by organization and workspace; segregation of duties enforced by construction; every read of financial history is audit-logged." },
  { t: "Sync & conflict", d: "Two offline editors spending the same budget line is a relational constraint, not a document merge — deterministic server reconciliation with explicit conflict cards, per ADR-002. No CRDT magic is claimed where the data model cannot deliver it." },
];

const USERS = [
  { t: "Country & finance officers", d: "Fund and cost-center visibility without spreadsheet archaeology, in the currencies the operation actually spends." },
  { t: "Grant & compliance managers", d: "Spend ceilings and documentation requirements surfaced before violations, not discovered at report time." },
  { t: "Auditors — internal and donor", d: "A complete, hash-chain-verifiable transaction history with compensating corrections, instead of a snapshot that might have been edited." },
  { t: "Procurement & logistics staff", d: "Spend and stock reconcile because commitments and receipts share one event chain with Humane Supply." },
  { t: "Donor-facing staff", d: "Reports derived from source events — reproducible on demand, with the derivation traceable line by line." },
];

const INTEGRATIONS = [
  { t: "IATI activity export", d: "Transaction and activity XML emitted toward the IATI 2.03 standard for donor transparency — schema study is scheduled and the emitter is planned for a later roadmap phase." },
  { t: "Common donor template export", d: "Structured exports into widely used donor reporting formats, derived from ledger events — template-by-template work, all of it planned." },
  { t: "Humane Grants", d: "Award budgets and expenditure events flow between grant records and the ledger — an internal relationship, unbuilt." },
  { t: "Humane Supply", d: "Commitments, goods receipts and consumption reconcile with financial events on the same chain — internal, unbuilt." },
  { t: "Mobile money (provider-documented APIs)", d: "An interface designed only against documented provider APIs of the MTN MoMo / Safaricom Daraja class, gated by provider credentials and KYC contracts. No connection is claimed, tested or assumed." },
];

const STATUS: [string, string, string][] = [
  ["Humane Ledger module software", "The full accounting capability described on this page — funds, currencies, events, corrections, derived reports.", "PLANNED"],
  ["Offline finance-approvals pattern", "Offline operations — finance approvals among them — are the documented unsolved half of offline-first work; the design pattern is under research.", "RESEARCHING"],
  ["Public specification page (this page)", "The page you are reading: problem, workflow, architecture and honest status.", "IMPLEMENTED"],
  ["Shared program database & public APIs", "The Turso/libSQL store and public status endpoints this site already runs on.", "IMPLEMENTED"],
  ["380-task roadmap coverage", "Finance, grants & supply chain workstream of the numbered execution roadmap.", "PLANNED"],
];

export default function Page() {
  return (
    <>
      <PageHero
        eyebrow="HUMANE LEDGER · PLANNED MODULE"
        title={<>A ledger that <em className="font-display font-normal italic text-sage">never rewrites</em> its own history.</>}
        lede="Multi-currency accounting for humanitarian operations, built on an append-only, hash-chained event core: fund and cost-center accounting, hyperinflation-aware design, procurement-linked spend, and donor reports derived from source events — never re-keyed."
      />

      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.01" sub="The problem" title="Humanitarian finance deserves an audit trail, not a snapshot." />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink/75">
          Most organizations hold humanitarian finance together with spreadsheets glued onto generic tools:
          budgets in one file, actuals in another, procurement in a third, donor reports assembled by hand at
          the deadline. The consequence is structural, not personal — silent edits, orphaned corrections, and
          numbers no one can trace back to the transaction that produced them. Humane Ledger starts from the
          opposite premise: every transaction is an event, corrections are compensating, and every report is
          a derivation.
        </p>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROBLEMS.map((p) => (
            <PlannedCard key={p.t} title={p.t} tag="Planned">{p.d}</PlannedCard>
          ))}
        </div>
      </section>

      <section className="bg-ivory-2">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <SectionHead n="S.02" sub="Planned workflow" title="From request to donor report, one event chain." />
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
              Append-only by construction, offline-safe by design.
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
            The design rule inherited from the platform: financial history is never silently edited — not by
            a user, not by a sync engine, not by an offline conflict. Rejected events become compensating
            events with visible authorship.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.04" sub="Who it serves" title="Everyone who has to answer for the money." />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink/75">
          Ledger serves the finance officer closing a month across three currencies, the grant manager
          watching a spend ceiling, the auditor asking for evidence, and the local organization that needs
          real accounting without an ERP implementation project.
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
        <SectionHead n="S.05" sub="Integrations" title="Export paths and linked modules — all planned." />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink/75">
          Ledger&apos;s external posture is deliberate: emit toward open transparency standards, never screen-scrape,
          never claim a connection that has not been tested. Each row below is a design target with a
          planned status and nothing more.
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
            <Cta label="Humane Grants — budgets that meet the ledger" href="/grants" />
            <Cta label="Humane Supply — goods reconciling with money" href="/supply" />
            <Cta label="Request early access" href="/access" />
          </div>
        </div>
      </section>
    </>
  );
}
