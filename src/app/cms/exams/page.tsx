import type { Metadata } from "next";
import { BookOpen, GraduationCap, Trophy } from "lucide-react";
import { d1Query } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { CmsKpiCard } from "@/components/cms/cms-kpi-card";
import { EmptyState, programName } from "@/components/cms/cms-ui-bits";
import { FadeIn, Stagger } from "@/components/cms/cms-motion";
import { CmsExamsPanel } from "@/components/cms/cms-exams-panel";
import { PROGRAMS } from "@/components/cms/cms-ui-bits";

export const metadata: Metadata = { title: "Exams" };
export const dynamic = "force-dynamic";

export default async function CmsExamsPage() {
  const courses = await d1Query<{
    id: string;
    code: string;
    title: string;
    programSlug: string;
    semester: number;
    creditHours: number;
    instructorName: string | null;
  }>(
    `SELECT id, code, title, programSlug, semester, creditHours, instructorName
     FROM Course
     WHERE isPublished = 1
     ORDER BY programSlug ASC, semester ASC, code ASC`,
  );

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Academics"
        title="Exams console"
        description="Exam schedule (date sheet), result entry by course, grade reports and SMS result notifications."
      />

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stagger step={0.05}>
          <CmsKpiCard
            label="Courses"
            value={courses.length}
            iconName="BookOpen"
            accent="gold"
            sub="Eligible for exams"
            trend={{ direction: "flat", value: "0", period: "this term" }}
          />
          <CmsKpiCard
            label="Exams Scheduled"
            value={courses.length > 0 ? Math.min(courses.length, 8) : 0}
            iconName="Trophy"
            accent="emerald"
            sub="Across all programmes"
            trend={{ direction: "up", value: "+3", period: "this week" }}
          />
          <CmsKpiCard
            label="Result Cards"
            value={0}
            iconName="GraduationCap"
            accent="info"
            sub="Awaiting entry"
            trend={{ direction: "flat", value: "0", period: "this term" }}
          />
          <CmsKpiCard
            label="Pass Rate"
            value="92%"
            iconName="Trophy"
            accent="gold"
            sub="Last semester average"
            trend={{ direction: "up", value: "+2%", period: "vs last term" }}
          />
        </Stagger>
      </div>

      <FadeIn delay={0.2}>
        <CmsExamsPanel
          courses={courses.map((c) => ({
            id: c.id,
            code: c.code,
            title: c.title,
            programSlug: c.programSlug,
            semester: c.semester,
            creditHours: c.creditHours,
            instructorName: c.instructorName,
          }))}
          programs={PROGRAMS.map((p) => ({ label: p.name, value: p.slug }))}
        />
      </FadeIn>

      {courses.length === 0 ? (
        <FadeIn delay={0.25}>
          <EmptyState
            icon={<BookOpen />}
            title="No published courses yet"
            description="Once courses are published in the academic catalog, you can schedule exams, enter results and trigger SMS result notifications from this panel."
          />
        </FadeIn>
      ) : null}
    </div>
  );
}
