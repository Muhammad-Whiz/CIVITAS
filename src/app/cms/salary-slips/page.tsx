import type { Metadata } from "next";
import { Wallet } from "lucide-react";
import { d1Query } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { SalarySlipGenerator } from "@/components/cms/salary-slip-generator";

export const metadata: Metadata = { title: "Salary Slips" };
export const dynamic = "force-dynamic";

export default async function CmsSalarySlipsPage() {
  const staff = await d1Query<{
    id: string;
    name: string;
    designation: string;
    department: string;
  }>(
    `SELECT s.id, u.name, s.designation, s.department
     FROM Staff s LEFT JOIN User u ON u.id = s.userId
     ORDER BY u.name ASC LIMIT 200`,
  );

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Module 2 · Staff & HR"
        title="Salary slip generation"
        description="Generate branded salary slip PDFs from Staff records or direct entry. Every slip is audit-logged and persisted to the SalarySlip table."
        actions={null}
      />
      <SalarySlipGenerator staff={staff} />
      <div className="flex items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-500/[0.04] p-3 text-xs text-[#9A958C]">
        <Wallet className="size-3.5 shrink-0 text-[#B8941F]" />
        <p>
          Generated using the <span className="font-mono text-[#E8D9A8]">pdf-lib</span> library following the pdf skill's
          Report production line structure: header band, employee info table, earnings &amp; deductions line items,
          net-pay total band, and a dual signature block.
        </p>
      </div>
    </div>
  );
}
