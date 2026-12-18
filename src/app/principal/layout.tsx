import type { Metadata, Viewport } from "next";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/auth";
import { PortalShell } from "@/components/portal-shell/portal-shell";
import "../cms/cms.css";
import "./principal.css";

export const metadata: Metadata = {
  title: {
    default: "Principal's Office",
    template: "%s · Pine Hills Principal",
  },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
  width: "device-width",
  initialScale: 1,
};

export const dynamic = "force-dynamic";

const PRINCIPAL_ROLES = ["PRINCIPAL", "SUPER_ADMIN"];

/**
 * Principal portal layout — role-guarded shell.
 * Authoritative check happens here (middleware is only a first-line UX
 * optimization); non-PRINCIPAL staff are bounced to the CMS login.
 */
export default async function PrincipalLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthUser();
  if (!user) redirect("/cms");
  if (!PRINCIPAL_ROLES.includes(user.role)) redirect("/cms");

  return (
    <div data-principal-root>
      <PortalShell
        portalLabel="Principal's Office"
        portalTag="Institutional Oversight"
        storageKey="principal-sidebar-collapsed"
        user={{ name: user.name, email: user.email, role: user.role }}
        nav={[
          { href: "/principal", label: "Dashboard", icon: "dashboard", exact: true },
          { href: "/principal/approvals", label: "Approvals", icon: "approvals" },
          { href: "/principal/reports", label: "Reports", icon: "reports" },
        ]}
      >
        {children}
      </PortalShell>
    </div>
  );
}
