import type { Metadata } from "next";
import { d1Query } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { CmsTimetablePanel } from "@/components/cms/cms-timetable-panel";
import { FadeIn } from "@/components/cms/cms-motion";

export const metadata: Metadata = { title: "Timetable" };
export const dynamic = "force-dynamic";

export default async function CmsTimetablePage() {
  const courses = await d1Query<{
    id: string;
    code: string;
    title: string;
    programSlug: string;
    semester: number;
    instructorName: string | null;
  }>(
    `SELECT id, code, title, programSlug, semester, instructorName
     FROM Course
     WHERE isPublished = 1
     ORDER BY programSlug ASC, semester ASC, code ASC`,
  );

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Academics"
        title="Class timetable"
        description="Weekly grid view with course/teacher assignment and room allocation. Per-programme, per-section scheduling."
      />

      <FadeIn>
        <CmsTimetablePanel courses={courses} />
      </FadeIn>
    </div>
  );
}
