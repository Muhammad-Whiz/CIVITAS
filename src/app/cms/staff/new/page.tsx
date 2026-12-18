/**
 * /cms/staff/new — Create Staff form.
 *
 * Server guard: SUPER_ADMIN | ACADEMIC_ADMIN. The form is a client
 * component (StaffCreateForm) that POSTs to /api/admin/staff.
 */
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/auth";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { FadeIn } from "@/components/cms/cms-motion";
import { StaffCreateForm } from "@/components/cms/staff-create-form";

export const metadata = { title: "New Staff" };
export const dynamic = "force-dynamic";

export default async function NewStaffPage() {
  const user = await getAuthUser();
  if (!user) redirect("/cms");
  if (user.role !== "SUPER_ADMIN" && user.role !== "ACADEMIC_ADMIN") {
    redirect("/cms");
  }

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Academics · Create"
        title="New staff member"
        description="Create a User account + Staff record in one go. Pick a role, fill in designation & department, and we'll generate a strong 12-char password if you don't supply one."
      />
      <FadeIn>
        <StaffCreateForm
          canCreateSuperAdmin={user.role === "SUPER_ADMIN"}
        />
      </FadeIn>
    </div>
  );
}
