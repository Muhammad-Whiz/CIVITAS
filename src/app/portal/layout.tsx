/**
 * /portal layout - Student Portal application shell.
 * <AppChrome /> hides the public website header/footer (body[data-chrome="app"]);
 * PortalShell renders the shadcn sidebar + topbar on every route EXCEPT the
 * sign-in screen, which it passes through bare.
 *
 * Additive behaviour (Task: STUDENT-FACULTY-MGMT-1):
 * When an admin is impersonating a student (via
 * /api/admin/students/[id]/impersonate), the JWT's `sub` is the student's
 * User id and role=STUDENT — so PortalShell renders the student portal
 * for the admin. We additionally call getAuthUser() server-side to detect
 * the `imp` claim and render the ImpersonationBanner sticky above the
 * portal shell. Non-impersonation sessions render no banner.
 */
import { AppChrome } from "@/components/site/app-chrome";
import { PortalShell } from "@/components/portal/portal-shell";
import { ImpersonationBanner } from "@/components/cms/impersonation-banner";
import { getAuthUser } from "@/lib/auth";

export const metadata = {
  title: "Student Portal",
  description:
    "The Pine Hills INAHS digital campus. Courses, documents, fee ledger, announcements and calendar for enrolled students.",
};

export const dynamic = "force-dynamic";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthUser();
  const impersonator = user?.impersonator ?? null;

  return (
    <>
      <AppChrome />
      {impersonator && user ? (
        <ImpersonationBanner
          impersonator={impersonator}
          targetName={user.name}
          targetEmail={user.email}
        />
      ) : null}
      <PortalShell>{children}</PortalShell>
    </>
  );
}
