"use client";

/**
 * Student register (read-only) - searchable list with a detail sheet
 * showing fee records summary and issued documents.
 */
import { useMemo, useState } from "react";
import { BadgeCheck, FileText, GraduationCap, Search, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AdminDate, EmptyState, formatPKR } from "@/components/admin/ui-bits";
import { FadeIn } from "@/components/admin/motion-bits";
import { cn } from "@/lib/utils";

type FeeRecord = {
  id: string;
  challanNo: string;
  title: string;
  semester: number | null;
  amountDue: number;
  amountPaid: number;
  dueDate: string | Date | null;
  status: string;
  paidAt: string | Date | null;
};

type Document = {
  id: string;
  title: string;
  category: string;
  isDownloadable: boolean;
  note: string | null;
  issuedAt: string | Date;
};

export type AdminStudent = {
  id: string;
  rollNo: string;
  programSlug: string;
  programName: string;
  semester: number;
  section: string;
  status: string;
  cnic: string | null;
  phone: string | null;
  guardianName: string | null;
  admissionDate: string | Date;
  user: { name: string; email: string; isActive: boolean };
  feeRecords: FeeRecord[];
  documents: Document[];
};

const STUDENT_STATUS_STYLE: Record<string, string> = {
  ACTIVE: "border-green-600/30 bg-green-100 text-green-800 dark:border-green-400/30 dark:bg-green-950 dark:text-green-300",
  FROZEN: "border-yellow-500/40 bg-yellow-100 text-yellow-800 dark:border-yellow-400/30 dark:bg-yellow-950 dark:text-yellow-300",
  GRADUATED: "border-pine bg-pine text-white",
  DROPPED: "border-red-600/30 bg-red-100 text-red-800 dark:border-red-400/30 dark:bg-red-950 dark:text-red-300",
};

const FEE_STATUS_STYLE: Record<string, string> = {
  PAID: "border-green-600/30 bg-green-100 text-green-800 dark:border-green-400/30 dark:bg-green-950 dark:text-green-300",
  PARTIAL: "border-yellow-500/40 bg-yellow-100 text-yellow-800 dark:border-yellow-400/30 dark:bg-yellow-950 dark:text-yellow-300",
  PENDING: "border-border bg-secondary text-secondary-foreground",
  OVERDUE: "border-red-600/30 bg-red-100 text-red-800 dark:border-red-400/30 dark:bg-red-950 dark:text-red-300",
};

