/**
 * /portal/change-password — student-facing self-service password change.
 *
 * Server guard: requireStudentPage() — redirects to /portal if not a
 * signed-in STUDENT. The form itself is a client component
 * (ChangePasswordForm) that POSTs to /api/auth/change-password.
 *
 * On success, the form redirects to /portal/dashboard with a success
 * toast ("Password changed. All other sessions have been logged out.").
 * The server sets a fresh session cookie (for the bumped tokenVersion)
 * so the student stays signed in here; all their other devices are
 * logged out.
 */
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/auth";
import { ChangePasswordForm } from "@/components/auth/change-password-form";
import { PageHeading } from "@/components/portal/page-heading";

export const metadata = {
  title: "Change Password",
};

export const dynamic = "force-dynamic";

export default async function PortalChangePasswordPage() {
  const user = await getAuthUser();
  if (!user) redirect("/portal");
  if (user.role !== "STUDENT" || !user.studentId) redirect("/admin");

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-7">
      <PageHeading
        eyebrow="Digital Campus · Account"
        title="Change Password"
        description="Update your portal password. We'll log you out of every other device you were signed in on."
      />
      <ChangePasswordForm
        theme="portal"
        redirectOnSuccess="/portal/dashboard"
        successMessage="Password changed. All other sessions have been logged out."
      />
    </div>
  );
}
