import type { Metadata } from "next";
import { d1Query, fromBool } from "@/lib/d1";
import { getAuthUser } from "@/lib/auth";
import { EmptyState } from "@/components/admin/ui-bits";
import { FacultyTable, type AdminFaculty } from "@/app/admin/faculty/faculty-table";

export const metadata: Metadata = { title: "Faculty" };
export const dynamic = "force-dynamic";

type FacultyRow = {
  id: string;
  staffId: string;
  name: string;
  designation: string;
  department: string;
  qualification: string | null;
  email: string | null;
  phone: string | null;
  specialization: string | null;
  joinDate: string;
  isActive: number;
  sortOrder: number;
  photoUrl: string | null;
  bio: string | null;
  createdAt: string;
  updatedAt: string;
};

export default async function FacultyListPage() {
  const user = await getAuthUser();
  const canManage = user?.role === "SUPER_ADMIN" || user?.role === "ACADEMIC_ADMIN";

  const faculty = await d1Query<FacultyRow>(
    `SELECT * FROM Faculty
       ORDER BY sortOrder ASC, name ASC
       LIMIT 200`,
  );

  if (!canManage && faculty.length === 0) {
    return (
      <div className="py-10">
        <EmptyState
          title="Faculty management is restricted"
          description="Only Super Admin and Academic Admin accounts can add or edit faculty records."
        />
      </div>
    );
  }

  // D1 returns the SQLite DATETIME column as an ISO string; the original
  // Prisma-backed version returned Date objects, so keep the shape consistent
  // for the client component (AdminDate accepts both).
  const serializable: AdminFaculty[] = faculty.map((f) => ({
    id: f.id,
    name: f.name,
    designation: f.designation,
    department: f.department,
    email: f.email,
    phone: f.phone,
    isActive: fromBool(f.isActive),
    sortOrder: f.sortOrder,
    joinDate: f.joinDate,
  }));

  return <FacultyTable initialFaculty={serializable} canManage={canManage} />;
}
