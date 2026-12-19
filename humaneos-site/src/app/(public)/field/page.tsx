import { Cta, PageHero, PlannedCard, SectionHead } from "@/components/kit";

export const metadata = {
  title: "Humane Field",
  description:
    "Offline surveys and assessments: skip logic, GPS and multimedia capture, multilingual and voice-first forms, versioning, team assignment. A planned Humanity OS module — this page is the specification, not shipped software.",
};

const PROBLEMS = [
  { t: "Connectivity is not a schedule", d: "Assessments happen in camps, remote clinics and moving responses where networks drop for hours or days. Collection must complete offline and reconcile later — not fail and hope someone remembers." },
  { t: "Forms change mid-response", d: "Questions are added, translations corrected, skip logic fixed. Without disciplined versioning, three enumerators can fill three incompatible questionnaires and nobody can say which data came from which version." },
  { t: "Re-keying is where accuracy dies", d: "Assessment results retyped into MEAL spreadsheets and donor reports drift at every copy. The gap between collection tools and operations is the cost center nobody budgets for." },
  { t: "Low literacy, loud rooms", d: "Text-heavy forms exclude respondents and enumerators alike. Multilingual forms, voice-first capture and icon-supported questions are requirements for equitable data, not conveniences." },
  { t: "The device itself is a risk surface", d: "Browser storage can be evicted under storage pressure, background sync is unreliable on iOS, and GPS plus camera drain batteries. The honest technical envelope is documented and designed around, not papered over." },
  { t: "Teams need assignment and review", d: "Dozens of enumerators across sites need form assignment, supervision and re-assignment — and every record needs a sensitivity classification and a consent trail before it leaves the device." },
];

const STEPS = [
  { t: "Draft and version the form", d: "Authors build the questionnaire — questions, skip logic, translations, media prompts — against an XLSForm-compatible schema. Every publication creates a frozen, identified version; submissions pin the version they were captured under." },
  { t: "Assign the team", d: "Forms are assigned to enumerators by project and site. An enumerator sees only assigned forms and their own submissions; a supervisor sees review queues and completion state." },
  { t: "Capture offline", d: "Skip logic runs locally. GPS points, photos, audio and signatures attach to the record. Consent is captured per respondent before questions start. Nothing requires a network." },
  { t: "Queue as events", d: "Each submission is written locally as an append-only event carrying device ID, monotonic counter and client timestamp — ready for resumable, idempotent push when connectivity returns." },
  { t: "Sync, validate, reconcile", d: "The server validates constraints at ingestion. Rejected records come back as visible conflict-resolution cards, not hidden merges; corrections are compensating events, never silent edits." },
  { t: "Derive and export", d: "Validated submissions flow into Humane Pulse indicators, GeoJSON exports for standard GIS tooling and standards-tagged datasets — derived from events, never re-keyed." },
];

const ARCH = [
  { t: "Edge-first capture", d: "Forms, submission queues and review state live on the device first. IndexedDB and SQLite-WASM storage candidates, an export-to-file safety valve and a data-at-risk indicator cover long disconnects honestly." },
  { t: "Event ledger", d: "Every submission is an event: append-only, hash-chained, carrying device ID and captured-at time. Server time is assigned at ingestion — drifting device clocks are never trusted to order history." },
  { t: "Permission scope", d: "Organization, workspace, project, team. Enumerators see assigned forms; supervisors see review queues; exact coordinates and identifying answers are sensitivity-classified and access-audited." },
  { t: "Sync & conflict", d: "Push and pull are batched, resumable and idempotent by event UUID. Form documents merge as CRDTs; constrained records reconcile deterministically server-side (ADR-002). Conflicts surface as field-visible cards." },
];

const USERS = [
  { t: "Enumerators & assessment teams", d: "Offline capture on low-cost devices, assigned forms, and review queues that still work after days without connectivity." },
  { t: "Program & MEAL officers", d: "Assessment results that arrive as validated events, ready for indicator aggregation without a re-entry step." },
  { t: "Coordination & cluster staff", d: "Needs-assessment data shareable in tagged, aggregated form — with personal data stripped by default at the privacy gate." },
  { t: "Local organization staff", d: "The Community Core tier: assessment tooling a local NGO can run without a specialist administrator or connectivity guarantee." },
  { t: "Respondents", d: "People who give information get consent-first flows, their own language, and a record of what was asked, by whom and why." },
];

