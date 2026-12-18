import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { redirect } from "next/navigation";
import { d1Query } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { FadeIn } from "@/components/cms/cms-motion";
import { CmsRequestsManager } from "@/components/cms/cms-requests-manager";

export const metadata: Metadata = { title: "Student Requests" };
export const dynamic = "force-dynamic";

type RequestRow = {
  id: string; referenceNo: string; studentName: string; rollNo: string | null;
  programName: string | null; semester: number | null; requestType: string;
  subjectCodes: string | null; subject: string | null; reason: string; status: string;
  reviewerNote: string | null; reviewedBy: string | null; reviewedAt: string | null; createdAt: string;
};

export default async function CmsRequestsPage() {
  const guard = await requireRole(["SUPER_ADMIN", "ACADEMIC_ADMIN", "ADMISSIONS_ADMIN", "FINANCE_ADMIN"]);
  if (!guard.ok) redirect("/cms");

  let requests: RequestRow[] = [];
  try {
    requests = await d1Query<RequestRow>(
      `SELECT id, referenceNo, studentName, rollNo, programName, semester, requestType,
              subjectCodes, subject, reason, status, reviewerNote, reviewedBy, reviewedAt, createdAt
       FROM StudentRequest ORDER BY datetime(createdAt) DESC LIMIT 300`
    );
  } catch {
    requests = [];
  }

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Website"
        title="Student Requests"
        description="Review subject selections, transcript requests, record corrections and more. Decisions notify students instantly. No request changes official enrollment automatically."
      />
      <FadeIn>
        <CmsRequestsManager initialRequests={requests} />
      </FadeIn>
    </div>
  );
}
