import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  ArrowRightLeft,
  Bell,
  ClipboardList,
  Download,
  GraduationCap,
  KeyRound,
  LogOut,
  Megaphone,
  Pencil,
  Plus,
  ScrollText,
  ShieldAlert,
  Trash2,
  Wallet,
} from "lucide-react";
import { d1Query, d1QuerySingle } from "@/lib/d1";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  AdminDate,
  CampaignStatusChip,
  EmptyState,
  KpiCard,
  StatusBadge,
  formatPKR,
} from "@/components/admin/ui-bits";
import { FadeIn, Stagger } from "@/components/admin/motion-bits";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

const AUDIT_ICONS: Record<string, React.ReactNode> = {
  LOGIN: <KeyRound className="size-3.5" />,
  LOGIN_FAILED: <ShieldAlert className="size-3.5" />,
  LOGOUT: <LogOut className="size-3.5" />,
  CREATE: <Plus className="size-3.5" />,
  UPDATE: <Pencil className="size-3.5" />,
  DELETE: <Trash2 className="size-3.5" />,
  STATUS_CHANGE: <ArrowRightLeft className="size-3.5" />,
  EXPORT: <Download className="size-3.5" />,
  PASSWORD_CHANGE: <KeyRound className="size-3.5" />,
};

export default async function AdminDashboardPage() {
  // SQLite booleans come back as integers (1/0) - fromBool() coerces them.
  // Prisma's groupBy({ by, _count }) becomes raw GROUP BY queries.
  const [
    statusGroups,
    totalApplicationsRow,
    studentStatusGroups,
    programGroups,
    publishedAnnouncementsRow,
    totalAnnouncementsRow,
    pinnedAnnouncementsRow,
    activeCampaign,
    feeGroups,
    recentApplications,
    recentAudit,
  ] = await Promise.all([
    d1Query<{ status: string; count: number }>(
      `SELECT status, COUNT(*) AS count FROM Application GROUP BY status`,
    ),
    d1QuerySingle<{ count: number }>(`SELECT COUNT(*) AS count FROM Application`),
    d1Query<{ status: string; count: number }>(
      `SELECT status, COUNT(*) AS count FROM Student GROUP BY status`,
    ),
    d1Query<{ programSlug: string; count: number }>(
      `SELECT programSlug, COUNT(*) AS count FROM Student WHERE status = 'ACTIVE' GROUP BY programSlug`,
    ),
    d1QuerySingle<{ count: number }>(
      `SELECT COUNT(*) AS count FROM Announcement WHERE isPublished = 1`,
    ),
    d1QuerySingle<{ count: number }>(`SELECT COUNT(*) AS count FROM Announcement`),
    d1QuerySingle<{ count: number }>(
      `SELECT COUNT(*) AS count FROM Announcement WHERE isPublished = 1 AND isPinned = 1`,
    ),
    d1QuerySingle<{
      id: string;
      intakeName: string;
      year: number;
      label: string;
      opensAt: string | null;
      deadline: string | null;
      classesStart: string | null;
      status: string;
      announcementLine: string;
      ctaLabel: string;
      ctaHref: string;
      programsNote: string | null;
      isActive: number;
      createdAt: string;
      updatedAt: string;
    }>(`SELECT * FROM AdmissionCampaign WHERE isActive = 1 LIMIT 1`),
    d1Query<{
      status: string;
      count: number;
      sumAmountDue: number | null;
      sumAmountPaid: number | null;
    }>(
      `SELECT
          status,
          COUNT(*)           AS count,
          COALESCE(SUM(amountDue), 0) AS sumAmountDue,
          COALESCE(SUM(amountPaid), 0) AS sumAmountPaid
         FROM FeeRecord
         GROUP BY status`,
    ),
    d1Query<{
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
    }>(
      `SELECT * FROM Application ORDER BY createdAt DESC LIMIT 8`,
    ),
    d1Query<{
      id: string;
      actorEmail: string;
      actorRole: string;
      action: string;
      entity: string;
      entityId: string | null;
      before: string | null;
      after: string | null;
      ip: string | null;
      userAgent: string | null;
      createdAt: string;
    }>(
      `SELECT * FROM AuditLog ORDER BY createdAt DESC LIMIT 10`,
    ),
  ]);

  const countByStatus = new Map(statusGroups.map((g) => [g.status, g.count]));
  const totalApplications = totalApplicationsRow?.count ?? 0;
  const newCount = countByStatus.get("new") ?? 0;
  const pipelineOpen =
    totalApplications - (countByStatus.get("enrolled") ?? 0) - (countByStatus.get("rejected") ?? 0);

  const totalStudents = studentStatusGroups.reduce((acc, g) => acc + g.count, 0);
  const activeStudents =
    studentStatusGroups.find((g) => g.status === "ACTIVE")?.count ?? 0;

  const publishedAnnouncements = publishedAnnouncementsRow?.count ?? 0;
  const totalAnnouncements = totalAnnouncementsRow?.count ?? 0;
  const pinnedAnnouncements = pinnedAnnouncementsRow?.count ?? 0;

  const feeDue = feeGroups.reduce((acc, g) => acc + (g.sumAmountDue ?? 0), 0);
  const feePaid = feeGroups.reduce((acc, g) => acc + (g.sumAmountPaid ?? 0), 0);
  const feeOutstanding = Math.max(feeDue - feePaid, 0);
  const openChallans = feeGroups
    .filter((g) => g.status !== "PAID")
    .reduce((acc, g) => acc + g.count, 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <FadeIn>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono-label text-muted-foreground">Overview</p>
            <h2 className="display-tight mt-1 text-2xl sm:text-3xl">Institution at a glance</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Live figures from the institute database · <AdminDate date={new Date()} withTime /> PKT
            </p>
          </div>
          <Button asChild className="rounded-full bg-gold font-semibold text-pine hover:bg-gold/90">
            <Link href="/admin/applications?status=new">
              <ClipboardList className="size-4" /> Review new applications
            </Link>
          </Button>
        </div>
      </FadeIn>

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Stagger className="contents" step={0.05}>
          <KpiCard
            label="Applications"
            value={totalApplications}
            icon={<ClipboardList />}
            highlight={newCount > 0}
            sub={
              totalApplications === 0 ? (
                "No applications yet"
              ) : newCount > 0 ? (
                <span className="font-medium text-foreground">{newCount} awaiting first review</span>
              ) : (
                `${pipelineOpen} in the pipeline`
              )
            }
          />
          <KpiCard
            label="Active Students"
            value={activeStudents}
            icon={<GraduationCap />}
            sub={`${programGroups.length} programme${programGroups.length === 1 ? "" : "s"} · ${totalStudents} total enrolled`}
          />
          <KpiCard
            label="Published Announcements"
            value={publishedAnnouncements}
            icon={<Bell />}
            sub={
              totalAnnouncements === 0
                ? "Nothing posted yet"
                : `${pinnedAnnouncements} pinned · ${totalAnnouncements - publishedAnnouncements} draft${totalAnnouncements - publishedAnnouncements === 1 ? "" : "s"}`
            }
          />
          <KpiCard
            label="Admissions Campaign"
            value={
              activeCampaign ? (
                <CampaignStatusChip status={activeCampaign.status} className="mt-1" />
              ) : (
                <span className="text-muted-foreground">None active</span>
              )
            }
            icon={<Megaphone />}
            sub={
              activeCampaign ? (
                <>
                  {activeCampaign.label} · deadline{" "}
                  {activeCampaign.deadline ? <AdminDate date={activeCampaign.deadline} /> : "-"}
                </>
              ) : (
                "Configure one in Admissions Campaign"
              )
            }
          />
          <KpiCard
            label="Fee Outstanding"
            value={formatPKR(feeOutstanding)}
            icon={<Wallet />}
            sub={`${openChallans} open challan${openChallans === 1 ? "" : "s"} · ${formatPKR(feePaid)} collected`}
          />
        </Stagger>
      </div>

      {/* Quick actions */}
      <FadeIn delay={0.15}>
        <section aria-label="Quick actions" className="grid gap-4 sm:grid-cols-3">
          {[
            {
              title: "Edit campaign",
              body: "Update intake dates, banner text and the public Apply call-to-action.",
              href: "/admin/campaign",
              icon: <Megaphone className="size-4" />,
            },
            {
              title: "Post announcement",
              body: "Publish news to the public site, students or staff with pinning.",
              href: "/admin/announcements?new=1",
              icon: <Bell className="size-4" />,
            },
            {
              title: "Review new applications",
              body: "Move fresh submissions through the admissions pipeline.",
              href: "/admin/applications?status=new",
              icon: <ClipboardList className="size-4" />,
            },
          ].map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="group rounded-2xl border border-border bg-card p-5 transition-all hover:border-gold/50 hover:shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-9 items-center justify-center rounded-xl bg-pine/5 text-pine dark:bg-pine/40 dark:text-parchment">
                  {action.icon}
                </span>
                <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-gold" />
              </div>
              <p className="mt-3 font-display text-[15px] font-semibold">{action.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{action.body}</p>
            </Link>
          ))}
        </section>
      </FadeIn>

      {/* Recent applications + activity */}
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <FadeIn delay={0.2}>
          <Card className="rounded-2xl">
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="font-display text-base">Recent applications</CardTitle>
              <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
                <Link href="/admin/applications">
                  All applications <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="px-0">
              {recentApplications.length === 0 ? (
                <div className="px-6 pb-2">
                  <EmptyState
                    icon={<ClipboardList />}
                    title="No applications yet"
                    description="Submissions from the public Apply form will appear here the moment they arrive."
                    action={
                      <Button asChild variant="outline" size="sm" className="rounded-full">
                        <Link href="/apply">Open the public apply page</Link>
                      </Button>
                    }
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="pl-6">Reference</TableHead>
                        <TableHead>Applicant</TableHead>
                        <TableHead className="hidden md:table-cell">Programme</TableHead>
                        <TableHead className="hidden sm:table-cell">Submitted</TableHead>
                        <TableHead className="pr-6 text-right">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {recentApplications.map((app) => (
                        <TableRow key={app.id} className="transition-colors hover:bg-muted/50">
                          <TableCell className="pl-6 font-mono text-xs">
                            <Link
                              href={`/admin/applications?ref=${encodeURIComponent(app.referenceId)}`}
                              className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                            >
                              {app.referenceId}
                            </Link>
                          </TableCell>
                          <TableCell className="font-medium">{app.fullName}</TableCell>
                          <TableCell className="hidden max-w-[180px] truncate md:table-cell">{app.program}</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <AdminDate date={app.createdAt} />
                          </TableCell>
                          <TableCell className="pr-6 text-right">
                            <StatusBadge status={app.status} />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </FadeIn>

        <FadeIn delay={0.25}>
          <Card className="rounded-2xl">
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="font-display text-base">Activity</CardTitle>
              <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
                <Link href="/admin/audit">
                  Full log <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {recentAudit.length === 0 ? (
                <p className="rounded-xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
                  No activity recorded yet. Actions appear here as staff work.
                </p>
              ) : (
                <ol className="relative space-y-4 before:absolute before:inset-y-1 before:left-[11px] before:w-px before:bg-border">
                  {recentAudit.map((entry) => (
                    <li key={entry.id} className="relative flex gap-3 pl-0">
                      <span className="z-10 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground">
                        {AUDIT_ICONS[entry.action] ?? <ScrollText className="size-3.5" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] leading-snug">
                          <span className="font-semibold">{entry.actorEmail}</span>{" "}
                          <span className="text-muted-foreground">
                            {entry.action === "STATUS_CHANGE"
                              ? `changed ${entry.entity}`
                              : entry.action === "LOGIN"
                                ? "signed in"
                                : entry.action === "LOGIN_FAILED"
                                  ? "failed to sign in"
                                  : entry.action === "LOGOUT"
                                    ? "signed out"
                                    : `${entry.action.toLowerCase().replace("_", " ")} ${entry.entity}`}
                            {entry.entityId ? ` · ${entry.entityId.slice(0, 10)}…` : ""}
                          </span>
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          <AdminDate date={entry.createdAt} withTime />
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
        </FadeIn>
      </div>
    </div>
  );
}
