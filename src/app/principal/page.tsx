import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  BookOpen,
  CalendarCheck,
  Clock,
  GraduationCap,
  Hourglass,
  Landmark,
  ScrollText,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import { d1Query, d1QuerySingle } from "@/lib/d1";
import { formatPKR } from "@/lib/portal-format";
import { pktToday } from "@/lib/pkt";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

type AuditRow = {
  id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  entity: string;
  entityId: string | null;
  // Prisma's raw adapter may hand back a Date; D1 returns a string.
  createdAt: string | Date;
};

/** Render a SQLite/ISO timestamp as "YYYY-MM-DD HH:MM:SS". */
function fmtStamp(value: string | Date): string {
  if (value instanceof Date) return value.toISOString().replace("T", " ").slice(0, 19);
  if (typeof value === "string") return value.replace("T", " ").slice(0, 19);
  return "—";
}

function actionDot(action: string): string {
  if (action === "LOGIN") return "cms-dot-success";
  if (action === "LOGIN_FAILED" || action === "DELETE") return "cms-dot-danger";
  if (action === "STATUS_CHANGE") return "cms-dot-warning";
  if (action === "CREATE") return "cms-dot-info";
  return "cms-dot-gold";
}

function KpiCard({
  icon: Icon,
  label,
  value,
  hint,
  href,
}: {
  icon: typeof Users;
  label: string;
  value: string | number;
  hint: string;
  href?: string;
}) {
  const inner = (
    <div className="cms-frame cms-fade-up h-full p-5 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="cms-mono truncate">{label}</p>
          <p className="cms-display-tight mt-2 text-3xl text-[#F8F6F0]">{value}</p>
          <p className="mt-1.5 truncate text-xs text-[#6E6A63]">{hint}</p>
        </div>
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#232323] bg-[#141414] text-[#B8941F]">
          <Icon className="size-5" aria-hidden />
        </span>
      </div>
    </div>
  );
  return href ? (
    <Link href={href} className="block rounded-[18px] outline-none focus-visible:ring-2 focus-visible:ring-[#B8941F]">
      {inner}
    </Link>
  ) : (
    inner
  );
}

/**
 * Principal KPI dashboard — live institutional counters:
 * students, staff, faculty, courses, today's attendance (PKT), fees
 * collected vs pending, pending exam-mark verifications and the latest
 * audit-log activity.
 */
