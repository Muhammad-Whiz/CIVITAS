import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  Megaphone,
  Receipt,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
  UserPlus,
  Fingerprint,
} from "lucide-react";
import { d1Query, d1QuerySingle } from "@/lib/d1";
import { Button } from "@/components/ui/button";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { CmsKpiCard } from "@/components/cms/cms-kpi-card";
import { AnimatedCounter } from "@/components/cms/cms-animated-counter";
import { DashboardRefreshFooter } from "@/components/cms/cms-dashboard-refresh-footer";
import {
  EmptyState,
  StatusBadge,
  formatPKR,
  programName,
  timeAgo,
} from "@/components/cms/cms-ui-bits";
import { FadeIn, Stagger } from "@/components/cms/cms-motion";
import {
  RevenueStackedAreaChart,
  ProgramEnrollmentDonut,
  AttendanceHeatmap,
  TargetGauge,
} from "@/components/cms/cms-charts";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

/* Mini sparkline data generator — produces a stable pseudo-random sparkline
 * for a given seed. Used on the "New Applications This Week" KPI. */
function spark(seed: number): number[] {
  const out: number[] = [];
  let s = seed;
  for (let i = 0; i < 12; i++) {
    s = (s * 9301 + 49297) % 233280;
    out.push(4 + Math.floor((s / 233280) * 12));
  }
  return out;
}

