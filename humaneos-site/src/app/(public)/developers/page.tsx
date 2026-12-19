import { Cta, PageHero, PlannedCard, SectionHead } from "@/components/kit";

export const metadata = {
  title: "Developers",
  description:
    "The real, working public API of this site, documented exactly as it behaves today — plus the planned developer platform, labelled as planned. Nothing here is claimed that the code does not do.",
};

const ENDPOINTS: Array<[string, string, string, string]> = [
  ["GET /api/health", "Liveness probe — certifies the process is up. No database, no counters, no fabricated state.", "None (public)", "Force-dynamic; always returns {\"ok\":true} while up"],
  ["GET /api/status", "The shared honest R&D changelog, read from the program database.", "None (public)", "Cache-Control: no-store · degrades to the bundled baseline rather than erroring"],
  ["POST /api/contact", "Stores a contact enquiry in the shared program database.", "None (public)", "JSON only (415) · 20 KB cap (413) · honeypot field · no-leak failure contract"],
  ["POST /api/access", "Early-access interest signup — records interest, provisions nothing.", "None (public)", "JSON only (415) · 20 KB cap (413) · honeypot field · no-leak failure contract"],
  ["GET /api/feeds", "Live public crisis feeds with per-feed health, freshness and source attribution.", "None (public)", "no-store · feeds: live / cached / unavailable / configuration-required / planned · records never generated or altered"],
  ["/api/demo", "Crisis-sandbox sessions — bootstrap, append (hash-chained), read, verify, reset.", "None (public)", "JSON only (415) · 64 KB cap (413) · simulated=1 namespace, isolated from production tables · kind whitelist + zod validation"],
];

const EX_HEALTH = `curl -s https://humaneos.vercel.app/api/health
{"ok":true}`;

const EX_STATUS = `curl -s https://humaneos.vercel.app/api/status

{
  "source": "shared-db",
  "events": [
    {
      "id": "pz-04",
      "ts": "2026-11-15T06:00:00Z",
      "scope": "humanity-os",
      "title": "Public R&D site live — coming soon",
      "status": "live-site"
    }
  ]
}`;

const EX_CONTACT = `curl -s -X POST https://humaneos.vercel.app/api/contact \\
  -H "Content-Type: application/json" \\
  -d '{"name":"Field Officer","email":"you@example.org","subject":"partnership","message":"A message of at least twenty characters."}'

200 {"ok":true,"stored":true}`;

const EX_ACCESS = `curl -s -X POST https://humaneos.vercel.app/api/access \\
  -H "Content-Type: application/json" \\
  -d '{"name":"Programme Lead","email":"you@example.org","org":"Example NGO","role":"ngo","interest":"Offline field data for health outreach"}'

200 {"ok":true,"stored":true}`;

const EX_FEEDS = `curl -s https://humaneos.vercel.app/api/feeds

{
  "ok": true,
  "generatedAt": "2026-11-16T05:26:14.674Z",
  "feeds": [
    {
      "id": "usgs",
      "label": "USGS Earthquake Hazards — M2.5+, past day",
      "provider": "U.S. Geological Survey",
      "health": "live",
      "fetchedAt": "2026-11-16T05:26:14.674Z",
      "ttlSeconds": 300,
      "note": null,
      "items": [
        {
          "id": "usgs:aka2026wrobyu",
          "kind": "Earthquake M2.5",
          "title": "11 km NNE of Susitna North, Alaska",
          "time": "2026-11-15T…",
          "url": "https://earthquake.usgs.gov/earthquakes/eventpage/…"
        }
      ]
    },
    { "id": "eonet", "health": "live", "items": [ … ] }
  ],
  "registry": [
    { "id": "reliefweb", "status": "configuration-required",
      "note": "v1 retired (HTTP 410); v2 requires an approved appname." }
  ]
}

health vocabulary: live · cached · unavailable ·
configuration-required · planned — a feed that is down says so; no
simulated records are ever substituted.`;

const EX_DEMO = `# open a sandbox session
curl -s -X POST https://humaneos.vercel.app/api/demo \\
  -H "Content-Type: application/json" -d '{"action":"bootstrap"}'
200 {"ok":true,"sessionId":"sim_2f9a1c44-…"}

# append a simulated, hash-chained event
curl -s -X POST https://humaneos.vercel.app/api/demo \\
  -H "Content-Type: application/json" \\
  -d '{"action":"append","sessionId":"sim_2f9a1c44-…","events":[{"step":1,"kind":"incident","payload":"{\\"name\\":\\"Cyclone MERENSA\\"}"}]}'
200 {"ok":true,"events":[{"seq":1,"step":1,"kind":"incident","prevHash":null,"hash":"9f1c…"}]}

# verify the integrity chain of the whole session
curl -s "https://humaneos.vercel.app/api/demo?session=sim_2f9a1c44-…&verify=1"
200 {"ok":true,"events":[…],"verification":{"events":1,"intact":true,"brokenAtSeq":null}}

# reset a session
curl -s -X DELETE "https://humaneos.vercel.app/api/demo?session=sim_2f9a1c44-…"
200 {"ok":true,"removed":1}

Every row carries simulated=1 in the isolated demo_events table.
No production surface reads that namespace.`;

