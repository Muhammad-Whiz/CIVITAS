/**
 * /cms/change-password — admin-facing self-service password change.
 *
 * Server guard: SUPER_ADMIN | ADMISSIONS_ADMIN | ACADEMIC_ADMIN |
 * FINANCE_ADMIN | FACULTY | CONTENT_EDITOR (i.e. ADMIN_ROLES). The
 * form POSTs to /api/auth/change-password. On success, redirects to
 * /cms/dashboard with a success toast.
 *
 * Dark obsidian + gold theme matching the rest of the CMS shell.
 */
import { redirect } from "next/navigation";
import { getAuthUser, ADMIN_ROLES } from "@/lib/auth";
import { ChangePasswordForm } from "@/components/auth/change-password-form";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { FadeIn } from "@/components/cms/cms-motion";

export const metadata = {
  title: "Change Password",
};

export const dynamic = "force-dynamic";

export default async function CmsChangePasswordPage() {
  const user = await getAuthUser();
  if (!user) redirect("/cms");
  if (!(ADMIN_ROLES as string[]).includes(user.role)) redirect("/cms");

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="System · Security"
        title="Change your password"
        description="All other sessions on every other device will be logged out. You'll stay signed in here."
      />
      <FadeIn>
        <ChangePasswordForm
          theme="cms"
          redirectOnSuccess="/cms/dashboard"
          successMessage="Password changed. All other sessions have been logged out."
        />
      </FadeIn>
    </div>
  );
}
