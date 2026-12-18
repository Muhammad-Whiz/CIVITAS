/**
 * GET /api/portal/me - aggregated data for the authenticated student.
 *
 * Server-side auth REQUIRED: requireRole(["STUDENT"]) → 401 (no session)
 * or 403 (wrong role). Returns profile + enrollments + fee ledger +
 * documents + latest announcements + computed fee outstanding in ONE payload.
 */
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { getStudentDashboard } from "@/lib/portal-data";

export const dynamic = "force-dynamic";

export async function GET() {
  const guard = await requireRole(["STUDENT"]);
  if (!guard.ok) {
    return NextResponse.json({ error: guard.error }, { status: guard.status });
  }

  // A STUDENT user must have a student profile row.
  if (!guard.user.studentId) {
    return NextResponse.json({ error: "No student profile is linked to this account." }, { status: 404 });
  }

  const data = await getStudentDashboard(guard.user.studentId);
  if (!data) {
    return NextResponse.json({ error: "Student profile not found." }, { status: 404 });
  }

  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}
