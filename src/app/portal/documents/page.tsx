import { requireStudentPage } from "@/lib/portal-page";
import { DocumentsSection } from "@/components/portal/sections";
import { PageHeading } from "@/components/portal/page-heading";
import { InstantReports } from "@/components/portal/instant-reports";

export const metadata = {
  title: "Documents",
};

export const dynamic = "force-dynamic";

export default async function PortalDocumentsPage() {
  const data = await requireStudentPage();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-7">
      <PageHeading
        eyebrow="Digital Campus · Records"
        title="Documents"
        description="Download your records instantly — official PDF reports generated live from your records — plus issued letters, certificates and result cards."
      />
      <InstantReports />
      <DocumentsSection documents={data.documents} />
    </div>
  );
}
