/**
 * Pine Hills CMS - shared admin UI primitives (server-safe, no hooks).
 * Deterministic date formatting (Asia/Karachi) so SSR and client agree.
 */
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/* ---------------- Application pipeline (spec §19) ---------------- */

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

export const APP_STATUS_META: Record<AppStatus, { label: string; badge: string }> = {
  new: {
    label: "New",
    badge:
      "border-gold/40 bg-gold-soft text-amber-900 dark:bg-gold-soft dark:text-amber-200",
  },
  under_review: {
    label: "Under Review",
    badge: "border-border bg-secondary text-secondary-foreground",
  },
  missing_docs: {
    label: "Missing Docs",
    badge:
      "border-orange-500/30 bg-orange-100 text-orange-800 dark:border-orange-400/30 dark:bg-orange-950 dark:text-orange-300",
  },
  eligible: {
    label: "Eligible",
    badge:
      "border-teal-600/30 bg-teal-100 text-teal-800 dark:border-teal-400/30 dark:bg-teal-950 dark:text-teal-300",
  },
  interview: {
    label: "Interview",
    badge:
      "border-violet-500/30 bg-violet-100 text-violet-800 dark:border-violet-400/30 dark:bg-violet-950 dark:text-violet-300",
  },
  accepted: {
    label: "Accepted",
    badge:
      "border-green-600/30 bg-green-100 text-green-800 dark:border-green-400/30 dark:bg-green-950 dark:text-green-300",
  },
  waitlisted: {
    label: "Waitlisted",
    badge:
      "border-yellow-500/40 bg-yellow-100 text-yellow-800 dark:border-yellow-400/30 dark:bg-yellow-950 dark:text-yellow-300",
  },
  rejected: {
    label: "Rejected",
    badge:
      "border-red-600/30 bg-red-100 text-red-800 dark:border-red-400/30 dark:bg-red-950 dark:text-red-300",
  },
  enrolled: {
    label: "Enrolled",
    badge: "border-pine bg-pine text-white",
  },
};

export function statusLabel(status: string): string {
  return APP_STATUS_META[status as AppStatus]?.label ?? status;
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const meta = APP_STATUS_META[status as AppStatus];
  return (
    <Badge variant="outline" className={cn(meta?.badge ?? "border-border bg-secondary", className)}>
      {meta?.label ?? status}
    </Badge>
  );
}

/* ---------------- Announcements ---------------- */

const AUDIENCE_META: Record<string, string> = {
  PUBLIC: "border-gold/40 bg-gold-soft text-amber-900 dark:text-amber-200",
  STUDENT: "border-teal-600/30 bg-teal-100 text-teal-800 dark:border-teal-400/30 dark:bg-teal-950 dark:text-teal-300",
  STAFF: "border-border bg-secondary text-secondary-foreground",
  ALL: "border-pine/40 bg-pine/10 text-pine dark:border-pine/60 dark:bg-pine/30 dark:text-parchment",
};

export function AudienceBadge({ audience }: { audience: string }) {
  return (
    <Badge variant="outline" className={cn(AUDIENCE_META[audience] ?? AUDIENCE_META.STAFF)}>
      {audience}
    </Badge>
  );
}

export const ANNOUNCEMENT_CATEGORIES = ["General", "Academic", "Admissions", "Finance", "Event"] as const;
export const ANNOUNCEMENT_AUDIENCES = ["PUBLIC", "STUDENT", "STAFF", "ALL"] as const;

/* ---------------- Audit actions ---------------- */

export const AUDIT_ACTION_META: Record<string, { label: string; badge: string }> = {
  LOGIN: { label: "Login", badge: "border-border bg-secondary text-secondary-foreground" },
  LOGIN_FAILED: {
    label: "Login Failed",
    badge:
      "border-red-600/30 bg-red-100 text-red-800 dark:border-red-400/30 dark:bg-red-950 dark:text-red-300",
  },
  LOGOUT: { label: "Logout", badge: "border-border bg-secondary text-secondary-foreground" },
  CREATE: {
    label: "Create",
    badge:
      "border-green-600/30 bg-green-100 text-green-800 dark:border-green-400/30 dark:bg-green-950 dark:text-green-300",
  },
  UPDATE: {
    label: "Update",
    badge:
      "border-yellow-500/40 bg-yellow-100 text-yellow-800 dark:border-yellow-400/30 dark:bg-yellow-950 dark:text-yellow-300",
  },
  DELETE: {
    label: "Delete",
    badge:
      "border-red-600/30 bg-red-100 text-red-800 dark:border-red-400/30 dark:bg-red-950 dark:text-red-300",
  },
  STATUS_CHANGE: {
    label: "Status Change",
    badge: "border-gold/40 bg-gold-soft text-amber-900 dark:text-amber-200",
  },
  EXPORT: { label: "Export", badge: "border-border bg-secondary text-secondary-foreground" },
  PASSWORD_CHANGE: {
    label: "Password Change",
    badge:
      "border-violet-500/30 bg-violet-100 text-violet-800 dark:border-violet-400/30 dark:bg-violet-950 dark:text-violet-300",
  },
};

