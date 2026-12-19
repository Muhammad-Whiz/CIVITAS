import { Cta, PageHero, PlannedCard, SectionHead } from "@/components/kit";

export const metadata = {
  title: "For institutional donors",
  description:
    "How Humanity OS intends to serve institutional donors: source-derived reporting where every number traces to events, IATI emission, auditable corrections and community feedback loops — plus an honest statement of the funding reality today.",
};

const PAINS = [
  {
    t: "Unverifiable impact statistics",
    d: "Numbers arrive in reports that cannot be traced to the events that produced them. The chain from field submission to donor dashboard is hand-built, so the figure in the annual report and the figure in the field often have no verifiable link.",
  },
  {
    t: "Reporting duplication",
    d: "The same activity is re-keyed into each donor format, IATI files and internal spreadsheets. Every copy drifts, and the cost of reconciliation is paid by the programs themselves.",
  },
  {
    t: "Fraud blind spots",
    d: "Edits and corrections happen silently in spreadsheets. There is no tamper-evident trail of who changed what, when, and why — so anomalies are found by luck, not by construction.",
  },
];

const INTENT = [
  {
    t: "Source-derived reporting",
    d: "Every report number would trace to ledger events: drill from a donor report line to the field event that produced it. No re-keyed figures, no parallel spreadsheets asserting different truths.",
  },
  {
    t: "IATI emission",
    d: "Activity and transaction XML generated from the same events as internal reports — one source, many formats. Planned capability, grounded in ADR-005.",
  },
  {
    t: "Auditable corrections",
    d: "Corrections as compensating events: nothing silently edited, every amendment carrying author, reason and timestamp on a hash-chained ledger. A design intent, not shipped software.",
  },
  {
    t: "Community feedback loops",
    d: "Beneficiary-facing accountability as a product primitive — complaints, feedback and consent recorded as events and visible to permissioned roles, so accountability reaches the community, not just the donor.",
  },
];

const STATUS: Array<[string, string, string]> = [
  ["Source-derived reporting", "Design intent in the architecture tour; nothing built", "PLANNED"],
  ["IATI emission", "Relationship defined (ADR-005); no emission code exists", "PLANNED"],
  ["Auditable corrections (compensating events)", "Design intent in the event core; nothing built", "PLANNED"],
  ["Community feedback loops", "Design intent in the field module; nothing built", "PLANNED"],
  ["Grants & funding acknowledged", "None exist — none will be fabricated or implied", "NOT STARTED"],
  ["Public site & honest status API", "This site and its four public endpoints", "IMPLEMENTED"],
];

export default function Page() {
  return (
    <>
      <PageHero
        eyebrow="FOR INSTITUTIONS · DONORS &amp; FUNDERS"
        title={<>Every number traceable to an event — <em className="font-display font-normal italic text-sage">that is the design intent.</em></>}
        lede="This page states how Humanity OS intends to serve institutional donors, and states the funding reality just as plainly: the initiative is independently built, nothing is funded today, and no grant is claimed."
      />
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.01" sub="Donor pains" title="Where assurance fails today." />
        <p className="mt-8 max-w-3xl text-base leading-relaxed text-ink/75">
          Donor assurance depends on chains of custody for numbers — and those chains are currently
          hand-built in spreadsheets. The gaps below are structural, drawn from the Phase Zero research
          corpus, not from any specific funder relationship (none exists).
        </p>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {PAINS.map((p) => (
            <PlannedCard key={p.t} title={p.t}>{p.d}</PlannedCard>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 pb-20 sm:pb-28">
        <SectionHead n="S.02" sub="Intended service" title="How Humanity OS would serve donors." />
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {INTENT.map((i) => (
            <PlannedCard key={i.t} title={i.t} tag="Planned">{i.d}</PlannedCard>
          ))}
        </div>
        <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.2em] text-mute">
          Design intent only · no dashboard, no ledger, no pilot exists to inspect today
        </p>
      </section>
      <section className="bg-ink text-ivory">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <div className="border-t border-ivory/10 pt-8">
            <p className="eyebrow">S.03 · Funding &amp; support path today</p>
            <h2 className="mt-4 max-w-3xl font-sans text-2xl font-extrabold sm:text-4xl">
              Independently built. Stated without apology.
            </h2>
          </div>
          <p className="mt-8 max-w-3xl text-base leading-relaxed text-ivory/75">
            Humanity OS is independently built by MuhammadWhiz. No grants have been received, no funding
            is acknowledged on this site, and no funder is named anywhere — because none exist. Any
            future funding relationship will be published here the day it becomes real, with nothing
            inferred before then.
          </p>
          <figure className="mt-12 border border-ivory/15 bg-ink-2 p-8 sm:p-12">
            <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-brass">On the record</p>
            <blockquote className="mt-5 max-w-4xl font-display text-2xl italic leading-snug sm:text-3xl">
              &ldquo;No grant is claimed, no endorsement is implied, and no funder is named — until a
              real one exists.&rdquo;
            </blockquote>
            <figcaption className="mt-6 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/60">
              — Humanity OS founding commitment · MuhammadWhiz
            </figcaption>
          </figure>
          <p className="mt-10 max-w-3xl text-sm leading-relaxed text-ivory/70">
            Expressions of support — advisory, institutional interest, or eventual funding conversations —
            go through /contact. Early-access interest is recorded at /access. Neither provisions anything.
          </p>
          <div className="mt-12 border-t border-ivory/10 pt-8">
            <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-clay">What we will never do for funding</p>
            <ul className="mt-6 space-y-4">
              {["Fabricate or imply evaluation results, beneficiary counts or outcome statistics.", "Name a funder, grant or advisory board that does not exist — announced only the day a real agreement does.", "Trade the no-fabrication doctrine (ADR-006) for convenience: it holds for donors exactly as it holds everywhere else on this site."].map((n) => (
                <li key={n} className="flex gap-4 text-sm leading-relaxed text-ivory/75">
                  <span aria-hidden="true" className="mt-2 h-px w-8 shrink-0 bg-clay" />
                  {n}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.04" sub="Honest status" title="What exists today." />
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
        <div className="mt-14 flex flex-wrap gap-x-12 gap-y-4 border-t hairline pt-8">
          <Cta label="The ledger module" href="/ledger" />
          <Cta label="The pulse module" href="/pulse" />
          <Cta label="Contact the program" href="/contact" />
        </div>
      </section>
    </>
  );
}
