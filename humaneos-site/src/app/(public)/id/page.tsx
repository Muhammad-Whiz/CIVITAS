import { Cta, PageHero, PlannedCard, SectionHead } from "@/components/kit";

export const metadata = {
  title: "Humane ID",
  description:
    "Beneficiary identity done with dignity: household records, privacy-preserving duplicate detection, a granular consent ledger, portable credentials and shared-device workflows. Biometrics stay optional, justified and consent-governed. A planned Humanity OS module.",
};

const PROBLEMS = [
  { t: "One household, many files", d: "The same household appears in three programs under three spellings, registered by three agencies that cannot safely compare registers. Duplication wastes assistance and distorts every count built on top of it." },
  { t: "Consent is a checkbox — or an assumption", d: "In crisis contexts, power asymmetry makes freely given consent hard: a person cannot easily refuse the form that stands between them and help. Consent that is not granular, revocable and recorded is not meaningful consent." },
  { t: "The register that helps today can harm tomorrow", d: "Beneficiary data is special-category data by default. Exact locations, identities and household compositions can kill if leaked — sensitivity is a property of the data, not a label on the export." },
  { t: "Re-collection is indignity", d: "People fleeing crises are asked the same questions by every responding agency. Portable records — moving only within consent and data-sharing agreements — are a dignity requirement, not a convenience." },
  { t: "Devices are shared; records must not leak", d: "Field devices pass between staff and volunteers by necessity. Shared-device switching must be fast, auditable and isolated per user — a documented hard part of existing deployments, not an afterthought." },
];

const STEPS = [
  { t: "Register with consent", d: "A household is registered offline with members and relationships. Each consent purpose — registration, sharing, contact — is explained and captured per member before anything beyond the minimum is stored." },
  { t: "Write consent as events", d: "Consent grants and revocations append to the ledger, timestamped and scoped. The consent record is auditable history, not a checkbox in a form that nobody re-reads." },
  { t: "Check for duplicates", d: "Privacy-preserving matching proposes candidate pairs on one-way hashed attributes; a trained human reviewer decides. No opaque score ever merges two people's identities silently." },
  { t: "Link assistance, not identity theater", d: "Distributions, referrals and case links reference the household record. Eligibility evidence stays minimal and purpose-bound — identity is a means, never a collectible." },
  { t: "Honor revocation", d: "A revoked consent propagates: downstream processing paths halt, and the revocation itself is an auditable event visible to the data-protection focal point." },
  { t: "Carry or erase", d: "With consent and a data-sharing agreement gate, a record ports to another engagement instead of being re-collected. Erasure requests follow the same auditable event path." },
];

const ARCH = [
  { t: "Edge-first capture", d: "Registration and consent happen offline at the doorstep; records pin to the device until sync. Coarse location is the default — exact coordinates are a restricted, audited capability, because location precision for beneficiaries is dangerous." },
  { t: "Event ledger", d: "Registrations, amendments, consent grants and revocations are append-only, hash-chained events. Identity history that cannot be quietly rewritten is the baseline for trust." },
  { t: "Permission scope", d: "Sensitivity classification is a first-class attribute. Access is organization- and workspace-scoped, minimized per role, with bulk-read anomaly alerts on beneficiary data by default." },
  { t: "Sync & conflict", d: "Household records merge as documents (CRDT); constrained relations — assistance links, consent state — reconcile deterministically with visible conflict cards, per ADR-002." },
];

const USERS = [
  { t: "Registration teams", d: "Offline household capture with consent-first flows, in the respondent's language, on shared devices." },
  { t: "Caseworkers & distribution teams", d: "Purpose-bound access to the household record — only what their role and the consent grant allow, per interaction." },
  { t: "Data-protection focal points", d: "A consent ledger and audit trail they can actually inspect, plus aggregation and minimization defaults they did not have to configure." },
  { t: "Community representatives", d: "Participants, not data points: visibility into what was collected, why, and how to revoke it." },
  { t: "Local organizations", d: "The Community Core tier keeps identity data under the organization's own sovereign control, with a credible exit path." },
];

const INTEGRATIONS = [
  { t: "Staff identity (OIDC / SAML)", d: "Staff authentication federates through standard OIDC/SAML identity providers — a standard-protocol integration, planned. Beneficiary identity is consent-governed records, not identity proofing." },
  { t: "Humane Supply", d: "Distribution custody chains reference household records only within consent grants — an internal relationship, unbuilt." },
  { t: "Humane Field", d: "Assessments target and address households only within consent scopes, with identifying answers sensitivity-classified — internal, unbuilt." },
  { t: "Biometric vendor SDKs", d: "Deliberately uncommitted: no biometric SDK will be integrated until a legal and consent framework exists. This is a design constraint, not a roadmap delay." },
];

