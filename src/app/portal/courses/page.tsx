import { requireStudentPage } from "@/lib/portal-page";
import { CoursesSection } from "@/components/portal/sections";
import { PageHeading } from "@/components/portal/page-heading";

export const metadata = {
  title: "My Courses",
};

export const dynamic = "force-dynamic";

export default async function PortalCoursesPage() {
  const data = await requireStudentPage();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-7">
      <PageHeading
        eyebrow="Digital Campus · Academics"
        title="My Courses"
        description="Your registered courses, instructors and progress. Plus the semester journey ahead."
      />
      <CoursesSection enrollments={data.enrollments} programSlug={data.student.programSlug} semester={data.student.semester} />
    </div>
  );
}