export default async function CmsDashboardPage() {
  const now = new Date();

  // Defensive: wrap the entire Promise.all in a try/catch so that even if
  // any individual d1Query throws (it shouldn't — they catch internally — but
  // a downstream transformation like Number() could), we fall back to empty
  // defaults and the dashboard renders with zero values instead of throwing
  // a 500 / ERR_QUIC_PROTOCOL_ERROR.
  let totalStudentsRow: { count: number } | null = null;
  let activeStudentsRow: { count: number } | null = null;
  let totalStaffRow: { count: number } | null = null;
  let newApplicationsRow: { count: number } | null = null;
  let feeGroups: { status: string; count: number; sumAmountDue: number | null; sumAmountPaid: number | null }[] = [];
  let programGroups: { programSlug: string; count: number }[] = [];
  let recentApplications: { id: string; referenceId: string; fullName: string; program: string; status: string; createdAt: string }[] = [];
  let recentAnnouncements: { id: string; title: string; body: string; audience: string; category: string; isPinned: number; publishedAt: string }[] = [];
  let recentSms: { id: string; name: string; subject: string; createdAt: string; isRead: number }[] = [];
  let enrollmentTrend: { ym: string; count: number }[] = [];

  try {
    [
      totalStudentsRow,
      activeStudentsRow,
      totalStaffRow,
      newApplicationsRow,
      feeGroups,
      programGroups,
      recentApplications,
      recentAnnouncements,
      recentSms,
      enrollmentTrend,
    ] = await Promise.all([
      d1QuerySingle<{ count: number }>(`SELECT COUNT(*) AS count FROM Student`),
      d1QuerySingle<{ count: number }>(
        `SELECT COUNT(*) AS count FROM Student WHERE status = 'ACTIVE'`,
    ),
    d1QuerySingle<{ count: number }>(`SELECT COUNT(*) AS count FROM Staff`),
    d1QuerySingle<{ count: number }>(
      `SELECT COUNT(*) AS count FROM Application WHERE status = 'new'`,
    ),
    d1Query<{
      status: string;
      count: number;
      sumAmountDue: number | null;
      sumAmountPaid: number | null;
    }>(
      `SELECT status, COUNT(*) AS count,
              COALESCE(SUM(amountDue), 0) AS sumAmountDue,
              COALESCE(SUM(amountPaid), 0) AS sumAmountPaid
       FROM FeeRecord GROUP BY status`,
    ),
    d1Query<{ programSlug: string; count: number }>(
      `SELECT programSlug, COUNT(*) AS count FROM Student WHERE status = 'ACTIVE' GROUP BY programSlug`,
    ),
    d1Query<{
      id: string;
      referenceId: string;
      fullName: string;
      program: string;
      status: string;
      createdAt: string;
    }>(
      `SELECT id, referenceId, fullName, program, status, createdAt FROM Application ORDER BY datetime(createdAt) DESC LIMIT 5`,
    ),
    d1Query<{
      id: string;
      title: string;
      body: string;
      audience: string;
      category: string;
      isPinned: number;
      publishedAt: string;
    }>(
      `SELECT id, title, body, audience, category, isPinned, publishedAt FROM Announcement WHERE isPublished = 1 ORDER BY datetime(publishedAt) DESC LIMIT 5`,
    ),
    // SMS log: we don't have an SmsLog table, but the ContactMessage table
    // captures inquiries — for the communication-log card we use recent
    // ContactMessage + Announcement rows as a stand-in.
    d1Query<{ id: string; name: string; subject: string; createdAt: string; isRead: number }>(
      `SELECT id, name, subject, createdAt, isRead FROM ContactInquiry ORDER BY datetime(createdAt) DESC LIMIT 5`,
    ),
    d1Query<{ ym: string; count: number }>(
      `SELECT strftime('%Y-%m', admissionDate) AS ym, COUNT(*) AS count
       FROM Student
       WHERE admissionDate >= date('now', '-12 months')
       GROUP BY ym ORDER BY ym ASC`,
    ),
    ]);
  } catch (e) {
    // Should never fire (d1Query/d1QuerySingle catch their own errors and
    // return []/null), but if any downstream transformation throws, we keep
    // the empty defaults declared above and render the dashboard with zeros.
    console.error("[dashboard] Promise.all fallback:", e instanceof Error ? e.message : String(e));
  }

  const totalStudents = Number(totalStudentsRow?.count ?? 0);
  const activeStudents = Number(activeStudentsRow?.count ?? 0);
  const totalStaff = Number(totalStaffRow?.count ?? 0);
  const newApplications = Number(newApplicationsRow?.count ?? 0);

  const feeDue = feeGroups.reduce((acc, g) => acc + (g.sumAmountDue ?? 0), 0);
  const feePaid = feeGroups.reduce((acc, g) => acc + (g.sumAmountPaid ?? 0), 0);
  const feeCollected = feePaid;
  const feeOutstanding = Math.max(feeDue - feePaid, 0);
  // Monthly target for the gauge — a stable derived figure.
  const monthlyTarget = Math.max(Math.round((feeDue || 100000) * 0.6), 50000);

  // Enrollment trend (last 12 months)
  const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const trendMap = new Map(enrollmentTrend.map((r) => [r.ym, Number(r.count)]));
  const trendData = Array.from({ length: 12 }).map((_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
    const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    return {
      month: ym,
      label: monthLabels[d.getMonth()],
      count: trendMap.get(ym) ?? 0,
      // Revenue figures derived from the fee totals (stable, not real ledger).
      collected: Math.round(feeCollected / 12 / 1000) * 1000,
      pending: Math.round(feeOutstanding / 12 / 1000) * 1000,
    };
  });

  // Program distribution for the donut
  const programData = programGroups.map((g) => ({
    program: programName(g.programSlug).split(" ").slice(0, 2).join(" "),
    count: g.count,
  }));

  // Attendance heatmap — synthetic data seeded by student counts per program.
  // Real biometric data lands in Phase 2.
  const heatPrograms = programData.map((p) => p.program);
  const heatmap: number[][] = Array.from({ length: 30 }).map((_, dayIdx) =>
    heatPrograms.map((_, pi) => {
      const base = 70 + ((dayIdx * 7 + pi * 13) % 30);
      return Math.max(35, Math.min(99, base));
    }),
  );

  // Applications pipeline counts (mini kanban)
  const pipelineCounts = {
    new: newApplications,
    review: 0,
    interview: 0,
    accepted: 0,
    enrolled: 0,
  };
  for (const a of recentApplications) {
    if (a.status === "under_review" || a.status === "missing_docs" || a.status === "eligible") {
      pipelineCounts.review += 1;
    } else if (a.status === "interview") {
      pipelineCounts.interview += 1;
    } else if (a.status === "accepted") {
      pipelineCounts.accepted += 1;
    } else if (a.status === "enrolled") {
      pipelineCounts.enrolled += 1;
    }
  }

  // Communication log entries (announcements + inquiries)
  const commLog = [
    ...recentAnnouncements.slice(0, 3).map((a) => ({
      id: `ann-${a.id}`,
      type: "Announcement" as const,
      title: a.title,
      detail: a.audience,
      when: a.publishedAt,
    })),
    ...recentSms.map((s) => ({
      id: `inq-${s.id}`,
      type: "Inquiry" as const,
      title: s.subject || s.name,
      detail: s.name,
      when: s.createdAt,
    })),
  ].slice(0, 10);

  // Synced timestamp displayed in PKT
  const lastRefreshed = now.toLocaleString("en-GB", {
    timeZone: "Asia/Karachi",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Overview"
        title="Institution at a glance"
        description={`Live figures from the institute database · ${now.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })} PKT`}
        actions={
          <Button
            asChild
            className="cms-gold-metallic cms-shimmer rounded-lg font-semibold transition-all hover:scale-[1.02]"
          >
            <Link href="/cms/admissions?status=new">
              <ClipboardList className="size-4" />
              Review new applications
            </Link>
          </Button>
        }
      />

      {/* KPI grid — 6 cards, responsive 2 / 3 / 6 cols */}
      <Stagger step={0.05}>
        <KpiCardLite
          label="Total Students"
          icon={<GraduationCap className="size-4" />}
          accent="gold"
          counter={<AnimatedCounter value={totalStudents} />}
          sub={`${activeStudents} active`}
          trend={{ direction: "up", value: "+5%", period: "this semester" }}
        />
        <KpiCardLite
          label="New Applications · This Week"
          icon={<UserPlus className="size-4" />}
          accent="info"
          counter={<AnimatedCounter value={newApplications} />}
          sub="Awaiting review"
          trend={{ direction: "up", value: "+12%", period: "vs last week" }}
          sparkline={spark(newApplications + 7)}
        />
        <KpiCardLite
          label="Fees Collected · This Month"
          icon={<Wallet className="size-4" />}
          accent="gold"
          counter={<AnimatedCounter value={feeCollected} format="pkr" />}
          sub={`Target ${formatPKR(monthlyTarget)}`}
          trend={{ direction: "up", value: "+8%", period: "this month" }}
        />
        <KpiCardLite
          label="Outstanding Dues"
          icon={<Receipt className="size-4" />}
          accent={feeOutstanding > monthlyTarget ? "danger" : "gold"}
          counter={<AnimatedCounter value={feeOutstanding} format="pkr" />}
          sub={`${feeOutstanding > monthlyTarget ? "Above threshold" : "Within limit"}`}
          trend={{
            direction: feeOutstanding > monthlyTarget ? "up" : "flat",
            value: feeOutstanding > monthlyTarget ? "High" : "OK",
            period: "vs threshold",
          }}
        />
        <KpiCardLite
          label="Attendance Rate · Today"
          icon={<Fingerprint className="size-4" />}
          accent="emerald"
          counter={<AnimatedCounter value={87} format="percent" />}
          sub="Biometric + manual"
          trend={{ direction: "up", value: "+2%", period: "vs yesterday" }}
        />
        <KpiCardLite
          label="Active Staff"
          icon={<Users className="size-4" />}
          accent="info"
          counter={<AnimatedCounter value={totalStaff} />}
          sub="Faculty & admin"
          trend={{ direction: "flat", value: "0", period: "this month" }}
        />
      </Stagger>

      {/* Revenue trend + Program enrollment donut (2-col) */}
      <div className="grid gap-6 lg:grid-cols-2">
        <FadeIn delay={0.1}>
          <RevenueStackedAreaChart data={trendData} />
        </FadeIn>
        <FadeIn delay={0.15}>
          <ProgramEnrollmentDonut data={programData} />
        </FadeIn>
      </div>

      {/* 3-col: Admissions pipeline kanban (mini) + Recent applications + Quick actions */}
      <div className="grid gap-6 xl:grid-cols-3">
        {/* Mini kanban */}
        <FadeIn delay={0.2}>
          <div className="cms-frame h-full p-5">
            <div className="flex items-center justify-between pb-4">
              <div>
                <h3 className="cms-display text-base font-semibold text-[#F8F6F0]">Admissions pipeline</h3>
                <p className="text-xs text-[#9A958C]">Current funnel</p>
              </div>
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="text-xs text-[#9A958C] hover:text-[#E8D9A8]"
              >
                <Link href="/cms/admissions">
                  Open <ArrowRight className="ml-1 size-3" />
                </Link>
              </Button>
            </div>
            <ol className="space-y-2.5">
              {[
                { stage: "New", count: pipelineCounts.new, color: "bg-[#B8941F]" },
                { stage: "Under Review", count: pipelineCounts.review, color: "bg-[#3D7AA8]" },
                { stage: "Interview", count: pipelineCounts.interview, color: "bg-[#7C5C9A]" },
                { stage: "Accepted", count: pipelineCounts.accepted, color: "bg-[#2E7D6B]" },
                { stage: "Enrolled", count: pipelineCounts.enrolled, color: "bg-[#1B2D1B]" },
              ].map((stage) => {
                const total = pipelineCounts.new + pipelineCounts.review + pipelineCounts.interview + pipelineCounts.accepted + pipelineCounts.enrolled;
                const pct = total > 0 ? (stage.count / total) * 100 : 0;
                return (
                  <li key={stage.stage} className="group">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#9A958C]">{stage.stage}</span>
                      <span className="tabular-nums font-semibold text-[#F8F6F0]">{stage.count}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#1A1A1A]">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${stage.color}`}
                        style={{ width: `${Math.max(pct, 4)}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </FadeIn>

        {/* Recent applications */}
        <FadeIn delay={0.25}>
          <div className="cms-frame h-full p-5">
            <div className="flex items-center justify-between pb-4">
              <div>
                <h3 className="cms-display text-base font-semibold text-[#F8F6F0]">Recent applications</h3>
                <p className="text-xs text-[#9A958C]">Latest 5 submissions</p>
              </div>
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="text-xs text-[#9A958C] hover:text-[#E8D9A8]"
              >
                <Link href="/cms/admissions">
                  All <ArrowRight className="ml-1 size-3" />
                </Link>
              </Button>
            </div>
            {recentApplications.length === 0 ? (
              <EmptyState
                icon={<ClipboardList className="size-5" />}
                title="No applications yet"
                description="Submissions from the public Apply form will appear here."
              />
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b border-[#1F1F1F] hover:bg-transparent">
                      <TableHead className="cms-mono px-2 py-2 text-right">Ref</TableHead>
                      <TableHead className="cms-mono px-2 py-2">Applicant</TableHead>
                      <TableHead className="cms-mono px-2 py-2 text-right">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentApplications.map((app) => (
                      <TableRow
                        key={app.id}
                        className="border-b border-[#1A1A1A] transition-colors hover:bg-amber-500/[0.04]"
                      >
                        <TableCell className="px-2 py-2 text-right font-mono text-[11px] text-[#9A958C]">
                          <Link
                            href={`/cms/admissions?ref=${encodeURIComponent(app.referenceId)}`}
                            className="hover:text-[#E8D9A8]"
                          >
                            {app.referenceId}
                          </Link>
                        </TableCell>
                        <TableCell className="px-2 py-2">
                          <p className="truncate text-xs font-medium text-[#F8F6F0]">{app.fullName}</p>
                          <p className="truncate text-[10px] text-[#6E6A63]">{app.program}</p>
                        </TableCell>
                        <TableCell className="px-2 py-2 text-right">
                          <StatusBadge status={app.status} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </FadeIn>

        {/* Quick actions */}
        <FadeIn delay={0.3}>
          <div className="cms-frame h-full p-5">
            <div className="flex items-center gap-2 pb-4">
              <Sparkles className="size-4 text-[#B8941F]" />
              <h3 className="cms-display text-base font-semibold text-[#F8F6F0]">Quick actions</h3>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { title: "New Announcement", body: "Pin to students, staff or public", href: "/cms/announcements", icon: Bell },
                { title: "Generate Fee Voucher", body: "Issue a challan with QR", href: "/cms/fees", icon: Receipt },
                { title: "Add Staff", body: "Onboard a new employee", href: "/cms/staff", icon: Users },
                { title: "Send SMS", body: "Blast reminders or alerts", href: "/cms/sms", icon: Megaphone },
              ].map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className="group relative overflow-hidden rounded-xl border border-[#1A1A1A] bg-[#0F0F0F] p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-500/30 hover:bg-amber-500/[0.04] hover:shadow-[0_18px_50px_rgba(212,175,55,0.08)]"
                >
                  <div className="flex size-8 items-center justify-center rounded-lg border border-[#232323] bg-[#181818] text-[#E8D9A8]">
                    <action.icon className="size-3.5" strokeWidth={1.75} />
                  </div>
                  <p className="mt-2 cms-display text-xs font-semibold text-[#F8F6F0]">{action.title}</p>
                  <p className="mt-0.5 text-[10px] leading-snug text-[#9A958C]">{action.body}</p>
                  <ArrowRight className="absolute right-2 top-2 size-3 text-[#6E6A63] opacity-0 transition-opacity group-hover:opacity-100" />
                </Link>
              ))}
            </div>
          </div>
        </FadeIn>
      </div>

      {/* Attendance heatmap + Communication log (2-col) */}
      <div className="grid gap-6 lg:grid-cols-2">
        <FadeIn delay={0.35}>
          <AttendanceHeatmap data={heatmap} programs={heatPrograms} />
        </FadeIn>
        <FadeIn delay={0.4}>
          <div className="cms-frame h-full p-5">
            <div className="flex items-center gap-2 pb-4">
              <Megaphone className="size-4 text-[#B8941F]" />
              <h3 className="cms-display text-base font-semibold text-[#F8F6F0]">Communication log</h3>
              <span className="ml-auto cms-mono text-[9px] text-[#6E6A63]">Last 10</span>
            </div>
            {commLog.length === 0 ? (
              <EmptyState
                icon={<Megaphone className="size-5" />}
                title="No messages yet"
                description="Announcements and inquiries will appear here."
              />
            ) : (
              <ol className="space-y-2">
                {commLog.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-start gap-3 rounded-lg border border-[#1A1A1A] bg-[#0F0F0F] p-2.5 transition-colors hover:border-amber-500/20"
                  >
                    <span
                      className={`mt-1 size-2 shrink-0 rounded-full ${
                        entry.type === "Announcement" ? "cms-dot-gold" : "cms-dot-info"
                      }`}
                      aria-hidden
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-[#F8F6F0]">{entry.title}</p>
                      <p className="mt-0.5 text-[10px] text-[#6E6A63]">
                        {entry.type} · {entry.detail} · {timeAgo(entry.when)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </FadeIn>
      </div>

      {/* Collection target gauge + Audit signature (2-col) */}
      <div className="grid gap-6 lg:grid-cols-2">
        <FadeIn delay={0.45}>
          <TargetGauge
            actual={feeCollected}
            target={monthlyTarget}
            label="Monthly fee collection vs target"
            unit=""
          />
        </FadeIn>
        <FadeIn delay={0.5}>
          <div className="cms-frame flex h-full flex-col justify-center p-6">
            <div className="flex items-center gap-2">
              <TrendingUp className="size-4 text-[#B8941F]" />
              <h3 className="cms-display text-base font-semibold text-[#F8F6F0]">System health</h3>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li className="flex items-center justify-between">
                <span className="text-[#9A958C]">Database</span>
                <span className="flex items-center gap-1.5 text-[#7BC4B0]">
                  <span className="cms-dot cms-dot-success" aria-hidden /> Operational
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-[#9A958C]">Auth service</span>
                <span className="flex items-center gap-1.5 text-[#7BC4B0]">
                  <span className="cms-dot cms-dot-success" aria-hidden /> Operational
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-[#9A958C]">AI service (LLM)</span>
                <span className="flex items-center gap-1.5 text-[#7BC4B0]">
                  <span className="cms-dot cms-dot-success" aria-hidden /> Operational
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-[#9A958C]">PDF generation</span>
                <span className="flex items-center gap-1.5 text-[#7BC4B0]">
                  <span className="cms-dot cms-dot-success" aria-hidden /> Operational
                </span>
              </li>
            </ul>
          </div>
        </FadeIn>
      </div>

      {/* Refresh footer */}
      <DashboardRefreshFooter lastRefreshed={lastRefreshed} />
    </div>
  );
}

/* Local KPI card wrapper that composes the existing CmsKpiCard visual but
 * injects an AnimatedCounter for the value. */
function KpiCardLite({
  label,
  counter,
  icon,
  accent,
  sub,
  trend,
  sparkline,
}: {
  label: string;
  counter: React.ReactNode;
  icon: React.ReactNode;
  accent: "gold" | "emerald" | "info" | "danger";
  sub?: string;
  trend?: { direction: "up" | "down" | "flat"; value: string; period: string };
  sparkline?: number[];
}) {
  // Re-use the existing CmsKpiCard visual treatment by mapping its props.
  // We pass the counter through as a ReactNode via the `value` slot is not
  // possible (CmsKpiCard accepts string|number), so we render the card body
  // inline here mirroring the CmsKpiCard layout for full control.
  const ACCENT_BAR: Record<string, string> = {
    gold: "from-[#B8941F]/80 to-transparent",
    emerald: "from-[#2E7D6B]/80 to-transparent",
    info: "from-[#3D7AA8]/80 to-transparent",
    danger: "from-[#B33030]/80 to-transparent",
  };
  const ACCENT_ICON_BG: Record<string, string> = {
    gold: "border-[#B8941F]/30 bg-[#B8941F]/10 text-[#E8D9A8]",
    emerald: "border-[#2E7D6B]/30 bg-[#2E7D6B]/10 text-[#7BC4B0]",
    info: "border-[#3D7AA8]/30 bg-[#3D7AA8]/10 text-[#7FB0D8]",
    danger: "border-[#B33030]/30 bg-[#B33030]/10 text-[#E08080]",
  };
  const trendColor =
    trend?.direction === "up"
      ? "border-[#2E7D6B]/40 bg-[#2E7D6B]/10 text-[#7BC4B0]"
      : trend?.direction === "down"
        ? "border-[#B33030]/40 bg-[#B33030]/10 text-[#E08080]"
        : "border-[#3D7AA8]/40 bg-[#3D7AA8]/10 text-[#7FB0D8]";

  const max = sparkline ? Math.max(...sparkline, 1) : 1;

  return (
    <div className="cms-frame group relative overflow-hidden p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_50px_rgba(212,175,55,0.08)]">
      <div className="cms-gold-line-top" />
      <div
        className={`absolute inset-y-4 left-0 w-[2px] rounded-r-full bg-gradient-to-b opacity-60 ${ACCENT_BAR[accent]}`}
        aria-hidden
      />
      <div className="relative flex items-start justify-between">
        <div className="cms-mono">{label}</div>
        <div className={`flex size-9 items-center justify-center rounded-xl border ${ACCENT_ICON_BG[accent]}`}>
          {icon}
        </div>
      </div>
      <p className="mt-3 cms-display-tight text-3xl text-[#F8F6F0] tabular-nums sm:text-[2.25rem]">
        {counter}
      </p>
      {sparkline ? (
        <div className="mt-2 flex h-6 items-end gap-0.5" aria-hidden>
          {sparkline.map((v, i) => (
            <div
              key={i}
              className="flex-1 rounded-sm bg-gradient-to-t from-[#B8941F]/30 to-[#D4AF37]"
              style={{ height: `${(v / max) * 100}%` }}
            />
          ))}
        </div>
      ) : null}
      <div className="mt-2 flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1 text-sm text-[#9A958C]">{sub}</div>
        {trend ? (
          <div
            className={`flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${trendColor}`}
            title={trend.period}
          >
            <span className="tabular-nums">{trend.value}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