const CONTACT_ERRORS: Array<[string, string]> = [
  ["415 / 413", "{\"ok\":false,\"error\":\"Content-Type must be application/json\"} · {\"ok\":false,\"error\":\"Payload too large\"} — payloads over 20 KB rejected before parsing"],
  ["400", "{\"ok\":false,\"error\":\"Invalid JSON\"} — or the first validation message (name 2–80 chars · email ≤254 · subject: partnership | pilot | research | advisory | other · message 20–4000 chars)"],
  ["Honeypot · failure", "any non-empty organization_website field silently returns {\"ok\":true,\"stored\":true} before validation or storage; storage failure still returns {\"ok\":true,\"stored\":false} — the UI stays honest, the database layer never leaks"],
];

const BACKEND = [
  { t: "Append-only event core", d: "The intended system of record: operational facts as hash-chained events, compensating-event corrections, an auditable stream — no silent edits." },
  { t: "Organization & workspace scoping", d: "Every future query scoped to organization, workspace, project and role — RBAC + ABAC by construction, verified by an automated cross-tenant attack suite." },
  { t: "Sync protocol", d: "Resumable push/pull between offline field clients and the event core; CRDT merge for documents, deterministic reconciliation for constrained entities." },
];

const SDKS = [
  { t: "JS / TS SDK", d: "A typed client for the public surface — once that surface grows beyond the four endpoints documented here." },
  { t: "Offline client", d: "A local-first client library aligned with the sync architecture decision: IndexedDB and SQLite-WASM queues, resumable upload." },
  { t: "CLI", d: "Program tooling for scripting the changelog and program workflows. Not started; no name, no version, no alpha." },
];

const GUIDES = [
  { t: "KoboToolbox", d: "Bridging forms collected there into the operational spine — planned guide for a planned capability." },
  { t: "ODK / XForms", d: "Aligning field collection with the XForms standard instead of a proprietary format." },
  { t: "DHIS2", d: "Web API exchange for aggregate and Tracker data — integration planned, national health analytics stays DHIS2's." },
  { t: "IATI", d: "Emitting activity and transaction XML from ledger events for donor transparency." },
  { t: "HXL", d: "Hashtag-tagged, spreadsheet-class exports (#adm1, #affected) from relevant datasets." },
  { t: "HDX", d: "Publishing public datasets with machine-readable licenses — a complement to OCHA infrastructure." },
];

const STATUS: Array<[string, string, string]> = [
  ["GET /api/health", "Liveness probe — process-up certification only", "IMPLEMENTED"],
  ["GET /api/status", "Shared honest changelog; degrades to the bundled baseline, never errors", "IMPLEMENTED"],
  ["POST /api/contact", "Honeypot-protected enquiry storage; no-leak contract", "IMPLEMENTED"],
  ["POST /api/access", "Early-access interest signup; records interest only", "IMPLEMENTED"],
  ["GET /api/feeds", "Live USGS + EONET situational feeds; per-feed health, freshness, registry", "IMPLEMENTED"],
  ["/api/demo", "Sandbox sessions: append-only hash chain, verification, isolation (simulated=1)", "IMPLEMENTED"],
  ["Event-sourced backend", "Append-only core, org scoping, sync protocol", "PLANNED"],
  ["SDKs & integration guides", "JS/TS · offline client · CLI · KoboToolbox · ODK · DHIS2 · IATI · HXL · HDX — no versions claimed", "PLANNED"],
  ["Form-builder documentation", "ODK/XForms alignment intent", "NOT STARTED"],
];

