"use client";

/**
 * Portal — instant self-service report downloads (transcript, fee
 * statement, attendance summary). Fetches the authenticated PDF and
 * triggers a client-side download via object URL.
 */
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, FileText, Loader2, ReceiptText, CalendarCheck } from "lucide-react";

const REPORTS: {
  kind: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    kind: "transcript",
    title: "Academic transcript",
    description: "All published subject results with grades and aggregate — generated fresh from the exam office records.",
    icon: FileText,
  },
  {
    kind: "fee-statement",
    title: "Fee statement",
    description: "Complete challan ledger: amounts due, amounts paid, status and balance — signed by the accounts office.",
    icon: ReceiptText,
  },
  {
    kind: "attendance",
    title: "Attendance summary",
    description: "Course-wise attendance with your eligibility rate against the 75% requirement.",
    icon: CalendarCheck,
  },
];

export function InstantReports() {
  const [busyKind, setBusyKind] = useState<string | null>(null);

  const download = async (kind: string, title: string) => {
    setBusyKind(kind);
    try {
      const res = await fetch(`/api/portal/reports/${kind}`, { cache: "no-store" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error ?? `${title} could not be generated`);
        return;
      }
      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition") ?? "";
      const match = /filename="?([^";]+)"?/.exec(disposition);
      const filename = match?.[1] ?? `${kind}.pdf`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success(`${title} downloaded`);
    } catch {
      toast.error("Network error — please try again");
    } finally {
      setBusyKind(null);
    }
  };

  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-semibold">Instant reports</h2>
        <Badge variant="secondary" className="text-[10px]">PDF · self-service</Badge>
      </div>
      <p className="text-sm text-muted-foreground">
        Generated live from your records — no waiting for the office, no paper forms.
      </p>
      <div className="grid gap-4 md:grid-cols-3">
        {REPORTS.map((r) => {
          const Icon = r.icon;
          const busy = busyKind === r.kind;
          return (
            <div key={r.kind} className="flex flex-col rounded-xl border bg-card p-4">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10">
                  <Icon className="h-4.5 w-4.5 text-primary" aria-hidden />
                </span>
                <h3 className="text-sm font-semibold">{r.title}</h3>
              </div>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-muted-foreground">{r.description}</p>
              <Button
                className="mt-4 w-full"
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={() => void download(r.kind, r.title)}
                aria-label={`Download ${r.title}`}
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                ) : (
                  <Download className="h-4 w-4" aria-hidden />
                )}
                {busy ? "Generating…" : "Download PDF"}
              </Button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
