"use client";

/**
 * ImpersonationBanner — sticky top banner shown when the current session
 * is an impersonation (admin logged in as another user).
 *
 * The banner renders gold + red accents to make it visually unmissable:
 *   - The current target user's name + email
 *   - The admin's email (so the audit trail attribution is visible)
 *   - A "Stop impersonation" button → POST /api/auth/stop-impersonation
 *
 * When the button is clicked, the route issues a fresh session JWT
 * for the admin (no `imp` claim) and the page is reloaded so the
 * admin returns to the CMS dashboard.
 *
 * Rendered by:
 *   - src/app/cms/layout.tsx (when user.impersonator is present)
 *   - src/app/portal/layout.tsx (when user.impersonator is present)
 */
import { useState } from "react";
import { ShieldAlert, LogOut, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export interface ImpersonatorInfo {
  sub: string;
  email: string;
  name: string;
}

interface Props {
  impersonator: ImpersonatorInfo;
  targetName: string;
  targetEmail: string;
}

export function ImpersonationBanner({ impersonator, targetName, targetEmail }: Props) {
  const router = useRouter();
  const [stopping, setStopping] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStop() {
    setStopping(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/stop-impersonation", { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as { redirectTo?: string; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to stop impersonation.");
        setStopping(false);
        return;
      }
      // Reload to the admin's CMS dashboard (or wherever the route says).
      const dest = data.redirectTo ?? "/cms/dashboard";
      // Hard navigation so the new cookie + server components re-render cleanly.
      window.location.assign(dest);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Network error.");
      setStopping(false);
    }
  }

  return (
    <div
      role="alert"
      aria-live="polite"
      className="sticky top-0 z-50 w-full border-b border-amber-500/30 bg-gradient-to-r from-amber-950/70 via-[#1A0E0E] to-red-950/60 backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-[1600px] flex-col gap-2 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-amber-500/40 bg-amber-500/15 text-amber-300">
            <ShieldAlert className="size-4" aria-hidden />
          </span>
          <div className="min-w-0 text-xs sm:text-[13px]">
            <p className="font-medium text-amber-100">
              You are impersonating{" "}
              <span className="font-semibold text-amber-300">{targetName}</span>{" "}
              <span className="font-mono text-amber-200/70">({targetEmail})</span>
            </p>
            <p className="mt-0.5 text-[10px] text-amber-200/60 sm:text-[11px]">
              All actions are audit-logged as <span className="font-mono text-amber-200/80">{impersonator.email}</span>.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {error ? (
            <span className="text-[11px] text-red-300">{error}</span>
          ) : null}
          <button
            type="button"
            onClick={handleStop}
            disabled={stopping}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 px-3 py-1.5 text-[11px] font-semibold text-[#1A0E0E] shadow-[0_2px_8px_rgba(212,175,55,0.3)] transition-all hover:shadow-[0_2px_14px_rgba(212,175,55,0.45)] disabled:opacity-60"
          >
            {stopping ? (
              <>
                <ArrowLeft className="size-3.5 animate-pulse" aria-hidden />
                Stopping…
              </>
            ) : (
              <>
                <LogOut className="size-3.5" aria-hidden />
                Stop impersonation
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
