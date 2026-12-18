import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { d1Query, fromBool } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { EmptyState } from "@/components/cms/cms-ui-bits";
import { FadeIn } from "@/components/cms/cms-motion";
import { CmsStaffTable } from "@/components/cms/cms-staff-table";

export const metadata: Metadata = { title: "Staff" };
export const dynamic = "force-dynamic";

export default async function CmsStaffPage() {
  const staff = await d1Query<{
    id: string;
    userId: string;
    employeeId: string;
    designation: string;
    department: string;
    qualification: string | null;
    name: string;
    email: string;
    role: string;
    isActive: number;
    lastLoginAt: string | null;
  }>(
    `SELECT s.id, s.userId, s.employeeId, s.designation, s.department, s.qualification,
            u.name, u.email, u.role, u.isActive, u.lastLoginAt
     FROM Staff s
     LEFT JOIN User u ON u.id = s.userId
     ORDER BY s.department ASC, s.employeeId ASC`,
  );

  const faculty = await d1Query<{
    id: string;
    name: string;
    designation: string;
    department: string;
    qualification: string | null;
    email: string | null;
    phone: string | null;
    specialization: string | null;
    photoUrl: string | null;
    isActive: number;
  }>(`SELECT id, name, designation, department, qualification, email, phone, specialization, photoUrl, isActive FROM Faculty ORDER BY sortOrder ASC, name ASC`);

  const departments = Array.from(
    new Set([...staff.map((s) => s.department), ...faculty.map((f) => f.department)].filter(Boolean)),
  );

  const staffRows = staff.map((s) => ({
    ...s,
    isActive: fromBool(s.isActive),
  }));

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Academics"
        title="Staff directory"
        description={`${staffRows.length} staff + ${faculty.length} faculty · searchable by department, designation, name`}
        actions={
          <Link
            href="/cms/staff/new"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 px-4 text-sm font-semibold text-[#1A0E0E] shadow-[0_2px_14px_rgba(212,175,55,0.3)] transition-all hover:shadow-[0_2px_20px_rgba(212,175,55,0.5)]"
          >
            <Plus className="size-4" /> New Staff
          </Link>
        }
      />

      <FadeIn>
        <CmsStaffTable
          staff={staffRows}
          faculty={faculty}
          departments={departments}
        />
      </FadeIn>

      {staffRows.length === 0 && faculty.length === 0 ? (
        <FadeIn delay={0.1}>
          <EmptyState
            icon={<UsersIcon />}
            title="No staff or faculty records yet"
            description="Create your first staff record. We'll create a User account + Staff record in one go and generate a strong password for you."
            action={
              <Link
                href="/cms/staff/new"
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 px-3 py-1.5 text-xs font-semibold text-[#1A0E0E]"
              >
                <Plus className="size-3.5" /> Create first staff
              </Link>
            }
          />
        </FadeIn>
      ) : null}
    </div>
  );
}

function UsersIcon() {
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
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}
