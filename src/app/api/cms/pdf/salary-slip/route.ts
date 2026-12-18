import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { d1QuerySingle, d1Exec, genId } from "@/lib/d1";
import { audit } from "@/lib/audit";
import { clientIp } from "@/lib/rate-limit";
import { generateSalarySlipPdf, type SalarySlipData } from "@/lib/cms-pdf";

/**
 * POST /api/cms/pdf/salary-slip
 *
 * Generates a salary slip PDF for a Staff record. If `staffId` is provided,
 * the route looks up the Staff + User table for name/designation/department.
 * Salary figures can be supplied in the body; otherwise sensible defaults
 * are used so the slip can always be generated.
 *
 * The PDF is streamed back inline (Content-Type: application/pdf) and a
 * SalarySlip row is persisted with the audit trail.
 *
 * Route is RBAC-guarded: requires a finance/admin role.
 */
const bodySchema = z.object({
  staffId: z.string().optional(),
  staffName: z.string().optional(),
  designation: z.string().optional(),
  department: z.string().optional(),
  month: z.string().optional().refine(
    (v) => !v || /^\d{4}-(0[1-9]|1[0-2])$/.test(v),
    "Month must be in YYYY-MM format",
  ),
  basicSalary: z.number().min(0).optional(),
  allowances: z.number().min(0).optional(),
  deductions: z.number().min(0).optional(),
});

export async function POST(req: NextRequest) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request." },
      { status: 400 },
    );
  }

  let { staffId, staffName, designation, department, month, basicSalary, allowances, deductions } = parsed.data;

  // If staffId provided, look up Staff + User for canonical data.
  if (staffId) {
    const staff = await d1QuerySingle<{
      employeeId: string;
      designation: string;
      department: string;
      name: string;
      email: string;
    }>(
      `SELECT s.employeeId, s.designation, s.department, u.name, u.email
       FROM Staff s LEFT JOIN User u ON u.id = s.userId
       WHERE s.id = ?`,
      staffId,
    );
    if (staff) {
      staffName = staffName ?? staff.name;
      designation = designation ?? staff.designation;
      department = department ?? staff.department;
    }
  }

  // Defaults so a slip can always be generated.
  const now = new Date();
  const defaultMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const data: SalarySlipData = {
    paySlipNo: `PS-${now.getFullYear()}-${String(Math.floor(Math.random() * 90000) + 10000)}`,
    staffName: staffName || "Sample Employee",
    designation: designation || "Faculty Member",
    department: department || "Academic",
    month: month || defaultMonth,
    basicSalary: basicSalary ?? 80000,
    allowances: allowances ?? 15000,
    deductions: deductions ?? 8000,
    generatedBy: guard.user.email,
  };

  // Persist the SalarySlip row.
  const id = genId("slp-");
  await d1Exec(
    `INSERT INTO SalarySlip (id, staffId, staffName, designation, department, month, basicSalary, allowances, deductions, netPay, paySlipNo, generatedBy, generatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
    id,
    staffId ?? null,
    data.staffName,
    data.designation,
    data.department,
    data.month,
    data.basicSalary,
    data.allowances,
    data.deductions,
    data.basicSalary + data.allowances - data.deductions,
    data.paySlipNo,
    guard.user.email,
  );

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "CREATE",
    entity: "SalarySlip",
    entityId: id,
    after: { staffName: data.staffName, month: data.month, paySlipNo: data.paySlipNo },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  const pdfBytes = await generateSalarySlipPdf(data);

  return new NextResponse(new Uint8Array(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="salary-slip-${data.paySlipNo}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
