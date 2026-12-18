"use client";

/**
 * Portal section components - shared by the dashboard tabs and the
 * dedicated sub-pages so both surfaces always render identical, honest data.
 *
 * Data arrives pre-serialised from src/lib/portal-data.ts (ISO date strings).
 * Every empty state is intentional and premium - never a raw "no data".
 */
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  Building2,
  CalendarClock,
  CalendarDays,
  Download,
  FileText,
  GraduationCap,
  Info,
  KeyRound,
  Landmark,
  Megaphone,
  Pin,
  Receipt,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatDateShort, formatPKR, programmeSemesters } from "@/lib/portal-format";
import type { PortalAnnouncement, PortalDocument, PortalEnrollment, PortalFee, PortalVoucher, StudentDashboardData } from "@/lib/portal-data";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Motion helper - respects prefers-reduced-motion                     */
/* ------------------------------------------------------------------ */

function useFadeUp() {
  const reduce = useReducedMotion();
  return (delay = 0) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] as const },
  });
}

/* ------------------------------------------------------------------ */
/* Primitives                                                          */
/* ------------------------------------------------------------------ */

export function EmptyState({
  icon: Icon,
  title,
  children,
  className,
}: {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-12 text-center",
        className
      )}
    >
      <span className="grid size-12 place-items-center rounded-2xl border border-border bg-background text-gold shadow-sm">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <p className="font-display text-[16px] font-semibold tracking-tight text-foreground">{title}</p>
      <p className="max-w-sm text-[13.5px] leading-relaxed text-muted-foreground">{children}</p>
    </div>
  );
}

export function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  tone = "default",
  delay = 0,
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  icon: LucideIcon;
  tone?: "default" | "gold" | "success";
  delay?: number;
}) {
  const fadeUp = useFadeUp();
  return (
    <motion.div {...fadeUp(delay)}>
      <div className="group h-full rounded-2xl border border-border bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-[0_16px_40px_rgba(0,0,0,0.08)]">
        <div className="flex items-start justify-between gap-3">
          <p className="font-mono-label text-[10px] text-muted-foreground">{label}</p>
          <span
            className={cn(
              "grid size-9 shrink-0 place-items-center rounded-xl border transition-colors",
              tone === "gold"
                ? "border-gold/30 bg-gold/10 text-gold"
                : tone === "success"
                  ? "border-emerald-600/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  : "border-border bg-muted text-foreground"
            )}
          >
            <Icon className="h-4 w-4" aria-hidden />
          </span>
        </div>
        <div className="mt-3 font-display text-[22px] font-bold leading-tight tracking-tight text-foreground sm:text-[24px]">
          {value}
        </div>
        {sub ? <div className="mt-1.5 text-[12.5px] leading-snug text-muted-foreground">{sub}</div> : null}
      </div>
    </motion.div>
  );
}

export function FeeStatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    PAID: "border-emerald-600/25 bg-emerald-500/10 text-emerald-700 dark:border-emerald-500/25 dark:text-emerald-400",
    PARTIAL: "border-gold/40 bg-gold/15 text-amber-700 dark:text-gold",
    PENDING: "border-border bg-muted text-muted-foreground",
    OVERDUE: "border-destructive/30 bg-destructive/10 text-destructive",
  };
  return (
    <Badge variant="outline" className={cn("rounded-full px-2.5 font-mono-label text-[9px]", map[status] ?? map.PENDING)}>
      {status}
    </Badge>
  );
}

const DOC_CATEGORY_LABELS: Record<string, string> = {
  ADMISSION_LETTER: "Admission Letter",
  FEE_CHALLAN: "Fee Challan",
  ENROLLMENT_CERT: "Enrollment Certificate",
  STUDENT_CARD: "Student ID Card",
  TRANSCRIPT: "Transcript",
  RESULT_CARD: "Result Card",
  CERTIFICATE: "Certificate",
  NOTICE: "Notice",
};

export function DocCategoryBadge({ category }: { category: string }) {
  return (
    <Badge variant="outline" className="rounded-full border-border bg-muted font-mono-label text-[9px] text-muted-foreground">
      {DOC_CATEGORY_LABELS[category] ?? category.replaceAll("_", " ")}
    </Badge>
  );
}

