import type { Metadata } from "next";
import { BookOpen, GraduationCap, Landmark, ScrollText, Users, Wallet } from "lucide-react";
import { d1Query } from "@/lib/d1";
import { formatPKR } from "@/lib/portal-format";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata: Metadata = { title: "Reports" };
export const dynamic = "force-dynamic";

type ProgramRow = { programSlug: string; programName: string; total: number; active: number };
type SemesterRow = { semester: number; courses: number; enrollments: number };
type FeeRow = { status: string; c: number; due: number; paid: number };
type ExamRecordRow = { status: string; c: number };
type ScheduleRow = { total: number; published: number; locked: number };

function StatCard({ icon: Icon, label, value, hint }: { icon: typeof Users; label: string; value: string | number; hint: string }) {
  return (
    <div className="cms-frame cms-fade-up p-5">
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
}

const STATUS_LABEL: Record<string, string> = {
  DRAFT: "Draft (awaiting verification)",
  VERIFIED: "Verified (awaiting publish)",
  PUBLISHED: "Published to students",
  REJECTED: "Rejected back to faculty",
};

const FEE_LABEL: Record<string, string> = {
  PAID: "Paid in full",
  PENDING: "Pending payment",
  PARTIAL: "Partially paid",
  OVERDUE: "Overdue",
};

/**
 * Principal reports — all aggregates computed server-side from real rows.
 * Sections: programme-wise students, semester-wise enrolments, fee status
 * breakdown and exam publishing stats.
 */
export default async function PrincipalReportsPage() {
  const [programRows, semesterRows, feeRows, examRecordRows, scheduleRow] = await Promise.all([
    d1Query<ProgramRow>(
      `SELECT
         programSlug,
         MAX(programName) AS programName,
         COUNT(*) AS total,
         SUM(CASE WHEN status = 'ACTIVE' THEN 1 ELSE 0 END) AS active
       FROM Student
       GROUP BY programSlug
       ORDER BY total DESC`,
    ),
    d1Query<SemesterRow>(
      `SELECT
         c.semester AS semester,
         COUNT(DISTINCT c.id) AS courses,
         COUNT(e.id) AS enrollments
       FROM Course c
       LEFT JOIN Enrollment e ON e.courseId = c.id
       GROUP BY c.semester
       ORDER BY c.semester ASC`,
    ),
    d1Query<FeeRow>(
      `SELECT status, COUNT(*) AS c, COALESCE(SUM(amountDue), 0) AS due, COALESCE(SUM(amountPaid), 0) AS paid
       FROM FeeRecord
       GROUP BY status`,
    ),
    d1Query<ExamRecordRow>(`SELECT status, COUNT(*) AS c FROM ExamRecord GROUP BY status`),
    d1Query<ScheduleRow>(
      `SELECT
         COUNT(*) AS total,
         SUM(CASE WHEN isPublished = 1 THEN 1 ELSE 0 END) AS published,
         SUM(CASE WHEN isLocked = 1 THEN 1 ELSE 0 END) AS locked
       FROM ExamSchedule`,
    ),
  ]);

  const totalStudents = programRows.reduce((s, r) => s + r.total, 0);
  const totalEnrollments = semesterRows.reduce((s, r) => s + r.enrollments, 0);
  const feeTotals = feeRows.reduce(
    (acc, r) => ({ due: acc.due + r.due, paid: acc.paid + r.paid, count: acc.count + r.c }),
    { due: 0, paid: 0, count: 0 },
  );
  const examRecordTotal = examRecordRows.reduce((s, r) => s + r.c, 0);
  const schedules = scheduleRow[0] ?? { total: 0, published: 0, locked: 0 };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="cms-frame-elevated cms-gold-line-top p-6 sm:p-8">
        <p className="cms-eyebrow">Institutional Oversight</p>
        <h2 className="cms-display-tight mt-2 text-3xl text-[#F8F6F0] sm:text-4xl">Reports</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#9A958C]">
          Programme-wise enrolment, semester load, fee health and examination
          publishing — computed live from the institutional database.
        </p>
      </section>

      {/* Summary cards */}
      <section aria-label="Report summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={GraduationCap} label="Students on roll" value={totalStudents} hint={`${programRows.length} programme(s)`} />
        <StatCard icon={BookOpen} label="Active enrolments" value={totalEnrollments} hint={`${semesterRows.length} semester(s) with courses`} />
        <StatCard icon={Wallet} label="Fees collected" value={formatPKR(feeTotals.paid)} hint={`of ${formatPKR(feeTotals.due)} billed`} />
        <StatCard
          icon={ScrollText}
          label="Exam schedules"
          value={schedules.total ?? 0}
          hint={`${schedules.published ?? 0} published · ${schedules.locked ?? 0} locked`}
        />
      </section>

      {/* Programme-wise students */}
      <section className="cms-frame p-4 sm:p-6" aria-labelledby="prog-report-heading">
        <div className="flex items-center gap-3">
          <Users className="size-5 text-[#B8941F]" aria-hidden />
          <div>
            <p className="cms-eyebrow">Enrolment</p>
            <h3 id="prog-report-heading" className="cms-display mt-1 text-lg text-[#F8F6F0]">
              Programme-wise student counts
            </h3>
          </div>
        </div>
        {programRows.length === 0 ? (
          <p className="mt-5 rounded-xl border border-dashed border-[#232323] p-8 text-center text-sm text-[#9A958C]">
            No students enrolled yet.
          </p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-[#232323] hover:bg-transparent">
                  <TableHead className="text-[#6E6A63]">Programme</TableHead>
                  <TableHead className="text-[#6E6A63]">Slug</TableHead>
                  <TableHead className="text-right text-[#6E6A63]">Total</TableHead>
                  <TableHead className="text-right text-[#6E6A63]">Active</TableHead>
                  <TableHead className="text-right text-[#6E6A63]">Share</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {programRows.map((r) => (
                  <TableRow key={r.programSlug} className="border-[#1F1F1F] text-[#F8F6F0] hover:bg-white/[0.02]">
                    <TableCell className="font-medium">{r.programName}</TableCell>
                    <TableCell className="font-mono text-xs text-[#6E6A63]">{r.programSlug}</TableCell>
                    <TableCell className="text-right font-mono text-sm">{r.total}</TableCell>
                    <TableCell className="text-right font-mono text-sm text-[#7BC89B]">{r.active}</TableCell>
                    <TableCell className="text-right font-mono text-xs text-[#B5B0A6]">
                      {totalStudents > 0 ? `${Math.round((r.total / totalStudents) * 100)}%` : "—"}
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow className="border-t border-[#232323] text-[#E8D9A8] hover:bg-transparent">
                  <TableCell className="font-semibold" colSpan={2}>Total</TableCell>
                  <TableCell className="text-right font-mono text-sm font-bold">{totalStudents}</TableCell>
                  <TableCell className="text-right font-mono text-sm font-bold">
                    {programRows.reduce((s, r) => s + r.active, 0)}
                  </TableCell>
                  <TableCell />
                </TableRow>
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      {/* Semester-wise enrolments */}
      <section className="cms-frame p-4 sm:p-6" aria-labelledby="sem-report-heading">
        <div className="flex items-center gap-3">
          <BookOpen className="size-5 text-[#B8941F]" aria-hidden />
          <div>
            <p className="cms-eyebrow">Academic load</p>
            <h3 id="sem-report-heading" className="cms-display mt-1 text-lg text-[#F8F6F0]">
              Semester-wise enrolment counts
            </h3>
          </div>
        </div>
        {semesterRows.length === 0 ? (
          <p className="mt-5 rounded-xl border border-dashed border-[#232323] p-8 text-center text-sm text-[#9A958C]">
            No courses in the catalogue yet.
          </p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-[#232323] hover:bg-transparent">
                  <TableHead className="text-[#6E6A63]">Semester</TableHead>
                  <TableHead className="text-right text-[#6E6A63]">Courses offered</TableHead>
                  <TableHead className="text-right text-[#6E6A63]">Enrolments</TableHead>
                  <TableHead className="text-right text-[#6E6A63]">Share</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {semesterRows.map((r) => (
                  <TableRow key={r.semester} className="border-[#1F1F1F] text-[#F8F6F0] hover:bg-white/[0.02]">
                    <TableCell className="font-medium">Semester {r.semester}</TableCell>
                    <TableCell className="text-right font-mono text-sm">{r.courses}</TableCell>
                    <TableCell className="text-right font-mono text-sm text-[#7BC89B]">{r.enrollments}</TableCell>
                    <TableCell className="text-right font-mono text-xs text-[#B5B0A6]">
                      {totalEnrollments > 0 ? `${Math.round((r.enrollments / totalEnrollments) * 100)}%` : "—"}
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow className="border-t border-[#232323] text-[#E8D9A8] hover:bg-transparent">
                  <TableCell className="font-semibold">Total</TableCell>
                  <TableCell className="text-right font-mono text-sm font-bold">
                    {semesterRows.reduce((s, r) => s + r.courses, 0)}
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm font-bold">{totalEnrollments}</TableCell>
                  <TableCell />
                </TableRow>
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Fee status breakdown */}
        <section className="cms-frame p-4 sm:p-6" aria-labelledby="fee-report-heading">
          <div className="flex items-center gap-3">
            <Landmark className="size-5 text-[#B8941F]" aria-hidden />
            <div>
              <p className="cms-eyebrow">Finance</p>
              <h3 id="fee-report-heading" className="cms-display mt-1 text-lg text-[#F8F6F0]">
                Fee status breakdown
              </h3>
            </div>
          </div>
          {feeRows.length === 0 ? (
            <p className="mt-5 rounded-xl border border-dashed border-[#232323] p-8 text-center text-sm text-[#9A958C]">
              No fee records yet.
            </p>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-[#232323] hover:bg-transparent">
                    <TableHead className="text-[#6E6A63]">Status</TableHead>
                    <TableHead className="text-right text-[#6E6A63]">Records</TableHead>
                    <TableHead className="text-right text-[#6E6A63]">Billed</TableHead>
                    <TableHead className="text-right text-[#6E6A63]">Paid</TableHead>
                    <TableHead className="text-right text-[#6E6A63]">Outstanding</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {feeRows.map((r) => (
                    <TableRow key={r.status} className="border-[#1F1F1F] text-[#F8F6F0] hover:bg-white/[0.02]">
                      <TableCell className="font-medium">{FEE_LABEL[r.status] ?? r.status}</TableCell>
                      <TableCell className="text-right font-mono text-sm">{r.c}</TableCell>
                      <TableCell className="whitespace-nowrap text-right font-mono text-xs text-[#B5B0A6]">{formatPKR(r.due)}</TableCell>
                      <TableCell className="whitespace-nowrap text-right font-mono text-xs text-[#7BC89B]">{formatPKR(r.paid)}</TableCell>
                      <TableCell className="whitespace-nowrap text-right font-mono text-xs text-[#E8D9A8]">
                        {formatPKR(Math.max(0, r.due - r.paid))}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="border-t border-[#232323] text-[#E8D9A8] hover:bg-transparent">
                    <TableCell className="font-semibold">Total</TableCell>
                    <TableCell className="text-right font-mono text-sm font-bold">{feeTotals.count}</TableCell>
                    <TableCell className="whitespace-nowrap text-right font-mono text-xs font-bold">{formatPKR(feeTotals.due)}</TableCell>
                    <TableCell className="whitespace-nowrap text-right font-mono text-xs font-bold">{formatPKR(feeTotals.paid)}</TableCell>
                    <TableCell className="whitespace-nowrap text-right font-mono text-xs font-bold">
                      {formatPKR(Math.max(0, feeTotals.due - feeTotals.paid))}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          )}
        </section>

        {/* Exam publish stats */}
        <section className="cms-frame p-4 sm:p-6" aria-labelledby="exam-report-heading">
          <div className="flex items-center gap-3">
            <ScrollText className="size-5 text-[#B8941F]" aria-hidden />
            <div>
              <p className="cms-eyebrow">Examinations</p>
              <h3 id="exam-report-heading" className="cms-display mt-1 text-lg text-[#F8F6F0]">
                Exam publishing stats
              </h3>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#232323] bg-[#121212] p-4">
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#6E6A63]">Schedules</p>
              <p className="cms-display-tight mt-1.5 text-2xl text-[#F8F6F0]">{schedules.total ?? 0}</p>
            </div>
            <div className="rounded-xl border border-[#2E4A2E] bg-[#1B2D1B] p-4">
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#6E6A63]">Published</p>
              <p className="cms-display-tight mt-1.5 text-2xl text-[#7BC89B]">{schedules.published ?? 0}</p>
            </div>
            <div className="rounded-xl border border-[#5A2323] bg-[#2A1212] p-4">
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#6E6A63]">Locked</p>
              <p className="cms-display-tight mt-1.5 text-2xl text-[#E08A8A]">{schedules.locked ?? 0}</p>
            </div>
          </div>

          {examRecordTotal === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-[#232323] p-6 text-center text-sm text-[#9A958C]">
              No marks records in the pipeline yet.
            </p>
          ) : (
            <ul className="mt-4 space-y-2">
              {["DRAFT", "VERIFIED", "PUBLISHED", "REJECTED"].map((status) => {
                const c = examRecordRows.find((r) => r.status === status)?.c ?? 0;
                const pct = examRecordTotal > 0 ? Math.round((c / examRecordTotal) * 100) : 0;
                const tone = status === "PUBLISHED" ? "text-[#7BC89B]" : status === "REJECTED" ? "text-[#E08A8A]" : status === "VERIFIED" ? "text-[#E8D9A8]" : "text-[#B5B0A6]";
                return (
                  <li key={status} className="rounded-xl border border-[#232323] bg-[#121212] p-3.5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="truncate text-xs text-[#B5B0A6]">{STATUS_LABEL[status]}</p>
                      <p className={`font-mono text-sm font-bold ${tone}`}>
                        {c} <span className="text-[10px] text-[#6E6A63]">· {pct}%</span>
                      </p>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#1F1F1F]">
                      <div
                        className={cn(
                          "h-full rounded-full",
                          status === "PUBLISHED" ? "bg-[#2E7D6B]" : status === "REJECTED" ? "bg-[#B33030]" : status === "VERIFIED" ? "bg-[#B8941F]" : "bg-[#4A463F]"
                        )}
                        style={{ width: `${pct}%` }}
                        role="presentation"
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
