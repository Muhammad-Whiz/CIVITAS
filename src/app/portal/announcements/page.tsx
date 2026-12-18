import { requireStudentPage } from "@/lib/portal-page";
import { AnnouncementsSection } from "@/components/portal/sections";
import { PageHeading } from "@/components/portal/page-heading";

export const metadata = {
  title: "Announcements",
};

export const dynamic = "force-dynamic";

export default async function PortalAnnouncementsPage() {
  const data = await requireStudentPage();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-7">
      <PageHeading
        eyebrow="Digital Campus · Notices"
        title="Announcements"
        description="Notices published by the administration for students. Pinned items stay at the top."
      />
      <AnnouncementsSection announcements={data.announcements} />
    </div>
  );
}
