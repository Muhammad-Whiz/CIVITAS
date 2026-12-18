"use client";

/**
 * /teacher/notifications — merged inbox (client island).
 * System broadcasts (ALL / STAFF / program-matched) + personal Notification
 * rows. Unread personal rows are marked read on view via PATCH
 * /api/teacher/notifications (server scopes the update by userId).
 */
import { useCallback, useEffect, useState } from "react";
import { BellRing, Inbox, Loader2, Megaphone, Mail, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

type Item = {
  id: string;
  kind: "system" | "personal";
  title: string;
  body: string;
  type: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
};

type Payload = {
  items: Item[];
  unreadPersonalIds: string[];
  counts: { personal: number; system: number; unread: number };
};

function timeAgo(date: string): string {
  const ms = Date.now() - new Date(date).getTime();
  const min = Math.max(1, Math.floor(ms / 60000));
  if (min < 60) return `${min}m ago`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(
    new Date(date),
  );
}

export function NotificationsClient() {
  const { toast } = useToast();
  const [data, setData] = useState<Payload | null>(null);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (markReadAfter: boolean) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/teacher/notifications", { cache: "no-store" });
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error ?? "Could not load notifications.");
        }
        const payload: Payload = await res.json();
        setData(payload);

        // Mark-on-view: push the unread personal ids in one PATCH.
        if (markReadAfter && payload.unreadPersonalIds.length > 0) {
          setMarking(true);
          try {
            const patchRes = await fetch("/api/teacher/notifications", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ids: payload.unreadPersonalIds }),
            });
            if (patchRes.ok) {
              const updated = await patchRes.json();
              setData((prev) =>
                prev
                  ? {
                      ...prev,
                      items: prev.items.map((i) =>
                        i.kind === "personal" ? { ...i, isRead: true } : i,
                      ),
                      counts: { ...prev.counts, unread: 0 },
                    }
                  : prev,
              );
              if (updated.updated > 0) {
                toast({ title: "Inbox updated", description: `${updated.updated} notification(s) marked read.` });
              }
            }
          } finally {
            setMarking(false);
          }
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not load notifications.");
      } finally {
        setLoading(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    void load(true);
  }, []);

  const unread = data?.counts.unread ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <p className="cms-eyebrow">Teacher Portal · Inbox</p>
          <h1 className="cms-display-tight text-2xl text-[#F8F6F0] sm:text-3xl">Notifications</h1>
          <p className="text-[13px] text-[#9A958C]">
            Institute broadcasts addressed to staff and your personal notices — newest first.
            {unread > 0 ? (
              <span className="ml-1.5 text-[#E8D9A8]">{unread} unread — marked read on open.</span>
            ) : null}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void load(false)}
          disabled={loading}
          className="border-[#232323] text-[11px] text-[#9A958C] hover:text-[#F8F6F0]"
        >
          {loading ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : <RefreshCw className="size-3.5" aria-hidden />}
          Refresh
        </Button>
      </header>

      {error ? (
        <div role="alert" className="rounded-xl border border-[#B33030]/50 bg-[#B33030]/10 p-4 text-[13px] text-[#E8B4B4]">
          {error}
        </div>
      ) : null}

      <div className="cms-frame max-h-[32rem] overflow-y-auto teacher-scroll">
        {loading && !data ? (
          <div className="space-y-3 p-4">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-start gap-3">
                <Skeleton className="h-8 w-8 rounded-lg bg-[#1C1C1C]" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3.5 w-56 bg-[#1C1C1C]" />
                  <Skeleton className="h-3 w-full bg-[#1C1C1C]" />
                </div>
              </div>
            ))}
          </div>
        ) : !data || data.items.length === 0 ? (
          <div className="flex flex-col items-center gap-2 p-8 text-center">
            <Inbox className="size-8 text-[#6E6A63]" aria-hidden />
            <p className="text-[13px] font-medium text-[#F8F6F0]">Inbox zero</p>
            <p className="max-w-xs text-[12px] text-[#6E6A63]">
              No broadcasts or personal notifications right now.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#1F1F1F]">
            {data.items.map((n) => (
              <li
                key={`${n.kind}-${n.id}`}
                className={cn("flex items-start gap-3 p-4 transition-colors", !n.isRead && n.kind === "personal" && "bg-[#B8941F]/[0.04]")}
              >
                <div
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-lg border",
                    n.kind === "system"
                      ? "border-[#B8941F]/30 bg-[#B8941F]/10 text-[#D4AF37]"
                      : "border-[#232323] bg-[#141414] text-[#9A958C]",
                  )}
                  aria-hidden
                >
                  {n.kind === "system" ? <Megaphone className="size-3.5" /> : <Mail className="size-3.5" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[13px] font-medium text-[#F8F6F0]">{n.title}</p>
                    <span className="rounded-full border border-[#232323] px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-[#9A958C]">
                      {n.kind === "system" ? `Broadcast · ${n.type}` : n.type}
                    </span>
                    {!n.isRead && n.kind === "personal" ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#B8941F]/40 bg-[#B8941F]/10 px-1.5 py-0.5 text-[9px] text-[#E8D9A8]">
                        <BellRing className="size-2.5" aria-hidden /> New
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-[12px] leading-relaxed text-[#9A958C]">{n.body}</p>
                </div>
                <span className="shrink-0 text-[10px] text-[#6E6A63]">{timeAgo(n.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
        {marking ? (
          <div className="flex items-center gap-2 border-t border-[#1F1F1F] p-3 text-[11px] text-[#6E6A63]">
            <Loader2 className="size-3 animate-spin" aria-hidden /> Marking read…
          </div>
        ) : null}
      </div>

      <p className="text-[11px] text-[#6E6A63]">
        {data ? `${data.counts.personal} personal · ${data.counts.system} broadcast(s) in view window.` : ""}
      </p>
    </div>
  );
}