function AnnouncementCategoryBadge({ category }: { category: string }) {
  return (
    <Badge variant="outline" className="rounded-full border-gold/35 bg-gold/10 font-mono-label text-[9px] text-amber-700 dark:text-gold">
      {category}
    </Badge>
  );
}

function SectionShell({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex flex-col gap-4", className)}>{children}</div>;
}

/* ------------------------------------------------------------------ */
/* 8-semester journey timeline (no fabricated course names)            */
/* ------------------------------------------------------------------ */

export function JourneyTimeline({ programSlug, current }: { programSlug: string; current: number }) {
  const total = programmeSemesters(programSlug);
  const items = Array.from({ length: total }, (_, i) => i + 1);

  return (
    <SectionShell>
      <div className="flex items-center gap-2">
        <GraduationCap className="h-4 w-4 text-gold" aria-hidden />
        <h3 className="font-display text-[16px] font-semibold tracking-tight text-foreground">
          {total}-semester journey
        </h3>
      </div>
      <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Programme semester journey">
        {items.map((sem) => {
          const done = sem < current;
          const now = sem === current;
          return (
            <li
              key={sem}
              className={cn(
                "relative flex flex-col gap-2 rounded-2xl border p-4 transition-colors",
                now
                  ? "border-gold/60 bg-gold/10 shadow-[inset_0_1px_0_0_color-mix(in_srgb,var(--gold)_35%,transparent)]"
                  : done
                    ? "border-border bg-muted/50"
                    : "border-dashed border-border bg-transparent"
              )}
              aria-current={now ? "step" : undefined}
            >
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    "grid size-8 place-items-center rounded-full font-display text-[13px] font-bold",
                    now
                      ? "bg-gold text-ink"
                      : done
                        ? "bg-foreground text-background"
                        : "border border-border text-muted-foreground"
                  )}
                >
                  {done ? <BadgeCheck className="h-4 w-4" aria-hidden /> : sem}
                </span>
                {now && <span className="font-mono-label text-[9px] text-gold">Current</span>}
                {done && !now && <span className="font-mono-label text-[9px] text-muted-foreground">Done</span>}
              </div>
              <span className={cn("text-[13px] font-medium", now ? "text-foreground" : "text-muted-foreground")}>
                Semester {sem}
              </span>
            </li>
          );
        })}
      </ol>
    </SectionShell>
  );
}

/* ------------------------------------------------------------------ */
/* Courses                                                             */
/* ------------------------------------------------------------------ */

export function CoursesSection({
  enrollments,
  programSlug,
  semester,
}: {
  enrollments: PortalEnrollment[];
  programSlug: string;
  semester: number;
}) {
  const fadeUp = useFadeUp();

  return (
    <SectionShell>
      {enrollments.length === 0 ? (
        <EmptyState icon={BookOpen} title="Semester curriculum is published by your department">
          Enrolled courses appear here once your department publishes the semester curriculum through the academic
          office. Nothing is fabricated in the meantime - your registered credits will show the moment they exist.
        </EmptyState>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {enrollments.map((enrollment, i) => (
            <motion.li key={enrollment.id} {...fadeUp(i * 0.05)}>
              <div className="h-full rounded-2xl border border-border bg-card p-5 shadow-sm transition-all duration-300 hover:border-gold/50">
                <div className="flex items-start justify-between gap-3">
                  <span className="font-mono-label text-[10px] text-gold">{enrollment.course.code}</span>
                  <Badge
                    variant="outline"
                    className={cn(
                      "rounded-full font-mono-label text-[9px]",
                      enrollment.status === "ACTIVE"
                        ? "border-emerald-600/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                        : "border-border bg-muted text-muted-foreground"
                    )}
                  >
                    {enrollment.status}
                  </Badge>
                </div>
                <h4 className="mt-2 font-display text-[16px] font-semibold leading-snug tracking-tight text-foreground">
                  {enrollment.course.title}
                </h4>
                <p className="mt-1.5 text-[12.5px] text-muted-foreground">
                  {enrollment.course.instructorName ?? "Instructor to be announced"} ·{" "}
                  {enrollment.course.creditHours} credit {enrollment.course.creditHours === 1 ? "hour" : "hours"}
                </p>
                <div className="mt-4 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[11.5px] text-muted-foreground">
                    <span className="font-mono-label text-[9px]">Progress</span>
                    <span className="font-semibold tabular-nums text-foreground">{enrollment.progress}%</span>
                  </div>
                  <Progress value={enrollment.progress} aria-label={`Progress in ${enrollment.course.title}`} className="h-1.5" />
                </div>
              </div>
            </motion.li>
          ))}
        </ul>
      )}

      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <JourneyTimeline programSlug={programSlug} current={semester} />
      </div>
    </SectionShell>
  );
}

