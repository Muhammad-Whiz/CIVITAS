"use client";

/**
 * Marks verification manager — faculty-entered ExamRecord rows arrive as
 * DRAFT. The Exam Controller verifies (DRAFT → VERIFIED), rejects with
 * remarks (→ REJECTED, teacher is notified) and publishes (VERIFIED →
 * PUBLISHED, visible to students). Rows are grouped by course + subject
 * with bulk verify / publish / reject per group.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  ChevronDown,
  FileX2,
  Inbox,
  Loader2,
  RefreshCw,
  Search,
  Send,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/portal-format";
import { cn } from "@/lib/utils";

type MarkRecord = {
  id: string;
  studentId: string | null;
  title: string;
  subject: string;
  totalMarks: number;
  obtainedMarks: number;
  grade: string;
  semester: number | null;
  examDate: string;
  courseId: string | null;
  section: string | null;
  status: string;
  enteredBy: string | null;
  publishedAt: string | null;
  remarks: string | null;
  studentName: string | null;
  studentRollNo: string | null;
  studentProgramName: string | null;
  studentSection: string | null;
  courseCode: string | null;
  courseTitle: string | null;
  courseSemester: number | null;
};

type StatusFilter = "ALL" | "DRAFT" | "VERIFIED" | "PUBLISHED" | "REJECTED";

type MarkGroup = {
  key: string;
  courseLabel: string;
  subject: string;
  semester: number | null;
  section: string | null;
  records: MarkRecord[];
};

const STATUS_META: Record<string, { label: string; className: string }> = {
  DRAFT: { label: "Draft", className: "border-[#4A463F] bg-transparent text-[#B5B0A6]" },
  VERIFIED: { label: "Verified", className: "border-[#2E4A2E] bg-[#1B2D1B] text-[#7BC89B]" },
  PUBLISHED: { label: "Published", className: "border-[#1F3A4A] bg-[#12222B] text-[#9FB6CC]" },
  REJECTED: { label: "Rejected", className: "border-[#5A2323] bg-[#2A1212] text-[#E08A8A]" },
};

function gradeTone(grade: string): string {
  const g = grade.trim().toUpperCase();
  if (g.startsWith("A")) return "text-[#7BC89B]";
  if (g.startsWith("B")) return "text-[#E8D9A8]";
  if (g.startsWith("C")) return "text-[#9FB6CC]";
  return "text-[#E08A8A]";
}

function groupRecords(records: MarkRecord[]): MarkGroup[] {
  const map = new Map<string, MarkGroup>();
  for (const r of records) {
    const key = `${r.courseId ?? "no-course"}::${r.subject}`;
    let group = map.get(key);
    if (!group) {
      group = {
        key,
        courseLabel: r.courseCode ? `${r.courseCode} — ${r.courseTitle ?? ""}`.trim() : r.subject,
        subject: r.subject,
        semester: r.courseSemester ?? r.semester,
        section: r.section ?? r.studentSection ?? null,
        records: [],
      };
      map.set(key, group);
    }
    group.records.push(r);
  }
  return [...map.values()].sort((a, b) => b.records.length - a.records.length);
}

export function MarksManager() {
  const { toast } = useToast();
  const [records, setRecords] = useState<MarkRecord[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({ DRAFT: 0, VERIFIED: 0, PUBLISHED: 0, REJECTED: 0 });
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // action state: per-row busy marker + reject dialog context
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [rejectContext, setRejectContext] = useState<{ ids: string[]; label: string } | null>(null);
  const [rejectRemarks, setRejectRemarks] = useState("");
  const [rejectError, setRejectError] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setRefreshing(true);
      try {
        const params = new URLSearchParams();
        if (statusFilter !== "ALL") params.set("status", statusFilter);
        const res = await fetch(`/api/exam-controller/marks?${params.toString()}`, { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to load marks");
        setRecords(data.records as MarkRecord[]);
        setCounts(data.counts ?? {});
        setError(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load marks");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [statusFilter],
  );

  useEffect(() => {
    setLoading(true);
    void load();
  }, [load]);

  const search = q.trim().toLowerCase();
  const filtered = useMemo(() => {
    if (!search) return records;
    return records.filter((r) => {
      const hay = `${r.studentName ?? ""} ${r.studentRollNo ?? ""} ${r.subject} ${r.title} ${r.courseCode ?? ""} ${r.courseTitle ?? ""}`.toLowerCase();
      return hay.includes(search);
    });
  }, [records, search]);

  const groups = useMemo(() => groupRecords(filtered), [filtered]);

  const runAction = async (action: "VERIFY" | "PUBLISH", ids: string[], label: string) => {
    setBusyKey(`${action}-${label}`);
    try {
      const res = await fetch("/api/exam-controller/marks/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ids }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Action failed");
      const skippedNote = data.skipped?.length ? ` · ${data.skipped.length} skipped` : "";
      toast({
        title:
          action === "VERIFY"
            ? `${data.updated} record(s) verified`
            : `${data.updated} record(s) published`,
        description: `${label}${skippedNote}`,
      });
      await load(true);
    } catch (e) {
      toast({
        title: "Action failed",
        description: e instanceof Error ? e.message : "Unexpected error",
        variant: "destructive",
      });
    } finally {
      setBusyKey(null);
    }
  };

  const openReject = (ids: string[], label: string) => {
    setRejectContext({ ids, label });
    setRejectRemarks("");
    setRejectError(null);
  };

  const confirmReject = async () => {
    if (!rejectContext) return;
    const remarks = rejectRemarks.trim();
    if (remarks.length < 3) {
      setRejectError("Remarks are required (at least 3 characters) so the teacher knows what to fix.");
      return;
    }
    setRejecting(true);
    try {
      const res = await fetch("/api/exam-controller/marks/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "REJECT", ids: rejectContext.ids, remarks }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Reject failed");
      toast({
        title: `${data.updated} record(s) rejected`,
        description: `${rejectContext.label}${data.notified ? ` · ${data.notified} teacher notification(s) sent` : ""}`,
      });
      setRejectContext(null);
      await load(true);
    } catch (e) {
      toast({
        title: "Reject failed",
        description: e instanceof Error ? e.message : "Unexpected error",
        variant: "destructive",
      });
    } finally {
      setRejecting(false);
    }
  };

  const toggleGroup = (key: string) => {
    setExpanded((state) => ({ ...state, [key]: state[key] === undefined ? false : !state[key] }));
  };

  const statusTabs: { value: StatusFilter; label: string }[] = [
    { value: "ALL", label: "All" },
    { value: "DRAFT", label: "Draft" },
    { value: "VERIFIED", label: "Verified" },
    { value: "PUBLISHED", label: "Published" },
    { value: "REJECTED", label: "Rejected" },
  ];

  const smallBtn =
    "inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8941F]";

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <section className="cms-frame-elevated cms-gold-line-top p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="cms-eyebrow">Verification Pipeline</p>
            <h2 className="cms-display-tight mt-2 text-2xl text-[#F8F6F0] sm:text-3xl">Marks Verification</h2>
            <p className="mt-1.5 text-sm text-[#9A958C]">
              Faculty entries arrive as drafts. Verify, reject with remarks, or publish to students.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => void load()}
            disabled={refreshing}
            className="min-h-11 border-[#232323] bg-[#141414] text-[#F8F6F0] hover:bg-[#1C1C1C] hover:text-[#F8F6F0]"
          >
            <RefreshCw className={cn("size-4 text-[#B8941F]", refreshing && "animate-spin")} aria-hidden />
            Refresh
          </Button>
        </div>

        {/* Status tabs */}
        <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Filter marks by status">
          {statusTabs.map((tab) => {
            const count = tab.value === "ALL" ? records.length : (counts[tab.value] ?? 0);
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(tab.value)}
                className={cn(
                  "inline-flex min-h-10 items-center gap-2 rounded-xl border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8941F]",
                  active
                    ? "border-[#B8941F]/60 bg-[#1A1606] text-[#E8D9A8]"
                    : "border-[#232323] bg-[#141414] text-[#B5B0A6] hover:border-[#B8941F]/40 hover:text-[#F8F6F0]"
                )}
              >
                {tab.label}
                <span className={cn("rounded-full px-1.5 py-0.5 font-mono text-[10px]", active ? "bg-[#B8941F]/20 text-[#E8D9A8]" : "bg-white/[0.06] text-[#9A958C]")}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative mt-4">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#6E6A63]" aria-hidden />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search student, roll no, subject or course…"
            aria-label="Search marks"
            className="min-h-11 border-[#232323] pl-9 text-[#F8F6F0] placeholder:text-[#6E6A63]"
          />
        </div>
      </section>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-[#9A958C]">
          <Loader2 className="mr-2 size-5 animate-spin text-[#B8941F]" aria-hidden />
          Loading marks…
        </div>
      ) : error ? (
        <div className="rounded-xl border border-[#B33030]/40 bg-[#B33030]/10 p-6 text-center text-sm text-[#E08A8A]">
          {error}
          <div className="mt-3">
            <Button type="button" variant="outline" onClick={() => void load()} className="min-h-10 border-[#B33030]/50 text-[#E08A8A] hover:bg-[#B33030]/10 hover:text-[#E08A8A]">
              Try again
            </Button>
          </div>
        </div>
      ) : groups.length === 0 ? (
        <div className="cms-frame rounded-2xl p-12 text-center">
          <Inbox className="mx-auto size-8 text-[#4A463F]" aria-hidden />
          <p className="mt-3 text-sm text-[#9A958C]">
            {records.length === 0 ? "No marks entries in the pipeline yet." : "No entries match your search."}
          </p>
          <p className="mt-1 text-xs text-[#6E6A63]">
            {records.length === 0
              ? "Once faculty enter marks from the teacher portal, they appear here as drafts."
              : "Try a different search term or clear the status filter."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {groups.map((group) => {
            const draftCount = group.records.filter((r) => r.status === "DRAFT").length;
            const verifiedCount = group.records.filter((r) => r.status === "VERIFIED").length;
            const actionable = group.records.filter((r) => r.status === "DRAFT" || r.status === "VERIFIED");
            const isOpen = expanded[group.key] === undefined ? true : expanded[group.key];
            const groupBusy = busyKey !== null;

            return (
              <section key={group.key} className="cms-frame cms-fade-up overflow-hidden">
                {/* Group header */}
                <div className="border-b border-[#1F1F1F] p-4 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="cms-display truncate text-lg text-[#F8F6F0]">{group.courseLabel}</h3>
                        {group.semester !== null && (
                          <Badge variant="outline" className="border-[#232323] font-mono text-[9px] uppercase tracking-[0.14em] text-[#B5B0A6]">
                            Sem {group.semester}
                          </Badge>
                        )}
                        {group.section && (
                          <Badge variant="outline" className="border-[#232323] font-mono text-[9px] uppercase tracking-[0.14em] text-[#B5B0A6]">
                            Sec {group.section}
                          </Badge>
                        )}
                      </div>
                      <p className="mt-1.5 text-xs text-[#9A958C]">
                        {group.records.length} entr{group.records.length === 1 ? "y" : "ies"}
                        {draftCount > 0 && <span className="text-[#E8D9A8]"> · {draftCount} draft{draftCount === 1 ? "" : "s"}</span>}
                        {verifiedCount > 0 && <span className="text-[#7BC89B]"> · {verifiedCount} verified</span>}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {draftCount > 0 && (
                        <button
                          type="button"
                          onClick={() => void runAction("VERIFY", group.records.filter((r) => r.status === "DRAFT").map((r) => r.id), group.courseLabel)}
                          disabled={groupBusy}
                          className={cn(smallBtn, "border-[#2E4A2E] bg-[#1B2D1B] text-[#7BC89B] hover:bg-[#243524]")}
                        >
                          {busyKey === `VERIFY-${group.courseLabel}` ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : <BadgeCheck className="size-3.5" aria-hidden />}
                          Verify {draftCount}
                        </button>
                      )}
                      {verifiedCount > 0 && (
                        <button
                          type="button"
                          onClick={() => void runAction("PUBLISH", group.records.filter((r) => r.status === "VERIFIED").map((r) => r.id), group.courseLabel)}
                          disabled={groupBusy}
                          className={cn(smallBtn, "border-[#1F3A4A] bg-[#12222B] text-[#9FB6CC] hover:bg-[#1A2E3A]")}
                        >
                          {busyKey === `PUBLISH-${group.courseLabel}` ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : <Send className="size-3.5" aria-hidden />}
                          Publish {verifiedCount}
                        </button>
                      )}
                      {actionable.length > 0 && (
                        <button
                          type="button"
                          onClick={() => openReject(actionable.map((r) => r.id), group.courseLabel)}
                          disabled={groupBusy}
                          className={cn(smallBtn, "border-[#5A2323] bg-[#2A1212] text-[#E08A8A] hover:bg-[#381717]")}
                        >
                          <XCircle className="size-3.5" aria-hidden />
                          Reject…
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleGroup(group.key)}
                        aria-expanded={isOpen}
                        aria-label={isOpen ? "Collapse group" : "Expand group"}
                        className="grid size-9 place-items-center rounded-lg border border-[#232323] text-[#B5B0A6] transition-colors hover:border-[#B8941F]/50 hover:text-[#E8D9A8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8941F]"
                      >
                        <ChevronDown className={cn("size-4 transition-transform", !isOpen && "-rotate-90")} aria-hidden />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Rows */}
                {isOpen && (
                  <div className="max-h-96 overflow-y-auto">
                    <ul className="divide-y divide-[#1F1F1F]">
                      {group.records.map((r) => (
                        <li key={r.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-[#F8F6F0]">
                              {r.studentName ?? "Unlinked record"}
                              {r.studentRollNo && <span className="ml-2 font-mono text-[10px] text-[#6E6A63]">{r.studentRollNo}</span>}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-[#9A958C]">
                              {r.title} · {formatDate(r.examDate)}
                              {r.remarks && <span className="text-[#E08A8A]"> · “{r.remarks}”</span>}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="whitespace-nowrap font-mono text-xs text-[#B5B0A6]">
                              {r.obtainedMarks}/{r.totalMarks}
                            </span>
                            <span className={cn("w-8 text-center font-mono text-sm font-bold", gradeTone(r.grade))}>{r.grade}</span>
                            <Badge variant="outline" className={cn("font-mono text-[9px] uppercase tracking-[0.14em]", STATUS_META[r.status]?.className)}>
                              {STATUS_META[r.status]?.label ?? r.status}
                            </Badge>

                            <div className="flex gap-1.5">
                              {r.status === "DRAFT" && (
                                <button
                                  type="button"
                                  onClick={() => void runAction("VERIFY", [r.id], r.subject)}
                                  disabled={busyKey !== null}
                                  aria-label={`Verify marks for ${r.studentName ?? "record"}`}
                                  title="Verify"
                                  className={cn(smallBtn, "border-[#2E4A2E] bg-[#1B2D1B] px-2 text-[#7BC89B] hover:bg-[#243524]")}
                                >
                                  <BadgeCheck className="size-3.5" aria-hidden />
                                </button>
                              )}
                              {r.status === "VERIFIED" && (
                                <button
                                  type="button"
                                  onClick={() => void runAction("PUBLISH", [r.id], r.subject)}
                                  disabled={busyKey !== null}
                                  aria-label={`Publish marks for ${r.studentName ?? "record"}`}
                                  title="Publish to students"
                                  className={cn(smallBtn, "border-[#1F3A4A] bg-[#12222B] px-2 text-[#9FB6CC] hover:bg-[#1A2E3A]")}
                                >
                                  <Send className="size-3.5" aria-hidden />
                                </button>
                              )}
                              {(r.status === "DRAFT" || r.status === "VERIFIED") && (
                                <button
                                  type="button"
                                  onClick={() => openReject([r.id], `${r.subject} — ${r.studentName ?? r.title}`)}
                                  disabled={busyKey !== null}
                                  aria-label={`Reject marks for ${r.studentName ?? "record"}`}
                                  title="Reject with remarks"
                                  className={cn(smallBtn, "border-[#5A2323] bg-[#2A1212] px-2 text-[#E08A8A] hover:bg-[#381717]")}
                                >
                                  <XCircle className="size-3.5" aria-hidden />
                                </button>
                              )}
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Reject dialog */}
      <Dialog
        open={!!rejectContext}
        onOpenChange={(open) => {
          if (!open && !rejecting) setRejectContext(null);
        }}
      >
        <DialogContent className="border-[#232323] bg-[#121212] text-[#F8F6F0] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="cms-display flex items-center gap-2 text-xl">
              <FileX2 className="size-5 text-[#E08A8A]" aria-hidden />
              Reject marks entry
            </DialogTitle>
            <DialogDescription className="text-[#9A958C]">
              {rejectContext?.label} — {rejectContext?.ids.length} record(s). The entering
              teacher will be notified with your remarks.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-1.5 py-2">
            <Label htmlFor="reject-remarks" className="text-[#B5B0A6]">Remarks (required)</Label>
            <Textarea
              id="reject-remarks"
              value={rejectRemarks}
              onChange={(e) => {
                setRejectRemarks(e.target.value);
                setRejectError(null);
              }}
              rows={4}
              placeholder="e.g. Obtained marks exceed total marks for 6 students — recheck the sheet and resubmit."
              className="border-[#232323] text-[#F8F6F0] placeholder:text-[#6E6A63]"
              aria-invalid={!!rejectError}
            />
            {rejectError && <p className="text-xs text-[#E08A8A]">{rejectError}</p>}
          </div>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setRejectContext(null)}
              disabled={rejecting}
              className="min-h-11 border-[#232323] bg-transparent text-[#B5B0A6] hover:bg-[#1C1C1C] hover:text-[#F8F6F0]"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => void confirmReject()}
              disabled={rejecting}
              className="min-h-11 bg-[#B33030] font-semibold text-[#F8F6F0] hover:bg-[#8F2626]"
            >
              {rejecting && <Loader2 className="size-4 animate-spin" aria-hidden />}
              Reject {rejectContext?.ids.length ?? 0} record(s)
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
