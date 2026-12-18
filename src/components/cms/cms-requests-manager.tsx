"use client";

/**
 * Student Requests — CMS review manager (spec §5.7)
 * Reviewers approve / reject / return requests; students get notifications.
 * A request never mutates official enrollment by itself.
 */
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Inbox, Search, RefreshCw } from "lucide-react";

const TYPE_LABELS: Record<string, string> = {
  SUBJECT_SELECTION: "Subject Selection",
  SUBJECT_CHANGE: "Subject Change",
  COURSE_ENROLLMENT: "Course Enrollment",
  SUBJECT_WITHDRAWAL: "Subject Withdrawal",
  SECTION_CHANGE: "Section Change",
  SEMESTER: "Semester-related",
  RECORD_CORRECTION: "Record Correction",
  TRANSCRIPT: "Transcript",
  RESULT: "Result-related",
  EXAMINATION: "Examination",
  FEE: "Fee-related",
  DOCUMENT: "Document",
  GENERAL: "General",
};

const STATUS_STYLES: Record<string, string> = {
  Submitted: "bg-muted text-muted-foreground",
  "Under Review": "bg-amber-500/15 text-amber-700",
  "Additional Information Required": "bg-orange-500/15 text-orange-700",
  Approved: "bg-emerald-500/15 text-emerald-700",
  Rejected: "bg-red-500/15 text-red-700",
  Completed: "bg-sky-600/15 text-sky-700",
};

const STATUSES = ["Submitted", "Under Review", "Additional Information Required", "Approved", "Rejected", "Completed"];

type RequestRow = {
  id: string; referenceNo: string; studentName: string; rollNo: string | null;
  programName: string | null; semester: number | null; requestType: string;
  subjectCodes: string | null; subject: string | null; reason: string; status: string;
  reviewerNote: string | null; reviewedBy: string | null; reviewedAt: string | null; createdAt: string;
};


/** Defensive PKT formatter — handles both Date objects (server render) and strings (API). */
function formatPKT(value: string | Date | null | undefined): string {
  if (!value) return "";
  try {
    const d = value instanceof Date ? value : new Date(String(value).includes("T") || String(value).includes("Z") ? String(value) : String(value).replace(" ", "T") + "Z");
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleString("en-PK", { timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "short" });
  } catch {
    return String(value);
  }
}

export function CmsRequestsManager({ initialRequests }: { initialRequests: RequestRow[] }) {
  const [requests, setRequests] = useState<RequestRow[]>(initialRequests);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [reviewing, setReviewing] = useState<RequestRow | null>(null);
  const [newStatus, setNewStatus] = useState<string>("Under Review");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    const res = await fetch("/api/admin/requests", { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setRequests(d.requests ?? []);
    }
  }, []);

  const filtered = requests.filter((r) => {
    if (statusFilter !== "all" && r.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return [r.referenceNo, r.studentName, r.rollNo, r.reason]
      .some((f) => (f ?? "").toLowerCase().includes(q));
  });

  const openReview = (r: RequestRow) => {
    setReviewing(r);
    setNewStatus(r.status === "Submitted" ? "Under Review" : r.status);
    setNote("");
  };

  const submitReview = async () => {
    if (!reviewing) return;
    setBusy(true);
    const res = await fetch("/api/admin/requests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: reviewing.id, status: newStatus, reviewerNote: note || null }),
    });
    setBusy(false);
    if (res.ok) {
      toast.success(`${reviewing.referenceNo} → ${newStatus}. Student notified.`);
      setReviewing(null);
      await refresh();
    } else {
      const d = await res.json().catch(() => ({}));
      toast.error(d.error ?? "Review failed");
    }
  };

  const pending = requests.filter((r) => r.status === "Submitted" || r.status === "Under Review").length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference, student, roll no, reason…" className="pl-9" aria-label="Search requests" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-56" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Badge variant={pending > 0 ? "default" : "secondary"}>{pending} pending</Badge>
        <Button variant="outline" size="icon" onClick={refresh} aria-label="Refresh">
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
          <Inbox className="mx-auto mb-2 h-8 w-8 opacity-40" aria-hidden />
          No requests match. Student requests from the portal will appear here.
        </div>
      ) : (
        <ScrollArea className="h-[600px] rounded-xl border">
          <div className="space-y-3 p-4">
            {filtered.map((r) => (
              <div key={r.id} className="rounded-lg border bg-card p-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-medium">{r.referenceNo}</code>
                    <Badge variant="outline" className="text-[11px]">{TYPE_LABELS[r.requestType] ?? r.requestType}</Badge>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${STATUS_STYLES[r.status] ?? "bg-muted"}`}>
                      {r.status}
                    </span>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => openReview(r)}>Review</Button>
                </div>
                <div className="mb-1.5 text-sm">
                  <strong>{r.studentName}</strong>
                  {r.rollNo && <span className="text-muted-foreground"> · {r.rollNo}</span>}
                  {r.programName && <span className="text-muted-foreground"> · {r.programName}{r.semester ? ` · Sem ${r.semester}` : ""}</span>}
                </div>
                {(r.subjectCodes || r.subject) && (
                  <p className="text-xs text-muted-foreground">Subjects: {r.subjectCodes ?? r.subject}</p>
                )}
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{r.reason}</p>
                {r.reviewerNote && (
                  <p className="mt-2 rounded-md bg-muted px-2.5 py-1.5 text-xs">
                    <strong>Previous note ({r.reviewedBy}):</strong> {r.reviewerNote}
                  </p>
                )}
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  {formatPKT(r.createdAt)} PKT
                </p>
              </div>
            ))}
          </div>
        </ScrollArea>
      )}

      <Dialog open={!!reviewing} onOpenChange={(o) => !o && setReviewing(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Review {reviewing?.referenceNo}</DialogTitle>
            <DialogDescription>
              Set the outcome. The student receives an in-app notification with your note.
            </DialogDescription>
          </DialogHeader>
          {reviewing && (
            <div className="grid gap-4 py-2">
              <div className="rounded-lg bg-muted p-3 text-sm">
                <p><strong>{reviewing.studentName}</strong> {reviewing.rollNo ? `(${reviewing.rollNo})` : ""}</p>
                {reviewing.subjectCodes && <p className="text-xs text-muted-foreground">Subjects: {reviewing.subjectCodes}</p>}
                <p className="mt-1.5 whitespace-pre-wrap text-xs">{reviewing.reason}</p>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="rv-status">Decision</Label>
                <Select value={newStatus} onValueChange={setNewStatus}>
                  <SelectTrigger id="rv-status" aria-label="Decision">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="rv-note">Reviewer note (visible to student)</Label>
                <Textarea id="rv-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000}
                  placeholder="e.g. Approved — meet the registrar on Monday with your challan." />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewing(null)}>Cancel</Button>
            <Button onClick={submitReview} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : "Save decision"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
