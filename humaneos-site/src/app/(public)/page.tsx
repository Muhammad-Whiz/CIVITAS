import Link from "next/link";
import { SectionHead, PlannedCard, Cta } from "@/components/kit";
import { getFeedStatuses, getIntegrationRegistry, type FeedStatus } from "@/lib/feeds";

/* / — the flagship overview. Honest status everywhere; the crisis
   intelligence preview reads REAL public feeds at request time with
   per-feed health; no fabricated statistics, no fake integrations. */

export const revalidate = 300;

const PROBLEMS = [
  { t: "Fragmented tooling", d: "Collection platforms, M&E databases, case apps, ERPs and donor portals do not share a spine. Organizations bridge them with spreadsheets and manual re-entry." },
  { t: "Offline operations stop", d: "Offline form filling is solved. Offline approvals, stock movements, case actions and finance are not — fieldwork halts at the network edge." },
  { t: "Accountability gaps", d: "Beneficiary feedback loops, consent and closed-loop complaints are rarely product primitives; they are PDFs and hotlines." },
  { t: "Sovereignty as afterthought", d: "Most unified tooling is cloud-only. Data about displaced people deserves residency options, portability and exit by design." },
  { t: "Grassroots exclusion", d: "Enterprise back-office economics exclude local NGOs. Free tiers exist for collection, not for operations." },
  { t: "Coordination blindness", d: "3W/4W maps age badly; referrals break between agencies; beneficiary surveys repeat because data does not travel." },
];

const PILLARS = [
  { t: "Edge-first & event-sourced", d: "Every operational action is a structured, integrity-verified event — created offline in the field, synchronized safely, replayed into every report." },
  { t: "One operational ledger", d: "Finance, dashboards and donor reports derive from validated source events. Corrections are auditable compensating events, never silent edits." },
  { t: "Sovereign by design", d: "Managed cloud first, then single-tenant regional deployment, local servers, and research toward air-gapped profiles. Exit and portability are built in." },
  { t: "Open interoperability", d: "Native pathways for IATI, HXL, HDX, ODK, DHIS2 and GIS. Public schemas. No proprietary lock-in formats." },
];

const MODULES: { t: string; d: string }[] = [
  { t: "Humane Field", d: "Offline surveys and assessments: skip logic, GPS, multimedia, multilingual and voice-first capture." },
  { t: "Humane ID", d: "Beneficiary profiles, households, duplicate detection, portable credentials, granular consent." },
  { t: "Humane Protect", d: "Confidential protection and child-welfare casework in a stricter isolation domain." },
  { t: "Humane Grants", d: "Grant lifecycles, donors, logframes, budgets, compliance guardrails, approvals." },
  { t: "Humane Ledger", d: "Multi-currency accounting, cost centers, reconciliation, audit trails." },
  { t: "Humane Supply", d: "Procurement, warehouses, FEFO stock, fleet, assets, last-mile custody." },
  { t: "Humane Pulse", d: "MEAL: indicators, disaggregation, data quality, outcome measurement, dashboards." },
  { t: "Humane People", d: "HR, volunteers, deployment readiness, training, wellbeing, handovers." },
  { t: "Humane Connect", d: "Inter-agency referrals, structured messaging, coordination, community feedback." },
  { t: "Humane Intelligence", d: "Evidence-grounded AI assistance — human-gated, provider-abstracted, source-cited." },
  { t: "Humane Command", d: "Organizational overview, incident management, crisis response, approvals." },
  { t: "Humane Protocol", d: "Open schemas, developer APIs, event specifications, self-hosting architecture." },
];

function utcStamp(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toISOString().slice(0, 16).replace("T", " ") + "Z";
}

function healthChip(health: FeedStatus["health"]) {
  switch (health) {
    case "live":
      return <span className="chip border border-sage text-sage">Live</span>;
    case "cached":
      return <span className="chip border border-brass text-brass">Cached</span>;
    case "configuration-required":
      return <span className="chip border border-brass text-brass">Configuration required</span>;
    case "planned":
      return <span className="chip chip-planned">Planned</span>;
    default:
      return <span className="chip border border-clay text-clay">Unavailable</span>;
  }
}

