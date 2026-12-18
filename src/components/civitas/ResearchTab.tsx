"use client";

import { useEffect, useMemo, useState } from "react";
import { fetchJson } from "@/lib/civitas";

type Task = Record<string, string | number | undefined>;
type WorkstreamRow = (string | number | undefined)[];

const WS_LIST = Array.from({ length: 40 }, (_, i) => String(i + 1).padStart(2, "0"));

export default function ResearchTab() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [summary, setSummary] = useState<WorkstreamRow[]>([]);
  const [missing, setMissing] = useState<Record<string, string>[]>([]);
  const [sources, setSources] = useState<Record<string, string>[]>([]);
  const [q, setQ] = useState("");
  const [ws, setWs] = useState("ALL");
  const [prio, setPrio] = useState("ALL");
  const [page, setPage] = useState(0); // page auto-clamped when filters shrink the list
  const [view, setView] = useState<"register" | "missing" | "sources">("register");
  const perPage = 25;

  useEffect(() => {
    fetchJson<Task[]>("/data/tasks.json").then(setTasks).catch(() => {});
    fetchJson<WorkstreamRow[]>("/data/workstream_summary.json").then(setSummary).catch(() => {});
    fetchJson<Record<string, string>[]>("/data/missing_data.json").then(setMissing).catch(() => {});
    fetchJson<Record<string, string>[]>("/data/source_register.json").then(setSources).catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    let list = tasks;
    if (ws !== "ALL") list = list.filter((t) => String(t["Workstream"]).includes(ws) || String(t["Workstream"]).endsWith(ws));
    if (prio !== "ALL") list = list.filter((t) => String(t["Priority"]).toLowerCase() === prio.toLowerCase());
    if (q.trim()) {
      const n = q.trim().toLowerCase();
      list = list.filter((t) =>
        [t["Task ID"], t["Title"], t["Description"], t["Geographic coverage"]]
          .some((v) => String(v ?? "").toLowerCase().includes(n))
      );
    }
    return list;
  }, [tasks, ws, prio, q]);

  const pages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, pages - 1);
  const pageRows = filtered.slice(safePage * perPage, (safePage + 1) * perPage);

  const prioColor = (p: string | undefined) => {
    const s = String(p ?? "").toLowerCase();
    if (s.startsWith("critical")) return "#b3543c";
    if (s.startsWith("high")) return "#d6ad58";
    if (s.startsWith("medium")) return "#4e9c6f";
    return "#8a9188";
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-3xl">Research operations</h1>
        <p className="mt-1.5 text-[12.5px] text-[#9aa69b] max-w-3xl">
          The complete 2,000-task master register (40 workstreams × 50 tasks) inherited from the founder&apos;s research
          package, plus the missing-data register and the source catalogue. A task is never marked complete merely
          because it was described — completion criteria and verification methods are recorded per task.
        </p>
      </header>

      <div className="flex gap-1.5 flex-wrap" role="tablist">
        {([["register", `Task register (${tasks.length})`], ["missing", `Missing data (${missing.length})`], ["sources", `Source register (${sources.length})`]] as const).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={view === id} onClick={() => setView(id)}
            className={`px-3.5 py-2 rounded-lg text-[12.5px] border ${view === id ? "border-[#d6ad58] text-[#d6ad58] bg-[#1a221c] font-semibold" : "border-[#26302a] text-[#9aa69b] hover:text-[#edf2ec]"}`}>
            {label}
          </button>
        ))}
      </div>

      {view === "register" && (
        <>
          <div className="flex flex-wrap gap-2 items-center">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="search tasks…"
              className="px-3 py-2 rounded-lg bg-[#121814] border border-[#26302a] text-[12.5px] w-60 focus:outline-none focus:border-[#d6ad58]" aria-label="Search tasks" />
            <select value={ws} onChange={(e) => setWs(e.target.value)} aria-label="Filter workstream"
              className="px-3 py-2 rounded-lg bg-[#121814] border border-[#26302a] text-[12.5px]">
              <option value="ALL">all workstreams</option>
              {WS_LIST.map((w) => (
                <option key={w} value={w}>{w.startsWith("2") || w.startsWith("3") || w.startsWith("4") ? `workstream ${w}` : `workstream ${w}`}</option>
              ))}
            </select>
            <select value={prio} onChange={(e) => setPrio(e.target.value)} aria-label="Filter priority"
              className="px-3 py-2 rounded-lg bg-[#121814] border border-[#26302a] text-[12.5px]">
              {["ALL", "Critical", "High", "Medium", "Low"].map((p) => <option key={p} value={p}>{p === "ALL" ? "all priorities" : p}</option>)}
            </select>
            <span className="font-data text-[11px] text-[#7d8a7f]">{filtered.length} tasks</span>
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto scroll-slim pr-1">
            {pageRows.map((t, i) => (
              <div key={String(t["Task ID"]) + i} className="border border-[#26302a] bg-[#121814] rounded-lg p-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-data text-[10px] text-[#d6ad58]">{t["Task ID"]}</span>
                  <span className="font-data text-[9.5px] text-[#7d8a7f] border border-[#26302a] rounded px-1.5">{t["Workstream"]}</span>
                  <span className="font-data text-[9.5px] rounded px-1.5 py-0.5" style={{ color: prioColor(String(t["Priority"])), border: `1px solid ${prioColor(String(t["Priority"]))}44` }}>
                    {String(t["Priority"] ?? "")}
                  </span>
                  {t["Effort (days)"] && <span className="font-data text-[9.5px] text-[#5f6d60]">~{t["Effort (days)"]}d</span>}
                </div>
                <div className="mt-1.5 text-[13px] font-medium text-[#edf2ec]">{String(t["Title"] ?? "")}</div>
                <div className="mt-1 text-[11.5px] text-[#9aa69b] leading-snug line-clamp-2">{String(t["Description"] ?? "")}</div>
                <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-0.5 font-data text-[9.5px] text-[#5f6d60]">
                  {t["Geographic coverage"] && <span>coverage: {String(t["Geographic coverage"])}</span>}
                  {t["Dependencies"] && <span>deps: {String(t["Dependencies"])}</span>}
                  {t["Status"] && <span>status: {String(t["Status"])}</span>}
                </div>
              </div>
            ))}
            {pageRows.length === 0 && <div className="py-12 text-center font-data text-[12px] text-[#7d8a7f]">no tasks match</div>}
          </div>

          <div className="flex items-center justify-between">
            <button disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="px-3 py-1.5 rounded-lg border border-[#26302a] text-[12px] text-[#9aa69b] disabled:opacity-30 hover:text-[#edf2ec]">
              ← prev
            </button>
            <span className="font-data text-[11px] text-[#7d8a7f]">page {page + 1} / {pages}</span>
            <button disabled={page >= pages - 1} onClick={() => setPage((p) => Math.min(pages - 1, p + 1))}
              className="px-3 py-1.5 rounded-lg border border-[#26302a] text-[12px] text-[#9aa69b] disabled:opacity-30 hover:text-[#edf2ec]">
              next →
            </button>
          </div>
        </>
      )}

      {view === "missing" && (
        <div className="border border-[#26302a] rounded-xl overflow-hidden bg-[#121814]">
          <div className="p-4 text-[12px] text-[#9aa69b] border-b border-[#26302a]">
            Declared unknowns — these gaps are reported honestly rather than filled with guesses. Each entry names what
            is missing and how it can be measured.
          </div>
          <div className="max-h-[560px] overflow-y-auto scroll-slim divide-y divide-[#1a221c]">
            {missing.map((m, i) => (
              <div key={i} className="px-4 py-3 text-[12px]">
                {Object.entries(m).map(([k, v]) => (
                  <div key={k} className="flex gap-2">
                    <span className="font-data text-[9.5px] text-[#d6ad58] w-32 shrink-0 pt-0.5">{k}</span>
                    <span className="text-[#c3cdc2] leading-snug">{String(v)}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {view === "sources" && (
        <div className="border border-[#26302a] rounded-xl overflow-hidden bg-[#121814]">
          <div className="max-h-[620px] overflow-y-auto scroll-slim divide-y divide-[#1a221c]">
            {sources.map((s, i) => (
              <div key={i} className="px-4 py-3 text-[12px]">
                <div className="text-[#edf2ec] font-medium">{s["Document / source"] ?? s["Title"] ?? s["Item"] ?? `source ${i + 1}`}</div>
                {Object.entries(s)
                  .filter(([k]) => k !== "Document / source" && k !== "Title" && k !== "Item")
                  .map(([k, v]) => (
                    <div key={k} className="mt-0.5 text-[11px]">
                      <span className="font-data text-[9.5px] text-[#d6ad58] mr-2">{k}</span>
                      <span className="text-[#9aa69b]">{String(v)}</span>
                    </div>
                  ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
