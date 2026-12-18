/**
 * GET /api/portal/fees/voucher/[voucherNo]
 *
 * Server-side auth REQUIRED: requireRole(["STUDENT"]) → 401 (no session)
 * or 403 (wrong role). Returns the voucher + student snapshot for the
 * signed-in student. Ownership is verified inside `getStudentVoucherByNo`
 * - a 404 is returned both for unknown voucher numbers and for vouchers
 * owned by another student, so voucher numbers cannot be probed across
 * accounts.
 */
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { getStudentVoucherByNo } from "@/lib/portal-data";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ voucherNo: string }> },
) {
  const guard = await requireRole(["STUDENT"]);
  if (!guard.ok) {
    return NextResponse.json({ error: guard.error }, { status: guard.status });
  }

  if (!guard.user.studentId) {
    return NextResponse.json(
      { error: "No student profile is linked to this account." },
      { status: 404 },
    );
  }

  const { voucherNo } = await params;
  const decoded = decodeURIComponent(voucherNo);

  const result = await getStudentVoucherByNo(decoded, guard.user.studentId);
  if (!result) {
    return NextResponse.json(
      { error: "Voucher not found." },
      { status: 404 },
    );
  }

  return NextResponse.json(result, {
    headers: { "Cache-Control": "no-store" },
  });
}
