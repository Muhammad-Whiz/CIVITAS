import { SandboxClient } from "@/components/sandbox/sandbox-client";
import { PageHero, SectionHead, Cta } from "@/components/kit";

export const metadata = {
  title: "Crisis sandbox — simulated",
  description:
    "An interactive, fully simulated disaster-response walkthrough: assessments, registration, vulnerability scoring, stock, procurement, distribution, feedback, indicators, a donor report and a verifiable audit trail. Every record is fictional and flagged simulated — no registration required.",
};

/* /demo — the interactive crisis sandbox (Part 18 of the master
   directive). A preloaded fictional scenario, clearly marked as
   simulated everywhere, that demonstrates how the platform's modules
   would share one event-sourced spine. The interactions are real:
   real persistence to an isolated demo namespace, real derivation,
   real integrity verification — over fictional data. */

const DEMO_STEPS = [
  "Disaster event appears",
  "Organization establishes response",
  "Field teams create household assessments",
  "Beneficiaries registered",
  "Vulnerability assessments",
  "Warehouses record supplies",
  "Procurement evaluated — request & approval, or a recorded no-shortfall evaluation",
  "Distribution plan generated",
  "Deliveries recorded",
  "Community feedback submitted & resolved",
  "Indicators update from the ledger",
  "Donor report generated with traceability",
  "Audit trail — append-only & verifiable",
];

export default function Page() {
  return (
    <>
      <PageHero
        eyebrow="CRISIS SANDBOX · SIMULATION — CLEARLY MARKED"
        title={
          <>
            Walk a simulated disaster,
            <br />
            <em className="font-display font-normal italic text-sage">event by event.</em>
          </>
        }
        lede="A fictional cyclone, a fictional district, fictional households — and a real, hash-linked event ledger underneath them. Thirteen steps show how assessments, registration, stock, procurement, distribution, feedback and reporting would share one spine. No registration required."
      />

      <main>
        {/* how honesty works here */}
        <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-14 sm:py-20">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="border hairline bg-white/60 p-6">
              <p className="eyebrow">Simulated</p>
              <h2 className="mt-3 font-sans text-lg font-extrabold">Every record is fictional</h2>
              <p className="mt-3 text-sm leading-relaxed text-ink/70">
                Sevrana, Bandar Nayabad and all households are invented. Each record carries the
                SIM mark, and the session banner repeats it. This page will never pass simulated
                data off as field reality.
              </p>
            </div>
            <div className="border hairline bg-white/60 p-6">
              <p className="eyebrow">Real</p>
              <h2 className="mt-3 font-sans text-lg font-extrabold">The machinery underneath</h2>
              <p className="mt-3 text-sm leading-relaxed text-ink/70">
                Sessions persist to an isolated <span className="font-mono text-[12px]">demo_events</span> namespace
                (flagged <span className="font-mono text-[12px]">simulated=1</span>), events are append-only and
                hash-linked, indicators and reports are computed from that ledger, and the chain can be
                verified on demand.
              </p>
            </div>
            <div className="border hairline bg-white/60 p-6">
              <p className="eyebrow">Isolation</p>
              <h2 className="mt-3 font-sans text-lg font-extrabold">Demo data never leaks</h2>
              <p className="mt-3 text-sm leading-relaxed text-ink/70">
                No production surface reads the demo namespace. Simulated records are structurally
                prevented from appearing anywhere else on this site or in the future platform.
              </p>
            </div>
          </div>
        </section>

        {/* the sandbox itself */}
        <section className="mx-auto max-w-[88rem] px-5 sm:px-8 pb-20 sm:pb-28">
          <SectionHead n="S.01" sub="The walkthrough" title="Thirteen steps, one event ledger." />
          <SandboxClient />
        </section>

        {/* what this demonstrates */}
        <section className="bg-ink-2 text-ivory">
          <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
            <div className="border-t border-ivory/10 pt-8">
              <p className="eyebrow">S.02 · What this demonstrates</p>
              <h2 className="mt-4 max-w-3xl font-sans text-2xl font-extrabold tracking-[-0.01em] sm:text-4xl">
                The full response arc the architecture is designed to carry.
              </h2>
            </div>
            <ol className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {DEMO_STEPS.map((s, i) => (
                <li key={s} className="flex gap-4 border border-ivory/10 bg-ink-2 p-4">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-brass">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-sm leading-relaxed text-ivory/75">{s}</span>
                </li>
              ))}
            </ol>
            <p className="mt-8 max-w-3xl text-sm leading-relaxed text-ivory/70">
              This sandbox is a demonstration of patterns, not finished software: the production
              modules behind these steps are planned and carry honest statuses on the{" "}
              <a href="/roadmap" className="sweep text-brass">roadmap</a>. No simulated record from
              this page is ever used in production dashboards — there are none yet, and there will
              not be until the data behind them is real.
            </p>
            <div className="mt-8 flex flex-wrap gap-6">
              <Cta label="See what is actually built" href="/app" />
              <Cta label="Track the 380-task roadmap" href="/roadmap" />
              <Cta label="Early access" href="/access" />
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
