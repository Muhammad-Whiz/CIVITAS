import { PageHero, SectionHead, PlannedCard, Cta } from "@/components/kit";

export const metadata = {
  title: "OS workspace — status",
  description:
    "The OS workspace is not yet available. No accounts are provisioned and no login exists — by design. See exactly what is real today and what Phase 3 will bring.",
};

/* /app — the honest entry point for "Launch OS". The workspace does
   not exist yet. No fake login, no mock dashboard: this page states
   precisely what exists today and what has to be built first. */

export default function Page() {
  return (
    <>
      <PageHero
        eyebrow="OS WORKSPACE · NOT YET AVAILABLE"
        title={
          <>
            The workspace opens
            <br />
            <em className="font-display font-normal italic text-sage">when it is real.</em>
          </>
        }
        lede="There is no login here today — and that is deliberate. Humanity OS will not ship a mock sign-in screen or a decorative dashboard. This page is the honest status of the application itself."
      />

      <main>
        {/* today */}
        <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <SectionHead n="S.01" sub="What exists today" title="Real now." />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <PlannedCard title="Public platform & APIs" tag="Implemented">
              This site, its contact and early-access flows, and the public status API — running on
              the shared program database (Turso / libSQL).
            </PlannedCard>
            <PlannedCard title="Crisis intelligence preview" tag="Implemented">
              Live public situational feeds (USGS, NASA EONET) with per-feed health and freshness,
              plus an honest integration registry for what is blocked and why.
            </PlannedCard>
            <PlannedCard title="Crisis sandbox" tag="Implemented — simulated">
              The /demo walkthrough: a complete, hash-linked event session on clearly-marked
              fictional data, demonstrating the architecture the workspace will implement.
            </PlannedCard>
            <PlannedCard title="380-task execution roadmap" tag="Implemented">
              The complete, individually numbered execution plan with live task counts and honest
              statuses. No task is claimed done.
            </PlannedCard>
            <PlannedCard title="Research corpus & ADRs" tag="Implemented">
              Twelve research files, seven architecture decisions and the requirement traceability
              matrix behind everything above.
            </PlannedCard>
            <PlannedCard title="Shared program database" tag="Implemented">
              One Turso/libSQL instance already serves this site and the founder's portfolio — the
              same multi-tenant pattern the workspace will extend.
            </PlannedCard>
          </div>
        </section>

        {/* not yet */}
        <section className="bg-ink-2 text-ivory">
          <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
            <div className="border-t border-ivory/10 pt-8">
              <p className="eyebrow">S.02 · What does not exist yet</p>
              <h2 className="mt-4 max-w-3xl font-sans text-2xl font-extrabold tracking-[-0.01em] sm:text-4xl">
                No accounts. No login. No dashboards. Yet.
              </h2>
            </div>
            <div className="mt-12 grid gap-px bg-ivory/10 sm:grid-cols-2">
              {[
                { t: "Authentication & identity", d: "Phase 3: registration, login, sessions, MFA-ready architecture, organization onboarding and invitations — built properly or not at all." },
                { t: "Organizations & workspaces", d: "Phase 3: organizations, country/regional offices, projects, programs, teams, roles and scoped permissions." },
                { t: "Operational modules", d: "Phase 4: beneficiary registration, assessments, inventory, procurement, grants, expenses, approvals, incidents — with real database persistence." },
                { t: "Authorization testing", d: "Phase 7: tenant isolation, RBAC/ABAC enforcement, audit logging and the full reliability test program before any tenant is onboarded." },
              ].map((b) => (
                <div key={b.t} className="bg-ink-2 p-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-brass">Planned</p>
                  <h3 className="mt-3 font-sans text-xl font-extrabold">{b.t}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-ivory/70">{b.d}</p>
                </div>
              ))}
            </div>
            <p className="mt-8 max-w-3xl text-sm leading-relaxed text-ivory/70">
              Why no fake login? Because a decorative sign-in screen teaches the wrong thing. When
              you reach a login page on this domain, it will be a real authentication system with
              real sessions, real revocation and real audit events — tested, not staged.
            </p>
          </div>
        </section>

        {/* path */}
        <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <SectionHead n="S.03" sub="Until then" title="What you can do now." />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <div className="border hairline bg-white/60 p-6">
              <h3 className="font-sans text-[15px] font-extrabold uppercase tracking-[0.05em]">Walk the sandbox</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink/70">
                Run the 13-step simulated response on a real event ledger — the closest thing to the
                workspace that exists.
              </p>
              <div className="mt-4"><Cta label="Open the crisis sandbox" href="/demo" /></div>
            </div>
            <div className="border hairline bg-white/60 p-6">
              <h3 className="font-sans text-[15px] font-extrabold uppercase tracking-[0.05em]">Watch the roadmap</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink/70">
                380 tasks across 12 workstreams, with honest statuses and live counts. Progress is
                public, in both directions.
              </p>
              <div className="mt-4"><Cta label="Track the roadmap" href="/roadmap" /></div>
            </div>
            <div className="border hairline bg-white/60 p-6">
              <h3 className="font-sans text-[15px] font-extrabold uppercase tracking-[0.05em]">Shape the first release</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink/70">
                Join the early-access list or talk directly — field realities of the first pilot
                cohorts shape Phase 3 and Phase 4 priorities.
              </p>
              <div className="mt-4"><Cta label="Early access" href="/access" /></div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