/* ------------------------------------------------------------------ */
/* Documents                                                           */
/* ------------------------------------------------------------------ */

function DocumentAction({ doc }: { doc: PortalDocument }) {
  if (doc.isDownloadable && doc.fileUrl) {
    return (
      <a
        href={doc.fileUrl}
        download
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border px-4 text-[13px] font-semibold text-foreground transition-all duration-300 hover:border-gold hover:text-gold focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring md:min-h-9"
        aria-label={`Download ${doc.title}`}
      >
        <Download className="h-3.5 w-3.5" aria-hidden />
        Download
      </a>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground" title="Issued in person at the Registrar Office">
      <Building2 className="h-3.5 w-3.5 text-gold" aria-hidden />
      Available at Registrar Office
    </span>
  );
}

export function DocumentsSection({ documents }: { documents: PortalDocument[] }) {
  const fadeUp = useFadeUp();

  if (documents.length === 0) {
    return (
      <EmptyState icon={FileText} title="No documents on file yet">
        Admission letters, enrollment certificates and result cards issued by the institute will be listed here.
      </EmptyState>
    );
  }

  return (
    <SectionShell>
      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-sm md:block">
        <Table>
          <caption className="sr-only">Documents issued to you by the institute</caption>
          <TableHeader>
            <TableRow className="bg-muted/60 hover:bg-muted/60">
              <TableHead className="font-mono-label text-[10px]">Title</TableHead>
              <TableHead className="font-mono-label text-[10px]">Category</TableHead>
              <TableHead className="font-mono-label text-[10px]">Issued</TableHead>
              <TableHead className="font-mono-label text-[10px]">Note</TableHead>
              <TableHead className="text-right font-mono-label text-[10px]">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {documents.map((doc) => (
              <TableRow key={doc.id}>
                <TableCell className="font-medium text-foreground">{doc.title}</TableCell>
                <TableCell>
                  <DocCategoryBadge category={doc.category} />
                </TableCell>
                <TableCell className="whitespace-nowrap tabular-nums text-muted-foreground">{formatDate(doc.issuedAt)}</TableCell>
                <TableCell className="max-w-[280px] truncate text-[12.5px] text-muted-foreground" title={doc.note ?? undefined}>
                  {doc.note ?? "-"}
                </TableCell>
                <TableCell className="text-right">
                  <DocumentAction doc={doc} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile stacked cards */}
      <ul className="flex flex-col gap-3 md:hidden">
        {documents.map((doc, i) => (
          <motion.li key={doc.id} {...fadeUp(i * 0.04)}>
            <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <h4 className="font-display text-[15px] font-semibold leading-snug tracking-tight text-foreground">{doc.title}</h4>
                <DocCategoryBadge category={doc.category} />
              </div>
              <dl className="grid grid-cols-2 gap-2 text-[12.5px]">
                <div>
                  <dt className="font-mono-label text-[9px] text-muted-foreground">Issued</dt>
                  <dd className="mt-0.5 tabular-nums text-foreground">{formatDate(doc.issuedAt)}</dd>
                </div>
                <div>
                  <dt className="font-mono-label text-[9px] text-muted-foreground">Note</dt>
                  <dd className="mt-0.5 text-muted-foreground">{doc.note ?? "-"}</dd>
                </div>
              </dl>
              <DocumentAction doc={doc} />
            </div>
          </motion.li>
        ))}
      </ul>

      <p className="text-[12.5px] text-muted-foreground">
        Certified physical copies are issued at the Registrar Office, Block A - bring your student ID card.
      </p>
    </SectionShell>
  );
}

/* ------------------------------------------------------------------ */
/* Fees                                                                */
/* ------------------------------------------------------------------ */

/**
 * Per-row voucher action - a gold pill "Download Voucher" button when
 * the fee is unsettled (call-to-action), otherwise a quiet outline
 * "View voucher" link. Returns `null` when there is no voucher linked
 * to the fee record so the cell stays honest.
 */
function VoucherAction({ voucher, feeStatus }: { voucher: PortalVoucher | undefined; feeStatus: string }) {
  if (!voucher) return null;

  const settled = voucher.status === "PAID" || feeStatus === "PAID";
  const href = `/portal/fees/voucher/${encodeURIComponent(voucher.voucherNo)}`;

  if (settled) {
    return (
      <Link
        href={href}
        className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-[12px] font-semibold text-foreground transition-all duration-300 hover:border-gold hover:text-gold focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={`View voucher ${voucher.voucherNo}`}
      >
        <Receipt className="h-3.5 w-3.5" aria-hidden />
        View voucher
      </Link>
    );
  }
  return (
    <Link
      href={href}
      className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-gold px-3.5 text-[12px] font-semibold text-ink shadow-sm transition-all duration-300 hover:brightness-105 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
      aria-label={`Download voucher ${voucher.voucherNo}`}
    >
      <Download className="h-3.5 w-3.5" aria-hidden />
      Download voucher
    </Link>
  );
}

export function FeesSection({
  fees,
  outstanding,
  vouchersByFeeId,
}: {
  fees: PortalFee[];
  outstanding: number;
  vouchersByFeeId?: Record<string, PortalVoucher>;
}) {
  const fadeUp = useFadeUp();

  if (fees.length === 0) {
    return (
      <EmptyState icon={Receipt} title="No fee records yet">
        Your fee ledger will list challans as soon as the Accounts Office issues them against your roll number.
      </EmptyState>
    );
  }

  return (
    <SectionShell>
      {/* Summary */}
      <motion.div {...fadeUp()} className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="font-mono-label text-[10px] text-muted-foreground">Outstanding balance</p>
          <p
            className={cn(
              "mt-2 font-display text-[26px] font-bold tracking-tight sm:text-[30px]",
              outstanding === 0 ? "text-emerald-700 dark:text-emerald-400" : "text-foreground"
            )}
          >
            {outstanding === 0 ? "Cleared" : formatPKR(outstanding)}
          </p>
          {outstanding === 0 ? (
            <p className="mt-1 text-[12.5px] text-muted-foreground">All issued challans are fully settled. Thank you.</p>
          ) : (
            <p className="mt-1 text-[12.5px] text-muted-foreground">Across all unpaid challans in your ledger below.</p>
          )}
        </div>
        <div className="flex items-center gap-2.5 rounded-xl border border-gold/30 bg-gold/10 px-4 py-3 text-[12.5px] leading-snug text-muted-foreground sm:max-w-xs">
          <Landmark className="h-4 w-4 shrink-0 text-gold" aria-hidden />
          Challan forms are issued at the <span className="font-medium text-foreground">&nbsp;Accounts Office&nbsp;</span> - this ledger reflects institute records.
        </div>
      </motion.div>

      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-sm md:block">
        <Table>
          <caption className="sr-only">Fee ledger - challans issued to you</caption>
          <TableHeader>
            <TableRow className="bg-muted/60 hover:bg-muted/60">
              <TableHead className="font-mono-label text-[10px]">Challan No</TableHead>
              <TableHead className="font-mono-label text-[10px]">Title</TableHead>
              <TableHead className="font-mono-label text-[10px]">Semester</TableHead>
              <TableHead className="text-right font-mono-label text-[10px]">Due</TableHead>
              <TableHead className="text-right font-mono-label text-[10px]">Paid</TableHead>
              <TableHead className="font-mono-label text-[10px]">Status</TableHead>
              <TableHead className="text-right font-mono-label text-[10px]">Due date</TableHead>
              <TableHead className="text-right font-mono-label text-[10px]">Voucher</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {fees.map((fee) => {
              const voucher = vouchersByFeeId?.[fee.id];
              return (
                <TableRow key={fee.id}>
                  <TableCell className="whitespace-nowrap font-mono-label text-[10px] text-muted-foreground">{fee.challanNo}</TableCell>
                  <TableCell className="font-medium text-foreground">{fee.title}</TableCell>
                  <TableCell className="tabular-nums text-muted-foreground">{fee.semester ?? "-"}</TableCell>
                  <TableCell className="text-right tabular-nums text-foreground">{formatPKR(fee.amountDue)}</TableCell>
                  <TableCell className="text-right tabular-nums text-muted-foreground">{formatPKR(fee.amountPaid)}</TableCell>
                  <TableCell>
                    <FeeStatusBadge status={fee.status} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-right tabular-nums text-muted-foreground">{formatDate(fee.dueDate)}</TableCell>
                  <TableCell className="text-right">
                    {voucher ? (
                      <VoucherAction voucher={voucher} feeStatus={fee.status} />
                    ) : (
                      <span className="font-mono-label text-[9px] text-muted-foreground/70">-</span>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Mobile stacked cards */}
      <ul className="flex flex-col gap-3 md:hidden">
        {fees.map((fee, i) => {
          const voucher = vouchersByFeeId?.[fee.id];
          return (
            <motion.li key={fee.id} {...fadeUp(i * 0.04)}>
              <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono-label text-[9px] text-muted-foreground">{fee.challanNo}</p>
                    <h4 className="mt-1 font-display text-[15px] font-semibold leading-snug tracking-tight text-foreground">
                      {fee.title}
                    </h4>
                  </div>
                  <FeeStatusBadge status={fee.status} />
                </div>
                <dl className="grid grid-cols-3 gap-2 text-[12.5px]">
                  <div>
                    <dt className="font-mono-label text-[9px] text-muted-foreground">Due</dt>
                    <dd className="mt-0.5 tabular-nums text-foreground">{formatPKR(fee.amountDue)}</dd>
                  </div>
                  <div>
                    <dt className="font-mono-label text-[9px] text-muted-foreground">Paid</dt>
                    <dd className="mt-0.5 tabular-nums text-muted-foreground">{formatPKR(fee.amountPaid)}</dd>
                  </div>
                  <div>
                    <dt className="font-mono-label text-[9px] text-muted-foreground">Deadline</dt>
                    <dd className="mt-0.5 tabular-nums text-foreground">{formatDate(fee.dueDate)}</dd>
                  </div>
                </dl>
                {voucher && <VoucherAction voucher={voucher} feeStatus={fee.status} />}
              </div>
            </motion.li>
          );
        })}
      </ul>
    </SectionShell>
  );
}

/* ------------------------------------------------------------------ */
/* Announcements                                                       */
/* ------------------------------------------------------------------ */

export function AnnouncementsSection({ announcements, compact = false }: { announcements: PortalAnnouncement[]; compact?: boolean }) {
  const fadeUp = useFadeUp();

  if (announcements.length === 0) {
    return (
      <EmptyState icon={Megaphone} title="No announcements yet">
        Notices from the administration and your department will appear here the moment they are published.
      </EmptyState>
    );
  }

  const list = compact ? announcements.slice(0, 3) : announcements;

  return (
    <SectionShell>
      <ul className={cn("flex flex-col gap-3", !compact && "max-h-[560px] overflow-y-auto pr-1")}>
        {list.map((a, i) => (
          <motion.li key={a.id} {...fadeUp(i * 0.04)}>
            <article className="flex flex-col gap-2.5 rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-gold/40">
              <div className="flex flex-wrap items-center gap-2">
                {a.isPinned && (
                  <span className="inline-flex items-center gap-1 font-mono-label text-[9px] text-gold">
                    <Pin className="h-3 w-3" aria-hidden />
                    Pinned
                  </span>
                )}
                <AnnouncementCategoryBadge category={a.category} />
                <time dateTime={a.publishedAt} className="ml-auto text-[11.5px] tabular-nums text-muted-foreground">
                  {formatDate(a.publishedAt)}
                </time>
              </div>
              <h4 className="font-display text-[16px] font-semibold leading-snug tracking-tight text-foreground">{a.title}</h4>
              <p className={cn("text-[13.5px] leading-relaxed text-muted-foreground", compact && "line-clamp-2")}>{a.body}</p>
            </article>
          </motion.li>
        ))}
      </ul>
      {compact && announcements.length > 3 && (
        <Link
          href="/portal/announcements"
          className="group inline-flex min-h-11 items-center gap-1.5 self-start text-[13px] font-semibold text-foreground transition-colors hover:text-gold"
        >
          View all announcements
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
        </Link>
      )}
    </SectionShell>
  );
}

/* ------------------------------------------------------------------ */
/* Calendar - honest key dates (fee deadlines + KMU exam note)         */
/* ------------------------------------------------------------------ */

export function CalendarSection({ fees }: { fees: PortalFee[] }) {
  const fadeUp = useFadeUp();
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

  const dated = fees
    .filter((f) => f.dueDate)
    .map((f) => ({ fee: f, date: f.dueDate as string }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return (
    <SectionShell>
      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-gold" aria-hidden />
          <h3 className="font-display text-[16px] font-semibold tracking-tight text-foreground">Key dates</h3>
        </div>

        {dated.length === 0 ? (
          <p className="mt-4 text-[13.5px] text-muted-foreground">
            No dated records in your ledger yet - fee deadlines appear here once challans are issued.
          </p>
        ) : (
          <ol className="mt-5 flex flex-col gap-3">
            {dated.map(({ fee, date }, i) => {
              const chip = formatDateShort(date);
              const past = new Date(date).getTime() < today;
              const settled = fee.status === "PAID";
              return (
                <motion.li
                  key={fee.id}
                  {...fadeUp(i * 0.04)}
                  className="flex items-center gap-4 rounded-2xl border border-border bg-background/60 p-4"
                >
                  <span
                    className={cn(
                      "grid size-12 shrink-0 place-items-center rounded-xl border text-center leading-none",
                      past ? "border-border bg-muted text-muted-foreground" : "border-gold/40 bg-gold/10 text-foreground"
                    )}
                    aria-hidden
                  >
                    <span className="flex flex-col items-center">
                      <span className="font-display text-[15px] font-bold">{chip?.day}</span>
                      <span className="font-mono-label text-[8px]">{chip?.month}</span>
                    </span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-medium text-foreground">Fee deadline - {fee.title}</p>
                    <p className="mt-0.5 font-mono-label text-[9px] text-muted-foreground">
                      {chip?.month} {chip?.year} · {fee.challanNo}
                    </p>
                  </div>
                  <span className="shrink-0">
                    {settled ? (
                      <Badge variant="outline" className="rounded-full border-emerald-600/25 bg-emerald-500/10 font-mono-label text-[9px] text-emerald-700 dark:text-emerald-400">
                        Settled
                      </Badge>
                    ) : past ? (
                      <Badge variant="outline" className="rounded-full border-destructive/30 bg-destructive/10 font-mono-label text-[9px] text-destructive">
                        Overdue
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="rounded-full border-gold/40 bg-gold/10 font-mono-label text-[9px] text-amber-700 dark:text-gold">
                        Upcoming
                      </Badge>
                    )}
                  </span>
                </motion.li>
              );
            })}
          </ol>
        )}
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-dashed border-border bg-muted/40 p-5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
        <p className="text-[13.5px] leading-relaxed text-muted-foreground">
          KMU examinations are scheduled by the university - dates are announced by the examination department toward
          semester end and will be reflected here only after official notification.
        </p>
      </div>
    </SectionShell>
  );
}

/* ------------------------------------------------------------------ */
/* Overview                                                            */
/* ------------------------------------------------------------------ */

const QUICK_LINKS = [
  { title: "My Courses", href: "/portal/courses", icon: BookOpen },
  { title: "Documents", href: "/portal/documents", icon: FileText },
  { title: "Fees", href: "/portal/fees", icon: Receipt },
  { title: "Announcements", href: "/portal/announcements", icon: Megaphone },
  { title: "Calendar", href: "/portal/calendar", icon: CalendarClock },
  { title: "Profile", href: "/portal/profile", icon: UserRound },
  { title: "Change Password", href: "/portal/change-password", icon: KeyRound },
] as const;

export function QuickLinksGrid() {
  const fadeUp = useFadeUp();
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {QUICK_LINKS.map((link, i) => (
        <motion.div key={link.href} {...fadeUp(i * 0.04)}>
          <Link
            href={link.href}
            className="group flex min-h-11 flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-[0_12px_32px_rgba(0,0,0,0.08)] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="grid size-9 place-items-center rounded-xl border border-border bg-muted text-foreground transition-colors group-hover:border-gold/40 group-hover:bg-gold/10 group-hover:text-gold">
              <link.icon className="h-4 w-4" aria-hidden />
            </span>
            <span className="flex items-center justify-between gap-2">
              <span className="text-[13.5px] font-semibold text-foreground">{link.title}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold" aria-hidden />
            </span>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}

export function OverviewSection({ data }: { data: StudentDashboardData }) {
  const fadeUp = useFadeUp();

  // Next deadlines = every unsettled challan, earliest due date first.
  const upcoming = data.fees
    .filter((f) => f.status !== "PAID" && f.dueDate)
    .sort((a, b) => (a.dueDate as string).localeCompare(b.dueDate as string))
    .slice(0, 4);

  return (
    <SectionShell>
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Upcoming deadlines */}
        <motion.section {...fadeUp(0)} aria-labelledby="overview-deadlines" className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-gold" aria-hidden />
            <h3 id="overview-deadlines" className="font-display text-[16px] font-semibold tracking-tight text-foreground">
              Next deadlines
            </h3>
          </div>
          <div className="mt-4">
            {upcoming.length === 0 ? (
              <EmptyState icon={CalendarClock} title="No upcoming deadlines">
                When the Accounts Office issues a challan with a due date, it will appear right here.
              </EmptyState>
            ) : (
              <ul className="flex flex-col gap-3">
                {upcoming.map((fee) => {
                  const chip = formatDateShort(fee.dueDate);
                  return (
                    <li key={fee.id} className="flex items-center gap-4 rounded-xl border border-border bg-background/60 p-3.5">
                      <span className="grid size-11 shrink-0 place-items-center rounded-lg border border-gold/40 bg-gold/10 text-center leading-none" aria-hidden>
                        <span className="flex flex-col items-center">
                          <span className="font-display text-[14px] font-bold">{chip?.day}</span>
                          <span className="font-mono-label text-[8px]">{chip?.month}</span>
                        </span>
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13.5px] font-medium text-foreground">{fee.title}</p>
                        <p className="mt-0.5 font-mono-label text-[9px] text-muted-foreground">{fee.challanNo}</p>
                      </div>
                      <span className="shrink-0 text-right">
                        <span className="block text-[13.5px] font-semibold tabular-nums text-foreground">
                          {formatPKR(Math.max(0, fee.amountDue - fee.amountPaid))}
                        </span>
                        <span className="font-mono-label text-[8px] text-muted-foreground">outstanding</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </motion.section>

        {/* Pinned + latest announcements */}
        <motion.section {...fadeUp(0.06)} aria-labelledby="overview-announcements" className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <Megaphone className="h-4 w-4 text-gold" aria-hidden />
            <h3 id="overview-announcements" className="font-display text-[16px] font-semibold tracking-tight text-foreground">
              Announcements
            </h3>
          </div>
          <div className="mt-4">
            <AnnouncementsSection announcements={data.announcements} compact />
          </div>
        </motion.section>
      </div>

      {/* Quick links */}
      <motion.section {...fadeUp(0.12)} aria-labelledby="overview-quicklinks" className="flex flex-col gap-3">
        <h3 id="overview-quicklinks" className="font-mono-label text-[10px] text-muted-foreground">
          Quick links
        </h3>
        <QuickLinksGrid />
      </motion.section>
    </SectionShell>
  );
}
