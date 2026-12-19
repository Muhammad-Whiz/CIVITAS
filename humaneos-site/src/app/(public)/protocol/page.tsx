import { Cta, PageHero, PlannedCard, SectionHead } from "@/components/kit";

export const metadata = {
  title: "Open Humanitarian Protocol",
  description:
    "The open-protocol commitment of Humanity OS: open schemas, an open event specification, standards alignment, self-hosting architecture, no proprietary lock-in formats, exit and portability. Nothing published yet — stated plainly.",
};

const WHY = [
  {
    t: "Lock-in is paid by the field",
    d: "When operational history lives in a proprietary format, the cost of leaving is paid by underfunded organizations and, ultimately, by the people they serve. An open protocol makes exit a property of the data, not a negotiation.",
  },
  {
    t: "Interoperability is a safety property",
    d: "In a response, systems that cannot exchange data cost time, and time is the resource lives depend on. Open schemas and open exchange formats are treated as safety infrastructure, not as a feature checkbox.",
  },
  {
    t: "Public-good infrastructure belongs in the open",
    d: "Humanitarian data standards — HXL, IATI, HDX, ODK — already exist as public goods. Humanity OS intends to align with them and publish its own protocol layer in the same spirit, not to privatize it.",
  },
];

const STANDARDS = [
  {
    t: "HXL",
    s: "Humanitarian Exchange Language",
    d: "The hashtag standard (#adm1, #affected) for spreadsheet-class exchange. Native HXL output from relevant exports is planned capability, not shipped.",
  },
  {
    t: "IATI",
    s: "International Aid Transparency Initiative",
    d: "Activity and transaction XML for donor transparency (version 2.03 in use today). Donor reporting is intended to emit IATI activity files from ledger events.",
  },
  {
    t: "HDX",
    s: "Humanitarian Data Exchange (OCHA)",
    d: "The public dataset exchange. Humanity OS would publish to HDX with machine-readable licenses — a complement, never a competitor.",
  },
  {
    t: "ODK / XForms",
    s: "Open field collection",
    d: "The de-facto XForms ecosystem root. Form support would follow the ODK standard rather than invent a proprietary collection format.",
  },
  {
    t: "DHIS2",
    s: "Health information systems",
    d: "National health analytics gravity. Integration via the DHIS2 Web API is planned; Humanity OS does not aim to replace national health analytics.",
  },
];

const EVENTS = [
  {
    t: "Append-only",
    d: "Operational facts would be recorded as events that are never silently edited. Corrections are new compensating events that reference what they amend — the correction is part of the record.",
  },
  {
    t: "Integrity-linked",
    d: "A hash-chained ledger is the design intent: each record cryptographically bound to the last, so tampering is detectable by construction rather than deniable after the fact.",
  },
  {
    t: "Source-derived reporting",
    d: "Every donor, indicator and audit number would derive from ledger events. No re-keyed figures, no parallel spreadsheets asserting different truths about the same operation.",
  },
  {
    t: "Consent as events",
    d: "Consent would be granular, revocable and recorded on the ledger itself. Revoked consent halts downstream processing paths — a design commitment, not yet built.",
  },
];

const LADDER = [
  { t: "Managed cloud", d: "The first home — this site itself runs there. Fast to operate, cheap to start, and explicitly a starting point." },
  { t: "Single-tenant regional", d: "A dedicated deployment in a chosen region, for institutions with residency mandates." },
  { t: "Local server", d: "Organization-owned hardware on the premises — the self-hosting pathway, to be documented openly when built." },
  { t: "Air-gapped (research)", d: "A research track toward fully disconnected operation for the most restricted contexts. No feasibility claims are made today." },
];

const STATUS: Array<[string, string, string]> = [
  ["Open-protocol commitment", "Published doctrine — this page, the manifesto and ADR-005", "PLANNED"],
  ["Standards alignment (HXL · IATI · HDX · ODK · DHIS2)", "Relationships defined; no emission or integration built", "PLANNED"],
  ["Event specification draft", "Principles stated on this page; no specification document exists", "NOT STARTED"],
  ["First public schema drafts", "Nothing published yet — plainly, on this page", "NOT STARTED"],
  ["Self-hosting pathway", "Sovereignty ladder recorded as ADR-007, not built", "PLANNED"],
  ["This public site", "Static R&D presence with honest status endpoints", "IMPLEMENTED"],
];

