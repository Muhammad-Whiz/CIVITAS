import type { Metadata } from "next";
import { Bell, Megaphone } from "lucide-react";
import { d1Query } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { EmptyState } from "@/components/cms/cms-ui-bits";
import { FadeIn } from "@/components/cms/cms-motion";
import { CmsAnnouncementsManager } from "@/components/cms/cms-announcements-manager";

export const metadata: Metadata = { title: "Announcements" };
export const dynamic = "force-dynamic";

export default async function CmsAnnouncementsPage() {
  const announcements = await d1Query<{
    id: string;
    title: string;
    body: string;
    audience: string;
    category: string;
    isPinned: number;
    isPublished: number;
    publishedAt: string;
    createdAt: string;
  }>(
    `SELECT id, title, body, audience, category, isPinned, isPublished, publishedAt, createdAt
     FROM Announcement
     ORDER BY datetime(publishedAt) DESC, datetime(createdAt) DESC`,
  );

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Admissions & Comms"
        title="Announcements"
        description="Publish news to students, staff or the public with pinning. SMS + email blast triggers on demand."
      />

      <FadeIn>
        <CmsAnnouncementsManager
          announcements={announcements.map((a) => ({
            id: a.id,
            title: a.title,
            body: a.body,
            audience: a.audience,
            category: a.category,
            isPinned: a.isPinned === 1,
            isPublished: a.isPublished === 1,
            publishedAt: a.publishedAt,
            createdAt: a.createdAt,
          }))}
        />
      </FadeIn>

      {announcements.length === 0 ? (
        <FadeIn delay={0.1}>
          <EmptyState
            icon={<Megaphone />}
            title="No announcements yet"
            description="Compose a new announcement, choose your audience (public / students / staff / all), pin important notices and broadcast via SMS or email."
            action={null}
          />
        </FadeIn>
      ) : null}
    </div>
  );
}
