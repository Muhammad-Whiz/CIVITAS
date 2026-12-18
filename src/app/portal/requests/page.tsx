import { requireStudentPage } from "@/lib/portal-page";
import { PageHeading } from "@/components/portal/page-heading";
import { PortalRequestsPanel } from "@/components/portal/portal-requests-panel";

export const metadata = { title: "Requests" };
export const dynamic = "force-dynamic";

export default async function PortalRequestsPage() {
  const data = await requireStudentPage();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-7">
      <PageHeading
        eyebrow="Digital Campus · Services"
        title="Academic & Administrative Requests"
        description="Request subject selection or changes, transcripts, records corrections, examination services and more. Every request gets a reference number and is reviewed by the responsible department."
      />
      <PortalRequestsPanel
        student={{
          rollNo: data.student.rollNo,
          programName: data.student.programName,
          semester: data.student.semester ?? null,
        }}
      />
    </div>
  );
}
