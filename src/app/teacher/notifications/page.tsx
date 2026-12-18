/**
 * /teacher/notifications — server shell feeding the inbox island.
 */
import type { Metadata } from "next";
import { getAuthUser } from "@/lib/auth";
import { NotificationsClient } from "@/components/teacher/notifications-client";

export const metadata: Metadata = { title: "Notifications" };
export const dynamic = "force-dynamic";

export default async function TeacherNotificationsPage() {
  const user = await getAuthUser();
  if (!user) return null; // layout guard owns redirects
  return <NotificationsClient />;
}
