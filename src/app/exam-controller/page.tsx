import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Hourglass,
  Lock,
  Send,
  Users,
} from "lucide-react";
import { d1Query, d1QuerySingle, fromBool } from "@/lib/d1";
import { formatDate, formatDateTime } from "@/lib/portal-format";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

type ExamRow = {
  id: string;
  title: string;
  programSlug: string;
  semester: number;
  subject: string;
  examDate: string;
  startTime: string;
  durationMin: number;
  venue: string | null;
  totalMarks: number;
  isPublished: number;
  isLocked: number;
};

type ResultRow = {
  id: string;
  title: string;
  subject: string;
  totalMarks: number;
  obtainedMarks: number;
  grade: string;
  status: string;
  publishedAt: string | null;
  studentName: string | null;
  studentRollNo: string | null;
  studentProgramName: string | null;
};

function gradeTone(grade: string): string {
  const g = grade.trim().toUpperCase();
  if (g.startsWith("A")) return "text-[#7BC89B]";
  if (g.startsWith("B")) return "text-[#E8D9A8]";
  if (g.startsWith("C")) return "text-[#9FB6CC]";
  return "text-[#E08A8A]";
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone = "gold",
}: {
  icon: typeof ClipboardList;
  label: string;
  value: number | string;
  hint: string;
  tone?: "gold" | "emerald" | "info" | "danger";
}) {
  const toneClass = {
    gold: "text-[#B8941F]",
    emerald: "text-[#7BC89B]",
    info: "text-[#9FB6CC]",
    danger: "text-[#E08A8A]",
  }[tone];
  return (
    <div className="cms-frame cms-fade-up p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="cms-mono">{label}</p>
          <p className={`cms-display-tight mt-2 text-4xl ${toneClass}`}>{value}</p>
          <p className="mt-2 text-xs leading-snug text-[#6E6A63]">{hint}</p>
        </div>
        <span className={`grid size-10 shrink-0 place-items-center rounded-xl border border-[#232323] bg-[#141414] ${toneClass}`}>
          <Icon className="size-5" aria-hidden />
        </span>
      </div>
    </div>
  );
}

/**
 * Exam Controller dashboard — real counters from ExamRecord / ExamSchedule,
 * next 5 upcoming published exams and recently published results.
 */
