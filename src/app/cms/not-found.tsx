"use client";

/**
 * CMS 404 — shown when a user navigates to a non-existent CMS route
 * (e.g. /cms/nonexistent). Renders inside the CMS shell so the
 * sidebar/topbar stay visible. Matches the CMS dark obsidian + gold theme.
 */

import Link from "next/link";
import { Compass, LayoutDashboard } from "lucide-react";

export default function CmsNotFound() {
  return (
    <div className="flex min-h-[80vh] items-center justify-center p-8">
      <div className="w-full max-w-md rounded-2xl border border-amber-500/20 bg-white/[0.03] p-8 text-center backdrop-blur-md">
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-amber-500/10">
          <Compass className="size-7 text-amber-500" />
        </div>
        <h1 className="mb-2 text-6xl font-bold tracking-tight text-amber-500">404</h1>
        <p className="mb-1 text-lg font-semibold text-[#F8F6F0]">Page not found</p>
        <p className="mb-6 text-sm text-[#9A958C]">
          The CMS section you&apos;re looking for doesn&apos;t exist or may have been moved.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-br from-amber-500 to-amber-700 px-5 py-2.5 text-sm font-semibold text-[#0A0A0A] transition-all hover:scale-[1.02]"
        >
          <LayoutDashboard className="size-4" />
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
