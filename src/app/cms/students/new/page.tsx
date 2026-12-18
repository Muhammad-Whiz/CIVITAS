/**
 * /cms/students/new — Create Student form.
 *
 * Server guard: SUPER_ADMIN | ADMISSIONS_ADMIN. The form is a client
 * component (StudentCreateForm) that POSTs to /api/admin/students.
 *
 * On success, shows a "Student created" success card with the
 * auto-generated password in a copyable input (admin clicks copy,
 * then shares it with the student). Includes a "Create another"
 * button that resets the form.
 */
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/auth";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { FadeIn } from "@/components/cms/cms-motion";
import { StudentCreateForm } from "@/components/cms/student-create-form";
import { PROGRAMS, SEMESTERS } from "@/components/cms/cms-ui-bits";

export const metadata = { title: "New Student" };
export const dynamic = "force-dynamic";

export default async function NewStudentPage() {
  const user = await getAuthUser();
  if (!user) redirect("/cms");
  if (user.role !== "SUPER_ADMIN" && user.role !== "ADMISSIONS_ADMIN") {
    redirect("/cms");
  }

  const programOptions = PROGRAMS.map((p) => ({ slug: p.slug, name: p.name }));

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Academics · Create"
        title="New student"
        description="Create a User account + Student record in one go. If you don't supply a password, we'll generate a strong 12-char one and show it to you once."
      />
      <FadeIn>
        <StudentCreateForm
          programs={programOptions}
          semesters={[...SEMESTERS]}
        />
      </FadeIn>
    </div>
  );
}