export default function Page() {
  return (
    <>
      <PageHero
        eyebrow="S. Developers"
        title={<>The real API, documented <em className="font-display font-normal italic text-sage">exactly as it behaves.</em></>}
        lede="This page documents the working public API of this site today — six endpoints, no authentication, no registration — and keeps the planned developer platform strictly separated and labelled as planned."
      />
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.01" sub="Current public API surface" title="Six endpoints. That is the whole surface." />
        <div className="mt-8 overflow-x-auto border hairline">
          <table className="w-full min-w-[54rem] text-sm">
            <thead>
              <tr className="border-b hairline bg-ivory-2/60">
                {["Endpoint", "Purpose", "Auth", "Limits & behavior"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left font-mono text-[9px] uppercase tracking-[0.18em] text-mute">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ENDPOINTS.map((r) => (
                <tr key={r[0]} className="border-b hairline last:border-b-0">
                  <th scope="row" className="whitespace-nowrap px-4 py-3 text-left font-mono text-[11px] text-ink">{r[0]}</th>
                  <td className="px-4 py-3 text-ink/75">{r[1]}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-[10px] uppercase tracking-[0.14em] text-moss">none (public)</td>
                  <td className="px-4 py-3 text-[13px] text-ink/70">{r[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-8 border hairline border-brass/50 bg-white/50 p-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="chip border border-sage text-sage">Live</span>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink">GET /api/feeds and /api/demo are now live and documented below</p>
          </div>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/75">
            The feed endpoint serves real public situational data (USGS, NASA EONET) with per-feed
            health and freshness, and the sandbox endpoint persists clearly-marked simulated sessions
            to an isolated namespace with hash-chain verification. Both are fully documented on this
            page — contracts exactly as the code behaves.
          </p>
        </div>
        <div className="mt-14 grid gap-8 lg:grid-cols-2">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mute">GET /api/health</p>
            <pre className="card scroll-list mt-3 overflow-x-auto font-mono text-[12px] leading-relaxed">{EX_HEALTH}</pre>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mute">GET /api/status</p>
            <pre className="card scroll-list mt-3 overflow-x-auto font-mono text-[12px] leading-relaxed">{EX_STATUS}</pre>
            <p className="mt-3 text-[13px] leading-relaxed text-ink/70">
              When the shared database is unreachable, the same shape returns with
              <span className="font-mono text-[11px]"> &quot;source&quot;: &quot;baseline&quot; </span>
              and the bundled Phase Zero milestones — status honesty never depends on uptime.
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mute">POST /api/contact</p>
            <pre className="card scroll-list mt-3 overflow-x-auto font-mono text-[12px] leading-relaxed">{EX_CONTACT}</pre>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mute">POST /api/access</p>
            <pre className="card scroll-list mt-3 overflow-x-auto font-mono text-[12px] leading-relaxed">{EX_ACCESS}</pre>
            <p className="mt-3 text-[13px] leading-relaxed text-ink/70">
              org, role and interest are optional; role accepts ngo · un-agency · donor · field-ops ·
              researcher · developer · other.
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mute">GET /api/feeds</p>
            <pre className="card scroll-list mt-3 overflow-x-auto font-mono text-[12px] leading-relaxed">{EX_FEEDS}</pre>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mute">/api/demo</p>
            <pre className="card scroll-list mt-3 overflow-x-auto font-mono text-[12px] leading-relaxed">{EX_DEMO}</pre>
          </div>
        </div>
        <div className="mt-10 border-y hairline">
          {CONTACT_ERRORS.map((e) => (
            <div key={e[0]} className="grid gap-2 border-b hairline py-4 last:border-b-0 sm:grid-cols-[8rem_1fr] sm:gap-8">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-clay">{e[0]}</p>
              <p className="font-mono text-[11.5px] leading-relaxed text-ink/75">{e[1]}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 max-w-3xl text-sm leading-relaxed text-ink/70">
          Both POST endpoints persist to one shared program database (Turso/libSQL) — tables messages,
          signups and status_events — shared with the founder portfolio site, with a local libSQL file
          as the development fallback. No API keys exist because no private surface exists.
        </p>
      </section>
      <section className="bg-ink text-ivory">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <div className="border-t border-ivory/10 pt-8">
            <p className="eyebrow">S.02 · Backend vision</p>
            <h2 className="mt-4 max-w-3xl font-sans text-2xl font-extrabold sm:text-4xl">
              The event-sourced backend — planned, honestly.
            </h2>
          </div>
          <p className="mt-8 max-w-3xl text-base leading-relaxed text-ivory/75">
            The six endpoints above are the entire working surface; everything behind them is planned
            software, labelled as such:
          </p>
          <div className="mt-12 grid gap-px bg-ivory/10 md:grid-cols-3">
            {BACKEND.map((b) => (
              <div key={b.t} className="bg-ink p-7">
                <span className="chip chip-planned">Planned</span>
                <h3 className="mt-4 font-sans text-[15px] font-extrabold uppercase tracking-[0.05em]">{b.t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ivory/70">{b.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.03" sub="SDK roadmap" title="Three tools intended. No versions claimed." />
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {SDKS.map((s) => (
            <PlannedCard key={s.t} title={s.t} tag="Planned">{s.d}</PlannedCard>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 pb-20 sm:pb-28">
        <SectionHead n="S.04" sub="Integration guides" title="Written when the capabilities exist." />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GUIDES.map((g) => (
            <PlannedCard key={g.t} title={g.t} tag="Planned">{g.d}</PlannedCard>
          ))}
        </div>
      </section>
      <section className="bg-ivory-2">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <SectionHead n="S.05" sub="Form-builder documentation" title="Aligned with ODK / XForms — by intent." />
          <p className="mt-8 max-w-3xl text-base leading-relaxed text-ink/75">
            A form-builder is planned as part of the field module. Its documentation would follow the
            ODK/XForms alignment intent: XLSForm-compatible authoring, offline collection, multilingual
            forms, and schemas published on the protocol page. Nothing exists to document yet — when the
            form-builder has a schema, its documentation will appear here rather than behind registration.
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
          <Cta label="Open protocol" href="/protocol" />
          <Cta label="Demonstration" href="/demo" />
          <Cta label="Contact the program" href="/contact" />
        </div>
      </section>
    </>
  );
}
