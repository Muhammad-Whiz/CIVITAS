import type { Metadata } from "next";
import { getAuthUser, ADMIN_ROLES } from "@/lib/auth";
import { AppChrome } from "@/components/site/app-chrome";
import { AdminShell } from "@/components/admin/admin-shell";

export const metadata: Metadata = {
  title: {
    default: "CMS Console",
    template: "%s · Pine Hills CMS",
  },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Admin layout - only ADMIN_ROLES get the CMS app shell (spec §30/§31).
 * Students or unauthenticated visitors land on the bare login page.
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthUser();
  const isAdmin = !!user && (ADMIN_ROLES as string[]).includes(user.role);

  return (
    <>
      <AppChrome />
      {isAdmin ? (
        <AdminShell user={{ name: user.name, email: user.email, role: user.role }}>{children}</AdminShell>
      ) : (
        <div className="min-h-screen">{children}</div>
      )}
    </>
  );
}
