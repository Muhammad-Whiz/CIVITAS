import type { Metadata, Viewport } from "next";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/auth";
import { TeacherShell } from "@/components/teacher/teacher-shell";
import "../cms/cms.css";
import "./teacher.css";

export const metadata: Metadata = {
  title: {
    default: "Teacher Portal · Pine Hills INAHS",
    template: "%s · Pine Hills Teacher Portal",
  },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
  width: "device-width",
  initialScale: 1,
};

export const dynamic = "force-dynamic";

/**
 * /teacher layout — Faculty Portal application shell.
 *
 * Role guard (authoritative, server-side): the edge middleware already
 * redirects anonymous users to /cms; here we re-verify with getAuthUser()
 * (DB-backed: isActive + tokenVersion) and redirect any non-faculty session
 * to /cms. SUPER_ADMIN passes so institute admins can support faculty.
 */
export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthUser();
  if (!user) redirect("/cms");
  if (user.role !== "FACULTY" && user.role !== "SUPER_ADMIN") redirect("/cms");

  return (
    <TeacherShell user={{ name: user.name, email: user.email, role: user.role }}>
      {children}
    </TeacherShell>
  );
}
