import { Cta, PageHero, PlannedCard, SectionHead } from "@/components/kit";

export const metadata = {
  title: "Humane Supply",
  description:
    "Procurement, warehouses, FEFO stock, fleet, assets and last-mile distribution custody — on one event chain, with HXL-coded item catalogs and HDX stock reporting as planned integration paths. A planned Humanity OS module; this page is the specification.",
};

const PROBLEMS = [
  { t: "A chain of hand-offs, a chain of files", d: "Procurement in one tool, stock cards in spreadsheets, fleet logbooks on paper, distribution lists in another file. Records break at every hand-off, and nobody holds the whole chain at once." },
  { t: "Expiry beats intuition", d: "Warehouse decisions made without batch and expiry visibility push usable stock to waste. First-expiry-first-out requires the data model to carry batches and dates — not a sticky note on the shelf." },
  { t: "The last mile is least evidenced", d: "Distribution is the moment the whole chain exists for, yet hand-overs are recorded on paper lists that are slow to verify and easy to lose — exactly where custody evidence matters most." },
  { t: "Assets outlive logbooks", d: "Vehicles and equipment change drivers, sites and custodians. Assignment and maintenance history scattered across papers is how assets quietly disappear." },
  { t: "Catalogs that do not speak", d: "Two agencies record the same item under different names and codes, so stock data cannot be compared or combined without manual mapping. Machine-readable classification is the fix — planned, not present." },
];

const STEPS = [
  { t: "Raise and approve the need", d: "Requisitions specify items, quantities and destination. Approvals follow workspace rules and record their own events — the chain starts with an auditable intent." },
  { t: "Commit the purchase", d: "Purchase orders issue against suppliers. Commitments link forward to goods receipts and back to Humane Ledger budget lines, so money and goods share one chain." },
  { t: "Receive goods", d: "Receipts are captured offline at the warehouse: quantities, batches, expiry dates, condition photos — queued as events and reconciled when connectivity returns." },
  { t: "Store and move on FEFO", d: "Issues, transfers and adjustments follow first-expiry-first-out queues. Adjustments require reason codes and become compensating events — stock never shrinks silently." },
  { t: "Distribute with custody", d: "Dispatch to distribution points and hand-over to recipients are recorded with signatures or photos captured offline. Beneficiary linkage respects Humane ID consent records." },
  { t: "Reconcile the chain", d: "Consumption, losses and pipeline stock derive into Humane Ledger spend and Humane Pulse indicators — the same events, no re-entry, no drift." },
];

const ARCH = [
  { t: "Edge-first capture", d: "Warehouse receipts, stock counts and distribution signatures are captured offline at the point of work and reconciled later — the warehouse is a field site, not an office." },
  { t: "Event ledger", d: "Receive, issue, transfer, adjust: every movement is an append-only, hash-chained event. Negative-stock and expiry violations are rejected server-side and surfaced — never absorbed quietly." },
  { t: "Permission scope", d: "Visibility scoped by organization, workspace and site: a store keeper sees their store, a country logistician sees the pipeline, and distribution beneficiary data stays minimized and consent-governed." },
  { t: "Sync & conflict", d: "Stock is a constrained entity: deterministic server reconciliation and visible conflict cards for count mismatches. CRDT merging is reserved for document-like records, per the platform split (ADR-002)." },
];

const USERS = [
  { t: "Warehouse keepers & store clerks", d: "Offline receipts, counts and FEFO queues on the devices they already carry — no connectivity gamble at the door." },
  { t: "Procurement & logistics officers", d: "Pipeline visibility from requisition to receipt, with variances surfacing as review items rather than end-of-quarter surprises." },
  { t: "Fleet & asset managers", d: "Assignment, maintenance and hand-over histories that survive staff turnover because they live as events, not logbooks." },
  { t: "Distribution teams", d: "Last-mile custody captured where it happens, with signatures and photos queued for sync — evidence without re-keying." },
  { t: "Program & coordination staff", d: "Consumption and stock aggregates derived from validated events, shareable in tagged, machine-readable form." },
];

