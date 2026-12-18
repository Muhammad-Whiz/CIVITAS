/**
 * /portal/dashboard - the digital campus (spec §07).
 * Server-rendered from the shared student data layer; interactive module
 * tabs and stat cards are client components fed with the same payload as
 * /api/portal/me (Lucide icons must stay inside the client boundary).
 */
import Image from "next/image";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/auth";
import { getStudentDashboard } from "@/lib/portal-data";
import { firstNameOf, formatDate } from "@/lib/portal-format";
import { DashboardStats, DashboardTabs } from "@/components/portal/dashboard-tabs";

export const metadata = {
  title: "Dashboard",
};

export const dynamic = "force-dynamic";

export default async function PortalDashboardPage() {
  const user = await getAuthUser();
  if (!user) redirect("/portal");
  if (user.role !== "STUDENT" || !user.studentId) redirect("/admin");

  const data = await getStudentDashboard(user.studentId);
  if (!data) redirect("/portal");

  const { student } = data;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      {/* ---------- Welcome banner ---------- */}
      <section className="relative overflow-hidden rounded-2xl bg-pine text-white shadow-[0_20px_60px_rgba(11,31,23,0.35)]">
        <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-pine-deep via-pine to-pine-deep" aria-hidden />
        <div className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-gold/15 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-gold/10 blur-3xl" aria-hidden />
        <div className="absolute inset-0 grain" aria-hidden />

        <div className="relative flex flex-col gap-6 p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-3">
            <p className="font-mono-label text-[10px] text-gold">Student Portal · Digital Campus</p>
            <h1 className="display-tight text-[28px] text-white sm:text-[36px]">
              Welcome back, {firstNameOf(student.name)}<span className="text-gold">.</span>
            </h1>
            <p className="text-[13.5px] text-white/70">
              {student.programName} · Semester {student.semester} ·{" "}
              <span className="font-mono-label text-[10px] text-gold">{student.rollNo}</span>
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 font-mono-label text-[9px] text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden />
                {student.status}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono-label text-[9px] text-white/70">
                Admitted {formatDate(student.admissionDate)}
              </span>
            </div>
          </div>

          {/* Real photo strip */}
          <div className="card-media relative hidden h-36 w-64 shrink-0 md:block lg:h-40 lg:w-80">
            <Image
              src="/real-assets/campus-event-1.jpg"
              alt="Students studying in the Pine Hills library"
              fill
              sizes="320px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-linear-to-t from-pine-deep/70 to-transparent" aria-hidden />
          </div>
        </div>

        <div className="relative h-1 w-full bg-linear-to-r from-gold/70 via-gold/25 to-transparent" aria-hidden />
      </section>

      {/* ---------- Stat cards (client boundary) ---------- */}
      <DashboardStats data={data} />

      {/* ---------- Module tabs ---------- */}
      <DashboardTabs data={data} />
    </div>
  );
}
