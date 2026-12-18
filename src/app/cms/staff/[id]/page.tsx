/**
 * /cms/staff/[id] — Staff detail page with tabs.
 *
 * Server guard: SUPER_ADMIN | ACADEMIC_ADMIN. Fetches the staff + User +
 * recent AuditLogs. Tabs: Profile / Audit Log.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { d1Query, d1QuerySingle, fromBool } from "@/lib/d1";
import { getAuthUser } from "@/lib/auth";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { FadeIn } from "@/components/cms/cms-motion";
import {
  CmsDate,
  initialsOf,
  roleLabel,
  timeAgo,
} from "@/components/cms/cms-ui-bits";
import { StaffDetailActions } from "@/components/cms/staff-detail-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export const metadata: Metadata = { title: "Staff detail" };
export const dynamic = "force-dynamic";

interface StaffDetail {
  id: string;
  userId: string;
  employeeId: string;
  designation: string;
  department: string;
  qualification: string | null;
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

export default async function StaffDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getAuthUser();
  if (!user) return notFound();
  if (user.role !== "SUPER_ADMIN" && user.role !== "ACADEMIC_ADMIN") {
    return notFound();
  }

  const { id } = await params;
  const staff = await d1QuerySingle<StaffDetail>(
    `SELECT s.id, s.userId, s.employeeId, s.designation, s.department, s.qualification,
            u.name, u.email, u.role, u.isActive, u.tokenVersion, u.mfaEnabled, u.lastLoginAt, u.createdAt, u.updatedAt
     FROM Staff s LEFT JOIN User u ON u.id = s.userId WHERE s.id = ?`,
    id,
  );
  if (!staff) return notFound();

  const auditLogs = await d1Query<AuditRow>(
    `SELECT id, actorEmail, actorRole, action, entity, entityId, before, after, ip, createdAt
     FROM AuditLog WHERE entityId = ? OR actorEmail = ?
     ORDER BY datetime(createdAt) DESC LIMIT 50`,
    staff.userId,
    staff.email,
  );

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Academics · Staff"
        title={staff.name}
        description={`${staff.employeeId} · ${staff.designation} · ${staff.department}`}
        actions={
          <StaffDetailActions
            staff={{
              id: staff.id,
              userId: staff.userId,
              employeeId: staff.employeeId,
              name: staff.name,
              email: staff.email,
              role: staff.role,
            }}
            currentUserId={user.sub}
            currentRole={user.role}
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
                  {initialsOf(staff.name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <CardTitle className="cms-display text-xl text-[#F8F6F0]">
                  {staff.name}
                </CardTitle>
                <p className="mt-0.5 text-xs text-[#9A958C]">{staff.email}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge
                    variant="outline"
                    className="border-[#B8941F]/40 bg-[#B8941F]/10 font-mono text-[10px] uppercase tracking-wider text-[#E8D9A8]"
                  >
                    {roleLabel(staff.role)}
                  </Badge>
                  <Badge
                    variant="outline"
                    className={
                      staff.isActive
                        ? "border-[#2E7D6B]/40 bg-[#2E7D6B]/10 font-mono text-[10px] text-[#7BC4B0]"
                        : "border-[#B33030]/40 bg-[#B33030]/10 font-mono text-[10px] text-[#E08080]"
                    }
                  >
                    {staff.isActive ? "Account active" : "Account inactive"}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="border-[#232323] bg-[#0F0F0F] font-mono text-[10px] text-[#9A958C]"
                  >
                    Token v{staff.tokenVersion}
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
            <TabsTrigger value="audit" className="data-[state=active]:bg-[#181818] data-[state=active]:text-[#E8D9A8]">
              Audit log ({auditLogs.length})
            </TabsTrigger>
          </TabsList>

          {/* Profile tab */}
          <TabsContent value="profile" className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <DetailCard title="Identity">
                <DetailRow label="Full name" value={staff.name} />
                <DetailRow label="Email" value={staff.email} mono />
                <DetailRow label="Employee ID" value={staff.employeeId} mono />
                <DetailRow label="Qualification" value={staff.qualification ?? "-"} />
              </DetailCard>
              <DetailCard title="Position">
                <DetailRow label="Designation" value={staff.designation} />
                <DetailRow label="Department" value={staff.department} />
                <DetailRow label="Role" value={roleLabel(staff.role)} />
                <DetailRow label="Active" value={staff.isActive ? "Yes" : "No"} />
              </DetailCard>
              <DetailCard title="Account">
                <DetailRow label="User ID" value={staff.userId} mono />
                <DetailRow label="Token version" value={`v${staff.tokenVersion}`} mono />
                <DetailRow label="MFA" value={staff.mfaEnabled ? "Enabled" : "Disabled"} />
                <DetailRow label="Created" value={<CmsDate date={staff.createdAt} />} />
                <DetailRow label="Updated" value={<CmsDate date={staff.updatedAt} />} />
                <DetailRow
                  label="Last login"
                  value={
                    staff.lastLoginAt ? (
                      <span>
                        <CmsDate date={staff.lastLoginAt} withTime />{" "}
                        <span className="text-[#6E6A63]">· {timeAgo(staff.lastLoginAt)}</span>
                      </span>
                    ) : (
                      <span className="text-[#6E6A63]">never</span>
                    )
                  }
                />
              </DetailCard>
            </div>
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
