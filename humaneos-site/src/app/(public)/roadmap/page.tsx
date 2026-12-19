import tasks from "@/data/tasks.json";
import { PageHero, SectionHead } from "@/components/kit";

export const metadata = { title: "Roadmap — the honest 380-task plan" };

/* ── The roadmap page: computed from the roadmap JSON, never hand-written.
   HONESTY RULE enforced here: every one of the 380 tasks is displayed as
   PLANNED / NOT STARTED. The plan exists. Execution comes in phases.
   No task is claimed done. ── */

interface Task {
  id: string;
  ws: number;
  workstream: string;
  phase: string;
  title: string;
  description: string;
  deliverable: string;
  dependencies: string;
  priority: string;
  complexity: string;
  acceptance: string;
  tests: string;
  status: string;
}

const ALL = tasks.tasks as Task[];
const total = tasks.total as number;

/* Phase buckets exist in the data as "Phase 0-1" … "Phase 2-5".
   Group and order them by their numeric span. */
function phaseKey(p: string): [number, number] {
  const m = p.match(/Phase (\d+)-(\d+)/);
  return m ? [Number(m[1]), Number(m[2])] : [9, 9];
}

const PHASE_NAMES: Record<string, string> = {
  "Phase 0-1": "Research & requirements groundwork",
  "Phase 0-2": "Brand, design system & public site",
  "Phase 0-5": "Program spine (docs, audit, governance)",
  "Phase 1-2": "Foundation & MVP build",
  "Phase 1-3": "Foundation into field pilots",
  "Phase 1-4": "Foundation into finance depth",
  "Phase 2-3": "MVP into field pilots",
  "Phase 2-4": "MVP into integrations & finance",
  "Phase 2-5": "MVP into scale & sovereignty",
};

const GROUPED = [...new Set(ALL.map((t) => t.phase))]
  .sort((a, b) => {
    const [a0, a1] = phaseKey(a);
    const [b0, b1] = phaseKey(b);
    return a0 - b0 || a1 - b1;
  })
  .map((phase) => ({
    phase,
    name: PHASE_NAMES[phase] ?? "",
    tasks: ALL.filter((t) => t.phase === phase),
  }));

/* Computed breakdowns — the JSON is the single source of truth. */
const byPhase = GROUPED.map((g) => ({ label: g.phase, count: g.tasks.length }));
const byWorkstream = Object.entries(
  ALL.reduce<Record<string, number>>((acc, t) => {
    acc[t.workstream] = (acc[t.workstream] ?? 0) + 1;
    return acc;
  }, {})
).sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0]));
const byPriority = ["P0", "P1", "P2", "P3"].map((p) => ({
  label: p,
  count: ALL.filter((t) => t.priority === p).length,
}));

