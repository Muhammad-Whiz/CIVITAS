import { requireStudentPage } from "@/lib/portal-page";
import { FeesSection } from "@/components/portal/sections";
import { PageHeading } from "@/components/portal/page-heading";
import { getStudentVouchers } from "@/lib/portal-data";

export const metadata = {
  title: "Fees",
};

export const dynamic = "force-dynamic";

export default async function PortalFeesPage() {
  const data = await requireStudentPage();

  // Fetch every voucher issued against this student (newest first) and
  // index them by their linked feeRecordId so the ledger table can show
  // a "Download voucher" / "View voucher" action per row.
  const vouchers = await getStudentVouchers(data.student.id);
  const vouchersByFeeId = vouchers.reduce<Record<string, (typeof vouchers)[number]>>(
    (acc, v) => {
      if (v.feeRecordId) acc[v.feeRecordId] = v;
      return acc;
    },
    {},
  );

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-7">
      <PageHeading
        eyebrow="Digital Campus · Accounts"
        title="Fees"
        description="Your complete fee ledger. Every challan issued against your roll number, with due dates, settlement status and printable vouchers."
      />
      <FeesSection
        fees={data.fees}
        outstanding={data.feeOutstanding}
        vouchersByFeeId={vouchersByFeeId}
      />
    </div>
  );
}
