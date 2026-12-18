import type { Metadata } from "next";
import {
  ClipboardList,
  Filter,
  GraduationCap,
  TrendingUp,
} from "lucide-react";
import { d1Query, d1QuerySingle } from "@/lib/d1";
import { getAuthUser } from "@/lib/auth";
import { AdminDate, EmptyState, KpiCard } from "@/components/admin/ui-bits";
import { FadeIn, Stagger } from "@/components/admin/motion-bits";
import { AnalyticsCharts } from "@/components/admin/analytics-charts";
import { APP_STATUS_META, APP_STATUSES } from "@/components/admin/ui-bits";

export const metadata: Metadata = { title: "Analytics" };
export const dynamic = "force-dynamic";

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function monthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export default async function AnalyticsPage() {
  const user = await getAuthUser();
  const canView =
    user?.role === "SUPER_ADMIN" ||
    user?.role === "ADMISSIONS_ADMIN" ||
    user?.role === "ACADEMIC_ADMIN";

  if (!canView) {
    return (
      <div className="py-10">
        <EmptyState
          title="Analytics is restricted"
          description="Only Super Admin, Admissions and Academic admins can view admissions analytics."
        />
      </div>
    );
  }

  const [
    statusGroups,
    programGroups,
    totalAppsRow,
    totalLeadsRow,
    convertedLeadsRow,
    enrolledStudentsRow,
    recentApplications,
  ] = await Promise.all([
    d1Query<{ status: string; count: number }>(
      `SELECT status, COUNT(*) AS count FROM Application GROUP BY status`,
    ),
    d1Query<{ program: string; count: number }>(
      `SELECT program, COUNT(*) AS count FROM Application GROUP BY program`,
    ),
    d1QuerySingle<{ count: number }>(`SELECT COUNT(*) AS count FROM Application`),
    d1QuerySingle<{ count: number }>(`SELECT COUNT(*) AS count FROM Lead`),
    d1QuerySingle<{ count: number }>(
      `SELECT COUNT(*) AS count FROM Lead WHERE status = 'CONVERTED'`,
    ),
    d1QuerySingle<{ count: number }>(
      `SELECT COUNT(*) AS count FROM Student WHERE status = 'ACTIVE'`,
    ),
    d1Query<{ createdAt: string }>(
      `SELECT createdAt FROM Application
         WHERE createdAt >= ?
         ORDER BY createdAt ASC`,
      new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString(),
    ),
  ]);

  const totalApps = totalAppsRow?.count ?? 0;
  const totalLeads = totalLeadsRow?.count ?? 0;
  const convertedLeads = convertedLeadsRow?.count ?? 0;
  const enrolledStudents = enrolledStudentsRow?.count ?? 0;

  // Build funnel in canonical status order
  const counts = new Map(statusGroups.map((g) => [g.status, g.count]));
  const funnel = APP_STATUSES.map((s) => ({
    status: s,
    label: APP_STATUS_META[s]?.label ?? s,
    count: counts.get(s) ?? 0,
  }));

  // Programmes - sorted desc, top 8 then aggregate rest
  const programmesRaw = programGroups
    .map((g) => ({ program: g.program || "Unspecified", count: g.count }))
    .sort((a, b) => b.count - a.count);
  const top = programmesRaw.slice(0, 8);
  const remainder = programmesRaw.slice(8).reduce((acc, p) => acc + p.count, 0);
  const programmes =
    remainder > 0 ? [...top, { program: "Other", count: remainder }] : top;

  // Monthly trend - last 12 months rolling
  const now = new Date();
  const monthBuckets: { month: string; label: string; count: number }[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = monthKey(d);
    monthBuckets.push({
      month: key,
      label: `${MONTH_NAMES[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`,
      count: 0,
    });
  }
  const idx = new Map(monthBuckets.map((b, i) => [b.month, i]));
  for (const a of recentApplications) {
    // D1 returns the SQLite DATETIME column as a string; the rest of the
    // pipeline (monthKey + bucketing) expects a Date, so convert here.
    const key = monthKey(new Date(a.createdAt));
    const i = idx.get(key);
    if (i !== undefined) monthBuckets[i].count += 1;
  }

  const newCount = counts.get("new") ?? 0;
  const enrolledCount = counts.get("enrolled") ?? 0;
  const acceptedCount = counts.get("accepted") ?? 0;
  const leadToApp = totalLeads > 0 ? Math.round((totalApps / totalLeads) * 100) : 0;
  const appToEnrolled = totalApps > 0 ? Math.round((enrolledCount / totalApps) * 100) : 0;
  const acceptedRate = (acceptedCount + enrolledCount) > 0
    ? Math.round((enrolledCount / (acceptedCount + enrolledCount)) * 100)
    : 0;
  const thisMonth = monthBuckets[monthBuckets.length - 1]?.count ?? 0;

  return (
    <div className="space-y-8">
      <FadeIn>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono-label text-muted-foreground">Insights</p>
            <h2 className="display-tight mt-1 text-2xl sm:text-3xl">Admissions analytics</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Live pipeline roll-up from the institute database · <AdminDate date={new Date()} withTime /> PKT
            </p>
          </div>
        </div>
      </FadeIn>

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stagger className="contents" step={0.05}>
          <KpiCard
            label="Total Applications"
            value={totalApps}
            icon={<ClipboardList />}
            highlight={newCount > 0}
            sub={
              totalApps === 0
                ? "No submissions yet"
                : `${newCount} awaiting review · ${thisMonth} this month`
            }
          />
          <KpiCard
            label="Lead → Application"
            value={`${leadToApp}%`}
            icon={<Filter />}
            sub={`${totalLeads} leads captured · ${convertedLeads} marked converted`}
          />
          <KpiCard
            label="Application → Enrolled"
            value={`${appToEnrolled}%`}
            icon={<TrendingUp />}
            sub={`${enrolledCount} of ${totalApps} applications enrolled`}
          />
          <KpiCard
            label="Active Students"
            value={enrolledStudents}
            icon={<GraduationCap />}
            sub={`Accepted→Enrolled rate ${acceptedRate}%`}
          />
        </Stagger>
      </div>

      {/* Charts */}
      <AnalyticsCharts funnel={funnel} programmes={programmes} trend={monthBuckets} />
    </div>
  );
}