export default async function ExamControllerDashboardPage() {
  const [draft, verified, published, rejected, lockedSchedules, publishedSchedules, upcoming, recentResults] =
    await Promise.all([
      d1QuerySingle<{ c: number }>(`SELECT COUNT(*) AS c FROM ExamRecord WHERE status = 'DRAFT'`),
      d1QuerySingle<{ c: number }>(`SELECT COUNT(*) AS c FROM ExamRecord WHERE status = 'VERIFIED'`),
      d1QuerySingle<{ c: number }>(`SELECT COUNT(*) AS c FROM ExamRecord WHERE status = 'PUBLISHED'`),
      d1QuerySingle<{ c: number }>(`SELECT COUNT(*) AS c FROM ExamRecord WHERE status = 'REJECTED'`),
      d1QuerySingle<{ c: number }>(`SELECT COUNT(*) AS c FROM ExamSchedule WHERE isLocked = 1`),
      d1QuerySingle<{ c: number }>(`SELECT COUNT(*) AS c FROM ExamSchedule WHERE isPublished = 1`),
      d1Query<ExamRow>(
        `SELECT id, title, programSlug, semester, subject, examDate, startTime, durationMin, venue, totalMarks, isPublished, isLocked
         FROM ExamSchedule
         WHERE isPublished = 1 AND examDate >= ?
         ORDER BY examDate ASC
         LIMIT 5`,
        Date.now(),
      ),
      d1Query<ResultRow>(
        `SELECT
           r.id, r.title, r.subject, r.totalMarks, r.obtainedMarks, r.grade, r.status, r.publishedAt,
           u.name AS studentName,
           s.rollNo AS studentRollNo,
           s.programName AS studentProgramName
         FROM ExamRecord r
         LEFT JOIN Student s ON s.id = r.studentId
         LEFT JOIN User u ON u.id = s.userId
         WHERE r.status = 'PUBLISHED'
         ORDER BY r.publishedAt DESC
         LIMIT 6`,
      ),
    ]);

  const stats = [
    { key: "draft", value: draft?.c ?? 0 },
    { key: "verified", value: verified?.c ?? 0 },
    { key: "published", value: published?.c ?? 0 },
    { key: "rejected", value: rejected?.c ?? 0 },
    { key: "locked", value: lockedSchedules?.c ?? 0 },
    { key: "publishedSchedules", value: publishedSchedules?.c ?? 0 },
  ] as const;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="cms-frame-elevated cms-gold-line-top overflow-hidden p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="cms-eyebrow">Examinations Wing</p>
            <h2 className="cms-display-tight mt-2 text-3xl text-[#F8F6F0] sm:text-4xl">Controller&apos;s Desk</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#9A958C]">
              Verify faculty-entered marks, publish results to students and keep the
              exam calendar locked down. Every action is recorded in the audit trail.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/exam-controller/marks"
              className="cms-gold-metallic inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8941F]"
            >
              <BadgeCheck className="size-4" aria-hidden />
              Verify marks
            </Link>
            <Link
              href="/exam-controller/schedule"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#232323] bg-[#141414] px-4 py-2.5 text-sm font-semibold text-[#F8F6F0] transition-colors hover:border-[#B8941F]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8941F]"
            >
              <CalendarClock className="size-4 text-[#B8941F]" aria-hidden />
              Exam schedule
            </Link>
          </div>
        </div>
      </section>

      {/* KPI row */}
      <section aria-label="Examination statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          icon={Hourglass}
          label="Draft marks pending verification"
          value={stats[0].value}
          hint="Faculty entries waiting for your review"
        />
        <StatCard
          icon={BadgeCheck}
          label="Verified, awaiting publish"
          value={stats[1].value}
          hint="Checked once — publish when ready"
          tone="emerald"
        />
        <StatCard
          icon={Send}
          label="Published results"
          value={stats[2].value}
          hint="Visible to students on the portal"
        />
        <StatCard
          icon={CalendarClock}
          label="Upcoming published exams"
          value={upcoming.length}
          hint={`${stats[5].value} published exam(s) on the calendar`}
          tone="info"
        />
        <StatCard
          icon={Lock}
          label="Locked exam schedules"
          value={stats[4].value}
          hint="Frozen — cannot be edited until unlocked"
          tone="danger"
        />
        <StatCard
          icon={Users}
          label="Rejected entries"
          value={stats[3].value}
          hint="Sent back to faculty with remarks"
          tone="danger"
        />
      </section>

      {/* Upcoming exams + recent results */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="cms-frame p-6" aria-labelledby="upcoming-exams-heading">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="cms-eyebrow">Calendar</p>
              <h3 id="upcoming-exams-heading" className="cms-display mt-1.5 text-xl text-[#F8F6F0]">
                Next 5 upcoming exams
              </h3>
            </div>
            <Link href="/exam-controller/schedule" className="text-xs font-semibold text-[#B8941F] hover:text-[#E8D9A8]">
              View all →
            </Link>
          </div>

          {upcoming.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-[#232323] p-8 text-center">
              <CalendarClock className="mx-auto size-8 text-[#4A463F]" aria-hidden />
              <p className="mt-3 text-sm text-[#9A958C]">No published upcoming exams.</p>
              <p className="mt-1 text-xs text-[#6E6A63]">Publish an exam schedule to make it visible here and to students.</p>
            </div>
          ) : (
            <ul className="mt-5 max-h-96 space-y-3 overflow-y-auto pr-1">
              {upcoming.map((exam) => (
                <li key={exam.id} className="rounded-xl border border-[#232323] bg-[#121212] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#F8F6F0]">{exam.subject}</p>
                      <p className="mt-0.5 truncate text-xs text-[#9A958C]">
                        {exam.title} · {exam.programSlug.toUpperCase()} · Semester {exam.semester}
                      </p>
                    </div>
                    <span className="rounded-full border border-[#2E4A2E] bg-[#1B2D1B] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-[#7BC89B]">
                      {formatDate(exam.examDate)}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#6E6A63]">
                    <span>{exam.startTime} · {exam.durationMin} min</span>
                    {exam.venue && <span>{exam.venue}</span>}
                    <span>{exam.totalMarks} marks</span>
                    {fromBool(exam.isLocked) && <span className="text-[#E08A8A]">Locked</span>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="cms-frame p-6" aria-labelledby="recent-results-heading">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="cms-eyebrow">Results</p>
              <h3 id="recent-results-heading" className="cms-display mt-1.5 text-xl text-[#F8F6F0]">
                Recently published results
              </h3>
            </div>
            <Link href="/exam-controller/marks" className="text-xs font-semibold text-[#B8941F] hover:text-[#E8D9A8]">
              Manage →
            </Link>
          </div>

          {recentResults.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-[#232323] p-8 text-center">
              <CheckCircle2 className="mx-auto size-8 text-[#4A463F]" aria-hidden />
              <p className="mt-3 text-sm text-[#9A958C]">Nothing published yet.</p>
              <p className="mt-1 text-xs text-[#6E6A63]">Verified marks appear here the moment you publish them.</p>
            </div>
          ) : (
            <ul className="mt-5 max-h-96 space-y-3 overflow-y-auto pr-1">
              {recentResults.map((r) => (
                <li key={r.id} className="rounded-xl border border-[#232323] bg-[#121212] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#F8F6F0]">
                        {r.studentName ?? "Unlinked record"}
                        {r.studentRollNo && <span className="ml-2 font-mono text-[10px] text-[#6E6A63]">{r.studentRollNo}</span>}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[#9A958C]">
                        {r.subject} · {r.title}
                      </p>
                    </div>
                    <span className={`font-mono text-sm font-bold ${gradeTone(r.grade)}`}>{r.grade}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6E6A63]">
                      {r.obtainedMarks} / {r.totalMarks} marks
                    </span>
                    <span className="text-[10px] text-[#6E6A63]">
                      Published {r.publishedAt ? formatDateTime(r.publishedAt) : "—"}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
