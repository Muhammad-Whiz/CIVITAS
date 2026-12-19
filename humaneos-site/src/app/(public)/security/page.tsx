import { PageHero, SectionHead } from "@/components/kit";

export const metadata = { title: "Security — zero-trust and sovereign principles" };

/* Honest split: IMPLEMENTED (this site's own posture) vs PLANNED (product). */

const PLANNED = [
  { t: "Tenant isolation by construction", d: "Organization-scoped queries plus row-level security, verified by an automated cross-tenant attack suite in CI." },
  { t: "Protection-data isolation domain", d: "GBV and child-protection records in a stricter domain: caseworker-only roles, supervised handovers, no bulk export, dedicated audit stream." },
  { t: "Passkeys-first authentication", d: "WebAuthn/passkeys for staff with Argon2id password fallback and MFA-ready architecture; short-lived tokens with server-side revocation." },
  { t: "Consent as events", d: "Granular, revocable consent recorded on the audit ledger; revoked consent halts processing paths." },
  { t: "Export discipline", d: "Watermarked, policy-gated, approval-required exports; bulk-read anomaly alerts on sensitive data." },
  { t: "Sovereign deployment ladder", d: "Managed cloud → single-tenant regional → local server → air-gap research. Region-selectable storage. Organization-held keys as a research track." },
];

const LIMITS = [
  "Remote revocation cannot reach a device that stays offline — this is stated openly, and field data is encrypted locally with server-held keys where supported.",
  "Duress PINs and cryptographic shredding are research topics, not shipped features; we will not ship a fake panic-wipe button.",
  "No security certification (SOC 2, ISO 27001) is claimed or displayed anywhere. Preparation tasks exist in the roadmap and are labelled as preparation.",
  "AI features will never receive personal data from public providers; a leak-prevention test suite is part of the roadmap.",
];

export default function Page() {
  return (
    <>
      <PageHero
        eyebrow="S. Security"
        title={<>Security is a product requirement, <em className="font-display font-normal italic text-sage">not a marketing section.</em></>}
        lede="A breach could expose displaced people, children, survivors and field staff. This page separates what is implemented today from what is planned, and states the limits honestly."
      />
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.01" sub="Implemented today" title="What is actually implemented." />
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {[
            "This public site is a statically generated application with no data collection, no trackers by default and no client-side secrets.",
            "The deployment uses server-side environment configuration; no tokens or credentials exist in the public code path.",
            "Transport encryption via HTTPS everywhere; strict metadata hygiene in the HTML layer.",
            "The no-fabrication doctrine (ADR-006) is enforced as a release-blocker rule: no invented data can ship.",
          ].map((s) => (
            <div key={s} className="border hairline border-moss/40 bg-white/60 p-6">
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-moss">Implemented</p>
              <p className="mt-3 text-sm leading-relaxed text-ink/75">{s}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="bg-ink text-ivory">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <div className="border-t border-ivory/10 pt-8">
            <p className="eyebrow">S.02 · Planned capabilities</p>
            <h2 className="mt-4 max-w-3xl font-sans text-2xl font-extrabold sm:text-4xl">
              The product security architecture — planned, honestly.
            </h2>
          </div>
          <div className="mt-12 grid gap-px bg-ivory/10 sm:grid-cols-2 lg:grid-cols-3">
            {PLANNED.map((p) => (
              <div key={p.t} className="bg-ink p-7">
                <span className="chip chip-planned">Planned</span>
                <h3 className="mt-4 font-sans text-[15px] font-extrabold uppercase tracking-[0.05em]">{p.t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ivory/70">{p.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.03" sub="Limits" title="The limits we publish on purpose." />
        <ul className="mt-10 space-y-5">
          {LIMITS.map((l) => (
            <li key={l} className="flex gap-4 text-[15px] leading-relaxed text-ink/80">
              <span aria-hidden="true" className="mt-2 h-px w-8 shrink-0 bg-clay" />
              {l}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
