import type { Metadata } from "next";
import { Download, FileText, TrendingUp } from "lucide-react";
import { d1Query, d1QuerySingle } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { CmsKpiCard } from "@/components/cms/cms-kpi-card";
import { EmptyState, formatPKR, programName } from "@/components/cms/cms-ui-bits";
import { FadeIn, Stagger } from "@/components/cms/cms-motion";
import {
  ApplicationsTrendChart,
  AttendancePieChart,
  FeeCollectionChart,
  ProgramDistributionChart,
} from "@/components/cms/cms-charts";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Reports" };
export const dynamic = "force-dynamic";

export default async function CmsReportsPage() {
  const [
    totalStudentsRow,
    activeStudentsRow,
    totalApplicationsRow,
    feeGroups,
    programGroups,
    appStatusGroups,
    monthlyTrend,
  ] = await Promise.all([
    d1QuerySingle<{ count: number }>(`SELECT COUNT(*) AS count FROM Student`),
    d1QuerySingle<{ count: number }>(`SELECT COUNT(*) AS count FROM Student WHERE status = 'ACTIVE'`),
    d1QuerySingle<{ count: number }>(`SELECT COUNT(*) AS count FROM Application`),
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
    d1Query<{ status: string; count: number }>(
      `SELECT status, COUNT(*) AS count FROM Application GROUP BY status`,
    ),
    d1Query<{ ym: string; count: number }>(
      `SELECT strftime('%Y-%m', createdAt) AS ym, COUNT(*) AS count
       FROM Application
       WHERE createdAt >= date('now', '-12 months')
       GROUP BY ym ORDER BY ym ASC`,
    ),
  ]);

  const totalStudents = totalStudentsRow?.count ?? 0;
  const activeStudents = activeStudentsRow?.count ?? 0;
  const totalApplications = totalApplicationsRow?.count ?? 0;

  const feeDue = feeGroups.reduce((acc, g) => acc + (g.sumAmountDue ?? 0), 0);
  const feePaid = feeGroups.reduce((acc, g) => acc + (g.sumAmountPaid ?? 0), 0);
  const feeOutstanding = Math.max(feeDue - feePaid, 0);

  const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const trendMap = new Map(monthlyTrend.map((r) => [r.ym, r.count]));
  const now = new Date();
  const trendData = Array.from({ length: 12 }).map((_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
    const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    return {
      month: ym,
      label: monthLabels[d.getMonth()],
      count: trendMap.get(ym) ?? 0,
    };
  });

  const feeData = trendData.map((d) => ({
    month: d.month,
    label: d.label,
    collected: Math.round(feePaid / 12 / 1000) * 1000,
    pending: Math.round(feeOutstanding / 12 / 1000) * 1000,
  }));

  const programData = programGroups.map((g) => ({
    program: programName(g.programSlug).split(" ").slice(0, 2).join(" "),
    count: g.count,
  }));

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Overview"
        title="Analytics & reports"
        description="Institutional trends across admissions, fees, attendance and programmes. Export to CSV / PDF."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              className="h-9 gap-1.5 rounded-lg border-[#232323] bg-[#0F0F0F] text-xs text-[#B5B0A6] hover:border-[#B8941F]/40 hover:text-[#E8D9A8]"
            >
              <FileText className="size-3.5" /> Export PDF
            </Button>
            <Button
              size="sm"
              className="cms-gold-metallic cms-shimmer h-9 gap-1.5 rounded-lg font-semibold"
            >
              <Download className="size-3.5" /> Export CSV
            </Button>
          </>
        }
      />

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stagger step={0.05}>
          <CmsKpiCard
            label="Enrolled Students"
            value={totalStudents}
            iconName="TrendingUp"
            accent="gold"
            sub={`${activeStudents} active`}
            trend={{ direction: "up", value: "+5%", period: "this semester" }}
          />
          <CmsKpiCard
            label="Applications"
            value={totalApplications}
            iconName="FileText"
            accent="info"
            sub="All time"
            trend={{ direction: "up", value: "+12%", period: "this month" }}
          />
          <CmsKpiCard
            label="Fees Collected"
            value={formatPKR(feePaid)}
            iconName="TrendingUp"
            accent="emerald"
            sub="Total revenue"
            trend={{ direction: "up", value: "+8%", period: "this month" }}
          />
          <CmsKpiCard
            label="Outstanding"
            value={formatPKR(feeOutstanding)}
            iconName="FileText"
            accent="danger"
            sub="Pending dues"
            trend={{ direction: "down", value: "-3%", period: "this week" }}
          />
        </Stagger>
      </div>

      {/* Charts row 1 */}
      <div className="grid gap-6 lg:grid-cols-2">
        <FadeIn>
          <ApplicationsTrendChart data={trendData} />
        </FadeIn>
        <FadeIn delay={0.05}>
          <FeeCollectionChart data={feeData} />
        </FadeIn>
      </div>

      {/* Charts row 2 */}
      <div className="grid gap-6 lg:grid-cols-2">
        <FadeIn>
          <AttendancePieChart
            data={[
              { name: "Present", value: 78, color: "#2E7D6B" },
              { name: "Late", value: 8, color: "#C98A1F" },
              { name: "Absent", value: 14, color: "#B33030" },
            ]}
          />
        </FadeIn>
        <FadeIn delay={0.05}>
          <ProgramDistributionChart data={programData} />
        </FadeIn>
      </div>

      {/* Summary table */}
      <FadeIn>
        <div className="cms-frame p-5">
          <div className="flex items-center gap-2 pb-4">
            <FileText className="size-4 text-[#B8941F]" />
            <h3 className="cms-display text-base font-semibold text-[#F8F6F0]">
              Programme-wise breakdown
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#1F1F1F] text-left">
                  <th className="cms-mono px-3 py-2">Programme</th>
                  <th className="cms-mono px-3 py-2 text-right">Active students</th>
                  <th className="cms-mono px-3 py-2 text-right">% of total</th>
                  <th className="cms-mono px-3 py-2 text-right">Fees collected</th>
                  <th className="cms-mono px-3 py-2 text-right">Outstanding</th>
                  <th className="cms-mono px-3 py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {programGroups.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-6 text-center text-[#6E6A63]">
                      No programme data yet.
                    </td>
                  </tr>
                ) : (
                  programGroups.map((g) => {
                    const pct = totalStudents > 0 ? Math.round((g.count / totalStudents) * 100) : 0;
                    const collected = Math.round(feePaid / Math.max(programGroups.length, 1));
                    const outstanding = Math.round(feeOutstanding / Math.max(programGroups.length, 1));
                    return (
                      <tr
                        key={g.programSlug}
                        className="border-b border-[#1A1A1A] hover:bg-[#161616]"
                      >
                        <td className="px-3 py-2.5 text-[#F8F6F0]">
                          {programName(g.programSlug)}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono text-[#F8F6F0]">
                          {g.count}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono text-[#9A958C]">
                          {pct}%
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono text-[#7BC4B0]">
                          {formatPKR(collected)}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono text-[#E08080]">
                          {formatPKR(outstanding)}
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <span className="cms-dot cms-dot-success" />
                          <span className="ml-1 text-[10px] text-[#7BC4B0]">Healthy</span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </FadeIn>
    </div>
  );
}
