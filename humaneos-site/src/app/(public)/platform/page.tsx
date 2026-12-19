import { PageHero, SectionHead } from "@/components/kit";

export const metadata = { title: "Platform — the proposed architecture tour" };

const LAYERS = [
  { t: "Presentation", d: "Public site, application PWA, future field clients. MapLibre maps, low-literacy UI modes, role-aware navigation." },
  { t: "Application", d: "Organization, workspace, country and regional office, project, team and user graph. RBAC + ABAC engine. Approval workflows." },
  { t: "Modules", d: "The twelve Humane modules — Field, ID, Protect, Grants, Ledger, Supply, Pulse, People, Connect, Intelligence, Command, Protocol." },
  { t: "Event core", d: "Append-only, hash-chained operational ledger. Compensating-event corrections. Audit stream." },
  { t: "Data tier", d: "PostgreSQL system of record · Turso/libSQL edge-sync candidate (gated) · IndexedDB and SQLite-WASM locally · region-pinned object storage." },
  { t: "Sync engine", d: "Resumable push/pull. CRDT merge for documents, deterministic reconciliation for constrained entities. Conflict UX." },
  { t: "Interoperability", d: "IATI emit · HXL tags · HDX publish · ODK and Kobo adapters · DHIS2 Web API · GeoJSON · OIDC federation." },
  { t: "Intelligence", d: "Verified disaster feeds with a health registry; provider-abstracted, evidence-grounded AI behind human gates." },
];

const FLOWS = [
  { t: "Field submission", d: "Offline form → local event → resumable push → server validation → ledger event → dashboards and MEAL update. The airplane-mode scenario is the acceptance test." },
  { t: "Money movement", d: "Request → approval workflow → hash-chained ledger event → budget projection → donor report, including an IATI export path. Numbers derive from events, never re-keyed." },
  { t: "Protection case", d: "Restricted intake → isolation domain → caseworker-only access → supervised handover → audited access trail." },
  { t: "Crisis watch", d: "External feeds → source registry → freshness and health states → sanitized public map with attribution." },
];

export default function Page() {
  return (
    <>
      <PageHero
        eyebrow="S. Architecture tour"
        title={<>How the system is <em className="font-display font-normal italic text-sage">proposed</em> to work.</>}
        lede="The architecture below is a design baseline, not shipped software. It is how the twelve modules, the event core and the data tier are intended to compose."
      />
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.01" sub="Layers" title="Eight layers, one spine." />
        <div className="mt-12 grid gap-px bg-ink/10 sm:grid-cols-2">
          {LAYERS.map((l, i) => (
            <div key={l.t} className="bg-ivory p-8">
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-brass">Layer {i + 1}</p>
              <h3 className="mt-3 font-sans text-xl font-extrabold">{l.t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink/70">{l.d}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.2em] text-mute">
          Proposed architecture · concept — clearly distinguished from functioning software
        </p>
      </section>
      <section className="bg-ink text-ivory">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <div className="border-t border-ivory/10 pt-8">
            <p className="eyebrow">S.02 · Flows</p>
            <h2 className="mt-4 max-w-3xl font-sans text-2xl font-extrabold sm:text-4xl">Four flows the whole design serves.</h2>
          </div>
          <div className="mt-12 grid gap-px bg-ivory/10 md:grid-cols-2">
            {FLOWS.map((f) => (
              <div key={f.t} className="bg-ink p-8">
                <h3 className="font-sans text-lg font-extrabold">{f.t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ivory/70">{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.03" sub="Tenancy" title="Who can see what, by construction." />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink/75">
          Organizations contain workspaces, country and regional offices, projects, teams and users. Every
          query is organization-scoped and verified by an automated cross-tenant attack suite. Protection
          records live in a stricter domain with caseworker-only roles — a warehouse administrator can never
          read GBV case notes, by construction, not by policy.
        </p>
      </section>
    </>
  );
}
