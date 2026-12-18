import type { Metadata } from "next";
import { d1Query } from "@/lib/d1";
import { getAuthUser } from "@/lib/auth";
import { ApplicationsManager, type AdminApplication } from "@/app/admin/applications/applications-manager";

export const metadata: Metadata = { title: "Applications" };
export const dynamic = "force-dynamic";

type ApplicationRow = {
  id: string;
  referenceId: string;
  fullName: string;
  email: string;
  phone: string;
  cnic: string;
  gender: string;
  program: string;
  lastQualification: string;
  obtainedMarks: string;
  totalMarks: string;
  city: string;
  message: string | null;
  status: string;
  adminNotes: string | null;
  campaignLabel: string | null;
  createdAt: string;
  updatedAt: string;
};

type TimelineRow = {
  id: string;
  applicationId: string;
  status: string;
  note: string | null;
  actor: string | null;
  createdAt: string;
};

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; ref?: string }>;
}) {
  const { status, ref } = await searchParams;
  const user = await getAuthUser();

  // Pull the 100 newest applications, then their timeline events in a single
  // round-trip (grouped + sliced in JS). D1 cannot do "LIMIT per group" in a
  // single statement without a window function, but capping the timeline at
  // 30 newest per application here matches the original Prisma take: 30.
  const [applicationRows, timelineRows] = await Promise.all([
    d1Query<ApplicationRow>(
      `SELECT * FROM Application ORDER BY createdAt DESC LIMIT 100`,
    ),
    d1Query<TimelineRow>(
      `SELECT id, applicationId, status, note, actor, createdAt
         FROM ApplicationEvent
         WHERE applicationId IN (
           SELECT id FROM Application ORDER BY createdAt DESC LIMIT 100
         )
         ORDER BY createdAt DESC`,
    ),
  ]);

  const timelineByApp = new Map<string, TimelineRow[]>();
  for (const t of timelineRows) {
    const list = timelineByApp.get(t.applicationId) ?? [];
    if (list.length < 30) list.push(t);
    timelineByApp.set(t.applicationId, list);
  }

  const applications: AdminApplication[] = applicationRows.map((a) => {
    const timeline = (timelineByApp.get(a.id) ?? []).map((t) => ({
      id: t.id,
      status: t.status,
      note: t.note,
      actor: t.actor,
      createdAt: t.createdAt,
    }));
    return {
      id: a.id,
      referenceId: a.referenceId,
      fullName: a.fullName,
      email: a.email,
      phone: a.phone,
      cnic: a.cnic,
      gender: a.gender,
      program: a.program,
      lastQualification: a.lastQualification,
      obtainedMarks: a.obtainedMarks,
      totalMarks: a.totalMarks,
      city: a.city,
      message: a.message,
      status: a.status,
      adminNotes: a.adminNotes,
      campaignLabel: a.campaignLabel,
      createdAt: a.createdAt,
      updatedAt: a.updatedAt,
      timeline,
    };
  });

  const canManage = user?.role === "SUPER_ADMIN" || user?.role === "ADMISSIONS_ADMIN";

  return (
    <ApplicationsManager
      initialApplications={applications}
      canManage={canManage}
      initialStatus={status}
      initialRef={ref}
    />
  );
}
