/**
 * /portal/fees/voucher/[voucherNo] - printable fee voucher (challan).
 *
 * Server component, force-dynamic (auth + per-student data).
 *
 * Auth: `requireStudentPage()` resolves the signed-in student (or
 * redirects). We then look up the voucher by its human-readable
 * voucherNo and verify ownership - a student can never see another
 * student's voucher even if they guess the URL.
 *
 * QR code is generated server-side so it is present in the print
 * output even with JS disabled.
 */
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { requireStudentPage } from "@/lib/portal-page";
import { getStudentVoucherByNo } from "@/lib/portal-data";
import { VoucherCard } from "@/components/portal/voucher-card";
import { PageHeading } from "@/components/portal/page-heading";

export const metadata = {
  title: "Fee Voucher",
};

export const dynamic = "force-dynamic";

export default async function VoucherDetailPage({
  params,
}: {
  params: Promise<{ voucherNo: string }>;
}) {
  const data = await requireStudentPage();
  const { voucherNo } = await params;
  const decoded = decodeURIComponent(voucherNo);

  const result = await getStudentVoucherByNo(decoded, data.student.id);
  if (!result) notFound();

  const { voucher, student } = result;

  // Build the QR payload - encodes just enough to verify at the bank counter
  // without exposing the student record. Voucher number + amount + roll no.
  const qrDataUrl = await QRCode.toDataURL(
    JSON.stringify({
      v: voucher.voucherNo,
      amt: voucher.amount,
      roll: student.rollNo,
      due: voucher.dueDate,
    }),
    { width: 160, margin: 1, color: { dark: "#0a0a0a", light: "#ffffff" } },
  ).catch(() => "");

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-7">
      <div className="no-print">
        <PageHeading
          eyebrow="Digital Campus · Accounts · Voucher"
          title="Fee Voucher"
          description="Your printable fee challan. Present this at any HBL / UBL branch or save it as PDF for your records."
        />
      </div>
      <VoucherCard voucher={voucher} student={student} qrDataUrl={qrDataUrl} />
    </div>
  );
}