export function StudentsTable({ students }: { students: AdminStudent[] }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<AdminStudent | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) =>
      `${s.user.name} ${s.rollNo} ${s.programName} ${s.section} ${s.user.email}`.toLowerCase().includes(q)
    );
  }, [students, query]);

  function feeSummary(s: AdminStudent) {
    const due = s.feeRecords.reduce((acc, f) => acc + f.amountDue, 0);
    const paid = s.feeRecords.reduce((acc, f) => acc + f.amountPaid, 0);
    return { due, paid, outstanding: Math.max(due - paid, 0) };
  }

  return (
    <div className="space-y-5">
      <FadeIn>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono-label text-muted-foreground">Registrar · Read-only register</p>
            <h2 className="display-tight mt-1 text-2xl sm:text-3xl">Students</h2>
          </div>
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, roll no, programme…"
              aria-label="Search students"
              className="h-9 rounded-full pl-9"
            />
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={0.05}>
        <Card className="rounded-2xl py-0">
          <CardContent className="p-0">
            {filtered.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={<GraduationCap />}
                  title={query ? "No students match your search" : "No students on the register yet"}
                  description={
                    query
                      ? "Try a different name, roll number or programme."
                      : "Enrolled students appear here with their fee and document records."
                  }
                />
              </div>
            ) : (
              <div className="max-h-[600px] overflow-auto rounded-2xl">
                <Table>
                  <TableHeader className="sticky top-0 z-10 bg-card shadow-[0_1px_0_0_var(--border)]">
                    <TableRow>
                      <TableHead className="pl-5">Roll No</TableHead>
                      <TableHead>Student</TableHead>
                      <TableHead className="hidden md:table-cell">Programme</TableHead>
                      <TableHead className="hidden sm:table-cell">Semester</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="hidden lg:table-cell">Joined</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((s) => {
                      const { outstanding } = feeSummary(s);
                      return (
                        <TableRow
                          key={s.id}
                          onClick={() => setSelected(s)}
                          className="cursor-pointer transition-colors hover:bg-muted/50"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setSelected(s);
                            }
                          }}
                          aria-label={`Open student record ${s.rollNo}`}
                        >
                          <TableCell className="pl-5 font-mono text-xs text-muted-foreground">{s.rollNo}</TableCell>
                          <TableCell>
                            <span className="font-medium">{s.user.name}</span>
                            <span className="block text-xs text-muted-foreground">{s.user.email}</span>
                          </TableCell>
                          <TableCell className="hidden max-w-[220px] truncate md:table-cell">{s.programName}</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <span className="tabular-nums">Sem {s.semester}</span>
                            <span className="text-muted-foreground"> · {s.section}</span>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={cn(STUDENT_STATUS_STYLE[s.status] ?? STUDENT_STATUS_STYLE.PENDING)}>
                              {s.status}
                            </Badge>
                            {outstanding > 0 ? (
                              <span className="ml-1.5 inline-flex items-center gap-1 align-middle text-[11px] text-muted-foreground">
                                <Wallet className="size-3" />
                                {formatPKR(outstanding)} due
                              </span>
                            ) : null}
                          </TableCell>
                          <TableCell className="hidden lg:table-cell">
                            <AdminDate date={s.admissionDate} />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </FadeIn>

      {/* Detail sheet */}
      <Sheet open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent className="w-full overflow-y-auto rounded-none sm:max-w-lg sm:rounded-l-2xl">
          {selected ? (
            <>
              <SheetHeader className="space-y-1 text-left">
                <div className="flex flex-wrap items-center gap-2 pr-8">
                  <SheetTitle className="font-display text-lg">{selected.user.name}</SheetTitle>
                  <Badge variant="outline" className={cn(STUDENT_STATUS_STYLE[selected.status] ?? "")}>
                    {selected.status}
                  </Badge>
                </div>
                <SheetDescription className="font-mono text-xs">
                  {selected.rollNo} · {selected.programName}
                </SheetDescription>
              </SheetHeader>

              <div className="mt-5 space-y-6 pb-8">
                <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl border bg-muted/30 p-4 text-sm">
                  <div>
                    <dt className="font-mono-label text-muted-foreground">Email</dt>
                    <dd className="mt-0.5 break-all">{selected.user.email}</dd>
                  </div>
                  <div>
                    <dt className="font-mono-label text-muted-foreground">Phone</dt>
                    <dd className="mt-0.5">{selected.phone ?? "-"}</dd>
                  </div>
                  <div>
                    <dt className="font-mono-label text-muted-foreground">Semester / Section</dt>
                    <dd className="mt-0.5">
                      Sem {selected.semester} · {selected.section}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono-label text-muted-foreground">Guardian</dt>
                    <dd className="mt-0.5">{selected.guardianName ?? "-"}</dd>
                  </div>
                  <div>
                    <dt className="font-mono-label text-muted-foreground">CNIC</dt>
                    <dd className="mt-0.5">{selected.cnic ?? "-"}</dd>
                  </div>
                  <div>
                    <dt className="font-mono-label text-muted-foreground">Admission date</dt>
                    <dd className="mt-0.5">
                      <AdminDate date={selected.admissionDate} />
                    </dd>
                  </div>
                </dl>

                {/* Fee summary */}
                <section aria-label="Fee records">
                  <div className="flex items-center justify-between">
                    <p className="font-mono-label text-muted-foreground">Fee records</p>
                    {(() => {
                      const { due, paid, outstanding } = feeSummary(selected);
                      return (
                        <p className="text-xs text-muted-foreground">
                          {formatPKR(due)} billed · {formatPKR(paid)} paid ·{" "}
                          <span className={outstanding > 0 ? "font-semibold text-foreground" : ""}>
                            {formatPKR(outstanding)} outstanding
                          </span>
                        </p>
                      );
                    })()}
                  </div>
                  {selected.feeRecords.length === 0 ? (
                    <p className="mt-3 rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
                      No fee records issued yet.
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-2">
                      {selected.feeRecords.map((f) => (
                        <li key={f.id} className="rounded-xl border p-3.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-medium leading-snug">{f.title}</p>
                            <Badge variant="outline" className={cn("font-mono-label", FEE_STATUS_STYLE[f.status] ?? FEE_STATUS_STYLE.PENDING)}>
                              {f.status}
                            </Badge>
                          </div>
                          <p className="mt-1 font-mono text-[11px] text-muted-foreground">{f.challanNo}</p>
                          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
                            <span>
                              Due {formatPKR(f.amountDue)} · Paid {formatPKR(f.amountPaid)}
                            </span>
                            {f.dueDate ? <span>Due date <AdminDate date={f.dueDate} /></span> : null}
                            {f.paidAt ? <span>Paid <AdminDate date={f.paidAt} /></span> : null}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <Separator />

                {/* Documents */}
                <section aria-label="Documents">
                  <p className="font-mono-label text-muted-foreground">Documents</p>
                  {selected.documents.length === 0 ? (
                    <p className="mt-3 rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
                      No documents issued yet.
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-2">
                      {selected.documents.map((d) => (
                        <li key={d.id} className="flex items-start gap-3 rounded-xl border p-3.5">
                          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-pine/5 text-pine dark:bg-pine/40 dark:text-parchment">
                            <FileText className="size-4" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="flex flex-wrap items-center gap-1.5 text-sm font-medium leading-snug">
                              {d.title}
                              {d.isDownloadable ? (
                                <Badge variant="outline" className="border-gold/40 bg-gold-soft font-mono-label text-amber-900 dark:text-amber-200">
                                  <BadgeCheck className="size-3" /> Downloadable
                                </Badge>
                              ) : null}
                            </p>
                            {d.note ? <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{d.note}</p> : null}
                            <p className="mt-1 text-[11px] text-muted-foreground">
                              {d.category.replace(/_/g, " ")} · issued <AdminDate date={d.issuedAt} />
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}
