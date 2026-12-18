import type { Metadata } from "next";
import { d1Query } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { CmsAttendancePanel } from "@/components/cms/cms-attendance-panel";
import { FadeIn } from "@/components/cms/cms-motion";
import { PROGRAMS } from "@/components/cms/cms-ui-bits";

export const metadata: Metadata = { title: "Attendance" };
export const dynamic = "force-dynamic";

export default async function CmsAttendancePage() {
  // Pull students for the attendance roll-call picker
  const students = await d1Query<{
    id: string;
    rollNo: string;
    fullName: string | null;
    programSlug: string;
    programName: string;
    semester: number;
    section: string;
    phone: string | null;
  }>(
    `SELECT s.id, s.rollNo, s.programSlug, s.programName, s.semester, s.section, s.phone,
            u.name AS fullName
     FROM Student s
     LEFT JOIN User u ON u.id = s.userId
     WHERE s.status = 'ACTIVE'
     ORDER BY s.programSlug ASC, s.semester ASC, s.rollNo ASC
     LIMIT 200`,
  );

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Academics"
        title="Attendance console"
        description="Biometric simulation, class-wise roll-call, monthly reports and SMS alerts for absentees."
      />

      <FadeIn>
        <CmsAttendancePanel
          students={students.map((s) => ({
            id: s.id,
            rollNo: s.rollNo,
            fullName: s.fullName ?? s.rollNo,
            programSlug: s.programSlug,
            programName: s.programName,
            semester: s.semester,
            section: s.section,
            phone: s.phone,
          }))}
          programs={PROGRAMS.map((p) => ({ label: p.name, value: p.slug }))}
        />
      </FadeIn>
    </div>
  );
}
