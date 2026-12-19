import { Cta, PageHero, PlannedCard, SectionHead } from "@/components/kit";

export const metadata = {
  title: "For grassroots & local organizations",
  description:
    "Humanity OS is intended to serve local responders as first-class users: a Free Community Core that would remain free, built for low-cost Android, weak connectivity, shared devices and multilingual teams.",
};

const PAINS = [
  {
    t: "Priced out of back offices",
    d: "Enterprise back-office pricing excludes local NGOs, and free tiers exist only for collection — the documented grassroots-economics gap in the Phase Zero research. Operations beyond forms are what local organizations cannot afford.",
  },
  {
    t: "The devices are cheap and shared",
    d: "Field reality is low-end Android, handsets passed between shifts, full storage and metered data. Software that assumes the most capable device fails the people who need it most.",
  },
  {
    t: "Connectivity is a fair-weather friend",
    d: "2G/3G, blackouts, displacement, mountain and basement — offline work stops at the network edge in most tooling. Approvals, stock movements and case actions halt precisely when conditions are worst.",
  },
  {
    t: "Local responders as data sources",
    d: "Collected from, rarely served. Community feedback rarely returns, consent is often a checkbox on someone else's platform, and the accountability loop closes far from the field.",
  },
];

const INTENT = [
  {
    t: "Free Community Core",
    d: "The stated intent: core infrastructure that would remain free for eligible grassroots and local organizations — registration, records, offline-first forms and sync, inventory basics, incidents and feedback. Real infrastructure, not a trial, metered and capped per organization so the promise is sustainable.",
  },
  {
    t: "Low-cost Android first",
    d: "Designed for the least capable device in the room: the field client is intended to run on inexpensive Android hardware, with storage-aware queues and metered-data-friendly sync.",
  },
  {
    t: "Weak connectivity by default",
    d: "Offline-native is the design baseline, not a fallback mode: local events, resumable push, and operations that keep working across days without a network.",
  },
  {
    t: "Shared devices",
    d: "Per-user sessions, locally encrypted data and a clear handover flow, because one handset serving several responders must never blend their records.",
  },
  {
    t: "Multilingual by design",
    d: "Localization as first-class design intent — low-literacy UI modes and multilingual forms are planned. No languages are claimed as supported, because none are built.",
  },
];

const ARGUMENT = [
  "Local responders are the first-class users of this design — not data sources to be extracted from. The people closest to the crisis are the people the system is for.",
  "A free core is an equity commitment with a cost model: the Free Community Core would be metered and capped by policy, and the economics behind it are a tracked roadmap task before launch.",
  "No adoption claims, no community endorsements, no language-support lists — none exist, and none will be published until they are real.",
];

const STATUS: Array<[string, string, string]> = [
  ["Free Community Core", "Stated intent on the access page; the cost model is under research", "RESEARCHING"],
  ["Offline-first field client", "Designed intent per the sync architecture decision; not built", "PLANNED"],
  ["Multilingual UI & low-literacy modes", "Design intent; no languages or modes shipped", "NOT STARTED"],
  ["Public site & honest status API", "This site and its four public endpoints", "IMPLEMENTED"],
];

export default function Page() {
  return (
    <>
      <PageHero
        eyebrow="FOR COMMUNITY · GRASSROOTS &amp; LOCAL ORGANIZATIONS"
        title={<>The organizations closest to the crisis are <em className="font-display font-normal italic text-sage">first-class users here.</em></>}
        lede="Humanity OS is intended to serve local responders with a Free Community Core that would remain free — built for low-cost Android, weak connectivity, shared devices and multilingual teams. Nothing is built yet; the intent is stated before the code."
      />
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.01" sub="Ground realities" title="What the field actually runs on." />
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {PAINS.map((p) => (
            <PlannedCard key={p.t} title={p.t}>{p.d}</PlannedCard>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 pb-20 sm:pb-28">
        <SectionHead n="S.02" sub="Community core intent" title="Free where the sector needs it most — as intent." />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {INTENT.map((i) => (
            <PlannedCard key={i.t} title={i.t} tag="Planned">{i.d}</PlannedCard>
          ))}
        </div>
      </section>
      <section className="bg-ink text-ivory">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <div className="border-t border-ivory/10 pt-8">
            <p className="eyebrow">S.03 · The localization argument</p>
            <h2 className="mt-4 max-w-3xl font-sans text-2xl font-extrabold sm:text-4xl">
              Local responders as users, not as data sources.
            </h2>
          </div>
          <ul className="mt-12 space-y-5">
            {ARGUMENT.map((a) => (
              <li key={a} className="flex gap-4 text-[15px] leading-relaxed text-ivory/75">
                <span aria-hidden="true" className="mt-2 h-px w-8 shrink-0 bg-brass" />
                {a}
              </li>
            ))}
          </ul>
          <p className="mt-10 max-w-3xl text-sm leading-relaxed text-ivory/70">
            This is a design argument, published while the design is still on paper — where it can still
            be changed by the people it would serve. Challenge it at /contact or read where it comes from
            in the manifesto.
          </p>
        </div>
      </section>
      <section className="bg-ivory-2">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <SectionHead n="S.04" sub="Engagement path today" title="Honest ways in — no demo exists yet." />
          <div className="mt-12 grid gap-px bg-ink/10 md:grid-cols-3">
            {[
              { n: "01", t: "Early-access list", d: "Register interest at /access. It records your interest in the shared program database and provisions nothing — no account, no app, no trial.", href: "/access", label: "Register interest" },
              { n: "02", t: "Read the manifesto", d: "The founding argument — field-first, event-sourced, honest by doctrine — is written out in full, so you can agree or disagree with it on paper.", href: "/manifesto", label: "Read the manifesto" },
              { n: "03", t: "Follow the roadmap", d: "The 380-task execution roadmap is public, individually numbered, and nothing is claimed done. Local-organization fit is a design requirement, visible in the tasks.", href: "/roadmap", label: "Read the roadmap" },
            ].map((s) => (
              <div key={s.n} className="bg-ivory-2 p-8">
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-brass">Step {s.n}</p>
                <h3 className="mt-3 font-sans text-lg font-extrabold">{s.t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink/70">{s.d}</p>
                <div className="mt-5"><Cta label={s.label} href={s.href} /></div>
              </div>
            ))}
          </div>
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
          <Cta label="The manifesto" href="/manifesto" />
          <Cta label="Follow the roadmap" href="/roadmap" />
        </div>
      </section>
    </>
  );
}
