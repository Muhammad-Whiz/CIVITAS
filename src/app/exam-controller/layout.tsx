import type { Metadata, Viewport } from "next";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/auth";
import { PortalShell } from "@/components/portal-shell/portal-shell";
import "../cms/cms.css";
import "./ecp.css";

export const metadata: Metadata = {
  title: {
    default: "Exam Controller Portal",
    template: "%s · Pine Hills Examinations",
  },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
  width: "device-width",
  initialScale: 1,
};

export const dynamic = "force-dynamic";

const EXAM_CONTROLLER_ROLES = ["EXAM_CONTROLLER", "SUPER_ADMIN"];

/**
 * Exam Controller portal layout — role-guarded shell.
 * Authoritative check happens here (middleware is only a first-line UX
 * optimization); non-EXAM_CONTROLLER staff are bounced to the CMS login.
 */
export default async function ExamControllerLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthUser();
  if (!user) redirect("/cms");
  if (!EXAM_CONTROLLER_ROLES.includes(user.role)) redirect("/cms");

  return (
    <div data-ecp-root>
      <PortalShell
        portalLabel="Exam Controller"
        portalTag="Examinations Wing"
        storageKey="ecp-sidebar-collapsed"
        user={{ name: user.name, email: user.email, role: user.role }}
        nav={[
          { href: "/exam-controller", label: "Dashboard", icon: "dashboard", exact: true },
          { href: "/exam-controller/schedule", label: "Exam Schedule", icon: "schedule" },
          { href: "/exam-controller/marks", label: "Marks Verification", icon: "shield" },
        ]}
      >
        {children}
      </PortalShell>
    </div>
  );
}
