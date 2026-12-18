"use client";

/**
 * CMS error boundary — catches errors thrown inside the CMS layout
 * (the dark obsidian shell). Renders a CMS-styled fallback so the user
 * stays inside the CMS visual context, with a manual retry button.
 *
 * Common triggers caught here:
 *  - D1 binding temporarily unavailable (queries return [] but downstream
 *    code may still throw on null)
 *  - BigInt arithmetic errors that slipped past the explicit Number() coercions
 *  - Chart rendering exceptions on edge-case data shapes
 *  - Prisma raw query validation errors
 */

import { useEffect } from "react";
import Link from "next/link";
import { RotateCw, AlertTriangle, LayoutDashboard } from "lucide-react";

export default function CmsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error("[cms-error]", error?.message ?? String(error), error?.digest ?? "");
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0A0A0A] p-6 text-[#F8F6F0] antialiased">
      <div className="w-full max-w-md rounded-2xl border border-amber-500/20 bg-white/[0.03] p-8 text-center backdrop-blur-md">
        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-xl bg-red-500/10">
          <AlertTriangle className="size-6 text-red-500" />
        </div>
        <h1 className="mb-2 text-xl font-semibold tracking-tight text-[#F8F6F0]">
          CMS temporarily unavailable
        </h1>
        <p className="mb-6 text-sm leading-relaxed text-[#9A958C]">
          We hit a transient error while rendering this section of the CMS.
          Your data is safe — this is a rendering issue, not a data loss event.
          Please retry, or return to the dashboard.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-br from-amber-500 to-amber-700 px-5 py-2.5 text-sm font-semibold text-[#0A0A0A] transition-all hover:scale-[1.02]"
          >
            <RotateCw className="size-4" />
            Retry
          </button>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-transparent px-5 py-2.5 text-sm font-semibold text-[#F8F6F0] transition-colors hover:bg-white/5"
          >
            <LayoutDashboard className="size-4" />
            Dashboard
          </Link>
        </div>
        <p className="mt-6 font-mono text-xs text-[#6E6A63]">
          Reference: {error?.digest ?? "no-digest"}
        </p>
      </div>
    </div>
  );
}
