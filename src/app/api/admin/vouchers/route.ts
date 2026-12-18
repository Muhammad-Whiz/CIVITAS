import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1Query, d1QuerySingle, d1Exec, genId } from "@/lib/d1";
import { requireRole } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const VOUCHER_ROLES = ["SUPER_ADMIN", "FINANCE_ADMIN"] as const;

const createSchema = z.object({
  studentId: z.string().min(1),
  amount: z.number().min(1).max(10_000_000),
  description: z.string().min(3).max(200),
  dueDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Provide a valid due date"),
  semester: z.number().int().min(1).max(20).optional(),
  feeRecordId: z.string().optional(),
});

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

function makeVoucherNo(): string {
  const year = new Date().getFullYear();
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase().padStart(5, "0");
  return `VCH-${year}-${rand}`;
}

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

export async function GET(req: NextRequest) {
  const guard = await requireRole([...VOUCHER_ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const url = new URL(req.url);
  const status = url.searchParams.get("status") ?? "";
  const q = url.searchParams.get("q") ?? "";

  const where: string[] = [];
  const params: unknown[] = [];
  if (status && status !== "all") {
    where.push("status = ?");
    params.push(status);
  }
  if (q) {
    where.push("voucherNo LIKE ? COLLATE NOCASE");
    params.push(`%${q}%`);
  }
  const whereSql = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";

  const rows = await d1Query<VoucherRow>(
    `SELECT * FROM FeeVoucher ${whereSql} ORDER BY datetime(createdAt) DESC LIMIT 200`,
    ...params
  );

  const studentIds = Array.from(new Set(rows.map((r) => r.studentId)));
  let studentMap: Record<string, StudentJoinRow> = {};
  if (studentIds.length > 0) {
    const placeholders = studentIds.map(() => "?").join(",");
    const students = await d1Query<StudentJoinRow>(
      `SELECT s.id, s.rollNo, s.programName, s.semester, u.name AS userName, u.email AS userEmail
       FROM Student s JOIN User u ON u.id = s.userId
       WHERE s.id IN (${placeholders})`,
      ...studentIds
    );
    for (const s of students) studentMap[s.id] = s;
  }

  const vouchers = rows.map((v) => shapeVoucher(v, studentMap[v.studentId] ?? null));

  return NextResponse.json({ vouchers });
}

export async function POST(req: NextRequest) {
  const guard = await requireRole([...VOUCHER_ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid voucher.", issues: z.flattenError(parsed.error) },
      { status: 400 }
    );
  }

  // Validate student
  const student = await d1QuerySingle<StudentJoinRow>(
    `SELECT s.id, s.rollNo, s.programName, s.semester, u.name AS userName, u.email AS userEmail
     FROM Student s JOIN User u ON u.id = s.userId
     WHERE s.id = ?`,
    parsed.data.studentId
  );
  if (!student) {
    return NextResponse.json({ error: "Selected student not found." }, { status: 404 });
  }

  // Generate unique voucherNo
  let voucherNo = makeVoucherNo();
  for (let i = 0; i < 5; i++) {
    const exists = await d1QuerySingle(`SELECT id FROM FeeVoucher WHERE voucherNo = ?`, voucherNo);
    if (!exists) break;
    voucherNo = makeVoucherNo();
  }

  const id = genId("vch-");
  const now = new Date().toISOString();
  const dueDate = new Date(parsed.data.dueDate).toISOString();
  const semester = parsed.data.semester ?? student.semester;
  const feeRecordId = parsed.data.feeRecordId || null;

  await d1Exec(
    `INSERT INTO FeeVoucher (id, voucherNo, studentId, feeRecordId, semester, amount, description, issueDate, dueDate, status, paidAt, paymentMethod, transactionId, generatedBy, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    voucherNo,
    student.id,
    feeRecordId,
    semester,
    parsed.data.amount,
    parsed.data.description,
    now,
    dueDate,
    "PENDING",
    null,
    null,
    null,
    guard.user.email,
    now,
    now
  );

  const created = await d1QuerySingle<VoucherRow>(
    `SELECT * FROM FeeVoucher WHERE id = ?`,
    id
  );

  const shaped = created ? shapeVoucher(created, student) : null;

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "CREATE",
    entity: "FeeVoucher",
    entityId: id,
    after: {
      voucherNo,
      student: student.userName,
      rollNo: student.rollNo,
      amount: parsed.data.amount,
      dueDate,
    },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ voucher: shaped }, { status: 201 });
}
