/**
 * /cms/students/[id] — Student detail page with tabs.
 *
 * Server guard: SUPER_ADMIN | ADMISSIONS_ADMIN. Fetches the student
 * + User + recent FeeRecords + recent Applications + recent AuditLogs.
 *
 * Tabs: Profile / Fees / Applications / Audit Log.
 *
 * Header: avatar + name + role badge + status + actions (Edit, Reset
 * Password, Impersonate, Soft-Delete). The actions are wired up to the
 * respective API endpoints via a client component (StudentDetailActions).
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { d1Query, d1QuerySingle, fromBool } from "@/lib/d1";
import { getAuthUser } from "@/lib/auth";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { FadeIn } from "@/components/cms/cms-motion";
import {
  CmsDate,
  FeeStatusBadge,
  StatusBadge,
  StudentStatusBadge,
  formatPKR,
  initialsOf,
  programName,
  timeAgo,
} from "@/components/cms/cms-ui-bits";
import { StudentDetailActions } from "@/components/cms/student-detail-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export const metadata: Metadata = { title: "Student detail" };
export const dynamic = "force-dynamic";

interface StudentDetail {
  id: string;
  userId: string;
  rollNo: string;
  programSlug: string;
  programName: string;
  semester: number;
  section: string;
  status: string;
  cnic: string | null;
  phone: string | null;
  guardianName: string | null;
  admissionDate: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  tokenVersion: number;
  mfaEnabled: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

interface FeeRow {
  id: string;
  challanNo: string;
  title: string;
  semester: number | null;
  amountDue: number;
  amountPaid: number;
  status: string;
  dueDate: string | null;
  paidAt: string | null;
  createdAt: string;
}

interface AppRow {
  id: string;
  referenceId: string;
  fullName: string;
  email: string;
  program: string;
  status: string;
  createdAt: string;
}

interface AuditRow {
  id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  entity: string;
  entityId: string | null;
  before: string | null;
  after: string | null;
  ip: string | null;
  createdAt: string;
}

export default async function StudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getAuthUser();
  if (!user) return notFound();
  if (user.role !== "SUPER_ADMIN" && user.role !== "ADMISSIONS_ADMIN") {
    return notFound();
  }

  const { id } = await params;
  const student = await d1QuerySingle<StudentDetail>(
    `SELECT s.id, s.userId, s.rollNo, s.programSlug, s.programName, s.semester, s.section, s.status,
            s.cnic, s.phone, s.guardianName, s.admissionDate,
            u.name, u.email, u.role, u.isActive, u.tokenVersion, u.mfaEnabled, u.lastLoginAt, u.createdAt, u.updatedAt
     FROM Student s LEFT JOIN User u ON u.id = s.userId WHERE s.id = ?`,
    id,
  );
  if (!student) return notFound();

  const [fees, applications, auditLogs] = await Promise.all([
    d1Query<FeeRow>(
      `SELECT id, challanNo, title, semester, amountDue, amountPaid, status, dueDate, paidAt, createdAt
       FROM FeeRecord WHERE studentId = ? ORDER BY datetime(createdAt) DESC LIMIT 25`,
      student.id,
    ),
    d1Query<AppRow>(
      `SELECT id, referenceId, fullName, email, program, status, createdAt
       FROM Application WHERE email = ? ORDER BY datetime(createdAt) DESC LIMIT 25`,
      student.email,
    ),
    d1Query<AuditRow>(
      `SELECT id, actorEmail, actorRole, action, entity, entityId, before, after, ip, createdAt
       FROM AuditLog WHERE entityId = ? OR actorEmail = ?
       ORDER BY datetime(createdAt) DESC LIMIT 50`,
      student.userId,
      student.email,
    ),
  ]);

  const feePaid = fees.reduce((s, f) => s + Number(f.amountPaid), 0);
  const feeDue = fees.reduce((s, f) => s + Number(f.amountDue), 0);

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Academics · Student"
        title={student.name}
        description={`${student.rollNo} · ${programName(student.programSlug)} · Semester ${student.semester} · Section ${student.section}`}
        actions={
          <StudentDetailActions
            student={{
              id: student.id,
              userId: student.userId,
              rollNo: student.rollNo,
              fullName: student.name,
              email: student.email,
            }}
          />
        }
      />

      {/* Header card */}
      <FadeIn>
        <Card className="border-amber-500/10 bg-white/[0.03] backdrop-blur-md">
          <CardHeader>
            <div className="flex flex-wrap items-center gap-4">
              <Avatar className="size-14 rounded-xl border border-amber-500/30 bg-[#1A1606]">
                <AvatarFallback className="rounded-xl bg-[#1A1606] text-base font-bold text-[#E8D9A8]">
                  {initialsOf(student.name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <CardTitle className="cms-display text-xl text-[#F8F6F0]">
                  {student.name}
                </CardTitle>
                <p className="mt-0.5 text-xs text-[#9A958C]">{student.email}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge
                    variant="outline"
                    className="border-[#B8941F]/40 bg-[#B8941F]/10 font-mono text-[10px] uppercase tracking-wider text-[#E8D9A8]"
                  >
                    {student.role}
                  </Badge>
                  <StudentStatusBadge status={student.status} />
                  <Badge
                    variant="outline"
                    className={
                      student.isActive
                        ? "border-[#2E7D6B]/40 bg-[#2E7D6B]/10 font-mono text-[10px] text-[#7BC4B0]"
                        : "border-[#B33030]/40 bg-[#B33030]/10 font-mono text-[10px] text-[#E08080]"
                    }
                  >
                    {student.isActive ? "Account active" : "Account inactive"}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="border-[#232323] bg-[#0F0F0F] font-mono text-[10px] text-[#9A958C]"
                  >
                    Token v{student.tokenVersion}
                  </Badge>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>
      </FadeIn>

      <FadeIn delay={0.05}>
        <Tabs defaultValue="profile" className="space-y-4">
          <TabsList className="bg-[#0F0F0F] text-[#9A958C]">
            <TabsTrigger value="profile" className="data-[state=active]:bg-[#181818] data-[state=active]:text-[#E8D9A8]">
              Profile
            </TabsTrigger>
            <TabsTrigger value="fees" className="data-[state=active]:bg-[#181818] data-[state=active]:text-[#E8D9A8]">
              Fees ({fees.length})
            </TabsTrigger>
            <TabsTrigger value="applications" className="data-[state=active]:bg-[#181818] data-[state=active]:text-[#E8D9A8]">
              Applications ({applications.length})
            </TabsTrigger>
            <TabsTrigger value="audit" className="data-[state=active]:bg-[#181818] data-[state=active]:text-[#E8D9A8]">
              Audit log ({auditLogs.length})
            </TabsTrigger>
          </TabsList>

          {/* Profile tab */}
          <TabsContent value="profile" className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <DetailCard title="Identity">
                <DetailRow label="Full name" value={student.name} />
                <DetailRow label="Email" value={student.email} mono />
                <DetailRow label="Roll number" value={student.rollNo} mono />
                <DetailRow label="CNIC" value={student.cnic ?? "-"} mono />
                <DetailRow label="Phone" value={student.phone ?? "-"} mono />
                <DetailRow label="Guardian" value={student.guardianName ?? "-"} />
              </DetailCard>
              <DetailCard title="Academic">
                <DetailRow label="Programme" value={programName(student.programSlug)} />
                <DetailRow label="Programme (raw slug)" value={student.programSlug} mono />
                <DetailRow label="Semester" value={String(student.semester)} mono />
                <DetailRow label="Section" value={student.section} mono />
                <DetailRow label="Status" value={<StudentStatusBadge status={student.status} />} />
                <DetailRow label="Admission date" value={<CmsDate date={student.admissionDate} />} />
              </DetailCard>
              <DetailCard title="Account">
                <DetailRow label="User ID" value={student.userId} mono />
                <DetailRow label="Role" value={student.role} mono />
                <DetailRow label="Active" value={student.isActive ? "Yes" : "No"} />
                <DetailRow label="Token version" value={`v${student.tokenVersion}`} mono />
                <DetailRow label="MFA" value={student.mfaEnabled ? "Enabled" : "Disabled"} />
                <DetailRow label="Created" value={<CmsDate date={student.createdAt} />} />
                <DetailRow label="Updated" value={<CmsDate date={student.updatedAt} />} />
                <DetailRow
                  label="Last login"
                  value={
                    student.lastLoginAt ? (
                      <span>
                        <CmsDate date={student.lastLoginAt} withTime />{" "}
                        <span className="text-[#6E6A63]">· {timeAgo(student.lastLoginAt)}</span>
                      </span>
                    ) : (
                      <span className="text-[#6E6A63]">never</span>
                    )
                  }
                />
              </DetailCard>
              <DetailCard title="Fees summary">
                <DetailRow label="Total paid" value={formatPKR(feePaid)} />
                <DetailRow label="Total due" value={formatPKR(feeDue)} />
                <DetailRow
                  label="Outstanding"
                  value={formatPKR(Math.max(feeDue - feePaid, 0))}
                />
                <DetailRow label="Fee records" value={String(fees.length)} mono />
              </DetailCard>
            </div>
          </TabsContent>

          {/* Fees tab */}
          <TabsContent value="fees">
            <Card className="border-amber-500/10 bg-white/[0.03] backdrop-blur-md">
              <CardHeader>
                <CardTitle className="text-[#F8F6F0]">Fee records (last 25)</CardTitle>
              </CardHeader>
              <CardContent>
                {fees.length === 0 ? (
                  <p className="text-xs text-[#6E6A63]">No fee records on file.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-[#1F1F1F] text-left text-[10px] uppercase tracking-wider text-[#6E6A63]">
                          <th className="px-2 py-2">Challan No</th>
                          <th className="px-2 py-2">Title</th>
                          <th className="px-2 py-2">Sem</th>
                          <th className="px-2 py-2 text-right">Due</th>
                          <th className="px-2 py-2 text-right">Paid</th>
                          <th className="px-2 py-2">Status</th>
                          <th className="px-2 py-2">Due date</th>
                          <th className="px-2 py-2">Paid at</th>
                        </tr>
                      </thead>
                      <tbody>
                        {fees.map((f) => (
                          <tr key={f.id} className="border-b border-[#1A1A1A]">
                            <td className="px-2 py-2 font-mono text-[#E8D9A8]">{f.challanNo}</td>
                            <td className="px-2 py-2 text-[#F8F6F0]">{f.title}</td>
                            <td className="px-2 py-2 text-[#9A958C]">{f.semester ?? "-"}</td>
                            <td className="px-2 py-2 text-right tabular-nums text-[#F8F6F0]">{formatPKR(Number(f.amountDue))}</td>
                            <td className="px-2 py-2 text-right tabular-nums text-[#7BC4B0]">{formatPKR(Number(f.amountPaid))}</td>
                            <td className="px-2 py-2"><FeeStatusBadge status={f.status} /></td>
                            <td className="px-2 py-2 text-[#9A958C]"><CmsDate date={f.dueDate} /></td>
                            <td className="px-2 py-2 text-[#9A958C]"><CmsDate date={f.paidAt} withTime /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Applications tab */}
          <TabsContent value="applications">
            <Card className="border-amber-500/10 bg-white/[0.03] backdrop-blur-md">
              <CardHeader>
                <CardTitle className="text-[#F8F6F0]">Applications (last 25)</CardTitle>
              </CardHeader>
              <CardContent>
                {applications.length === 0 ? (
                  <p className="text-xs text-[#6E6A63]">No application history for this email.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-[#1F1F1F] text-left text-[10px] uppercase tracking-wider text-[#6E6A63]">
                          <th className="px-2 py-2">Reference</th>
                          <th className="px-2 py-2">Programme</th>
                          <th className="px-2 py-2">Status</th>
                          <th className="px-2 py-2">Submitted</th>
                        </tr>
                      </thead>
                      <tbody>
                        {applications.map((a) => (
                          <tr key={a.id} className="border-b border-[#1A1A1A]">
                            <td className="px-2 py-2 font-mono text-[#E8D9A8]">{a.referenceId}</td>
                            <td className="px-2 py-2 text-[#F8F6F0]">{a.program}</td>
                            <td className="px-2 py-2"><StatusBadge status={a.status} /></td>
                            <td className="px-2 py-2 text-[#9A958C]"><CmsDate date={a.createdAt} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Audit tab */}
          <TabsContent value="audit">
            <Card className="border-amber-500/10 bg-white/[0.03] backdrop-blur-md">
              <CardHeader>
                <CardTitle className="text-[#F8F6F0]">Audit log (last 50)</CardTitle>
              </CardHeader>
              <CardContent>
                {auditLogs.length === 0 ? (
                  <p className="text-xs text-[#6E6A63]">No audit events for this user.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-[#1F1F1F] text-left text-[10px] uppercase tracking-wider text-[#6E6A63]">
                          <th className="px-2 py-2">When</th>
                          <th className="px-2 py-2">Actor</th>
                          <th className="px-2 py-2">Action</th>
                          <th className="px-2 py-2">Entity</th>
                          <th className="px-2 py-2">IP</th>
                          <th className="px-2 py-2">After</th>
                        </tr>
                      </thead>
                      <tbody>
                        {auditLogs.map((a) => (
                          <tr key={a.id} className="border-b border-[#1A1A1A] align-top">
                            <td className="px-2 py-2 whitespace-nowrap text-[#9A958C]">
                              <CmsDate date={a.createdAt} withTime />
                            </td>
                            <td className="px-2 py-2">
                              <p className="text-[#F8F6F0]">{a.actorEmail}</p>
                              <p className="cms-mono text-[9px] text-[#6E6A63]">{a.actorRole}</p>
                            </td>
                            <td className="px-2 py-2 font-mono text-[#E8D9A8]">{a.action}</td>
                            <td className="px-2 py-2 text-[#9A958C]">{a.entity}</td>
                            <td className="px-2 py-2 font-mono text-[10px] text-[#6E6A63]">{a.ip ?? "-"}</td>
                            <td className="px-2 py-2">
                              {a.after ? (
                                <pre className="max-w-md overflow-x-auto rounded bg-[#0F0F0F] p-2 text-[10px] text-[#9A958C]">
                                  {prettyJson(a.after)}
                                </pre>
                              ) : (
                                <span className="text-[#6E6A63]">-</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </FadeIn>
    </div>
  );
}

function prettyJson(s: string | null): string {
  if (!s) return "-";
  try {
    return JSON.stringify(JSON.parse(s), null, 2);
  } catch {
    return s;
  }
}

function DetailCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="border-amber-500/10 bg-white/[0.03] backdrop-blur-md">
      <CardHeader>
        <CardTitle className="cms-mono text-[10px] uppercase tracking-wider text-[#B8941F]">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1.5 text-xs">
        {children}
      </CardContent>
    </Card>
  );
}

function DetailRow({ label, value, mono = false }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-baseline gap-3 border-b border-[#1A1A1A] py-1.5 last:border-b-0">
      <span className="cms-mono w-32 shrink-0 text-[9px] uppercase tracking-wider text-[#6E6A63]">
        {label}
      </span>
      <span className={mono ? "font-mono text-[12px] text-[#E8D9A8]" : "text-[12px] text-[#F8F6F0]"}>
        {value}
      </span>
    </div>
  );
}
