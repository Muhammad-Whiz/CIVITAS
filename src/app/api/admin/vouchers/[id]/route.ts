import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1QuerySingle, d1Exec } from "@/lib/d1";
import { requireRole } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const VOUCHER_ROLES = ["SUPER_ADMIN", "FINANCE_ADMIN"] as const;

const patchSchema = z.object({
  status: z.enum(["PENDING", "PAID", "CANCELLED", "EXPIRED"]).optional(),
  paymentMethod: z.enum(["BANK", "ONLINE", "CASH", "DRAFT"]).optional(),
  transactionId: z.string().max(160).optional().or(z.literal("")),
  dueDate: z
    .string()
    .refine((v) => !Number.isNaN(Date.parse(v)), "Provide a valid due date")
    .optional(),
  amount: z.number().min(1).max(10_000_000).optional(),
  description: z.string().min(3).max(200).optional(),
});

type Params = { params: Promise<{ id: string }> };

type VoucherRow = {
  id: string;
  voucherNo: string;
  studentId: string;
  feeRecordId: string | null;
  semester: number | null;
  amount: number;
  description: string;
  issueDate: string;
  dueDate: string;
  status: string;
  paidAt: string | null;
  paymentMethod: string | null;
  transactionId: string | null;
  generatedBy: string | null;
  createdAt: string;
  updatedAt: string;
};

type StudentJoinRow = {
  id: string;
  rollNo: string;
  programName: string;
  semester: number;
  userName: string;
  userEmail: string;
};

function shapeVoucher(v: VoucherRow, s: StudentJoinRow | null) {
  return {
    ...v,
    student: s
      ? {
          id: s.id,
          rollNo: s.rollNo,
          programName: s.programName,
          semester: s.semester,
          user: { name: s.userName, email: s.userEmail },
        }
      : null,
  };
}

export async function GET(_req: NextRequest, { params }: Params) {
  const guard = await requireRole([...VOUCHER_ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const voucher = await d1QuerySingle<VoucherRow>(
    `SELECT * FROM FeeVoucher WHERE id = ?`,
    id
  );
  if (!voucher) return NextResponse.json({ error: "Voucher not found." }, { status: 404 });

  const student = await d1QuerySingle<StudentJoinRow>(
    `SELECT s.id, s.rollNo, s.programName, s.semester, u.name AS userName, u.email AS userEmail
     FROM Student s JOIN User u ON u.id = s.userId
     WHERE s.id = ?`,
    voucher.studentId
  );

  return NextResponse.json({ voucher: shapeVoucher(voucher, student) });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const guard = await requireRole([...VOUCHER_ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid update.", issues: z.flattenError(parsed.error) },
      { status: 400 }
    );
  }

  const existing = await d1QuerySingle<VoucherRow>(
    `SELECT * FROM FeeVoucher WHERE id = ?`,
    id
  );
  if (!existing) return NextResponse.json({ error: "Voucher not found." }, { status: 404 });

  const sets: string[] = [];
  const setParams: unknown[] = [];
  if (parsed.data.status !== undefined) {
    sets.push("status = ?");
    setParams.push(parsed.data.status);
    // Settle paidAt when marked PAID
    if (parsed.data.status === "PAID" && existing.status !== "PAID") {
      sets.push("paidAt = ?");
      setParams.push(new Date().toISOString());
    } else if (parsed.data.status !== "PAID") {
      sets.push("paidAt = ?");
      setParams.push(null);
    }
  }
  if (parsed.data.paymentMethod !== undefined) {
    sets.push("paymentMethod = ?");
    setParams.push(parsed.data.paymentMethod);
  }
  if (parsed.data.transactionId !== undefined) {
    sets.push("transactionId = ?");
    setParams.push(parsed.data.transactionId || null);
  }
  if (parsed.data.dueDate !== undefined) {
    sets.push("dueDate = ?");
    setParams.push(new Date(parsed.data.dueDate).toISOString());
  }
  if (parsed.data.amount !== undefined) {
    sets.push("amount = ?");
    setParams.push(parsed.data.amount);
  }
  if (parsed.data.description !== undefined) {
    sets.push("description = ?");
    setParams.push(parsed.data.description);
  }

  if (sets.length > 0) {
    sets.push("updatedAt = ?");
    setParams.push(new Date().toISOString());
    setParams.push(id);
    await d1Exec(`UPDATE FeeVoucher SET ${sets.join(", ")} WHERE id = ?`, ...setParams);
  }

  const updated = await d1QuerySingle<VoucherRow>(
    `SELECT * FROM FeeVoucher WHERE id = ?`,
    id
  );
  const student = await d1QuerySingle<StudentJoinRow>(
    `SELECT s.id, s.rollNo, s.programName, s.semester, u.name AS userName, u.email AS userEmail
     FROM Student s JOIN User u ON u.id = s.userId
     WHERE s.id = ?`,
    updated?.studentId ?? ""
  );

  const shaped = updated ? shapeVoucher(updated, student) : null;

  const isStatusChange = parsed.data.status !== undefined && parsed.data.status !== existing.status;

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: isStatusChange ? "STATUS_CHANGE" : "UPDATE",
    entity: "FeeVoucher",
    entityId: id,
    before: {
      voucherNo: existing.voucherNo,
      status: existing.status,
      amount: existing.amount,
      dueDate: existing.dueDate,
      paymentMethod: existing.paymentMethod,
    },
    after: {
      voucherNo: shaped?.voucherNo,
      status: shaped?.status,
      amount: shaped?.amount,
      dueDate: shaped?.dueDate,
      paymentMethod: shaped?.paymentMethod,
    },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ voucher: shaped });
}