const STATUS: [string, string, string][] = [
  ["Humane ID module software", "Household records, consent ledger, duplicate detection, credential portability and shared-device workflows.", "PLANNED"],
  ["Privacy-preserving duplicate-detection design", "The matching technique (one-way hashed attributes with human review) is under research — no shipped algorithm, no opaque scoring.", "RESEARCHING"],
  ["Biometrics legal & consent framework", "Required before any biometric capability is designed in detail. Biometrics remain optional, justified and consent-governed.", "RESEARCHING"],
  ["Public specification page (this page)", "The page you are reading: problem, workflow, architecture and honest status.", "IMPLEMENTED"],
  ["Shared program database & public APIs", "The Turso/libSQL store and public status endpoints this site already runs on.", "IMPLEMENTED"],
  ["380-task roadmap coverage", "Field operations & beneficiary management workstream of the numbered execution roadmap.", "PLANNED"],
];

export default function Page() {
  return (
    <>
      <PageHero
        eyebrow="HUMANE ID · PLANNED MODULE"
        title={<>Identity that belongs to <em className="font-display font-normal italic text-sage">the person</em>, not the agency.</>}
        lede="Household-first beneficiary records with privacy-preserving duplicate detection, a granular consent ledger, portable credentials and shared-device workflows — with biometrics optional, justified and consent-governed, never a default requirement for assistance."
      />

      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.01" sub="The problem" title="Registers are powerful. Registers about people in crisis are dangerous." />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink/75">
          Beneficiary identity is usually held in spreadsheets: duplicated across programs, consented by
          checkbox, portable by nobody, and as vulnerable as the file system it sits on. The design stance
          here borrows from the humanitarian data-protection canon — minimization, purpose limitation,
          sensitivity classification — and treats consent as an auditable ledger, not a form field.
        </p>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROBLEMS.map((p) => (
            <PlannedCard key={p.t} title={p.t} tag="Planned">{p.d}</PlannedCard>
          ))}
        </div>
        <div className="mt-10 border border-brass/50 bg-white/60 p-6 sm:p-8">
          <p className="eyebrow">The biometrics rule</p>
          <p className="mt-3 max-w-4xl text-[15px] leading-relaxed text-ink/80">
            Biometric identification, wherever considered in Humane ID&apos;s future, is optional, legally justified
            and consent-governed. It is never a default requirement for receiving assistance, and no biometric
            vendor SDK is committed until a legal and consent framework exists. This rule is not a feature
            flag that can be flipped under deadline pressure; it is a design constraint.
          </p>
        </div>
      </section>

      <section className="bg-ivory-2">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <SectionHead n="S.02" sub="Planned workflow" title="From doorstep consent to revocation, one auditable path." />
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
              Minimization and consent, enforced by construction.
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
            The posture follows documented humanitarian data-protection guidance: data minimization, purpose
            limitation, sensitivity classification as a data attribute, and aggregation thresholds against
            re-identification — adopted as defaults, not settings.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.04" sub="Who it serves" title="Everyone who touches a household record — including the household." />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink/75">
          ID is written for registration teams at the doorstep, caseworkers with purpose-bound access, data
          focal points who must answer for the register — and the people the records describe, who get
          consent they can understand and revoke rather than a form they cannot refuse.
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
        <SectionHead n="S.05" sub="Integrations" title="Standards where they exist; restraint where they do not." />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink/75">
          Staff identity federates through standard protocols; beneficiary records link internally through
          the shared event core within consent grants. What is deliberately absent matters as much as what is
          planned: no biometric SDK commitments, no proprietary identity format, no screen-scraping.
        </p>
        <div className="mt-10 border-b hairline">
          {INTEGRATIONS.map((x) => (
            <div key={x.t} className="flex flex-col gap-3 border-t hairline py-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-3xl">
                <h3 className="font-sans text-[15px] font-extrabold">{x.t}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink/70">{x.d}</p>
              </div>
              <span className="chip chip-planned shrink-0">{x.t.includes("Biometric") ? "Not started" : "Planned"}</span>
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
            <Cta label="Humane Field — consent-first assessment capture" href="/field" />
            <Cta label="Humane Supply — distribution custody within consent" href="/supply" />
            <Cta label="Request early access" href="/access" />
          </div>
        </div>
      </section>
    </>
  );
}
