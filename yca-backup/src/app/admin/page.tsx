"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  CalendarDays,
  ChartPie,
  Copy,
  Download,
  FileDown,
  Loader2,
  LogOut,
  Search,
  UserPlus,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { AGE_BRACKETS } from "@/lib/yca/validation";
import {
  ageLabel,
  type ListPayload,
  type RegistrationRecord,
  type StatsPayload,
} from "@/lib/yca/types";
import { formatClock, formatPkDateTime, pkDateStamp } from "@/lib/yca/time";

const POLL_MS = 10_000; // live refresh interval
const FETCH_LIMIT = 100;

const ageBadgeCls: Record<string, string> = {
  "under-18": "border-amber-200 bg-amber-50 text-amber-800",
  "18-25": "border-emerald-200 bg-emerald-50 text-emerald-800",
  "26+": "border-stone-200 bg-stone-100 text-stone-700",
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const [auth, setAuth] = useState<"checking" | "ready">("checking");
  const [adminEmail, setAdminEmail] = useState("");

  const [stats, setStats] = useState<StatsPayload | null>(null);
  const [rows, setRows] = useState<RegistrationRecord[]>([]);
  const [total, setTotal] = useState(0);

  const [q, setQ] = useState("");
  const [qDebounced, setQDebounced] = useState("");
  const [age, setAge] = useState("all");
  const [city, setCity] = useState("all");

  const [initialLoading, setInitialLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [selected, setSelected] = useState<RegistrationRecord | null>(null);

  /* ── auth guard ─────────────────────────────────────────────────── */
  useEffect(() => {
    let active = true;
    fetch("/api/admin/me", { cache: "no-store" })
      .then((res) => {
        if (!active) return;
        if (res.ok) {
          void res
            .json()
            .then((d: { email?: string }) => setAdminEmail(d.email ?? ""));
          setAuth("ready");
        } else {
          router.replace("/admin/login");
        }
      })
      .catch(() => {
        if (active) router.replace("/admin/login");
      });
    return () => {
      active = false;
    };
  }, [router]);

  /* ── debounced search ───────────────────────────────────────────── */
  useEffect(() => {
    const t = window.setTimeout(() => setQDebounced(q.trim()), 400);
    return () => window.clearTimeout(t);
  }, [q]);

  /* ── data loading + 10s live polling ────────────────────────────── */
  const load = useCallback(
    async (silent = false) => {
      try {
        const params = new URLSearchParams({
          q: qDebounced,
          age,
          city,
          limit: String(FETCH_LIMIT),
          offset: "0",
        });
        const [statsRes, listRes] = await Promise.all([
          fetch("/api/admin/stats", { cache: "no-store" }),
          fetch(`/api/admin/registrations?${params.toString()}`, {
            cache: "no-store",
          }),
        ]);
        if (statsRes.status === 401 || listRes.status === 401) {
          router.replace("/admin/login");
          return;
        }
        if (!statsRes.ok || !listRes.ok) throw new Error("bad response");
        const statsData = (await statsRes.json()) as {
          ok: boolean;
          stats?: StatsPayload;
        };
        const listData = (await listRes.json()) as ListPayload & { ok: boolean };
        if (statsData.ok && statsData.stats) setStats(statsData.stats);
        if (listData.ok) {
          setRows(listData.rows);
          setTotal(listData.total);
        }
        setLastUpdated(new Date());
        setLoadError(null);
      } catch {
        setLoadError(
          "Could not refresh data. Retrying automatically every 10 seconds.",
        );
      } finally {
        if (!silent) setInitialLoading(false);
      }
    },
    [qDebounced, age, city, router],
  );

  useEffect(() => {
    if (auth !== "ready") return;
    void load();
  }, [load, auth]);

  useEffect(() => {
    if (auth !== "ready") return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") void load(true);
    }, POLL_MS);
    return () => window.clearInterval(id);
  }, [load, auth]);

  /* ── city filter options (union of stats + current rows) ───────── */
  const cityOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of stats?.topCities ?? []) {
      if (c.city) map.set(c.city.toLowerCase(), c.city);
    }
    for (const r of rows) {
      if (r.city) map.set(r.city.toLowerCase(), r.city);
    }
    return [...map.entries()]
      .sort((a, b) => a[1].localeCompare(b[1]))
      .map(([value, label]) => ({ value, label }));
  }, [stats, rows]);

  const filtersActive = qDebounced !== "" || age !== "all" || city !== "all";

  /* ── helpers ────────────────────────────────────────────────────── */
  async function downloadFile(url: string, filename: string) {
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      if (!res.ok) throw new Error("download failed");
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);
    } catch {
      toast.error("Download failed. Please try again.");
    }
  }

  async function copyText(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied`);
    } catch {
      toast.error(`Couldn't copy the ${label.toLowerCase()} automatically.`);
    }
  }

  async function logout() {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } catch {
      // cookie will expire on its own; still leave the page
    }
    router.replace("/admin/login");
  }

  /* ── render ─────────────────────────────────────────────────────── */
  if (auth === "checking") {
    return (
      <main className="flex-1 grid place-items-center">
        <Loader2 className="size-6 animate-spin text-amber-600" aria-hidden="true" />
        <span className="sr-only" aria-live="polite">
          Checking your session&hellip;
        </span>
      </main>
    );
  }

  return (
    <main className="flex-1 pb-14">
      {/* ── header ─────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber-500 text-white shadow-sm"
              aria-hidden="true"
            >
              <Users className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-stone-900">
                Youth Club Abbottabad
              </p>
              <p className="truncate text-xs text-muted-foreground">
                Registrations
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="hidden items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 sm:inline-flex"
              title="Auto-refreshes every 10 seconds"
            >
              <span className="relative flex size-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
              Live
              {lastUpdated ? (
                <span className="text-emerald-700/80">
                  &middot; {formatClock(lastUpdated)}
                </span>
              ) : null}
            </span>
            <span className="hidden max-w-45 truncate text-xs text-muted-foreground md:block">
              {adminEmail}
            </span>
            <Button
              variant="outline"
              onClick={() => void logout()}
              className="h-10 rounded-xl"
              aria-label="Log out"
            >
              <LogOut className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto mt-6 w-full max-w-6xl space-y-4 px-4"
      >
        {loadError ? (
          <Alert
            variant="destructive"
            className="rounded-xl border-destructive/30 bg-red-50"
          >
            <AlertTitle>Connection issue</AlertTitle>
            <AlertDescription>{loadError}</AlertDescription>
          </Alert>
        ) : null}

        {/* ── stat cards ───────────────────────────────────────────── */}
        <section
          aria-label="Statistics"
          className="grid grid-cols-2 gap-3 lg:grid-cols-4"
        >
          <StatCard
            icon={Users}
            label="Total Registrations"
            value={stats?.total}
            loading={initialLoading}
          />
          <StatCard
            icon={UserPlus}
            label="Total Participants"
            value={stats?.participants}
            loading={initialLoading}
            sub="Attendees incl. guests"
          />
          <StatCard
            icon={CalendarDays}
            label="Today"
            value={stats?.today}
            loading={initialLoading}
            sub="Pakistan time"
          />
          <Card className="gap-2 rounded-2xl border-border bg-card py-4 shadow-sm">
            <CardContent className="px-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <span className="grid size-8 place-items-center rounded-lg bg-amber-50 text-amber-600">
                  <ChartPie className="size-4" aria-hidden="true" />
                </span>
                <span className="text-xs font-medium">Age Brackets</span>
              </div>
              {initialLoading ? (
                <div className="mt-3 space-y-2.5">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-4/5" />
                  <Skeleton className="h-3 w-3/5" />
                </div>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {AGE_BRACKETS.map((a) => {
                    const count = stats?.byAge[a.value] ?? 0;
                    const pct =
                      stats && stats.total > 0
                        ? Math.round((count / stats.total) * 100)
                        : 0;
                    return (
                      <div key={a.value}>
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-stone-700">
                            {a.label}
                          </span>
                          <span
                            className="tabular-nums text-muted-foreground"
                            aria-label={`${count} registrations, ${pct} percent`}
                          >
                            {count} &middot; {pct}%
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 rounded-full bg-stone-100">
                          <div
                            className="h-full rounded-full bg-amber-500 transition-[width] duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        {/* ── filters ──────────────────────────────────────────────── */}
        <section
          aria-label="Filters"
          className="rounded-2xl border border-border bg-card p-3 shadow-sm sm:p-4"
        >
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search by name or mobile number&hellip;"
                aria-label="Search registrations by name or mobile"
                className="h-11 w-full rounded-xl bg-white pl-9 pr-3 text-[15px]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2 lg:flex lg:w-auto lg:grid-cols-none">
              <Select value={age} onValueChange={setAge}>
                <SelectTrigger
                  aria-label="Filter by age bracket"
                  className="h-11 w-full rounded-xl bg-white lg:w-44"
                >
                  <SelectValue placeholder="All ages" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All ages</SelectItem>
                  {AGE_BRACKETS.map((a) => (
                    <SelectItem key={a.value} value={a.value}>
                      {a.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={city} onValueChange={setCity}>
                <SelectTrigger
                  aria-label="Filter by city"
                  className="h-11 w-full rounded-xl bg-white lg:w-44"
                >
                  <SelectValue placeholder="All cities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All cities</SelectItem>
                  {cityOptions.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                onClick={() =>
                  void downloadFile(
                    "/api/admin/export",
                    `youth-club-registrations-${pkDateStamp()}.csv`,
                  )
                }
                className="col-span-2 h-11 rounded-xl font-medium"
              >
                <Download className="size-4" aria-hidden="true" />
                Export CSV
              </Button>
            </div>
          </div>
        </section>

        {/* ── registrations table ──────────────────────────────────── */}
        <section aria-label="Registrations list">
          <Card className="gap-0 overflow-hidden rounded-2xl border-border bg-card py-0 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5">
              <p className="text-sm text-muted-foreground">
                {initialLoading
                  ? "Loading registrations\u2026"
                  : `${total} ${total === 1 ? "registration" : "registrations"}${filtersActive ? " (filtered)" : ""}`}
              </p>
              <p className="text-xs text-muted-foreground">
                Auto-refreshes every 10s
              </p>
            </div>
            <Separator />

            {/* desktop table */}
            <div className="hidden md:block">
              {initialLoading ? (
                <TableSkeleton />
              ) : rows.length === 0 ? (
                <EmptyState filtered={filtersActive} />
              ) : (
                <div className="scrollbar-slim max-h-[62vh] overflow-y-auto">
                  <Table>
                    <TableHeader className="sticky top-0 z-10 bg-card/95 backdrop-blur">
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="pl-5">Name</TableHead>
                        <TableHead>Mobile</TableHead>
                        <TableHead>City</TableHead>
                        <TableHead>Age</TableHead>
                        <TableHead className="text-center">Attendees</TableHead>
                        <TableHead>Reference</TableHead>
                        <TableHead>Registered</TableHead>
                        <TableHead className="pr-5 text-right">
                          <span className="sr-only">Download</span>
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rows.map((r) => (
                        <TableRow
                          key={r.id}
                          onClick={() => setSelected(r)}
                          className="cursor-pointer"
                          aria-label={`Open details for ${r.fullName}`}
                        >
                          <TableCell className="pl-5 font-medium text-stone-800">
                            {r.fullName}
                          </TableCell>
                          <TableCell className="tabular-nums text-muted-foreground">
                            {r.mobile}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {r.city}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={cn("border", ageBadgeCls[r.ageBracket])}
                            >
                              {ageLabel(r.ageBracket)}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center tabular-nums">
                            {r.attendees}
                          </TableCell>
                          <TableCell>
                            <span className="font-mono text-xs tracking-wide text-stone-600">
                              {r.reference}
                            </span>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {formatPkDateTime(r.createdAt)}
                          </TableCell>
                          <TableCell className="pr-3 text-right">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-9 rounded-lg text-muted-foreground hover:bg-amber-50 hover:text-amber-700"
                              aria-label={`Download record ${r.reference}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                void downloadFile(
                                  `/api/admin/registrations/${r.id}/download`,
                                  `registration-${r.reference}.csv`,
                                );
                              }}
                            >
                              <FileDown className="size-4" aria-hidden="true" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>

            {/* mobile cards */}
            <div className="md:hidden">
              {initialLoading ? (
                <div className="space-y-2 p-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-20 w-full rounded-xl" />
                  ))}
                </div>
              ) : rows.length === 0 ? (
                <EmptyState filtered={filtersActive} />
              ) : (
                <div className="scrollbar-slim max-h-[62vh] space-y-2 overflow-y-auto p-3">
                  {rows.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSelected(r)}
                      className="w-full rounded-xl border border-border bg-white p-3.5 text-left shadow-sm transition-colors hover:border-amber-300"
                      aria-label={`Open details for ${r.fullName}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="min-w-0 truncate text-sm font-semibold text-stone-900">
                          {r.fullName}
                        </p>
                        <Badge
                          variant="outline"
                          className={cn("shrink-0 border", ageBadgeCls[r.ageBracket])}
                        >
                          {ageLabel(r.ageBracket)}
                        </Badge>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span className="tabular-nums">{r.mobile}</span>
                        <span>{r.city}</span>
                        <span className="tabular-nums">
                          {r.attendees} attending
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between">
                        <span className="font-mono text-[11px] tracking-wide text-stone-500">
                          {r.reference}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {formatPkDateTime(r.createdAt)}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </section>
      </motion.div>

      {/* ── detail dialog ───────────────────────────────────────────── */}
      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="scrollbar-slim max-h-[85vh] overflow-y-auto rounded-2xl sm:max-w-md">
          {selected ? (
            <>
              <DialogHeader>
                <DialogTitle className="text-lg text-stone-900">
                  {selected.fullName}
                </DialogTitle>
                <DialogDescription>
                  Registered {formatPkDateTime(selected.createdAt)} (Pakistan
                  time)
                </DialogDescription>
              </DialogHeader>

              <div className="rounded-xl border-2 border-dashed border-amber-400 bg-amber-50/60 px-4 py-3 text-center">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-800">
                  Reference
                </p>
                <p className="mt-1 break-all font-mono text-2xl tracking-[0.14em] text-stone-900">
                  {selected.reference}
                </p>
              </div>

              <dl className="space-y-2.5">
                <DetailRow label="Mobile" value={selected.mobile} />
                <DetailRow label="Email" value={selected.email} />
                <DetailRow
                  label="Age Bracket"
                  value={ageLabel(selected.ageBracket)}
                />
                <DetailRow label="City" value={selected.city} />
                <DetailRow
                  label="Institution / Organization"
                  value={selected.institution}
                />
                <DetailRow label="Attendees (incl. self)" value={selected.attendees} />
                <DetailRow label="Comments / Questions" value={selected.comments} />
              </dl>

              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  variant="outline"
                  className="h-10 flex-1 rounded-xl"
                  onClick={() => void copyText(selected.reference, "Reference")}
                >
                  <Copy className="size-4" aria-hidden="true" />
                  Copy reference
                </Button>
                <Button
                  variant="outline"
                  className="h-10 flex-1 rounded-xl"
                  onClick={() =>
                    void downloadFile(
                      `/api/admin/registrations/${selected.id}/download`,
                      `registration-${selected.reference}.csv`,
                    )
                  }
                >
                  <FileDown className="size-4" aria-hidden="true" />
                  Download CSV
                </Button>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </main>
  );
}

/* ── small building blocks ───────────────────────────────────────── */

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  loading,
}: {
  icon: typeof Users;
  label: string;
  value?: number;
  sub?: string;
  loading?: boolean;
}) {
  return (
    <Card className="gap-2 rounded-2xl border-border bg-card py-4 shadow-sm">
      <CardContent className="px-4">
        <div className="flex items-center gap-2 text-muted-foreground">
          <span className="grid size-8 place-items-center rounded-lg bg-amber-50 text-amber-600">
            <Icon className="size-4" aria-hidden="true" />
          </span>
          <span className="text-xs font-medium">{label}</span>
        </div>
        {loading ? (
          <Skeleton className="mt-2 h-9 w-16" />
        ) : (
          <p className="mt-2 text-2xl font-bold tabular-nums tracking-tight text-stone-900 sm:text-3xl">
            {value ?? "\u2014"}
          </p>
        )}
        {sub ? <p className="text-[11px] text-muted-foreground">{sub}</p> : null}
      </CardContent>
    </Card>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string | number | null;
}) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-border/60 pb-2.5 last:border-0 sm:flex-row sm:items-baseline sm:justify-between">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="whitespace-pre-wrap break-words text-sm font-medium text-stone-800 sm:max-w-[62%] sm:text-right">
        {value == null || value === "" ? "\u2014" : value}
      </dd>
    </div>
  );
}

function EmptyState({ filtered }: { filtered: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
      <span
        className="grid size-12 place-items-center rounded-2xl bg-stone-100 text-stone-400"
        aria-hidden="true"
      >
        <Users className="size-5" />
      </span>
      <p className="text-sm font-medium text-stone-800">
        {filtered
          ? "No registrations match your filters"
          : "No registrations yet"}
      </p>
      <p className="max-w-xs text-xs text-muted-foreground">
        {filtered
          ? "Try a different search term, age bracket, or city."
          : "New submissions from the registration form will appear here automatically."}
      </p>
    </div>
  );
}

function TableSkeleton() {
  return (
    <div className="space-y-3 p-5">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-11 w-full rounded-lg" />
      ))}
    </div>
  );
}
