/**
 * /teacher — Faculty dashboard.
 * Server-rendered straight from the DB (no client fetch): assigned courses,
 * today's PKT attendance coverage, pending DRAFT marks, recent notifications.
 * Layout mirrors the CMS dashboard (hero strip + KPI cards + module cards).
 */
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck2,
  ClipboardPen,
  Clock4,
  GraduationCap,
  Inbox,
  Users,
} from "lucide-react";
import { getAuthUser } from "@/lib/auth";
import { getTeacherCourses } from "@/lib/teacher-courses";
import { todayPKT } from "@/lib/pkt-date";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

const STATUS_COLORS: Record<string, string> = {
  PRESENT: "bg-emerald-400",
  ABSENT: "bg-red-400",
  LATE: "bg-amber-400",
  LEAVE: "bg-sky-400",
  EXCUSED: "bg-stone-400",
};

function formatPKTDate(value: string): string {
  const dt = new Date(`${value}T00:00:00Z`);
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(dt);
}

function timeAgo(date: Date | string): string {
  const ms = Date.now() - new Date(date).getTime();
  const min = Math.max(1, Math.floor(ms / 60000));
  if (min < 60) return `${min}m ago`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(
    new Date(date),
  );
}

export default async function TeacherDashboardPage() {
  const user = await getAuthUser();
  if (!user) {
    // Layout guard handles this; kept defensive for direct renders.
    return null;
  }

  const courses = await getTeacherCourses(user.sub, user.name);
  const courseIds = courses.map((c) => c.id);
  const today = todayPKT();

  const [todayRows, draftMarksCount, personalNotifs, systemNotifs] = await Promise.all([
    db.classAttendance.findMany({ where: { courseId: { in: courseIds }, date: today } }),
    db.examRecord.count({ where: { enteredBy: user.sub, status: "DRAFT" } }),
    db.notification.findMany({ where: { userId: user.sub }, orderBy: { createdAt: "desc" }, take: 6 }),
    db.systemNotification.findMany({
      where: { audience: { in: ["ALL", "STAFF"] } },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  const totalStudents = courses.reduce((sum, c) => sum + c.activeEnrollments, 0);
  const statusCounts: Record<string, number> = {};
  const markedByCourse = new Map<string, number>();
  for (const row of todayRows) {
    statusCounts[row.status] = (statusCounts[row.status] ?? 0) + 1;
    markedByCourse.set(row.courseId, (markedByCourse.get(row.courseId) ?? 0) + 1);
  }
  const registerTotal = courses.reduce((sum, c) => sum + c.activeEnrollments, 0);
  const registerDone = todayRows.length;

  const notifications = [
    ...personalNotifs.map((n) => ({
      id: n.id,
      kind: "personal" as const,
      title: n.title,
      body: n.body,
      meta: n.type,
      isRead: n.isRead,
      createdAt: n.createdAt,
    })),
    ...systemNotifs.map((n) => ({
      id: n.id,
      kind: "system" as const,
      title: n.title,
      body: n.body,
      meta: n.audience,
      isRead: true,
      createdAt: n.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6);

  const unreadPersonal = personalNotifs.filter((n) => !n.isRead).length;

  return (
    <div className="flex flex-col gap-6">
      {/* ---------- Hero strip ---------- */}
      <section className="relative overflow-hidden rounded-2xl border border-[#232323] bg-[#0E1A0E] shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
        <div
          className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-[#B8941F]/10 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-[#B8941F]/8 blur-3xl"
          aria-hidden
        />
        <div className="cms-grain absolute inset-0" aria-hidden />
        <div className="relative flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-2.5">
            <p className="cms-eyebrow">Teacher Portal · Faculty Workspace</p>
            <h1 className="cms-display-tight text-[28px] text-[#F8F6F0] sm:text-[34px]">
              {user.name}<span className="text-[#B8941F]">.</span>
            </h1>
            <p className="text-[13px] leading-relaxed text-[#9A958C]">
              {formatPKTDate(today)} · Asia/Karachi ·{" "}
              <span className="cms-mono text-[9px] text-[#B8941F]">{courses.length} assigned course(s)</span>
            </p>
            <div className="mt-1 flex flex-wrap gap-2">
              <Link
                href="/teacher/attendance"
                className="cms-gold-metallic inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[12px] font-semibold transition-all"
              >
                <CalendarCheck2 className="size-3.5" aria-hidden />
                Mark attendance
              </Link>
              <Link
                href="/teacher/marks"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#B8941F]/40 bg-[#B8941F]/10 px-4 py-1.5 text-[12px] font-medium text-[#E8D9A8] transition-colors hover:bg-[#B8941F]/20"
              >
                <ClipboardPen className="size-3.5" aria-hidden />
                Enter marks
              </Link>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-4 rounded-2xl border border-[#232323] bg-[#0A0A0A]/70 px-5 py-4 backdrop-blur">
            <GraduationCap className="size-9 text-[#B8941F]" strokeWidth={1.25} aria-hidden />
            <div>
              <p className="cms-display-tight text-2xl text-[#F8F6F0]">{totalStudents}</p>
              <p className="cms-mono text-[9px] text-[#9A958C]">Active students</p>
            </div>
          </div>
        </div>
        <div className="relative h-1 w-full bg-gradient-to-r from-[#B8941F]/70 via-[#B8941F]/25 to-transparent" aria-hidden />
      </section>

      {/* ---------- KPI cards ---------- */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="cms-frame p-4">
          <div className="flex items-center justify-between">
            <p className="cms-mono text-[9px]">My subjects</p>
            <BookOpen className="size-4 text-[#B8941F]" aria-hidden />
          </div>
          <p className="cms-display-tight mt-2 text-3xl text-[#F8F6F0]">{courses.length}</p>
          <p className="mt-1 text-[11px] text-[#6E6A63]">Assigned this semester</p>
        </div>
        <div className="cms-frame p-4">
          <div className="flex items-center justify-between">
            <p className="cms-mono text-[9px]">Today&apos;s register</p>
            <CalendarCheck2 className="size-4 text-[#B8941F]" aria-hidden />
          </div>
          <p className="cms-display-tight mt-2 text-3xl text-[#F8F6F0]">
            {registerDone}
            <span className="text-base text-[#6E6A63]"> / {registerTotal}</span>
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {Object.keys(statusCounts).length === 0 ? (
              <span className="inline-flex items-center gap-1 text-[11px] text-[#6E6A63]">
                <Clock4 className="size-3" aria-hidden /> Not marked yet
              </span>
            ) : (
              Object.entries(statusCounts).map(([status, count]) => (
                <span key={status} className="inline-flex items-center gap-1 text-[10px] text-[#9A958C]">
                  <span className={`h-1.5 w-1.5 rounded-full ${STATUS_COLORS[status] ?? "bg-stone-400"}`} aria-hidden />
                  {status.slice(0, 3).toUpperCase()} {count}
                </span>
              ))
            )}
          </div>
        </div>
        <div className="cms-frame p-4">
          <div className="flex items-center justify-between">
            <p className="cms-mono text-[9px]">Pending marks</p>
            <ClipboardPen className="size-4 text-[#B8941F]" aria-hidden />
          </div>
          <p className="cms-display-tight mt-2 text-3xl text-[#F8F6F0]">{draftMarksCount}</p>
          <p className="mt-1 text-[11px] text-[#6E6A63]">DRAFT entries awaiting verification</p>
        </div>
        <div className="cms-frame p-4">
          <div className="flex items-center justify-between">
            <p className="cms-mono text-[9px]">Notifications</p>
            <Inbox className="size-4 text-[#B8941F]" aria-hidden />
          </div>
          <p className="cms-display-tight mt-2 text-3xl text-[#F8F6F0]">
            {unreadPersonal}
            <span className="text-base text-[#6E6A63]"> unread</span>
          </p>
          <p className="mt-1 text-[11px] text-[#6E6A63]">{notifications.length} recent in inbox</p>
        </div>
      </div>

      {/* ---------- My courses ---------- */}
      <section aria-labelledby="my-courses-heading" className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 id="my-courses-heading" className="cms-display text-lg text-[#F8F6F0]">
            My subjects
          </h2>
          <Link
            href="/teacher/subjects"
            className="inline-flex items-center gap-1 text-[12px] text-[#B8941F] transition-colors hover:text-[#E8D9A8]"
          >
            All subjects <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </div>
        {courses.length === 0 ? (
          <div className="cms-frame flex flex-col items-center gap-2 p-8 text-center">
            <BookOpen className="size-8 text-[#6E6A63]" aria-hidden />
            <p className="text-[13px] font-medium text-[#F8F6F0]">No course assignments yet</p>
            <p className="max-w-sm text-[12px] leading-relaxed text-[#6E6A63]">
              Once the academic admin assigns you a subject (or your name matches the legacy
              instructor field), it appears here with its register and marks tools.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {courses.slice(0, 6).map((c) => (
              <article key={c.id} className="cms-frame flex flex-col gap-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="cms-mono text-[9px] text-[#B8941F]">{c.code}</p>
                    <h3 className="cms-display mt-1 truncate text-[15px] text-[#F8F6F0]">{c.title}</h3>
                  </div>
                  <span className="shrink-0 rounded-full border border-[#B8941F]/30 bg-[#B8941F]/10 px-2 py-0.5 text-[10px] text-[#E8D9A8]">
                    Sem {c.semester}
                  </span>
                </div>
                <p className="text-[11px] text-[#6E6A63]">
                  {c.programSlug} · {c.creditHours} credit hours ·{" "}
                  <span className="inline-flex items-center gap-1">
                    <Users className="size-3" aria-hidden /> {c.activeEnrollments} enrolled
                  </span>
                </p>
                <div className="mt-auto flex items-center gap-2 border-t border-[#1F1F1F] pt-3">
                  <Link
                    href={`/teacher/attendance?courseId=${c.id}`}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#232323] px-2 py-1.5 text-[11px] text-[#9A958C] transition-colors hover:border-[#B8941F]/40 hover:text-[#E8D9A8]"
                  >
                    <CalendarCheck2 className="size-3" aria-hidden />
                    {markedByCourse.get(c.id) ? `Marked ${markedByCourse.get(c.id)} today` : "Attendance"}
                  </Link>
                  <Link
                    href={`/teacher/marks?courseId=${c.id}`}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#232323] px-2 py-1.5 text-[11px] text-[#9A958C] transition-colors hover:border-[#B8941F]/40 hover:text-[#E8D9A8]"
                  >
                    <ClipboardPen className="size-3" aria-hidden /> Marks
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ---------- Recent notifications ---------- */}
      <section aria-labelledby="recent-notifs-heading" className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 id="recent-notifs-heading" className="cms-display text-lg text-[#F8F6F0]">
            Recent notifications
          </h2>
          <Link
            href="/teacher/notifications"
            className="inline-flex items-center gap-1 text-[12px] text-[#B8941F] transition-colors hover:text-[#E8D9A8]"
          >
            Open inbox <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </div>
        <div className="cms-frame max-h-96 overflow-y-auto teacher-scroll p-2">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center gap-2 p-6 text-center">
              <Inbox className="size-7 text-[#6E6A63]" aria-hidden />
              <p className="text-[12px] text-[#6E6A63]">No notifications yet.</p>
            </div>
          ) : (
            <ul className="divide-y divide-[#1F1F1F]">
              {notifications.map((n) => (
                <li key={`${n.kind}-${n.id}`} className="flex items-start gap-3 p-3">
                  <span
                    className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                      n.kind === "personal" && !n.isRead ? "bg-[#D4AF37]" : "bg-[#3D3D3D]"
                    }`}
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-[13px] font-medium text-[#F8F6F0]">{n.title}</p>
                      <span className="rounded-full border border-[#232323] px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-[#9A958C]">
                        {n.kind === "system" ? `Broadcast · ${n.meta}` : n.meta}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-relaxed text-[#6E6A63]">{n.body}</p>
                  </div>
                  <span className="shrink-0 text-[10px] text-[#6E6A63]">{timeAgo(n.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