export function AuditActionBadge({ action }: { action: string }) {
  const meta = AUDIT_ACTION_META[action];
  return (
    <Badge variant="outline" className={cn(meta?.badge ?? "border-border bg-secondary")}>
      {meta?.label ?? action}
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

/* ---------------- Campaign ---------------- */

export const CAMPAIGN_STATUSES = ["UPCOMING", "OPEN", "CLOSED"] as const;
export const CAMPAIGN_INTAKES = ["Spring", "Fall"] as const;

export function CampaignStatusChip({ status, className }: { status: string; className?: string }) {
  const styles: Record<string, string> = {
    OPEN: "border-green-600/30 bg-green-100 text-green-800 dark:border-green-400/30 dark:bg-green-950 dark:text-green-300",
    UPCOMING:
      "border-yellow-500/40 bg-yellow-100 text-yellow-800 dark:border-yellow-400/30 dark:bg-yellow-950 dark:text-yellow-300",
    CLOSED: "border-border bg-secondary text-muted-foreground",
  };
  return (
    <Badge variant="outline" className={cn(styles[status] ?? styles.CLOSED, className)}>
      <span className="mr-1.5 inline-block size-1.5 rounded-full bg-current" aria-hidden />
      {status}
    </Badge>
  );
}

/** Auto status derived from campaign dates (mirrors /api/campaign logic). */
export function deriveCampaignStatus(
  opensAt: string | null,
  deadline: string | null
): "UPCOMING" | "OPEN" | "CLOSED" {
  const now = new Date();
  if (!opensAt || !deadline) return "UPCOMING";
  const open = new Date(opensAt);
  const close = new Date(deadline);
  close.setHours(23, 59, 59, 999);
  if (now < open) return "UPCOMING";
  if (now > close) return "CLOSED";
  return "OPEN";
}

/* ---------------- Money & dates (deterministic) ---------------- */

const pkr = new Intl.NumberFormat("en-PK", {
  style: "currency",
  currency: "PKR",
  maximumFractionDigits: 0,
});

export function formatPKR(amount: number): string {
  return pkr.format(Math.round(amount));
}

export function AdminDate({
  date,
  withTime = false,
  className,
}: {
  date: Date | string | null;
  withTime?: boolean;
  className?: string;
}) {
  if (!date) return <span className="text-muted-foreground">-</span>;
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return <span className="text-muted-foreground">-</span>;
  const text = new Intl.DateTimeFormat(
    "en-GB",
    withTime
      ? { timeZone: "Asia/Karachi", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }
      : { timeZone: "Asia/Karachi", day: "2-digit", month: "short", year: "numeric" }
  ).format(d);
  return <span className={cn("whitespace-nowrap tabular-nums", className)}>{text}</span>;
}

/* ---------------- Layout helpers ---------------- */

export function KpiCard({
  label,
  value,
  sub,
  icon,
  highlight = false,
  children,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  icon?: ReactNode;
  highlight?: boolean;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative rounded-2xl border bg-card p-5 transition-colors",
        highlight ? "border-gold/50 shadow-[0_1px_0_0_var(--gold)]" : "border-border"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="font-mono-label text-muted-foreground">{label}</p>
        {icon ? <span className="text-muted-foreground/70 [&>svg]:size-4">{icon}</span> : null}
      </div>
      <p className="mt-2 font-display text-3xl font-bold tracking-tight tabular-nums">{value}</p>
      {sub ? <div className="mt-1.5 text-sm text-muted-foreground">{sub}</div> : null}
      {children}
    </div>
  );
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
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed px-6 py-14 text-center">
      {icon ? <div className="text-muted-foreground/50 [&>svg]:size-8">{icon}</div> : null}
      <div>
        <p className="font-medium">{title}</p>
        {description ? <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}
