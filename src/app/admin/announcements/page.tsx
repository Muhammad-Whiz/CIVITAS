import type { Metadata } from "next";
import { d1Query, fromBool } from "@/lib/d1";
import { getAuthUser } from "@/lib/auth";
import { AnnouncementsManager, type AdminAnnouncement } from "@/app/admin/announcements/announcements-manager";

export const metadata: Metadata = { title: "Announcements" };
export const dynamic = "force-dynamic";

type AnnouncementRow = {
  id: string;
  title: string;
  body: string;
  audience: string;
  category: string;
  isPinned: number;
  isPublished: number;
  publishedAt: string;
  createdAt: string;
};

export default async function AnnouncementsPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string }>;
}) {
  const { new: openNew } = await searchParams;
  const user = await getAuthUser();

  const rows = await d1Query<AnnouncementRow>(
    `SELECT id, title, body, audience, category, isPinned, isPublished, publishedAt, createdAt
       FROM Announcement
       ORDER BY isPinned DESC, publishedAt DESC
       LIMIT 200`,
  );

  const announcements: AdminAnnouncement[] = rows.map((a) => ({
    id: a.id,
    title: a.title,
    body: a.body,
    audience: a.audience,
    category: a.category,
    isPinned: fromBool(a.isPinned),
    isPublished: fromBool(a.isPublished),
    publishedAt: a.publishedAt,
  }));

  const canManage =
    user?.role === "SUPER_ADMIN" ||
    user?.role === "ADMISSIONS_ADMIN" ||
    user?.role === "ACADEMIC_ADMIN" ||
    user?.role === "CONTENT_EDITOR";

  return (
    <AnnouncementsManager
      initialAnnouncements={announcements}
      canManage={canManage}
      openNewOnMount={openNew === "1"}
    />
  );
}