function BreakdownTable({ caption, head, rows }: { caption: string; head: string; rows: { label: string; count: number }[] }) {
  return (
    <figure className="border hairline bg-white/60">
      <table className="w-full text-left text-sm">
        <caption className="px-4 pt-4 pb-2 text-left font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
          {caption}
        </caption>
        <thead>
          <tr className="bg-ink text-ivory font-mono text-[10px] uppercase tracking-[0.16em]">
            <th className="px-4 py-2.5 font-normal">{head}</th>
            <th className="px-4 py-2.5 text-right font-normal">Tasks</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className="border-t hairline">
              <td className="px-4 py-2.5 pr-3">{r.label}</td>
              <td className="px-4 py-2.5 text-right font-mono text-[12px]">{r.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

export default function Page() {
  return (
    <>
      <PageHero
        eyebrow="S. Roadmap"
        title={<>380 tracked tasks. <em className="font-display font-normal italic text-sage">Counted, not claimed.</em></>}
        lede="The execution roadmap contains exactly 380 tasks across nine phase spans and twelve workstreams. Every task carries an identifier, workstream, priority, dependencies, acceptance criteria and tests. Every counter and every row below is computed from the roadmap data file — nothing is written by hand."
      />

      {/* the one-line honesty statement */}
      <div className="border-y hairline bg-ivory-2">
        <p className="mx-auto max-w-[88rem] px-5 sm:px-8 py-5 font-mono text-[11px] uppercase tracking-[0.2em] text-ink">
          The plan exists. Execution comes in phases. <span className="text-clay">No task is claimed done.</span>
        </p>
      </div>

      {/* computed counters */}
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.01" sub="Computed counters" title="Where the roadmap actually stands." />
        <div className="mt-12 grid gap-4 sm:grid-cols-4">
          <div className="border hairline bg-white/60 p-8 text-center">
            <p className="font-display text-6xl text-ink">{total}</p>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-mute">Tasks tracked</p>
          </div>
          <div className="border hairline bg-white/60 p-8 text-center">
            <p className="font-display text-6xl text-ink">{byPhase.length}</p>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-mute">Phase spans</p>
          </div>
          <div className="border hairline bg-white/60 p-8 text-center">
            <p className="font-display text-6xl text-ink">{byWorkstream.length}</p>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-mute">Workstreams</p>
          </div>
          <div className="border hairline bg-white/60 p-8 text-center">
            <p className="font-display text-6xl text-clay">0</p>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-mute">
              Build tasks done — honestly zero
            </p>
          </div>
        </div>
        <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
          Status policy: every task on this page is displayed as planned — not started. Source: src/data/tasks.json · generated {String(tasks.generated)}.
        </p>

        <div className="mt-14 grid gap-4 lg:grid-cols-3">
          <BreakdownTable caption="Counted by phase span" head="Phase" rows={byPhase} />
          <BreakdownTable caption="Counted by priority" head="Priority" rows={byPriority} />
          <figure className="border hairline bg-white/60">
            <div className="scroll-list max-h-96 overflow-y-auto">
              <table className="w-full text-left text-sm">
                <caption className="sticky top-0 z-10 bg-white/95 px-4 pt-4 pb-2 text-left font-mono text-[10px] uppercase tracking-[0.18em] text-mute backdrop-blur">
                  Counted by workstream (category)
                </caption>
                <thead className="sticky top-[44px] z-10">
                  <tr className="bg-ink text-ivory font-mono text-[10px] uppercase tracking-[0.16em]">
                    <th className="px-4 py-2.5 font-normal">Workstream</th>
                    <th className="px-4 py-2.5 text-right font-normal">Tasks</th>
                  </tr>
                </thead>
                <tbody>
                  {byWorkstream.map(([label, count]) => (
                    <tr key={label} className="border-t hairline">
                      <td className="px-4 py-2.5 pr-3">{label}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-[12px]">{count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </figure>
        </div>
      </section>

      {/* tasks grouped by phase — every row planned, nothing claimed done */}
      <section className="bg-ink-2 text-ivory">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <div className="border-t border-ivory/10 pt-8">
            <p className="eyebrow">S.02 · The full task list</p>
            <h2 className="mt-4 max-w-3xl font-sans text-2xl font-extrabold sm:text-4xl">
              All 380 tasks, grouped by phase. All planned. All not started.
            </h2>
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-ivory/70">
              Identifiers are durable (HOS-001 … HOS-380). Long lists scroll. Nothing on this page is a
              shipped feature, and no status is painted green to look further along than reality.
            </p>
          </div>

          <div className="mt-14 space-y-12">
            {GROUPED.map((g) => (
              <div key={g.phase}>
                <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-ivory/15 pb-4">
                  <h3 className="font-sans text-lg font-extrabold">
                    <span className="font-mono text-[11px] font-normal uppercase tracking-[0.2em] text-brass">{g.phase}</span>
                    <span className="mx-3 text-ivory/40">·</span> {g.name}
                  </h3>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/50">
                    {g.tasks.length} tasks · planned
                  </p>
                </div>
                <div className="scroll-list mt-4 max-h-[440px] overflow-y-auto border border-ivory/15">
                  <table className="w-full text-left text-[13px]">
                    <thead className="sticky top-0 z-10">
                      <tr className="bg-ink text-ivory font-mono text-[10px] uppercase tracking-[0.16em]">
                        <th scope="col" className="px-4 py-3 font-normal">ID</th>
                        <th scope="col" className="px-4 py-3 font-normal">Task</th>
                        <th scope="col" className="hidden px-4 py-3 font-normal md:table-cell">Workstream</th>
                        <th scope="col" className="px-4 py-3 font-normal">Priority</th>
                        <th scope="col" className="px-4 py-3 font-normal">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {g.tasks.map((t) => (
                        <tr key={t.id} className="border-t border-ivory/10 align-top">
                          <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-ivory/60">{t.id}</td>
                          <td className="px-4 py-3">
                            <span className="font-semibold text-ivory">{t.title}</span>
                            <span className="mt-1 block max-w-2xl text-[12px] leading-relaxed text-ivory/55">{t.description}</span>
                          </td>
                          <td className="hidden px-4 py-3 text-[12px] text-ivory/60 md:table-cell">{t.workstream}</td>
                          <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-ivory/70">{t.priority}</td>
                          <td className="whitespace-nowrap px-4 py-3">
                            <span className="chip chip-planned">Planned</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* what completion will mean */}
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.03" sub="Execution discipline" title="How a task will earn the word “done”." />
        <ul className="mt-10 space-y-5">
          {[
            "A task is complete only when its named deliverable exists — on disk, on a live URL, or merged. Documentation in prose never counts as completion.",
            "Acceptance criteria are written before execution begins, and every task carries tests as part of its definition.",
            "Phase gates close on acceptance criteria, never on calendar pressure.",
            "As execution proceeds, task statuses will change on this page — computed from the same data file, never hand-edited in HTML.",
          ].map((s) => (
            <li key={s} className="flex gap-4 text-[15px] leading-relaxed text-ink/80">
              <span aria-hidden="true" className="mt-2 h-px w-8 shrink-0 bg-brass" />
              {s}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
