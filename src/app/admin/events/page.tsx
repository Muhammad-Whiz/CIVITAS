import type { Metadata } from "next";
import { d1Query, fromBool } from "@/lib/d1";
import { getAuthUser } from "@/lib/auth";
import { EmptyState } from "@/components/admin/ui-bits";
import { EventsManager, type AdminEvent } from "@/app/admin/events/events-manager";

export const metadata: Metadata = { title: "Events" };
export const dynamic = "force-dynamic";

type EventRow = {
  id: string;
  title: string;
  description: string;
  category: string;
  startsAt: string;
  endsAt: string | null;
  location: string | null;
  organizerId: string | null;
  coverUrl: string | null;
  isPublished: number;
  isFeatured: number;
  createdAt: string;
  updatedAt: string;
};

export default async function EventsPage() {
  const user = await getAuthUser();
  const canManage =
    user?.role === "SUPER_ADMIN" ||
    user?.role === "ACADEMIC_ADMIN" ||
    user?.role === "CONTENT_EDITOR";

  const events = await d1Query<EventRow>(
    `SELECT * FROM CampusEvent
       ORDER BY startsAt ASC
       LIMIT 200`,
  );

  if (!canManage && events.length === 0) {
    return (
      <div className="py-10">
        <EmptyState
          title="Events management is restricted"
          description="Only Super Admin, Academic Admin and Content Editor accounts can add events."
        />
      </div>
    );
  }

  const serializable: AdminEvent[] = events.map((e) => ({
    id: e.id,
    title: e.title,
    description: e.description,
    category: e.category,
    startsAt: e.startsAt,
    endsAt: e.endsAt,
    location: e.location,
    coverUrl: e.coverUrl,
    isPublished: fromBool(e.isPublished),
    isFeatured: fromBool(e.isFeatured),
  }));

  return <EventsManager initialEvents={serializable} canManage={canManage} />;
}
