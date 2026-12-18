import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { d1Query } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { EmptyState, StudentStatusBadge, formatPKR, programName, initialsOf, CmsDate, PROGRAMS, SEMESTERS, STUDENT_STATUSES } from "@/components/cms/cms-ui-bits";
import { FadeIn } from "@/components/cms/cms-motion";
import { CmsStudentsTable } from "@/components/cms/cms-students-table";

export const metadata: Metadata = { title: "Students" };
export const dynamic = "force-dynamic";

export default async function CmsStudentsPage() {
  const students = await d1Query<{
    id: string;
    rollNo: string;
    userId: string;
    programSlug: string;
    programName: string;
    semester: number;
    section: string;
    status: string;
    cnic: string | null;
    phone: string | null;
    guardianName: string | null;
    admissionDate: string;
    fullName: string | null;
    email: string | null;
    isActive: number;
    lastLoginAt: string | null;
  }>(
    `SELECT s.id, s.rollNo, s.userId, s.programSlug, s.programName,
            s.semester, s.section, s.status, s.cnic, s.phone,
            s.guardianName, s.admissionDate,
            u.name AS fullName, u.email AS email, u.isActive AS isActive,
            u.lastLoginAt AS lastLoginAt
     FROM Student s
     LEFT JOIN User u ON u.id = s.userId
     ORDER BY datetime(s.admissionDate) DESC`,
  );

  // Pull enrollments and fee summaries in parallel
  const [enrollmentsByStudent, feeByStudent] = await Promise.all([
    students.length > 0
      ? d1Query<{ studentId: string; status: string; total: number }>(
          `SELECT studentId, status, COUNT(*) AS total
           FROM Enrollment
           WHERE studentId IN (${students.map(() => "?").join(",")})
           GROUP BY studentId, status`,
          ...students.map((s) => s.id),
        )
      : Promise.resolve([] as Array<{ studentId: string; status: string; total: number }>),
    students.length > 0
      ? d1Query<{ studentId: string; paidAmount: number; dueAmount: number }>(
          `SELECT studentId,
                  COALESCE(SUM(amountPaid), 0) AS paidAmount,
                  COALESCE(SUM(amountDue), 0) AS dueAmount
           FROM FeeRecord
           WHERE studentId IN (${students.map(() => "?").join(",")})
           GROUP BY studentId`,
          ...students.map((s) => s.id),
        )
      : Promise.resolve([] as Array<{ studentId: string; paidAmount: number; dueAmount: number }>),
  ]);

  const enrollmentMap = new Map<string, { active: number; completed: number }>();
  for (const e of enrollmentsByStudent) {
    const cur = enrollmentMap.get(e.studentId) ?? { active: 0, completed: 0 };
    if (e.status === "ACTIVE") cur.active += Number(e.total);
    if (e.status === "COMPLETED") cur.completed += Number(e.total);
    enrollmentMap.set(e.studentId, cur);
  }
  const feeMap = new Map<string, { paid: number; due: number }>();
  for (const f of feeByStudent) {
    feeMap.set(f.studentId, { paid: Number(f.paidAmount), due: Number(f.dueAmount) });
  }

  type Row = {
    id: string;
    rollNo: string;
    userId: string;
    programSlug: string;
    programName: string;
    semester: number;
    section: string;
    status: string;
    cnic: string | null;
    phone: string | null;
    guardianName: string | null;
    admissionDate: string;
    fullName: string | null;
    email: string | null;
    isActive: boolean;
    lastLoginAt: string | null;
    activeCourses: number;
    completedCourses: number;
    feePaid: number;
    feeDue: number;
    feeOutstanding: number;
  };

  const rows: Row[] = students.map((s) => {
    const enr = enrollmentMap.get(s.id) ?? { active: 0, completed: 0 };
    const fee = feeMap.get(s.id) ?? { paid: 0, due: 0 };
    return {
      id: s.id,
      rollNo: s.rollNo,
      userId: s.userId,
      programSlug: s.programSlug,
      programName: s.programName,
      semester: s.semester,
      section: s.section,
      status: s.status,
      cnic: s.cnic,
      phone: s.phone,
      guardianName: s.guardianName,
      admissionDate: s.admissionDate,
      fullName: s.fullName,
      email: s.email,
      isActive: s.isActive === 1,
      lastLoginAt: s.lastLoginAt,
      activeCourses: enr.active,
      completedCourses: enr.completed,
      feePaid: fee.paid,
      feeDue: fee.due,
      feeOutstanding: Math.max(fee.due - fee.paid, 0),
    };
  });

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Academics"
        title="Student directory"
        description={`${rows.length} students · searchable, filterable by programme, semester and status`}
        actions={
          <Link
            href="/cms/students/new"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 px-4 text-sm font-semibold text-[#1A0E0E] shadow-[0_2px_14px_rgba(212,175,55,0.3)] transition-all hover:shadow-[0_2px_20px_rgba(212,175,55,0.5)]"
          >
            <Plus className="size-4" /> New Student
          </Link>
        }
      />

      <FadeIn>
        <Suspense
          fallback={
            <div className="cms-frame h-64 animate-pulse" />
          }
        >
          <CmsStudentsTable
            rows={rows}
            programs={PROGRAMS.map((p) => ({ label: p.name, value: p.slug }))}
            semesters={SEMESTERS.map((s) => ({ label: `Semester ${s}`, value: String(s) }))}
            statuses={STUDENT_STATUSES.map((s) => ({ label: s.charAt(0) + s.slice(1).toLowerCase(), value: s }))}
          />
        </Suspense>
      </FadeIn>

      {rows.length === 0 ? (
        <FadeIn delay={0.1}>
          <EmptyState
            icon={<GraduationCapIcon />}
            title="No students yet"
            description="Create your first student record. We'll create a User account + Student record in one go and generate a strong password for you."
            action={
              <Link
                href="/cms/students/new"
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 px-3 py-1.5 text-xs font-semibold text-[#1A0E0E]"
              >
                <Plus className="size-3.5" /> Create first student
              </Link>
            }
          />
        </FadeIn>
      ) : null}
    </div>
  );
}

function GraduationCapIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21.42 10.922a1 1 0 0 0-.019-1.638L12 4 2.6 9.284a1 1 0 0 0 0 1.432l9.4 5.286a1 1 0 0 0 1 0l8.42-4.08" />
      <path d="M22 10v6" />
      <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" />
    </svg>
  );
}
