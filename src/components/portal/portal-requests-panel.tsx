"use client";

/**
 * Student Requests (spec §5.7) — submit academic/administrative requests and
 * track their review status. References like REQ-2026-12345 stay visible forever.
 */
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, SendHorizonal, Inbox } from "lucide-react";

const TYPE_LABELS: Record<string, string> = {
  SUBJECT_SELECTION: "Subject Selection",
  SUBJECT_CHANGE: "Subject Change",
  COURSE_ENROLLMENT: "Course Enrollment",
  SUBJECT_WITHDRAWAL: "Subject Withdrawal",
  SECTION_CHANGE: "Section Change",
  SEMESTER: "Semester-related",
  RECORD_CORRECTION: "Academic Record Correction",
  TRANSCRIPT: "Transcript Request",
  RESULT: "Result-related",
  EXAMINATION: "Examination-related",
  FEE: "Fee-related",
  DOCUMENT: "Document Request",
  GENERAL: "General Administrative",
};

const STATUS_STYLES: Record<string, string> = {
  Submitted: "bg-muted text-muted-foreground",
  "Under Review": "bg-amber-500/15 text-amber-700",
  "Additional Information Required": "bg-orange-500/15 text-orange-700",
  Approved: "bg-emerald-500/15 text-emerald-700",
  Rejected: "bg-red-500/15 text-red-700",
  Completed: "bg-sky-600/15 text-sky-700",
};

type RequestRow = {
  id: string; referenceNo: string; requestType: string; subject: string | null;
  subjectCodes: string | null; reason: string; status: string;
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

export function PortalRequestsPanel({
  student,
}: {
  student: { rollNo: string; programName: string; semester: number | null };
}) {
  const [requests, setRequests] = useState<RequestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [requestType, setRequestType] = useState<string>("GENERAL");
  const [subjectCodes, setSubjectCodes] = useState("");
  const [reason, setReason] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/portal/requests", { cache: "no-store" });
      if (res.ok) {
        const d = await res.json();
        setRequests(d.requests ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const subjectRequired = requestType === "SUBJECT_SELECTION" || requestType === "SUBJECT_CHANGE" || requestType === "COURSE_ENROLLMENT" || requestType === "SUBJECT_WITHDRAWAL";

  const submit = async () => {
    setSubmitting(true);
    const res = await fetch("/api/portal/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requestType,
        subjectCodes: subjectRequired && subjectCodes.trim() ? subjectCodes.trim() : null,
        subject: subjectRequired ? null : null,
        reason: reason.trim(),
      }),
    });
    setSubmitting(false);
    const d = await res.json().catch(() => ({}));
    if (res.ok) {
      toast.success(`Request submitted — reference ${d.referenceNo}`);
      setSubjectCodes("");
      setReason("");
      await load();
    } else {
      toast.error(d.error ?? "Submission failed");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
      {/* Submit form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Submit a request</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="req-type">Request type</Label>
            <Select value={requestType} onValueChange={setRequestType}>
              <SelectTrigger id="req-type" aria-label="Request type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                {Object.entries(TYPE_LABELS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {subjectRequired && (
            <div className="grid gap-2">
              <Label htmlFor="req-codes">
                Course code(s) <span className="text-muted-foreground">(e.g. NUR-101, comma separated)</span>
              </Label>
              <Input
                id="req-codes" value={subjectCodes} onChange={(e) => setSubjectCodes(e.target.value)}
                placeholder="NUR-101, NUR-205"
              />
              <p className="text-xs text-muted-foreground">
                Eligibility is verified against your program&apos;s offered subjects before submission.
              </p>
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="req-reason">Details / reason</Label>
            <Textarea
              id="req-reason" rows={5} value={reason} onChange={(e) => setReason(e.target.value)}
              placeholder="Explain your request clearly for the reviewing department…"
              maxLength={2000}
            />
          </div>

          <Button onClick={submit} disabled={submitting || reason.trim().length < 10} className="w-full">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <SendHorizonal className="h-4 w-4" aria-hidden />}
            Submit request
          </Button>
          <p className="text-xs text-muted-foreground">
            A request does not change your official enrollment until the required approval is completed.
            You will receive a notification when the status changes.
          </p>
        </CardContent>
      </Card>

      {/* Track list */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Inbox className="h-4 w-4" aria-hidden /> My requests
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-hidden />
            </div>
          ) : requests.length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
              No requests yet. Submit one using the form — track its status here.
            </div>
          ) : (
            <ScrollArea className="max-h-[520px]">
              <div className="space-y-3 pr-3">
                {requests.map((r) => (
                  <div key={r.id} className="rounded-lg border p-3.5">
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-medium">{r.referenceNo}</code>
                        <Badge variant="outline" className="text-[11px]">{TYPE_LABELS[r.requestType] ?? r.requestType}</Badge>
                      </div>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${STATUS_STYLES[r.status] ?? "bg-muted"}`}>
                        {r.status}
                      </span>
                    </div>
                    {(r.subjectCodes || r.subject) && (
                      <p className="mb-1 text-xs text-muted-foreground">
                        Subjects: {r.subjectCodes ?? r.subject}
                      </p>
                    )}
                    <p className="text-sm leading-relaxed">{r.reason}</p>
                    {r.reviewerNote && (
                      <p className="mt-2 rounded-md bg-muted px-2.5 py-1.5 text-xs">
                        <strong>Reviewer note:</strong> {r.reviewerNote}
                      </p>
                    )}
                    <p className="mt-1.5 text-[11px] text-muted-foreground">
                      Submitted {formatPKT(r.createdAt)}
                      {r.reviewedAt && ` · Reviewed ${r.reviewedBy ?? ""}`}
                    </p>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
