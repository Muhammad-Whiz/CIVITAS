/**
 * /teacher/subjects — all courses assigned to the signed-in faculty.
 * Shows how each match was resolved (instructorId vs legacy instructorName)
 * plus enrollment counts and quick links into the register / marks tools.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarCheck2, ClipboardPen, GraduationCap, Users } from "lucide-react";
import { getAuthUser } from "@/lib/auth";
import { getTeacherCourses } from "@/lib/teacher-courses";

export const metadata: Metadata = { title: "My Subjects" };
export const dynamic = "force-dynamic";

export default async function TeacherSubjectsPage() {
  const user = await getAuthUser();
  if (!user) return null;

  const courses = await getTeacherCourses(user.sub, user.name);
  const totalStudents = courses.reduce((sum, c) => sum + c.activeEnrollments, 0);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1.5">
        <p className="cms-eyebrow">Teacher Portal · Teaching Load</p>
        <h1 className="cms-display-tight text-2xl text-[#F8F6F0] sm:text-3xl">My subjects</h1>
        <p className="text-[13px] text-[#9A958C]">
          {courses.length} course{courses.length === 1 ? "" : "s"} ·{" "}
          <span className="inline-flex items-center gap-1">
            <Users className="size-3.5 text-[#B8941F]" aria-hidden /> {totalStudents} active enrolments
          </span>
        </p>
      </header>

      {courses.length === 0 ? (
        <div className="cms-frame flex flex-col items-center gap-2 p-8 text-center">
          <GraduationCap className="size-8 text-[#6E6A63]" aria-hidden />
          <p className="text-[13px] font-medium text-[#F8F6F0]">Nothing assigned yet</p>
          <p className="max-w-md text-[12px] leading-relaxed text-[#6E6A63]">
            Courses appear here when the academic admin sets your user account in the course&apos;s
            instructor field, or when the legacy instructor name matches your account name exactly.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((c) => (
            <article key={c.id} className="cms-frame flex flex-col gap-3 p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="cms-mono text-[9px] text-[#B8941F]">{c.code}</p>
                  <h2 className="cms-display mt-1 text-[16px] leading-snug text-[#F8F6F0]">{c.title}</h2>
                </div>
                <span className="shrink-0 rounded-full border border-[#B8941F]/30 bg-[#B8941F]/10 px-2 py-0.5 text-[10px] text-[#E8D9A8]">
                  Sem {c.semester}
                </span>
              </div>
              <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11.5px]">
                <div>
                  <dt className="text-[#6E6A63]">Programme</dt>
                  <dd className="truncate text-[#B5B0A6]">{c.programSlug}</dd>
                </div>
                <div>
                  <dt className="text-[#6E6A63]">Credit hours</dt>
                  <dd className="text-[#B5B0A6]">{c.creditHours}</dd>
                </div>
                <div>
                  <dt className="text-[#6E6A63]">Enrolled (active)</dt>
                  <dd className="text-[#B5B0A6]">
                    {c.activeEnrollments}
                    <span className="text-[#6E6A63]"> / {c.totalEnrollments}</span>
                  </dd>
                </div>
                <div>
                  <dt className="text-[#6E6A63]">Matched by</dt>
                  <dd className="text-[#B5B0A6]">{c.matchedBy === "instructorId" ? "Account ID" : "Legacy name"}</dd>
                </div>
              </dl>
              <div className="mt-auto flex items-center gap-2 border-t border-[#1F1F1F] pt-3">
                <Link
                  href={`/teacher/attendance?courseId=${c.id}`}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#232323] px-2 py-2 text-[11px] text-[#9A958C] transition-colors hover:border-[#B8941F]/40 hover:text-[#E8D9A8]"
                >
                  <CalendarCheck2 className="size-3.5" aria-hidden /> Register
                </Link>
                <Link
                  href={`/teacher/marks?courseId=${c.id}`}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#232323] px-2 py-2 text-[11px] text-[#9A958C] transition-colors hover:border-[#B8941F]/40 hover:text-[#E8D9A8]"
                >
                  <ClipboardPen className="size-3.5" aria-hidden /> Marks
                </Link>
                <Link
                  href={`/teacher/attendance?courseId=${c.id}`}
                  className="flex size-8 items-center justify-center rounded-lg border border-[#B8941F]/30 text-[#B8941F] transition-colors hover:bg-[#B8941F]/10"
                  aria-label={`Open register for ${c.title}`}
                >
                  <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
