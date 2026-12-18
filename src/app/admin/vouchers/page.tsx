import type { Metadata } from "next";
import { d1Query } from "@/lib/d1";
import { getAuthUser } from "@/lib/auth";
import { EmptyState } from "@/components/admin/ui-bits";
import {
  VouchersManager,
  type AdminVoucher,
  type AdminVoucherStudent,
} from "@/app/admin/vouchers/vouchers-manager";

export const metadata: Metadata = { title: "Fee Vouchers" };
export const dynamic = "force-dynamic";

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
  // Joined student fields
  studentRollNo: string;
  studentProgramName: string;
  studentSemester: number;
  studentUserName: string;
  studentUserEmail: string;
};

type StudentRow = {
  id: string;
  rollNo: string;
  programName: string;
  semester: number;
  userName: string;
  userEmail: string;
};

export default async function VouchersPage() {
  const user = await getAuthUser();
  const canManage = user?.role === "SUPER_ADMIN" || user?.role === "FINANCE_ADMIN";

  if (!canManage) {
    return (
      <div className="py-10">
        <EmptyState
          title="Vouchers are restricted"
          description="Only Super Admin and Finance Admin accounts can generate or update fee vouchers."
        />
      </div>
    );
  }

  // Voucher + student + user in a single JOIN (mirrors Prisma nested include)
  const [voucherRows, studentRows] = await Promise.all([
    d1Query<VoucherRow>(
      `SELECT
          v.id, v.voucherNo, v.studentId, v.feeRecordId, v.semester,
          v.amount, v.description, v.issueDate, v.dueDate, v.status,
          v.paidAt, v.paymentMethod, v.transactionId, v.generatedBy,
          v.createdAt, v.updatedAt,
          s.rollNo      AS studentRollNo,
          s.programName AS studentProgramName,
          s.semester    AS studentSemester,
          u.name        AS studentUserName,
          u.email       AS studentUserEmail
         FROM FeeVoucher v
         JOIN Student s ON s.id = v.studentId
         JOIN User u    ON u.id = s.userId
         ORDER BY v.createdAt DESC
         LIMIT 200`,
    ),
    d1Query<StudentRow>(
      `SELECT
          s.id, s.rollNo, s.programName, s.semester,
          u.name  AS userName,
          u.email AS userEmail
         FROM Student s
         JOIN User u ON u.id = s.userId
         WHERE s.status = 'ACTIVE'
         ORDER BY s.rollNo ASC
         LIMIT 200`,
    ),
  ]);

  const serializableVouchers: AdminVoucher[] = voucherRows.map((v) => ({
    id: v.id,
    voucherNo: v.voucherNo,
    studentId: v.studentId,
    semester: v.semester,
    amount: v.amount,
    description: v.description,
    issueDate: v.issueDate,
    dueDate: v.dueDate,
    status: v.status,
    paidAt: v.paidAt,
    paymentMethod: v.paymentMethod,
    transactionId: v.transactionId,
    generatedBy: v.generatedBy,
    createdAt: v.createdAt,
    student: {
      id: v.studentId,
      rollNo: v.studentRollNo,
      programName: v.studentProgramName,
      semester: v.studentSemester,
      user: { name: v.studentUserName, email: v.studentUserEmail },
    },
  }));

  const serializableStudents: AdminVoucherStudent[] = studentRows.map((s) => ({
    id: s.id,
    rollNo: s.rollNo,
    programName: s.programName,
    semester: s.semester,
    user: { name: s.userName, email: s.userEmail },
  }));

  return (
    <VouchersManager
      initialVouchers={serializableVouchers}
      students={serializableStudents}
      canManage={canManage}
    />
  );
}
