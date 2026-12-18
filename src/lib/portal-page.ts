/**
 * Shared server guard for portal sub-pages - resolves the authenticated
 * STUDENT (or redirects), then loads the shared dashboard payload.
 */
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/auth";
import { getStudentDashboard, type StudentDashboardData } from "@/lib/portal-data";

export async function requireStudentPage(): Promise<StudentDashboardData> {
  const user = await getAuthUser();
  if (!user) redirect("/portal");
  if (user.role !== "STUDENT" || !user.studentId) redirect("/admin");

  const data = await getStudentDashboard(user.studentId);
  if (!data) redirect("/portal");
  return data;
}
