/**
 * /teacher/attendance — server shell feeding the client register island.
 * searchParams (Next 16: async) allow deep-links like /teacher/attendance?courseId=…
 * from the dashboard / subjects cards.
 */
import type { Metadata } from "next";
import { getAuthUser } from "@/lib/auth";
import { AttendanceClient } from "@/components/teacher/attendance-client";

export const metadata: Metadata = { title: "Attendance" };
export const dynamic = "force-dynamic";

export default async function TeacherAttendancePage({
  searchParams,
}: {
  searchParams: Promise<{ courseId?: string }>;
}) {
  const user = await getAuthUser();
  if (!user) return null; // layout guard owns redirects
  const sp = await searchParams;
  return <AttendanceClient initialCourseId={sp.courseId ?? null} />;
}