const INTEGRATIONS = [
  { t: "ODK / XForms ecosystem", d: "XLSForm-compatible authoring and import, plus submission exchange via the documented ODK Central REST API — so existing form assets and Android devices carry over." },
  { t: "KoboToolbox", d: "Import and export through the documented Kobo API, for organizations whose assessment archive already lives there." },
  { t: "DHIS2 programs", d: "Alignment of aggregate outputs with DHIS2 programs via the documented DHIS2 Web API, where assessment data feeds health information systems." },
  { t: "HXL tagging", d: "Exported datasets tagged with HXL hashtags (#adm1, #affected and kin) so spreadsheet-class exchange stays machine-comparable across agencies." },
  { t: "Humane Pulse", d: "Validated submissions become indicator inputs inside the same event core — an internal relationship, equally unbuilt." },
];

const STATUS: [string, string, string][] = [
  ["Humane Field module software", "Every capability described on this page — forms, offline capture, sync, assignment, review.", "PLANNED"],
  ["Peer-to-peer mesh sync research", "WebRTC peer exchange for zero-connectivity sites. High engineering risk, explicitly experimental.", "RESEARCHING"],
  ["Public specification page (this page)", "The page you are reading: problem, workflow, architecture and honest status.", "IMPLEMENTED"],
  ["Shared program database & public APIs", "The Turso/libSQL store and public status endpoints this site already runs on.", "IMPLEMENTED"],
  ["380-task roadmap coverage", "Field operations & beneficiary management workstream of the numbered execution roadmap.", "PLANNED"],
];

export default function Page() {
  return (
    <>
      <PageHero
        eyebrow="HUMANE FIELD · PLANNED MODULE"
        title={<>Assessments that <em className="font-display font-normal italic text-sage">keep working</em> when the network doesn&apos;t.</>}
        lede="Offline surveys and assessments with skip logic, GPS and multimedia capture, multilingual and voice-first forms, disciplined versioning and team assignment — planned as the first edge of the Humanity OS event core."
      />

      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.01" sub="The problem" title="Offline forms are solved. Offline operations are not." />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink/75">
          A decade of field data collection tools has proven one thing: offline form filling with queued
          submissions, GPS and multimedia works. What has not kept pace is everything around the form —
          versioning discipline, team assignment, consent handling, and the path from a submission to a
          validated indicator without manual re-entry. Humane Field treats the questionnaire as one edge of
          an operational system, not a standalone export factory.
        </p>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROBLEMS.map((p) => (
            <PlannedCard key={p.t} title={p.t} tag="Planned">{p.d}</PlannedCard>
          ))}
        </div>
      </section>

      <section className="bg-ivory-2">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <SectionHead n="S.02" sub="Planned workflow" title="Six steps, none of which require a network to start." />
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
              Designed offline-first and event-sourced, as intent.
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
            The acceptance test carried in the roadmap: create a submission in airplane mode, kill the app,
            restart the device, reconnect, verify integrity, and watch dashboards reconcile. Offline support
            will never be claimed from a cached page.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.04" sub="Who it serves" title="From the enumerator to the person answering." />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink/75">
          Field is written for the people closest to the data: enumerators on shared, low-cost devices;
          supervisors juggling teams across sites; officers who need validated numbers instead of
          spreadsheets of unknown provenance — and the respondents whose consent and dignity come first.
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
        <SectionHead n="S.05" sub="Integrations" title="Standards-first, and none of it connected yet." />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink/75">
          Every relationship below is a design target against documented APIs and open standards. None is
          connected, tested or working today. When integrations land, each external feed will carry a
          visible status — and nothing will ever be labeled connected before it is verified.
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
            <Cta label="Humane Pulse — indicators from validated events" href="/pulse" />
            <Cta label="See the crisis sandbox — clearly marked simulation" href="/demo" />
            <Cta label="Request early access" href="/access" />
          </div>
        </div>
      </section>
    </>
  );
}
