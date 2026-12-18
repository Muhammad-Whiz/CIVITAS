import { requireStudentPage } from "@/lib/portal-page";
import { CalendarSection } from "@/components/portal/sections";
import { PageHeading } from "@/components/portal/page-heading";

export const metadata = {
  title: "Calendar",
};

export const dynamic = "force-dynamic";

export default async function PortalCalendarPage() {
  const data = await requireStudentPage();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-7">
      <PageHeading
        eyebrow="Digital Campus · Dates"
        title="Calendar"
        description="Key dates from your records. Fee deadlines from your ledger, and official examination windows as notified."
      />
      <CalendarSection fees={data.fees} />
    </div>
  );
}
