"use client";

/**
 * Leave approvals — Principal reviews LeaveApplication rows.
 * The model carries status fields (pending | approved | rejected) plus
 * reviewedBy / reviewedAt, so approve/reject actions are enabled via
 * PATCH /api/principal/leaves/[id]. Decisions are audit-logged server-side.
 */

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, FileCheck2, Loader2, RefreshCw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/portal-format";
import { cn } from "@/lib/utils";

type Leave = {
  id: string;
  applicantName: string;
  applicantType: string;
  applicantId: string | null;
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
};

type StatusFilter = "ALL" | "pending" | "approved" | "rejected";

const STATUS_META: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending", className: "border-[#4A463F] bg-transparent text-[#E8D9A8]" },
  approved: { label: "Approved", className: "border-[#2E4A2E] bg-[#1B2D1B] text-[#7BC89B]" },
  rejected: { label: "Rejected", className: "border-[#5A2323] bg-[#2A1212] text-[#E08A8A]" },
};

function daysBetween(startISO: string, endISO: string): number {
  const start = new Date(startISO).getTime();
  const end = new Date(endISO).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 1;
  return Math.floor((end - start) / (24 * 60 * 60 * 1000)) + 1;
}

export function LeaveApprovals() {
  const { toast } = useToast();
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({ pending: 0, approved: 0, rejected: 0, total: 0 });
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("pending");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setRefreshing(true);
      try {
        const params = new URLSearchParams();
        if (statusFilter !== "ALL") params.set("status", statusFilter);
        const res = await fetch(`/api/principal/leaves?${params.toString()}`, { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to load leave applications");
        setLeaves(data.leaves as Leave[]);
        setCounts(data.counts ?? {});
        setError(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load leave applications");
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

  const decide = async (leave: Leave, decision: "approved" | "rejected") => {
    setBusyId(`${decision}-${leave.id}`);
    try {
      const res = await fetch(`/api/principal/leaves/${leave.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: decision }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Decision failed");
      setLeaves((rows) => rows.map((r) => (r.id === leave.id ? (data.leave as Leave) : r)));
      toast({
        title: decision === "approved" ? "Leave approved" : "Leave rejected",
        description: `${leave.applicantName} · ${leave.leaveType} · ${formatDate(leave.startDate)} → ${formatDate(leave.endDate)}`,
      });
      await load(true);
    } catch (e) {
      toast({
        title: "Decision failed",
        description: e instanceof Error ? e.message : "Unexpected error",
        variant: "destructive",
      });
    } finally {
      setBusyId(null);
    }
  };

  const statusTabs: { value: StatusFilter; label: string }[] = [
    { value: "pending", label: "Pending" },
    { value: "approved", label: "Approved" },
    { value: "rejected", label: "Rejected" },
    { value: "ALL", label: "All" },
  ];

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <section className="cms-frame-elevated cms-gold-line-top p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="cms-eyebrow">Principal&apos;s Office</p>
            <h2 className="cms-display-tight mt-2 text-2xl text-[#F8F6F0] sm:text-3xl">Leave Approvals</h2>
            <p className="mt-1.5 text-sm text-[#9A958C]">
              {counts.pending ?? 0} pending · {counts.approved ?? 0} approved · {counts.rejected ?? 0} rejected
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

        <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Filter leave applications by status">
          {statusTabs.map((tab) => {
            const active = statusFilter === tab.value;
            const count = tab.value === "ALL" ? (counts.total ?? 0) : (counts[tab.value] ?? 0);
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
      </section>

      {/* Table */}
      <section className="cms-frame p-4 sm:p-6" aria-label="Leave applications">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-[#9A958C]">
            <Loader2 className="mr-2 size-5 animate-spin text-[#B8941F]" aria-hidden />
            Loading leave applications…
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
        ) : leaves.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#232323] p-12 text-center">
            <FileCheck2 className="mx-auto size-8 text-[#4A463F]" aria-hidden />
            <p className="mt-3 text-sm text-[#9A958C]">
              {statusFilter === "pending"
                ? "Nothing awaiting your review — all caught up."
                : "No leave applications match this filter."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-[#232323] hover:bg-transparent">
                  <TableHead className="text-[#6E6A63]">Applicant</TableHead>
                  <TableHead className="text-[#6E6A63]">Type</TableHead>
                  <TableHead className="text-[#6E6A63]">Duration</TableHead>
                  <TableHead className="text-[#6E6A63]">Reason</TableHead>
                  <TableHead className="text-[#6E6A63]">Status</TableHead>
                  <TableHead className="text-right text-[#6E6A63]">Decision</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leaves.map((leave) => (
                  <TableRow key={leave.id} className="border-[#1F1F1F] text-[#F8F6F0] hover:bg-white/[0.02]">
                    <TableCell>
                      <p className="font-semibold">{leave.applicantName}</p>
                      <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#6E6A63]">
                        {leave.applicantType}
                        {leave.reviewedBy && <span className="ml-2 normal-case tracking-normal text-[#9A958C]">by {leave.reviewedBy}</span>}
                      </p>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="border-[#232323] font-mono text-[9px] uppercase tracking-[0.14em] text-[#B5B0A6]">
                        {leave.leaveType}
                      </Badge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-sm text-[#B5B0A6]">
                      {formatDate(leave.startDate)} → {formatDate(leave.endDate)}
                      <span className="ml-1.5 font-mono text-[10px] text-[#6E6A63]">{daysBetween(leave.startDate, leave.endDate)}d</span>
                    </TableCell>
                    <TableCell className="max-w-[280px]">
                      <p title={leave.reason} className="truncate text-sm text-[#B5B0A6]">{leave.reason}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn("font-mono text-[9px] uppercase tracking-[0.14em]", STATUS_META[leave.status]?.className)}>
                        {STATUS_META[leave.status]?.label ?? leave.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {leave.status === "pending" ? (
                        <div className="flex justify-end gap-2">
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => void decide(leave, "approved")}
                            disabled={busyId !== null}
                            className="min-h-9 border-[#2E4A2E] bg-[#1B2D1B] text-[#7BC89B] hover:bg-[#243524]"
                          >
                            {busyId === `approved-${leave.id}` ? (
                              <Loader2 className="size-4 animate-spin" aria-hidden />
                            ) : (
                              <CheckCircle2 className="size-4" aria-hidden />
                            )}
                            Approve
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => void decide(leave, "rejected")}
                            disabled={busyId !== null}
                            className="min-h-9 border-[#5A2323] bg-[#2A1212] text-[#E08A8A] hover:bg-[#381717]"
                          >
                            {busyId === `rejected-${leave.id}` ? (
                              <Loader2 className="size-4 animate-spin" aria-hidden />
                            ) : (
                              <XCircle className="size-4" aria-hidden />
                            )}
                            Reject
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs text-[#6E6A63]">
                          {leave.reviewedAt ? formatDate(leave.reviewedAt) : "—"}
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
    </div>
  );
}
