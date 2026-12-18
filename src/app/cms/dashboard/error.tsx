"use client";

/**
 * Dashboard-specific error boundary — catches errors thrown while
 * rendering the CMS dashboard (the heaviest page, 11 D1 queries +
 * 4 charts + KPI cards + kanban + communication log).
 *
 * This is the page most likely to hit Worker CPU/duration limits
 * under load. With this boundary, the user sees a graceful retry
 * option instead of ERR_QUIC_PROTOCOL_ERROR.
 */

import { useEffect } from "react";
import Link from "next/link";
import { RotateCw, AlertTriangle, LayoutDashboard } from "lucide-react";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error("[dashboard-error]", error?.message ?? String(error), error?.digest ?? "");
  }, [error]);

  return (
    <div className="flex min-h-[80vh] items-center justify-center p-8">
      <div className="w-full max-w-lg rounded-2xl border border-amber-500/20 bg-white/[0.03] p-8 text-center backdrop-blur-md">
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-amber-500/10">
          <AlertTriangle className="size-7 text-amber-500" />
        </div>
        <h1 className="mb-2 text-2xl font-semibold tracking-tight text-[#F8F6F0]">
          Dashboard is taking a moment
        </h1>
        <p className="mb-6 text-sm leading-relaxed text-[#9A958C]">
          The dashboard runs a lot of queries and chart renders in one go.
          Sometimes a slow D1 response or a memory spike trips the Worker
          CPU limit. <strong className="text-[#F8F6F0]">Your data is safe</strong> — this is a
          transient rendering issue. Please retry, or try a different
          section from the sidebar.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-br from-amber-500 to-amber-700 px-5 py-2.5 text-sm font-semibold text-[#0A0A0A] transition-all hover:scale-[1.02]"
          >
            <RotateCw className="size-4" />
            Reload dashboard
          </button>
          <Link
            href="/students"
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-5 py-2.5 text-sm font-semibold text-[#F8F6F0] transition-colors hover:bg-white/5"
          >
            <LayoutDashboard className="size-4" />
            Try Students page
          </Link>
        </div>
        <p className="mt-6 font-mono text-xs text-[#6E6A63]">
          Reference: {error?.digest ?? "no-digest"} · Message:{" "}
          {error?.message?.slice(0, 80) ?? "unknown"}
        </p>
      </div>
    </div>
  );
}
