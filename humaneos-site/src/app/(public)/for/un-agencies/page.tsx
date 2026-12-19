import { Cta, PageHero, PlannedCard, SectionHead } from "@/components/kit";

export const metadata = {
  title: "For UN agencies & clusters",
  description:
    "How Humanity OS intends to serve UN agencies and clusters — stated honestly, with no procurement channel, no pilots and no partnerships claimed. What exists today is the research corpus and this site.",
};

const PAINS = [
  {
    t: "Fragmented tooling",
    d: "No single documented system of record spans collection → beneficiary → protection → finance → grants → supply → MEAL → exchange. Organizations glue tools with CSV exports and manual re-entry — a documented scope boundary across the sector's tools, not a defect of any single product.",
  },
  {
    t: "The upward-reporting trap",
    d: "Data is collected from communities and reported upward; closed-loop feedback, complaints and dignity-first consent are rarely product primitives, so accountability to affected people lags accountability to donors.",
  },
  {
    t: "Coordination silos",
    d: "Cluster and agency systems each hold a partial truth. The standards exist — HXL, IATI, HDX — but emission is manual and partial, so coordination runs on summaries re-keyed from other summaries.",
  },
  {
    t: "Operations halt offline",
    d: "Beyond forms, operations stop at the network edge: approvals, stock movements and case actions stall when connectivity does — precisely when it matters most.",
  },
];

const SERVE = [
  {
    t: "Shared operational spine",
    d: "One intended system of record from collection to exchange, so agency and partner numbers derive from the same events instead of being reconciled by hand.",
  },
  {
    t: "IATI / HXL / HDX pathways",
    d: "Emission planned from the ledger: IATI activity files, HXL-tagged exports, HDX publication under machine-readable licenses — never re-keyed by hand.",
  },
  {
    t: "Protection-grade isolation",
    d: "Protection casework in a stricter domain: caseworker-only roles, supervised handovers, no bulk export, a dedicated audit trail — respecting Primero-class precedents.",
  },
  {
    t: "Sovereignty & residency",
    d: "Single-tenant regional deployments, region-pinned storage and a self-hosting pathway. OCHA data-responsibility principles — minimization, sensitivity classification, aggregation thresholds — are adopted into the design intent.",
  },
  {
    t: "Coordination views",
    d: "Cluster and partner dashboards derived from shared events rather than re-keyed summaries. A designed intent for the platform, not a shipped feature.",
  },
];

const NEVER = [
  "Your agency will not be named as a partner until a real agreement exists — and when one exists, the agreement itself, not a marketing page, will be what says so.",
  "No fabricated adoption statistics, invented pilots, fake logos or testimonials — the no-fabrication doctrine (ADR-006) is enforced as a release-blocker rule.",
  "No security certifications displayed or implied — none exist; preparation tasks in the roadmap are labelled as preparation.",
  "No capability presented as currently available that is not — every page on this site carries an implementation-status block.",
];

const STATUS: Array<[string, string, string]> = [
  ["Product modules (Field · Protect · Grants · …)", "Designed intent in the architecture tour; no module code exists", "NOT STARTED"],
  ["Standards emission (IATI · HXL · HDX)", "Relationships defined; nothing built or emitted", "PLANNED"],
  ["Pilots & partnerships", "None running, none signed — none will be claimed until real", "NOT STARTED"],
  ["Public site & honest status API", "This site and its four public endpoints", "IMPLEMENTED"],
];

export default function Page() {
  return (
    <>
      <PageHero
        eyebrow="FOR INSTITUTIONS · UN AGENCIES &amp; CLUSTERS"
        title={<>What a shared operational spine <em className="font-display font-normal italic text-sage">would</em> mean for coordination.</>}
        lede="This page describes intended service, plainly: there is no procurement channel, no pilot running and no partnership to point at. What exists today is a research corpus, an architecture, and this honest site."
      />
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.01" sub="Operational pains" title="The structural gaps this design starts from." />
        <p className="mt-8 max-w-3xl text-base leading-relaxed text-ink/75">
          These are documented scope boundaries of the current tooling landscape, recorded in the Phase
          Zero research corpus — stated as structure, not as criticism of any product.
        </p>
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {PAINS.map((p) => (
            <PlannedCard key={p.t} title={p.t}>{p.d}</PlannedCard>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 pb-20 sm:pb-28">
        <SectionHead n="S.02" sub="Intended service" title="How Humanity OS would serve agencies and clusters." />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVE.map((s) => (
            <PlannedCard key={s.t} title={s.t} tag="Planned">{s.d}</PlannedCard>
          ))}
        </div>
      </section>
      <section className="bg-ivory-2">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <SectionHead n="S.03" sub="Engagement path today" title="Three honest ways in — none of them procurement." />
          <div className="mt-12 grid gap-px bg-ink/10 md:grid-cols-3">
            {[
              { n: "01", t: "Early-access list", d: "Register interest at /access. It records your interest in the shared program database and provisions nothing — no account, no workspace, no demo instance.", href: "/access", label: "Register interest" },
              { n: "02", t: "Advisory collaboration", d: "Pressure-test the design at /contact — subject: advisory. The architecture benefits from institutional critique before it hardens into code.", href: "/contact", label: "Start a conversation" },
              { n: "03", t: "Follow the roadmap", d: "The 380-task execution roadmap is published, individually numbered, and nothing is claimed done. Watch it move — or fail to — in public.", href: "/roadmap", label: "Read the roadmap" },
            ].map((s) => (
              <div key={s.n} className="bg-ivory-2 p-8">
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-brass">Step {s.n}</p>
                <h3 className="mt-3 font-sans text-lg font-extrabold">{s.t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink/70">{s.d}</p>
                <div className="mt-5"><Cta label={s.label} href={s.href} /></div>
              </div>
            ))}
          </div>
          <p className="mt-10 max-w-3xl text-sm leading-relaxed text-ink/75">
            There is no procurement channel, no framework agreement and no pilot running. Nothing on this
            site is a capability you can contract for today — and we would rather say that than imply it.
          </p>
        </div>
      </section>
      <section className="bg-ink text-ivory">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <div className="border-t border-ivory/10 pt-8">
            <p className="eyebrow">S.04 · What we will never do</p>
            <h2 className="mt-4 max-w-3xl font-sans text-2xl font-extrabold sm:text-4xl">
              No fabricated partnerships. Not for your name, not for ours.
            </h2>
          </div>
          <ul className="mt-12 space-y-5">
            {NEVER.map((n) => (
              <li key={n} className="flex gap-4 text-[15px] leading-relaxed text-ivory/75">
                <span aria-hidden="true" className="mt-2 h-px w-8 shrink-0 bg-clay" />
                {n}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.05" sub="Honest status" title="What exists today." />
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
          <Cta label="Early-access interest" href="/access" />
          <Cta label="Advisory collaboration" href="/contact" />
          <Cta label="Follow the roadmap" href="/roadmap" />
        </div>
      </section>
    </>
  );
}
