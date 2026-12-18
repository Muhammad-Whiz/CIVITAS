/**
 * Pine Hills CMS ERP - shared UI primitives (server-safe, no hooks).
 * Deterministic date formatting (Asia/Karachi) so SSR and client agree.
 * Mirrors admin/ui-bits but tuned for the dark obsidian CMS aesthetic.
 */
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/* ---------------- Application pipeline ---------------- */

export const APP_STATUSES = [
  "new",
  "under_review",
  "missing_docs",
  "eligible",
  "interview",
  "accepted",
  "waitlisted",
  "rejected",
  "enrolled",
] as const;
export type AppStatus = (typeof APP_STATUSES)[number];

export const APP_STATUS_META: Record<AppStatus, { label: string; badge: string; dot: string }> = {
  new: { label: "New", badge: "border-[#B8941F]/40 bg-[#B8941F]/10 text-[#E8D9A8]", dot: "cms-dot-gold" },
  under_review: { label: "Under Review", badge: "border-[#3D7AA8]/40 bg-[#3D7AA8]/10 text-[#7FB0D8]", dot: "cms-dot-info" },
  missing_docs: { label: "Missing Docs", badge: "border-[#C98A1F]/40 bg-[#C98A1F]/10 text-[#E8B965]", dot: "cms-dot-warning" },
  eligible: { label: "Eligible", badge: "border-[#2E7D6B]/40 bg-[#2E7D6B]/10 text-[#5DA896]", dot: "cms-dot-success" },
  interview: { label: "Interview", badge: "border-[#7C5C9A]/40 bg-[#7C5C9A]/10 text-[#A88BC9]", dot: "cms-dot-info" },
  accepted: { label: "Accepted", badge: "border-[#2E7D6B]/50 bg-[#2E7D6B]/15 text-[#7BC4B0]", dot: "cms-dot-success" },
  waitlisted: { label: "Waitlisted", badge: "border-[#C98A1F]/40 bg-[#C98A1F]/10 text-[#E8B965]", dot: "cms-dot-warning" },
  rejected: { label: "Rejected", badge: "border-[#B33030]/40 bg-[#B33030]/10 text-[#E08080]", dot: "cms-dot-danger" },
  enrolled: { label: "Enrolled", badge: "border-[#1B2D1B] bg-[#1B2D1B] text-[#E8D9A8]", dot: "cms-dot-success" },
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const meta = APP_STATUS_META[status as AppStatus];
  return (
    <Badge variant="outline" className={cn("gap-1.5 font-mono text-[10px] uppercase tracking-wider", meta?.badge ?? "border-border bg-secondary", className)}>
      <span className={cn("cms-dot", meta?.dot ?? "cms-dot-info")} aria-hidden />
      {meta?.label ?? status}
    </Badge>
  );
}

/* ---------------- Student statuses ---------------- */

export const STUDENT_STATUSES = ["ACTIVE", "FROZEN", "GRADUATED", "DROPPED"] as const;
export type StudentStatus = (typeof STUDENT_STATUSES)[number];

export const STUDENT_STATUS_META: Record<string, { label: string; badge: string; dot: string }> = {
  ACTIVE: { label: "Active", badge: "border-[#2E7D6B]/40 bg-[#2E7D6B]/10 text-[#7BC4B0]", dot: "cms-dot-success" },
  FROZEN: { label: "Frozen", badge: "border-[#3D7AA8]/40 bg-[#3D7AA8]/10 text-[#7FB0D8]", dot: "cms-dot-info" },
  GRADUATED: { label: "Graduated", badge: "border-[#B8941F]/40 bg-[#B8941F]/10 text-[#E8D9A8]", dot: "cms-dot-gold" },
  DROPPED: { label: "Dropped", badge: "border-[#B33030]/40 bg-[#B33030]/10 text-[#E08080]", dot: "cms-dot-danger" },
};

export function StudentStatusBadge({ status, className }: { status: string; className?: string }) {
  const meta = STUDENT_STATUS_META[status] ?? STUDENT_STATUS_META.ACTIVE;
  return (
    <Badge variant="outline" className={cn("gap-1.5 font-mono text-[10px] uppercase tracking-wider", meta.badge, className)}>
      <span className={cn("cms-dot", meta.dot)} aria-hidden />
      {meta.label}
    </Badge>
  );
}

/* ---------------- Fee statuses ---------------- */

export const FEE_STATUS_META: Record<string, { label: string; badge: string; dot: string }> = {
  PAID: { label: "Paid", badge: "border-[#2E7D6B]/40 bg-[#2E7D6B]/10 text-[#7BC4B0]", dot: "cms-dot-success" },
  PENDING: { label: "Pending", badge: "border-[#3D7AA8]/40 bg-[#3D7AA8]/10 text-[#7FB0D8]", dot: "cms-dot-info" },
  PARTIAL: { label: "Partial", badge: "border-[#C98A1F]/40 bg-[#C98A1F]/10 text-[#E8B965]", dot: "cms-dot-warning" },
  OVERDUE: { label: "Overdue", badge: "border-[#B33030]/40 bg-[#B33030]/10 text-[#E08080]", dot: "cms-dot-danger" },
};