export default function Page() {
  return (
    <>
      {/* hero */}
      <section className="dots relative overflow-hidden bg-ink text-ivory">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 pt-28 pb-24 sm:pt-36 sm:pb-32">
          <p className="rise eyebrow">Humanity OS · Independent initiative · Founded by MuhammadWhiz</p>
          <h1 className="rise rise-1 mt-7 max-w-6xl font-sans text-5xl font-extrabold leading-[0.98] tracking-[-0.03em] sm:text-7xl lg:text-8xl">
            One system for the
            <br />
            people behind
            <br />
            <em className="font-display font-normal italic text-sage">humanitarian response.</em>
          </h1>
          <p className="rise rise-2 mt-8 max-w-2xl text-base leading-relaxed text-ivory/75 sm:text-lg">
            Humanity OS is a unified, field-first humanitarian operating system — field data collection,
            beneficiary identity, protection, grants, finance, supply, MEAL and disaster intelligence on one
            offline-first, data-sovereign spine.
          </p>
          <div className="rise rise-3 mt-9 flex flex-wrap items-center gap-4">
            <span className="chip chip-rd">Research &amp; Development</span>
            <span className="chip chip-soon">Coming soon</span>
            <Link href="/roadmap" className="sweep font-mono text-[11px] uppercase tracking-[0.18em] text-ivory">
              See the honest roadmap →
            </Link>
          </div>
          <p className="rise rise-4 mt-10 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/50">
            Building a unified, field-first humanitarian operating system · Est. 2026
          </p>
        </div>
      </section>

      {/* problem */}
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.01" sub="The problem" title="The sector runs on fragments." />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink/75">
          Excellent point solutions exist — form collection, national health analytics, indicator databases,
          frontline case apps — and heavyweight back-offices exist too. What does not exist is the connecting
          layer between them. These are the structural problems, stated plainly, each traceable to the Phase
          Zero research corpus.
        </p>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROBLEMS.map((p) => (
            <PlannedCard key={p.t} title={p.t} tag="Structural">
              {p.d}
            </PlannedCard>
          ))}
        </div>
        <div className="mt-8">
          <Cta label="Read the full research approach" href="/platform" />
        </div>
      </section>

      {/* vision / pillars */}
      <section className="bg-ink-2 text-ivory">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <div className="border-t border-ivory/10 pt-8">
            <p className="eyebrow">S.02 · The vision</p>
            <h2 className="mt-4 max-w-3xl font-sans text-2xl font-extrabold tracking-[-0.01em] sm:text-4xl">
              Four architectural pillars, held as commitments — not slogans.
            </h2>
          </div>
          <div className="mt-12 grid gap-px bg-ivory/10 sm:grid-cols-2">
            {PILLARS.map((p, i) => (
              <div key={p.t} className="bg-ink-2 p-8">
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-brass">Pillar {i + 1}</p>
                <h3 className="mt-3 font-sans text-xl font-extrabold">{p.t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ivory/70">{p.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* modules */}
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.03" sub="Product scope" title="Twelve planned modules. One spine." />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink/75">
          The suite is designed as modular infrastructure with shared identity, shared data models and
          consistent authorization — so the modules eventually work together instead of becoming disconnected
          demos. Every card below is a planned capability, honestly labelled.
        </p>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m) => (
            <PlannedCard key={m.t} title={m.t} tag="Planned">
              {m.d}
            </PlannedCard>
          ))}
        </div>
        <div className="mt-8">
          <Cta label="Explore the architecture tour" href="/platform" />
        </div>
      </section>

      {/* who it is for */}
      <section className="bg-ivory-2">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <SectionHead n="S.04" sub="Audience" title="Who this is being built for." />
          <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              { t: "Grassroots & local NGOs", d: "A free Community Core is the intent: real operational infrastructure that local responders can afford.", href: "/for/grassroots" },
              { t: "International NGOs & UN agencies", d: "Institutional workspaces, donor compliance, regional residency, interoperability with the systems you already run.", href: "/for/international-ngos" },
              { t: "Field workers", d: "Low-cost devices, weak connectivity, shared tablets, low-literacy modes. The field is the first user, not the last.", href: "/field" },
              { t: "Donors & coordination bodies", d: "IATI and HXL emission, HDX publication, 3W/4W views, evidence-grounded reporting.", href: "/for/donors" },
            ].map((a) => (
              <Link key={a.t} href={a.href} className="group border hairline bg-white/70 p-6 transition-colors hover:border-brass">
                <h3 className="font-sans text-[15px] font-extrabold uppercase tracking-[0.05em]">{a.t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink/70">{a.d}</p>
                <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-brass group-hover:text-clay">
                  Details →
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* crisis intelligence preview — REAL feeds, honest health */}
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.05" sub="Crisis intelligence · live preview" title="Real public feeds. Honest health. No invented data." />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink/75">
          A working preview slice of the platform&apos;s disaster-intelligence layer: this section reads
          public situational feeds at request time, reports each feed&apos;s health (live, cached,
          unavailable) and the time it was last fetched, and links every record back to its source.
          Humanity OS never generates, alters or extrapolates these records — and a preview here is
          not an operational tool.
        </p>
        <CrisisPreview />
        <div className="mt-8">
          <Cta label="Try the interactive crisis sandbox" href="/demo" />
        </div>
      </section>

      {/* security + honesty */}
      <section className="bg-ivory-2">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <SectionHead n="S.06" sub="Principles" title="Security and digital sovereignty principles." />
          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            <ul className="space-y-5">
              {[
                "Protection data lives in a stricter isolation domain than everything else — caseworker-only by construction.",
                "Consent is granular, revocable and recorded as auditable events.",
                "Exact beneficiary locations are restricted attributes; public maps carry aggregation only.",
                "Every external feed carries source, freshness and health status. Cached is labelled cached; simulated is watermarked.",
                "No certification, partnership or impact statistic is claimed anywhere until it is real.",
              ].map((s) => (
                <li key={s} className="flex gap-4 text-[15px] leading-relaxed text-ink/80">
                  <span aria-hidden="true" className="mt-2 h-px w-8 shrink-0 bg-brass" />
                  {s}
                </li>
              ))}
            </ul>
            <div className="border hairline bg-ink p-8 text-ivory">
              <p className="eyebrow">The honesty doctrine</p>
              <p className="mt-4 text-sm leading-relaxed text-ivory/75">
                A dashboard with false information is a failure. Humanity OS will never display invented
                humanitarian statistics, fabricated live feeds, invented partnerships or fake testimonials.
                Simulated data, where it appears in the crisis sandbox, is permanently and visibly marked
                as simulated.
              </p>
              <div className="mt-6">
                <Cta label="Read the security architecture" href="/security" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* coming soon close */}
      <section className="bg-ink text-ivory">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-24 sm:py-32 text-center">
          <p className="rise eyebrow">Humanity OS — Research &amp; Development</p>
          <h2 className="rise rise-1 mt-6 font-sans text-4xl font-extrabold tracking-[-0.02em] sm:text-6xl">
            In development — <em className="font-display font-normal italic text-sage">honestly.</em>
          </h2>
          <p className="rise rise-2 mx-auto mt-6 max-w-2xl text-base leading-relaxed text-ivory/75">
            The research corpus, the architecture, the 380-task roadmap, the live feed preview and the
            crisis sandbox are real and working. The operating system comes in phases — and every
            phase will be reported honestly.
          </p>
          <div className="rise rise-3 mt-10 flex flex-wrap items-center justify-center gap-6">
            <Link href="/roadmap" className="rounded-full bg-ivory px-6 py-3 font-mono text-[11px] uppercase tracking-[0.18em] text-ink transition-colors hover:bg-sage hover:text-ink">
              Track the roadmap
            </Link>
            <Link href="/demo" className="rounded-full border border-ivory/40 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.18em] text-ivory transition-colors hover:border-brass hover:text-brass">
              Open the crisis sandbox
            </Link>
            <Link href="/contact" className="sweep font-mono text-[11px] uppercase tracking-[0.18em] text-ivory">
              Collaborate or advise →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

/* The live preview — an async server component; data fetched at request
   time (ISR 300s). Feed failures degrade to honest health states, never
   simulated records. */
async function CrisisPreview() {
  let feeds: Awaited<ReturnType<typeof getFeedStatuses>> = [];
  let feedError: string | null = null;
  try {
    feeds = await getFeedStatuses();
  } catch (err) {
    feedError = err instanceof Error ? err.message : "feed pipeline failure";
  }
  const registry = getIntegrationRegistry();
  const blocked = registry.filter((r) => r.status !== "live");

  return (
    <div className="mt-12">
      <div className="grid gap-4 lg:grid-cols-2">
        {feedError ? (
          <div className="border border-clay bg-white/70 p-6 lg:col-span-2" role="alert">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-clay">Feed pipeline error</p>
            <p className="mt-2 text-sm text-ink/75">
              The feed pipeline could not be reached ({feedError}). No records will be invented to fill
              this space. Refresh to retry — health is reported per feed, always.
            </p>
          </div>
        ) : (
          feeds.map((f) => (
            <div key={f.id} className="border hairline bg-white/70">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b hairline px-5 py-4">
                <div>
                  <h3 className="font-sans text-[15px] font-extrabold">{f.label}</h3>
                  <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-mute">
                    {f.provider} · {f.license}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {healthChip(f.health)}
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-mute">
                    fetched {utcStamp(f.fetchedAt)}
                  </span>
                </div>
              </div>
              {f.note ? (
                <p className="border-b hairline bg-brass/10 px-5 py-3 text-[12.5px] leading-relaxed text-ink/75">
                  {f.note}
                </p>
              ) : null}
              {f.items.length > 0 ? (
                <div className="scroll-list max-h-80 overflow-y-auto">
                  <ul>
                    {f.items.slice(0, 8).map((item) => (
                      <li key={item.id} className="border-b hairline last:border-b-0 px-5 py-3">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-brass">{item.kind}</p>
                            <p className="mt-1 text-[13.5px] font-semibold text-ink/85">{item.title}</p>
                            <p className="mt-0.5 font-mono text-[10px] text-mute">{utcStamp(item.time)}</p>
                          </div>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noreferrer"
                            className="sweep shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/60 hover:text-clay"
                          >
                            source ↗
                          </a>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <p className="px-5 py-3">
                    <a href={f.docUrl} target="_blank" rel="noreferrer" className="sweep font-mono text-[10px] uppercase tracking-[0.14em] text-mute hover:text-clay">
                      Provider documentation ↗
                    </a>
                  </p>
                </div>
              ) : (
                <p className="px-5 py-6 text-sm text-ink/60">
                  No records available from this feed right now.
                </p>
              )}
            </div>
          ))
        )}
      </div>

      {/* integration registry — the investigated-but-blocked pathways */}
      <div className="mt-6 overflow-hidden border hairline">
        <div className="bg-ink px-5 py-3 text-ivory">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-brass">
            Integration registry — investigated pathways and their real state
          </p>
        </div>
        <table className="w-full text-[13px]">
          <caption className="sr-only">Crisis feed integration registry</caption>
          <thead>
            <tr className="font-mono text-[9px] uppercase tracking-[0.16em] text-mute">
              <th scope="col" className="bg-ivory-2 px-5 py-2.5 text-left">Provider</th>
              <th scope="col" className="bg-ivory-2 px-5 py-2.5 text-left">Pathway</th>
              <th scope="col" className="bg-ivory-2 px-5 py-2.5 text-left">Status</th>
              <th scope="col" className="hidden bg-ivory-2 px-5 py-2.5 text-left md:table-cell">Note</th>
            </tr>
          </thead>
          <tbody>
            {blocked.map((r) => (
              <tr key={r.id} className="border-t hairline text-ink/80">
                <th scope="row" className="px-5 py-3 text-left font-semibold">{r.provider}</th>
                <td className="px-5 py-3">{r.pathway}</td>
                <td className="px-5 py-3">{healthChip(r.status)}</td>
                <td className="hidden px-5 py-3 text-[12.5px] text-ink/70 md:table-cell">{r.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 font-mono text-[10px] uppercase leading-relaxed tracking-[0.16em] text-mute">
        Feed vocabulary: live · cached · unavailable · configuration required · planned — every state is
        reported, never hidden.
      </p>
    </div>
  );
}
