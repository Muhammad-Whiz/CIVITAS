/**
 * /teacher/marks — server shell feeding the marks entry island.
 * Deep-linkable via /teacher/marks?courseId=…
 */
import type { Metadata } from "next";
import { getAuthUser } from "@/lib/auth";
import { MarksClient } from "@/components/teacher/marks-client";

export const metadata: Metadata = { title: "Marks" };
export const dynamic = "force-dynamic";

export default async function TeacherMarksPage({
  searchParams,
}: {
  searchParams: Promise<{ courseId?: string }>;
}) {
  const user = await getAuthUser();
  if (!user) return null; // layout guard owns redirects
  const sp = await searchParams;
  return <MarksClient initialCourseId={sp.courseId ?? null} />;
}