export default async function PrincipalDashboardPage() {
  const today = pktToday();

  const [
    activeStudents,
    totalStudents,
    staffCount,
    facultyCount,
    courseCount,
    attendanceToday,
    feeAggregates,
    pendingMarks,
    verifiedMarks,
    auditRows,
    pendingLeaves,
  ] = await Promise.all([
    d1QuerySingle<{ c: number }>(`SELECT COUNT(*) AS c FROM Student WHERE status = 'ACTIVE'`),
    d1QuerySingle<{ c: number }>(`SELECT COUNT(*) AS c FROM Student`),
    d1QuerySingle<{ c: number }>(`SELECT COUNT(*) AS c FROM Staff`),
    d1QuerySingle<{ c: number }>(`SELECT COUNT(*) AS c FROM Faculty WHERE isActive = 1`),
    d1QuerySingle<{ c: number }>(`SELECT COUNT(*) AS c FROM Course`),
    d1Query<{ status: string; c: number }>(
      `SELECT status, COUNT(*) AS c FROM ClassAttendance WHERE date = ? GROUP BY status`,
      today,
    ),
    d1QuerySingle<{ collected: number; pendingDue: number; pendingPaid: number; records: number }>(
      `SELECT
         COALESCE(SUM(amountPaid), 0) AS collected,
         COALESCE(SUM(CASE WHEN status != 'PAID' THEN amountDue ELSE 0 END), 0) AS pendingDue,
         COALESCE(SUM(CASE WHEN status != 'PAID' THEN amountPaid ELSE 0 END), 0) AS pendingPaid,
         COUNT(*) AS records
       FROM FeeRecord`,
    ),
    d1QuerySingle<{ c: number }>(`SELECT COUNT(*) AS c FROM ExamRecord WHERE status = 'DRAFT'`),
    d1QuerySingle<{ c: number }>(`SELECT COUNT(*) AS c FROM ExamRecord WHERE status = 'VERIFIED'`),
    d1Query<AuditRow>(
      `SELECT id, actorEmail, actorRole, action, entity, entityId, createdAt
       FROM AuditLog
       ORDER BY datetime(createdAt) DESC
       LIMIT 10`,
    ),
    d1QuerySingle<{ c: number }>(`SELECT COUNT(*) AS c FROM LeaveApplication WHERE status = 'pending'`),
  ]);

  const attendanceTotal = attendanceToday.reduce((sum, r) => sum + r.c, 0);
  const attendancePresent =
    attendanceToday.reduce((sum, r) => sum + (r.status === "PRESENT" || r.status === "LATE" ? r.c : 0), 0);
  const attendancePct = attendanceTotal > 0 ? Math.round((attendancePresent / attendanceTotal) * 100) : null;
  const pendingAmount = Math.max(0, (feeAggregates?.pendingDue ?? 0) - (feeAggregates?.pendingPaid ?? 0));

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="cms-frame-elevated cms-gold-line-top p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="cms-eyebrow">Institutional Oversight · {today} PKT</p>
            <h2 className="cms-display-tight mt-2 text-3xl text-[#F8F6F0] sm:text-4xl">Principal&apos;s Desk</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#9A958C]">
              A live pulse of Pine Hills INAHS — enrolment, staffing, attendance,
              fee collection, examination pipeline and the full audit trail.
            </p>
          </div>
          {pendingLeaves && pendingLeaves.c > 0 && (
            <Link
              href="/principal/approvals"
              className="cms-gold-metallic inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8941F]"
            >
              <Clock className="size-4" aria-hidden />
              {pendingLeaves.c} leave {pendingLeaves.c === 1 ? "request" : "requests"} awaiting review
            </Link>
          )}
        </div>
      </section>

      {/* KPI grid */}
      <section aria-label="Key performance indicators" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={GraduationCap}
          label="Active students"
          value={activeStudents?.c ?? 0}
          hint={`${totalStudents?.c ?? 0} total on roll`}
          href="/principal/reports"
        />
        <KpiCard
          icon={Users}
          label="Staff members"
          value={staffCount?.c ?? 0}
          hint="Administrative + support employees"
        />
        <KpiCard
          icon={UserRound}
          label="Faculty (active)"
          value={facultyCount?.c ?? 0}
          hint="Teaching roster profiles"
        />
        <KpiCard
          icon={BookOpen}
          label="Courses"
          value={courseCount?.c ?? 0}
          hint="Across all programmes & semesters"
        />
        <KpiCard
          icon={Wallet}
          label="Fees collected"
          value={formatPKR(feeAggregates?.collected ?? 0)}
          hint={`${feeAggregates?.records ?? 0} fee records on file`}
        />
        <KpiCard
          icon={Landmark}
          label="Fees pending"
          value={formatPKR(pendingAmount)}
          hint="Outstanding on non-PAID challans"
        />
        <KpiCard
          icon={Hourglass}
          label="Marks awaiting verification"
          value={pendingMarks?.c ?? 0}
          hint={`${verifiedMarks?.c ?? 0} verified & ready to publish`}
        />
        <KpiCard
          icon={CalendarCheck}
          label="Attendance today"
          value={attendancePct === null ? "—" : `${attendancePct}%`}
          hint={attendanceTotal === 0 ? "No classes marked yet today" : `${attendancePresent}/${attendanceTotal} present incl. late`}
        />
      </section>

      {/* Attendance detail strip */}
      <section className="cms-frame p-6" aria-labelledby="attendance-heading">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="cms-eyebrow">PKT · {today}</p>
            <h3 id="attendance-heading" className="cms-display mt-1.5 text-xl text-[#F8F6F0]">
              Today&apos;s class attendance
            </h3>
          </div>
          <Activity className="size-5 text-[#B8941F]" aria-hidden />
        </div>

        {attendanceTotal === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-[#232323] p-8 text-center">
            <CalendarCheck className="mx-auto size-8 text-[#4A463F]" aria-hidden />
            <p className="mt-3 text-sm text-[#9A958C]">No attendance marked yet today.</p>
            <p className="mt-1 text-xs text-[#6E6A63]">
              Faculty mark attendance per course from the teacher portal — numbers appear here live.
            </p>
          </div>
        ) : (
          <div className="mt-5 grid gap-3 sm:grid-cols-5">
            {["PRESENT", "LATE", "ABSENT", "LEAVE", "EXCUSED"].map((status) => {
              const c = attendanceToday.find((r) => r.status === status)?.c ?? 0;
              const pct = attendanceTotal > 0 ? Math.round((c / attendanceTotal) * 100) : 0;
              const tone =
                status === "PRESENT" ? "text-[#7BC89B]" : status === "LATE" ? "text-[#E8D9A8]" : status === "ABSENT" ? "text-[#E08A8A]" : "text-[#B5B0A6]";
              return (
                <div key={status} className="rounded-xl border border-[#232323] bg-[#121212] p-4">
                  <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#6E6A63]">{status}</p>
                  <p className={`cms-display-tight mt-1.5 text-2xl ${tone}`}>{c}</p>
                  <p className="mt-1 font-mono text-[10px] text-[#6E6A63]">{pct}% of marked</p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Audit trail */}
      <section className="cms-frame p-6" aria-labelledby="audit-heading">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="cms-eyebrow">Security &amp; Compliance</p>
            <h3 id="audit-heading" className="cms-display mt-1.5 text-xl text-[#F8F6F0]">
              Recent audit activity
            </h3>
            <p className="mt-1 text-xs text-[#6E6A63]">Latest 10 events across every portal and API.</p>
          </div>
          <ScrollText className="size-5 text-[#B8941F]" aria-hidden />
        </div>

        {auditRows.length === 0 ? (
          <p className="mt-5 rounded-xl border border-dashed border-[#232323] p-8 text-center text-sm text-[#9A958C]">
            No audit events recorded yet.
          </p>
        ) : (
          <ul className="mt-5 max-h-96 divide-y divide-[#1F1F1F] overflow-y-auto rounded-xl border border-[#232323] bg-[#121212] pr-0.5">
            {auditRows.map((row) => (
              <li key={row.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3">
                <span className={`cms-dot ${actionDot(row.action)}`} aria-hidden />
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E8D9A8]">
                  {row.action}
                </span>
                <span className="min-w-0 flex-1 truncate text-xs text-[#B5B0A6]">
                  {row.actorEmail}
                  <span className="text-[#6E6A63]"> · {row.entity}{row.entityId ? ` (${row.entityId.slice(0, 18)})` : ""}</span>
                </span>
                <span className="whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.14em] text-[#6E6A63]">
                  {fmtStamp(row.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