export default function Page() {
  return (
    <>
      <PageHero
        eyebrow="S. Open protocol"
        title={<>The protocol layer is committed to the open, <em className="font-display font-normal italic text-sage">before it exists.</em></>}
        lede="Humanity OS commits to open schemas, an open event specification, standards alignment and a self-hosting architecture — with no proprietary lock-in formats and exit and portability by design. Nothing is published yet; this page says so plainly."
      />
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.01" sub="Why open" title="Infrastructure for a public good, argued in public." />
        <p className="mt-8 max-w-3xl text-base leading-relaxed text-ink/75">
          Humanitarian data infrastructure has public-good characteristics: its failures are borne by
          displaced people, underfunded local organizations and overstretched coordinators — not by
          vendors. That is the argument for committing the protocol layer to the open before a single
          schema draft exists.
        </p>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {WHY.map((w) => (
            <PlannedCard key={w.t} title={w.t} tag="Open protocol">{w.d}</PlannedCard>
          ))}
        </div>
      </section>
      <section className="bg-ink text-ivory">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <div className="border-t border-ivory/10 pt-8">
            <p className="eyebrow">S.02 · Standards alignment</p>
            <h2 className="mt-4 max-w-3xl font-sans text-2xl font-extrabold sm:text-4xl">
              Align with the standards the sector already trusts.
            </h2>
          </div>
          <div className="mt-12 grid gap-px bg-ivory/10 sm:grid-cols-2 lg:grid-cols-3">
            {STANDARDS.map((s) => (
              <div key={s.t} className="bg-ink p-7">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-mono text-sm uppercase tracking-[0.16em] text-brass">{s.t}</h3>
                  <span className="chip chip-planned">Alignment planned</span>
                </div>
                <p className="mt-2 font-sans text-[13px] font-bold uppercase tracking-[0.04em] text-ivory">{s.s}</p>
                <p className="mt-3 text-sm leading-relaxed text-ivory/70">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.03" sub="Event specification" title="Four principles, as designed intent." />
        <p className="mt-8 max-w-3xl text-base leading-relaxed text-ink/75">
          The event specification is not written yet. What exists today is the set of principles it must
          satisfy, published so they can be challenged while they are still cheap to change.
        </p>
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {EVENTS.map((e) => (
            <PlannedCard key={e.t} title={e.t} tag="Planned">{e.d}</PlannedCard>
          ))}
        </div>
      </section>
      <section className="bg-ink text-ivory">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <div className="border-t border-ivory/10 pt-8">
            <p className="eyebrow">S.04 · Self-hosting &amp; sovereignty</p>
            <h2 className="mt-4 max-w-3xl font-sans text-2xl font-extrabold sm:text-4xl">
              Vercel is the first home, not the permanent home.
            </h2>
          </div>
          <div className="mt-12 grid gap-px bg-ivory/10 md:grid-cols-2 lg:grid-cols-4">
            {LADDER.map((l, i) => (
              <div key={l.t} className="bg-ink p-7">
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-brass">Rung {i + 1}</p>
                <h3 className="mt-3 font-sans text-lg font-extrabold">{l.t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ivory/70">{l.d}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 max-w-3xl text-sm leading-relaxed text-ivory/70">
            The deployment ladder (ADR-007) means no organization should be forced to accept a topology
            it cannot govern. Each rung is recorded intent; none is built.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.05" sub="Schema publication plan" title="Nothing is published yet. That is the point of saying it." />
        <p className="mt-8 max-w-3xl text-base leading-relaxed text-ink/75">
          The first schema drafts are planned. When they exist they will be versioned, public, and
          accompanied by changelogs — so every consumer can see exactly what changed and when. Schemas
          would be published before they are load-bearing, not after.
        </p>
        <div className="mt-10 border hairline border-clay/40 bg-white/50 p-8">
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-clay">Stated plainly</p>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/75">
            There is no schema draft, no event-specification document and no downloadable specification
            today. When drafts exist they will be linked from this page on the day they exist — not
            previewed as if they were available.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 pb-20 sm:pb-28">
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
        <div className="mt-14 flex flex-wrap gap-x-12 gap-y-4 border-t hairline pt-8">
          <Cta label="Developer documentation" href="/developers" />
          <Cta label="The manifesto" href="/manifesto" />
          <Cta label="Architecture tour" href="/platform" />
        </div>
      </section>
    </>
  );
}
