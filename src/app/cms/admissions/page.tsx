import type { Metadata } from "next";
import { ClipboardList } from "lucide-react";
import { d1Query, d1QuerySingle } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { CmsKpiCard } from "@/components/cms/cms-kpi-card";
import { EmptyState } from "@/components/cms/cms-ui-bits";
import { FadeIn, Stagger } from "@/components/cms/cms-motion";
import { CmsAdmissionsKanban } from "@/components/cms/cms-admissions-kanban";

export const metadata: Metadata = { title: "Admissions" };
export const dynamic = "force-dynamic";

const PIPELINE_STATUSES = [
  "new",
  "under_review",
  "missing_docs",
  "eligible",
  "interview",
  "accepted",
  "waitlisted",
  "rejected",
  "enrolled",
] as const;

export default async function CmsAdmissionsPage() {
  const [counts, applications, totalRow] = await Promise.all([
    d1Query<{ status: string; count: number }>(
      `SELECT status, COUNT(*) AS count FROM Application GROUP BY status`,
    ),
    d1Query<{
      id: string;
      referenceId: string;
      fullName: string;
      email: string;
      phone: string;
      program: string;
      status: string;
      createdAt: string;
      updatedAt: string;
      cnic: string;
      gender: string;
      city: string;
      lastQualification: string;
      obtainedMarks: string;
      totalMarks: string;
      message: string | null;
      adminNotes: string | null;
    }>(
      `SELECT id, referenceId, fullName, email, phone, program, status, createdAt, updatedAt,
              cnic, gender, city, lastQualification, obtainedMarks, totalMarks, message, adminNotes
       FROM Application ORDER BY datetime(createdAt) DESC LIMIT 200`,
    ),
    d1QuerySingle<{ count: number }>(`SELECT COUNT(*) AS count FROM Application`),
  ]);

  const countMap = new Map(counts.map((c) => [c.status, c.count]));
  const total = totalRow?.count ?? 0;
  const newCount = countMap.get("new") ?? 0;
  const interviewCount = countMap.get("interview") ?? 0;
  const acceptedCount = countMap.get("accepted") ?? 0;
  const enrolledCount = countMap.get("enrolled") ?? 0;

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Admissions"
        title="Application pipeline"
        description="Kanban-style status pipeline · drag applications from new to enrolled. Every status change is audit-logged."
      />

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stagger step={0.05}>
          <CmsKpiCard
            label="Total Applications"
            value={total}
            iconName="ClipboardList"
            accent="gold"
            sub="All time submissions"
            trend={{ direction: "up", value: "+12%", period: "this month" }}
          />
          <CmsKpiCard
            label="New"
            value={newCount}
            iconName="ClipboardList"
            accent="info"
            sub="Awaiting first review"
            trend={{ direction: "up", value: "+3", period: "today" }}
          />
          <CmsKpiCard
            label="In Interview"
            value={interviewCount}
            iconName="ClipboardList"
            accent="emerald"
            sub="Active pipeline"
            trend={{ direction: "flat", value: "0", period: "this week" }}
          />
          <CmsKpiCard
            label="Accepted / Enrolled"
            value={`${acceptedCount} / ${enrolledCount}`}
            iconName="ClipboardList"
            accent="gold"
            sub="Conversion funnel"
            trend={{ direction: "up", value: "+2", period: "this week" }}
          />
        </Stagger>
      </div>

      <FadeIn delay={0.2}>
        <CmsAdmissionsKanban
          applications={applications.map((a) => ({
            id: a.id,
            referenceId: a.referenceId,
            fullName: a.fullName,
            email: a.email,
            phone: a.phone,
            program: a.program,
            status: a.status,
            createdAt: a.createdAt,
            updatedAt: a.updatedAt,
            cnic: a.cnic,
            gender: a.gender,
            city: a.city,
            lastQualification: a.lastQualification,
            obtainedMarks: a.obtainedMarks,
            totalMarks: a.totalMarks,
            message: a.message,
            adminNotes: a.adminNotes,
          }))}
          statuses={[...PIPELINE_STATUSES]}
          counts={Object.fromEntries(counts.map((c) => [c.status, c.count]))}
        />
      </FadeIn>

      {applications.length === 0 ? (
        <FadeIn delay={0.25}>
          <EmptyState
            icon="ClipboardList"
            title="No applications yet"
            description="Submissions from the public Apply form will land in the New column. Use this panel to move them through review, interview, acceptance and enrolment."
          />
        </FadeIn>
      ) : null}
    </div>
  );
}