export function FeeStatusBadge({ status, className }: { status: string; className?: string }) {
  const meta = FEE_STATUS_META[status] ?? FEE_STATUS_META.PENDING;
  return (
    <Badge variant="outline" className={cn("gap-1.5 font-mono text-[10px] uppercase tracking-wider", meta.badge, className)}>
      <span className={cn("cms-dot", meta.dot)} aria-hidden />
      {meta.label}
    </Badge>
  );
}

/* ---------------- Announcement audience ---------------- */

export const AUDIENCE_META: Record<string, { label: string; badge: string }> = {
  PUBLIC: { label: "Public", badge: "border-[#B8941F]/40 bg-[#B8941F]/10 text-[#E8D9A8]" },
  STUDENT: { label: "Students", badge: "border-[#2E7D6B]/40 bg-[#2E7D6B]/10 text-[#7BC4B0]" },
  STAFF: { label: "Staff", badge: "border-[#3D7AA8]/40 bg-[#3D7AA8]/10 text-[#7FB0D8]" },
  ALL: { label: "Everyone", badge: "border-[#1B2D1B] bg-[#1B2D1B]/40 text-[#E8D9A8]" },
};

export function AudienceBadge({ audience, className }: { audience: string; className?: string }) {
  const meta = AUDIENCE_META[audience] ?? AUDIENCE_META.STAFF;
  return (
    <Badge variant="outline" className={cn("font-mono text-[10px] uppercase tracking-wider", meta.badge, className)}>
      {meta.label}
    </Badge>
  );
}

/* ---------------- Roles ---------------- */

export const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMISSIONS_ADMIN: "Admissions",
  ACADEMIC_ADMIN: "Academic",
  FINANCE_ADMIN: "Finance",
  FACULTY: "Faculty",
  CONTENT_EDITOR: "Content Editor",
  STUDENT: "Student",
};

export function roleLabel(role: string): string {
  return ROLE_LABELS[role] ?? role;
}

/* ---------------- Money & dates (deterministic) ---------------- */

const pkr = new Intl.NumberFormat("en-PK", {
  style: "currency",
  currency: "PKR",
  maximumFractionDigits: 0,
});

export function formatPKR(amount: number | null | undefined): string {
  if (amount == null || Number.isNaN(amount)) return "PKR 0";
  return pkr.format(Math.round(amount));
}

export function formatNumber(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return "0";
  return new Intl.NumberFormat("en-PK").format(n);
}

export function CmsDate({
  date,
  withTime = false,
  className,
}: {
  date: Date | string | null;
  withTime?: boolean;
  className?: string;
}) {
  if (!date) return <span className="text-[#6E6A63]">-</span>;
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return <span className="text-[#6E6A63]">-</span>;
  const text = new Intl.DateTimeFormat(
    "en-GB",
    withTime
      ? { timeZone: "Asia/Karachi", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }
      : { timeZone: "Asia/Karachi", day: "2-digit", month: "short", year: "numeric" }
  ).format(d);
  return <span className={cn("whitespace-nowrap tabular-nums", className)}>{text}</span>;
}

export function timeAgo(date: Date | string | null): string {
  if (!date) return "-";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "-";
  const diff = Date.now() - d.getTime();
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return "just now";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day}d ago`;
  const month = Math.floor(day / 30);
  if (month < 12) return `${month}mo ago`;
  return `${Math.floor(month / 12)}y ago`;
}

/* ---------------- Layout helpers ---------------- */

export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[#232323] bg-[#0F0F0F] px-6 py-14 text-center">
      {icon ? (
        <div className="flex size-12 items-center justify-center rounded-2xl border border-[#232323] bg-[#181818] text-[#9A958C] [&>svg]:size-5">
          {icon}
        </div>
      ) : null}
      <div>
        <p className="cms-display text-base font-semibold text-[#F8F6F0]">{title}</p>
        {description ? (
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[#9A958C]">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

/* ---------------- Programs (canonical list from existing data) ---------------- */

export const PROGRAMS = [
  { slug: "bs-nursing", name: "BS Nursing", department: "Nursing" },
  { slug: "post-rn-bsn", name: "Post RN BSN", department: "Nursing" },
  { slug: "cna", name: "Certified Nursing Assistant (CNA)", department: "Nursing" },
  { slug: "lhv", name: "Lady Health Visitor (LHV)", department: "Nursing" },
  { slug: "bs-radiology", name: "BS Radiology Technology", department: "Allied Health" },
  { slug: "bs-anesthesia", name: "BS Anesthesia Technology", department: "Allied Health" },
  { slug: "bs-surgical", name: "BS Surgical Technology", department: "Allied Health" },
  { slug: "b-pharmacy", name: "B-Pharmacy", department: "Pharmacy" },
] as const;

export function programName(slug: string): string {
  return PROGRAMS.find((p) => p.slug === slug)?.name ?? slug;
}

export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;
