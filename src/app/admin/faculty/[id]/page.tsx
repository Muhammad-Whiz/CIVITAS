import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { d1QuerySingle, fromBool } from "@/lib/d1";
import { getAuthUser } from "@/lib/auth";
import { EmptyState } from "@/components/admin/ui-bits";
import { FacultyEditor, type FacultyFormData } from "@/app/admin/faculty/[id]/faculty-editor";

export const metadata: Metadata = { title: "Edit Faculty" };
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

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

export default async function FacultyDetailPage({ params }: Params) {
  const user = await getAuthUser();
  const canManage = user?.role === "SUPER_ADMIN" || user?.role === "ACADEMIC_ADMIN";
  const { id } = await params;

  // New-record mode - only authorised users see the empty editor
  if (id === "new") {
    if (!canManage) {
      return (
        <div className="py-10">
          <EmptyState
            title="Adding faculty is restricted"
            description="Only Super Admin and Academic Admin accounts can add teaching staff."
          />
        </div>
      );
    }
    return <FacultyEditor facultyId={null} initial={null} />;
  }

  if (!canManage) {
    return (
      <div className="py-10">
        <EmptyState
          title="Editing faculty is restricted"
          description="Only Super Admin and Academic Admin accounts can edit faculty profiles."
        />
      </div>
    );
  }

  const faculty = await d1QuerySingle<FacultyRow>(
    `SELECT * FROM Faculty WHERE id = ?`,
    id,
  );
  if (!faculty) return notFound();

  const initial: FacultyFormData = {
    name: faculty.name,
    designation: faculty.designation,
    department: faculty.department,
    qualification: faculty.qualification ?? "",
    specialization: faculty.specialization ?? "",
    email: faculty.email ?? "",
    phone: faculty.phone ?? "",
    photoUrl: faculty.photoUrl ?? "",
    bio: faculty.bio ?? "",
    sortOrder: faculty.sortOrder,
    isActive: fromBool(faculty.isActive),
  };

  return <FacultyEditor facultyId={faculty.id} initial={initial} />;
}
