"use client";

/**
 * Pine Hills CMS 2026 — dashboard refresh footer.
 * Shows "Last refreshed: {time}" and a manual refresh button that calls
 * router.refresh() to re-run server component queries.
 */
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

export function DashboardRefreshFooter({ lastRefreshed }: { lastRefreshed: string }) {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [mountedAt] = useState(() => Date.now());

  const refresh = useCallback(() => {
    setRefreshing(true);
    router.refresh();
    // Reset after the refresh settles (visual feedback only).
    setTimeout(() => setRefreshing(false), 800);
  }, [router]);

  // Keyboard shortcut: press "r" to refresh (when not focused in an input).
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inField =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;
      if (inField) return;
      if (e.key.toLowerCase() === "r" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        refresh();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [refresh]);

  return (
    <div className="flex items-center justify-between border-t border-[#1F1F1F] pt-4 text-[10px] text-[#6E6A63]">
      <div className="flex items-center gap-2">
        <span className="cms-live-pulse" aria-hidden />
        <span className="cms-mono">
          Last refreshed · {lastRefreshed} · mounted {Math.round((Date.now() - mountedAt) / 1000)}s ago
        </span>
      </div>
      <button
        onClick={refresh}
        disabled={refreshing}
        className="group flex items-center gap-1.5 rounded-lg border border-[#232323] bg-[#0F0F0F] px-2.5 py-1 text-[#9A958C] transition-colors hover:border-[#B8941F]/40 hover:text-[#E8D9A8] disabled:opacity-50"
        aria-label="Refresh dashboard data"
      >
        <RefreshCw className={cn("size-3", refreshing && "animate-spin")} />
        <span className="cms-mono">{refreshing ? "Refreshing" : "Refresh"}</span>
        <kbd className="hidden rounded border border-[#232323] bg-[#181818] px-1 font-mono text-[9px] text-[#6E6A63] sm:inline">
          R
        </kbd>
      </button>
    </div>
  );
}
