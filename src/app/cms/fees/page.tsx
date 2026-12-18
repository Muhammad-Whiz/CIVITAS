import type { Metadata } from "next";
import { Receipt, Wallet } from "lucide-react";
import { d1Query, d1QuerySingle } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { CmsKpiCard } from "@/components/cms/cms-kpi-card";
import { EmptyState, FeeStatusBadge, formatPKR, timeAgo, CmsDate } from "@/components/cms/cms-ui-bits";
import { FadeIn, Stagger } from "@/components/cms/cms-motion";
import { CmsFeesTable } from "@/components/cms/cms-fees-table";

export const metadata: Metadata = { title: "Fees" };
export const dynamic = "force-dynamic";

export default async function CmsFeesPage() {
  const [feeGroups, totalRow, voucherCountRow, recentVouchers] = await Promise.all([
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
    d1QuerySingle<{
      totalDue: number;
      totalPaid: number;
      totalCount: number;
    }>(
      `SELECT
         COALESCE(SUM(amountDue), 0) AS totalDue,
         COALESCE(SUM(amountPaid), 0) AS totalPaid,
         COUNT(*) AS totalCount
       FROM FeeRecord`,
    ),
    d1QuerySingle<{ count: number }>(`SELECT COUNT(*) AS count FROM FeeVoucher`),
    d1Query<{
      id: string;
      voucherNo: string;
      amount: number;
      status: string;
      dueDate: string;
      issueDate: string;
      paymentMethod: string | null;
      studentRollNo: string;
      studentName: string;
    }>(
      `SELECT v.id, v.voucherNo, v.amount, v.status, v.dueDate, v.issueDate,
              v.paymentMethod, s.rollNo AS studentRollNo, u.name AS studentName
       FROM FeeVoucher v
       LEFT JOIN Student s ON s.id = v.studentId
       LEFT JOIN User u ON u.id = s.userId
       ORDER BY datetime(v.issueDate) DESC LIMIT 50`,
    ),
  ]);

  const totalDue = totalRow?.totalDue ?? 0;
  const totalPaid = totalRow?.totalPaid ?? 0;
  const outstanding = Math.max(totalDue - totalPaid, 0);

  // Overdue - fee records past due date with status != PAID
  const overdue = feeGroups
    .filter((g) => g.status === "OVERDUE")
    .reduce((acc, g) => acc + (g.sumAmountDue ?? 0) - (g.sumAmountPaid ?? 0), 0);
  const overdueCount = feeGroups
    .filter((g) => g.status === "OVERDUE")
    .reduce((acc, g) => acc + g.count, 0);
  const pendingCount = feeGroups
    .filter((g) => g.status === "PENDING" || g.status === "PARTIAL" || g.status === "OVERDUE")
    .reduce((acc, g) => acc + g.count, 0);

  // Pull students for voucher generation dropdown
  const students = await d1Query<{
    id: string;
    rollNo: string;
    fullName: string;
    programName: string;
    semester: number;
    section: string;
  }>(
    `SELECT s.id, s.rollNo, s.programName, s.semester, s.section,
            u.name AS fullName
     FROM Student s
     LEFT JOIN User u ON u.id = s.userId
     WHERE s.status = 'ACTIVE'
     ORDER BY s.rollNo ASC LIMIT 300`,
  );

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Operations"
        title="Fee management"
        description="Collection summary, student-wise ledger, voucher generation and pending-fee SMS alerts."
      />

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stagger step={0.05}>
          <CmsKpiCard
            label="Total Collected"
            value={formatPKR(totalPaid)}
            iconName="Wallet"
            accent="emerald"
            sub={`${totalRow?.totalCount ?? 0} fee records`}
            trend={{ direction: "up", value: "+8%", period: "this month" }}
          />
          <CmsKpiCard
            label="Outstanding"
            value={formatPKR(outstanding)}
            iconName="Receipt"
            accent="gold"
            sub={`${pendingCount} pending challans`}
            trend={{ direction: "down", value: "-3%", period: "this week" }}
          />
          <CmsKpiCard
            label="Overdue"
            value={formatPKR(overdue)}
            iconName="Receipt"
            accent="danger"
            sub={`${overdueCount} students past due`}
            trend={{ direction: "up", value: "+2", period: "this week" }}
          />
          <CmsKpiCard
            label="Vouchers Issued"
            value={voucherCountRow?.count ?? 0}
            iconName="Receipt"
            accent="info"
            sub="QR-enabled challans"
            trend={{ direction: "up", value: "+15", period: "this month" }}
          />
        </Stagger>
      </div>

      {/* Fees table */}
      <FadeIn delay={0.2}>
        <CmsFeesTable
          vouchers={recentVouchers.map((v) => ({
            id: v.id,
            voucherNo: v.voucherNo,
            amount: v.amount,
            status: v.status,
            dueDate: v.dueDate,
            issueDate: v.issueDate,
            paymentMethod: v.paymentMethod,
            studentRollNo: v.studentRollNo,
            studentName: v.studentName,
          }))}
          students={students.map((s) => ({
            id: s.id,
            rollNo: s.rollNo,
            fullName: s.fullName,
            programName: s.programName,
            semester: s.semester,
            section: s.section,
          }))}
        />
      </FadeIn>

      {recentVouchers.length === 0 ? (
        <FadeIn delay={0.25}>
          <EmptyState
            icon={<Receipt />}
            title="No fee vouchers issued yet"
            description="Issue challans with QR codes from the panel above. Vouchers sync to the student portal where students can pay and download."
          />
        </FadeIn>
      ) : null}
    </div>
  );
}
