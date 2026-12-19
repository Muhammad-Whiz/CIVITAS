import { Cta, PageHero, PlannedCard, SectionHead } from "@/components/kit";

export const metadata = {
  title: "Access & Pricing",
  description:
    "The intended access structure for Humanity OS — a published economic philosophy, not a price list. Nothing is purchasable today and no currency amounts are published, because none have been decided.",
};

const TIERS = [
  {
    t: "Free Community Core",
    d: "For eligible grassroots and local organizations. The core would be intended to remain free — real operational infrastructure, not a trial: registration and records, offline-first forms and sync, inventory basics, incidents and community feedback. Metered and capped per organization so the promise stays sustainable.",
  },
  {
    t: "Institutional",
    d: "For international NGOs and UN-aligned operations. Would include workspaces across countries and offices, donor-compliance tooling, reporting derived from the operational ledger, and regional data-residency options chosen at deployment, not negotiated afterward.",
  },
  {
    t: "Enterprise / Sovereign",
    d: "For governments and federations that must hold their own systems. Would include single-tenant deployment, data-residency controls, a self-hosting pathway, and exit and portability by design — data leaves in open formats, on request, without negotiation.",
  },
  {
    t: "Public & Open",
    d: "Not a paid tier — a permanent boundary. The open protocol, public schemas and self-hosting architecture would never be gated, at any price point, for any buyer. Commercial layers may be built above the protocol; the protocol layer itself stays public.",
  },
];

const FAQ = [
  {
    q: "When can we buy this?",
    a: "Not yet decided, and there is no way to pay today. Humanity OS is in research and development; the published roadmap runs through architecture and early build phases before any access opens. When access does open it will be phased, announced plainly, and in registration order — no pre-sale, no invented urgency.",
  },
  {
    q: "Will there be a free tier?",
    a: "That is the stated intent, not a shipped product. Free Community Core is a structural commitment for eligible grassroots and local organizations — but the cost model that would keep it sustainable is itself a tracked roadmap task. A free tier promised before its economics are worked out would be a marketing gesture, and this project does not do marketing gestures.",
  },
  {
    q: "Can we self-host?",
    a: "Self-hosting is designed intent on the sovereignty ladder — managed cloud, single-tenant regional, local server, and research toward air-gapped use. The ladder is recorded as an architecture decision, not built software. When the self-hosting pathway exists, its documentation would be open, not gated behind a sales call.",
  },
  {
    q: "What about data ownership?",
    a: "The design intent is that your organization's data is yours: export in open formats, no proprietary lock-in formats, and exit and portability treated as features rather than threats. None of that is live today — it is the standard the build will be held to, stated in advance so it can be enforced.",
  },
];

const STATUS: Array<[string, string, string]> = [
  ["Intended tier structure", "Published on this page as the economic philosophy, open to challenge before build", "PLANNED"],
  ["Currency amounts", "None published anywhere — no price has been decided, so none is stated", "NOT STARTED"],
  ["Free Community Core cost model", "Being worked out before any free tier could launch", "RESEARCHING"],
  ["Early-access interest list", "Signup endpoint live on this site; it provisions nothing", "IMPLEMENTED"],
  ["Self-hosting pathway", "Sovereignty ladder recorded as an architecture decision (ADR-007), not built", "PLANNED"],
  ["This public site", "Static R&D presence with honest status endpoints", "IMPLEMENTED"],
];

export default function Page() {
  return (
    <>
      <PageHero
        eyebrow="S. Access &amp; pricing"
        title={<>An intended structure, <em className="font-display font-normal italic text-sage">not a price list.</em></>}
        lede="Nothing on this page is purchasable today. No currency amounts are published, because none have been decided. What follows is the access model we intend — written down before it exists, so it can be judged before we build on it."
      />
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.01" sub="Intended tiers" title="Four layers, one of them not for sale." />
        <p className="mt-8 max-w-3xl text-base leading-relaxed text-ink/75">
          Every description below is capability-level and phrased in the conditional — what a tier
          <em className="font-display"> would</em> include, what is <em className="font-display">intended</em> — because no capability has been built and no
          price has been decided. The moment either changes, this page changes with it.
        </p>
        <div className="mt-12 grid gap-4 lg:grid-cols-2">
          {TIERS.map((t) => (
            <PlannedCard key={t.t} title={t.t}>
              <span className="chip chip-planned">Intended</span> {t.d}
            </PlannedCard>
          ))}
        </div>
        <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.2em] text-mute">
          Capability-level wording only · no prices, no currency, no quotes, no procurement channel
        </p>
      </section>
      <section className="bg-ink text-ivory">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <div className="border-t border-ivory/10 pt-8">
            <p className="eyebrow">S.02 · The honesty principle</p>
            <h2 className="mt-4 max-w-3xl font-sans text-2xl font-extrabold sm:text-4xl">
              Do not advertise nonexistent features as currently available.
            </h2>
          </div>
          <p className="mt-8 max-w-3xl text-base leading-relaxed text-ivory/75">
            Pricing pages in this sector often imply a maturity that does not exist. This page does the
            opposite: it publishes intent in advance, without prices, so that the structure can be
            criticized before anything is sold. A price published early would be a marketing artifact,
            not a decision.
          </p>
          <figure className="mt-12 border border-ivory/15 bg-ink-2 p-8 sm:p-12">
            <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-brass">The commitment, on the record</p>
            <blockquote className="mt-5 max-w-4xl font-display text-2xl italic leading-snug sm:text-3xl">
              &ldquo;Nothing on this page is currently purchasable, and Humanity OS will never claim
              partnerships or certifications that do not exist.&rdquo;
            </blockquote>
            <figcaption className="mt-6 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/60">
              — Humanity OS founding commitment · MuhammadWhiz
            </figcaption>
          </figure>
        </div>
      </section>
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.03" sub="Asked honestly" title="Four questions, answered without spin." />
        <p className="mt-8 max-w-3xl text-base leading-relaxed text-ink/75">
          These are the questions organizations actually ask. The answers are deliberately short on
          promise and long on state: what is intended, what is undecided, and what does not exist.
        </p>
        <div className="mt-12 border-y hairline">
          {FAQ.map((f) => (
            <div key={f.q} className="grid gap-3 border-b hairline py-7 last:border-b-0 sm:grid-cols-[16rem_1fr] sm:gap-10">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink">{f.q}</h3>
              <p className="max-w-3xl text-sm leading-relaxed text-ink/75">{f.a}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 pb-20 sm:pb-28">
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
          <Cta label="Early-access interest" href="/access" />
          <Cta label="Contact the program" href="/contact" />
        </div>
      </section>
    </>
  );
}