const INTEGRATIONS = [
  { t: "HXL-coded item catalogs", d: "Item catalogs and stock exports tagged with HXL hashtags per the HXL spec, so item and stock data stay machine-comparable across agencies and datasets." },
  { t: "HDX stock reporting", d: "Aggregated, anonymized stock and pipeline datasets publishable to the Humanitarian Data Exchange — manual publish path first, API automation later." },
  { t: "Humane Ledger", d: "Commitments, receipts and consumption reconcile with financial events on the same chain — an internal relationship, unbuilt." },
  { t: "Humane ID", d: "Distribution custody references household records only within consent grants — internal, unbuilt." },
  { t: "GIS exports (GeoJSON / QGIS)", d: "Site and movement data exported as GeoJSON, the platform's native spatial interchange, for standard geospatial tooling." },
];

const STATUS: [string, string, string][] = [
  ["Humane Supply module software", "Procurement, warehousing, FEFO stock, fleet, assets and custody-chain capabilities described on this page.", "PLANNED"],
  ["Offline warehouse & distribution operations", "Offline forms are solved; offline operations — stock movements among them — are not. The operational pattern is under research.", "RESEARCHING"],
  ["Public specification page (this page)", "The page you are reading: problem, workflow, architecture and honest status.", "IMPLEMENTED"],
  ["Shared program database & public APIs", "The Turso/libSQL store and public status endpoints this site already runs on.", "IMPLEMENTED"],
  ["380-task roadmap coverage", "Finance, grants & supply chain workstream of the numbered execution roadmap.", "PLANNED"],
];

export default function Page() {
  return (
    <>
      <PageHero
        eyebrow="HUMANE SUPPLY · PLANNED MODULE"
        title={<>Goods that stay <em className="font-display font-normal italic text-sage">accounted for</em>, tender to last mile.</>}
        lede="Procurement, warehouses, FEFO stock, fleet, assets and last-mile distribution on one event chain — with custody signatures at the hand-over and HXL-ready catalogs for machine-readable exchange."
      />

      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.01" sub="The problem" title="Supply is a chain. Records should not break between links." />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink/75">
          Humanitarian supply spans procurement, warehousing, fleet, assets and distribution — five
          disciplines that one organization runs with five disconnected records. The cost is qualitative but
          constant: stock that expires unseen, variances that surface too late to explain, and a last mile
          whose evidence is weakest exactly where accountability matters most. Humane Supply treats every
          movement as an event on the same chain the finance and MEAL modules read from.
        </p>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROBLEMS.map((p) => (
            <PlannedCard key={p.t} title={p.t} tag="Planned">{p.d}</PlannedCard>
          ))}
        </div>
      </section>

      <section className="bg-ivory-2">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <SectionHead n="S.02" sub="Planned workflow" title="Intent to receipt to hand-over, without a broken link." />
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
              Every movement an event, every adjustment a reason.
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
            The design stance: stock is a constrained, auditable entity. Losses happen in reality — the
            system&apos;s job is to make them visible, reasoned and traceable, never to quietly balance the books.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.04" sub="Who it serves" title="The people the goods actually pass through." />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink/75">
          Supply is written for store clerks counting boxes without signal, logisticians defending a
          pipeline, fleet managers chasing logbooks, and distribution teams standing in front of recipients
          — with program and coordination staff reading derived, validated aggregates downstream.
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
        <SectionHead n="S.05" sub="Integrations" title="Machine-readable by intent — none of it connected." />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink/75">
          Supply&apos;s outward posture is standards-first: HXL-tagged exports, HDX publication of anonymized
          aggregates, and GeoJSON as the spatial interchange. Each relationship below is planned — no
          connection, export or feed exists today.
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
            <Cta label="Humane Ledger — goods reconciling with money" href="/ledger" />
            <Cta label="See the crisis sandbox — clearly marked simulation" href="/demo" />
            <Cta label="Request early access" href="/access" />
          </div>
        </div>
      </section>
    </>
  );
}
