"use client";

/**
 * Pine Hills CMS - settings panel.
 * Institution profile, academic year, SMS gateway, biometric device,
 * CMS user management (create/edit), role & permissions matrix.
 */
import { useState } from "react";
import {
  Building2,
  CalendarDays,
  Check,
  Cpu,
  Fingerprint,
  Hash,
  Lock,
  Mail,
  Phone,
  Plus,
  Save,
  Shield,
  UserCog,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { CmsDataTable, type Column } from "@/components/cms/cms-data-table";
import { initialsOf, CmsDate, timeAgo } from "@/components/cms/cms-ui-bits";
import { cn } from "@/lib/utils";

export interface InstitutionProfile {
  name: string;
  address: string;
  phone: string;
  email: string;
  academicYear: string;
  semester: string;
}

export interface UserRow {
  id: string;
  email: string;
  name: string;
  role: string;
  roleLabel: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

interface Props {
  institution: InstitutionProfile;
  users: UserRow[];
}

type Tab = "institution" | "academic" | "sms" | "biometric" | "users" | "roles";

const TABS: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "institution", label: "Institution profile", icon: Building2 },
  { id: "academic", label: "Academic year", icon: CalendarDays },
  { id: "sms", label: "SMS gateway", icon: Mail },
  { id: "biometric", label: "Biometric device", icon: Fingerprint },
  { id: "users", label: "CMS users", icon: Users },
  { id: "roles", label: "Roles & permissions", icon: Shield },
];

const ROLES_PERMISSIONS: Record<string, Array<{ module: string; perms: boolean[] }>> = {
  SUPER_ADMIN: [
    { module: "Dashboard", perms: [true, true, true, true] },
    { module: "Students", perms: [true, true, true, true] },
    { module: "Staff", perms: [true, true, true, true] },
    { module: "Attendance", perms: [true, true, true, true] },
    { module: "Fees", perms: [true, true, true, true] },
    { module: "Exams", perms: [true, true, true, true] },
    { module: "Admissions", perms: [true, true, true, true] },
    { module: "Announcements", perms: [true, true, true, true] },
    { module: "SMS", perms: [true, true, true, true] },
    { module: "Reports", perms: [true, true, true, true] },
    { module: "Settings", perms: [true, true, true, true] },
  ],
  ADMISSIONS_ADMIN: [
    { module: "Dashboard", perms: [true, false, false, false] },
    { module: "Students", perms: [true, false, false, false] },
    { module: "Admissions", perms: [true, true, true, false] },
    { module: "Announcements", perms: [true, true, false, false] },
    { module: "SMS", perms: [true, true, false, false] },
    { module: "Reports", perms: [true, false, false, false] },
  ],
  ACADEMIC_ADMIN: [
    { module: "Dashboard", perms: [true, false, false, false] },
    { module: "Students", perms: [true, true, true, false] },
    { module: "Staff", perms: [true, false, false, false] },
    { module: "Attendance", perms: [true, true, true, false] },
    { module: "Exams", perms: [true, true, true, false] },
    { module: "Reports", perms: [true, false, false, false] },
  ],
  FINANCE_ADMIN: [
    { module: "Dashboard", perms: [true, false, false, false] },
    { module: "Students", perms: [true, false, false, false] },
    { module: "Fees", perms: [true, true, true, false] },
    { module: "Reports", perms: [true, false, false, false] },
    { module: "SMS", perms: [true, true, false, false] },
  ],
  FACULTY: [
    { module: "Dashboard", perms: [true, false, false, false] },
    { module: "Students", perms: [true, false, false, false] },
    { module: "Attendance", perms: [true, true, false, false] },
    { module: "Exams", perms: [true, true, false, false] },
  ],
  CONTENT_EDITOR: [
    { module: "Dashboard", perms: [true, false, false, false] },
    { module: "Announcements", perms: [true, true, true, false] },
  ],
};

const PERM_LABELS = ["View", "Create", "Update", "Delete"];

export function CmsSettingsPanel({ institution, users }: Props) {
  const [tab, setTab] = useState<Tab>("institution");
  const [form, setForm] = useState(institution);
  const [smsGateway, setSmsGateway] = useState("twilio");
  const [smsEnabled, setSmsEnabled] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(true);

  const userColumns: Column<UserRow>[] = [
    {
      key: "name",
      header: "Name",
      sortable: true,
      cell: (row) => (
        <div className="flex items-center gap-2.5">
          <Avatar className="size-8 rounded-lg border border-[#B8941F]/30 bg-[#1A1606]">
            <AvatarFallback className="rounded-lg bg-[#1A1606] text-[10px] font-bold text-[#E8D9A8]">
              {initialsOf(row.name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-medium text-[#F8F6F0]">{row.name}</p>
            <p className="text-[11px] text-[#9A958C]">{row.email}</p>
          </div>
        </div>
      ),
      value: (row) => row.name,
    },
    {
      key: "role",
      header: "Role",
      sortable: true,
      cell: (row) => (
        <Badge
          variant="outline"
          className="border-[#B8941F]/40 bg-[#B8941F]/10 font-mono text-[10px] uppercase tracking-wider text-[#E8D9A8]"
        >
          {row.roleLabel}
        </Badge>
      ),
      value: (row) => row.role,
    },
    {
      key: "lastLogin",
      header: "Last login",
      cell: (row) => (
        <span className="text-xs text-[#9A958C]">
          {row.lastLoginAt ? timeAgo(row.lastLoginAt) : "Never"}
        </span>
      ),
    },
    {
      key: "created",
      header: "Created",
      sortable: true,
      cell: (row) => (
        <span className="text-xs text-[#9A958C]">
          <CmsDate date={row.createdAt} />
        </span>
      ),
      value: (row) => row.createdAt,
    },
    {
      key: "status",
      header: "Status",
      align: "right",
      cell: (row) => (
        <Badge
          variant="outline"
          className={
            row.isActive
              ? "border-[#2E7D6B]/40 bg-[#2E7D6B]/10 font-mono text-[10px] text-[#7BC4B0]"
              : "border-[#B33030]/40 bg-[#B33030]/10 font-mono text-[10px] text-[#E08080]"
          }
        >
          {row.isActive ? "Active" : "Locked"}
        </Badge>
      ),
    },
  ];

  return (
    <div className="cms-frame overflow-hidden">
      {/* Tab strip */}
      <div className="flex flex-wrap items-center gap-1 border-b border-[#1F1F1F] p-3">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                tab === t.id
                  ? "bg-[#181818] text-[#E8D9A8]"
                  : "text-[#9A958C] hover:bg-[#141414] hover:text-[#F8F6F0]",
              )}
            >
              <Icon className="size-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      <div className="p-5">
        {tab === "institution" ? (
          <div className="max-w-2xl space-y-4">
            <div>
              <Label className="cms-mono mb-1.5 text-[9px]">Institution name</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="h-10 rounded-lg border-[#232323] bg-[#0A0A0A] text-sm text-[#F8F6F0]"
              />
            </div>
            <div>
              <Label className="cms-mono mb-1.5 text-[9px]">Address</Label>
              <Input
                value={form.address}
                onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                className="h-10 rounded-lg border-[#232323] bg-[#0A0A0A] text-sm text-[#F8F6F0]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="cms-mono mb-1.5 text-[9px]">Phone</Label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  className="h-10 rounded-lg border-[#232323] bg-[#0A0A0A] font-mono text-sm text-[#F8F6F0]"
                />
              </div>
              <div>
                <Label className="cms-mono mb-1.5 text-[9px]">Email</Label>
                <Input
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  className="h-10 rounded-lg border-[#232323] bg-[#0A0A0A] text-sm text-[#F8F6F0]"
                />
              </div>
            </div>
            <Button
              className="cms-gold-metallic cms-shimmer h-10 gap-1.5 rounded-lg font-semibold"
            >
              <Save className="size-3.5" /> Save changes
            </Button>
          </div>
        ) : null}

        {tab === "academic" ? (
          <div className="max-w-2xl space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="cms-mono mb-1.5 text-[9px]">Academic year</Label>
                <Input
                  value={form.academicYear}
                  onChange={(e) => setForm((f) => ({ ...f, academicYear: e.target.value }))}
                  className="h-10 rounded-lg border-[#232323] bg-[#0A0A0A] font-mono text-sm text-[#F8F6F0]"
                />
              </div>
              <div>
                <Label className="cms-mono mb-1.5 text-[9px]">Current semester</Label>
                <Select
                  value={form.semester}
                  onValueChange={(v) => setForm((f) => ({ ...f, semester: v }))}
                >
                  <SelectTrigger className="h-10 rounded-lg border-[#232323] bg-[#0A0A0A] text-sm text-[#F8F6F0]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-[#232323] bg-[#181818]">
                    {["Fall", "Spring", "Summer"].map((s) => (
                      <SelectItem key={s} value={s} className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F]">
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] p-3 text-xs">
              <p className="cms-mono mb-2 text-[9px] text-[#B8941F]">Important dates</p>
              <div className="space-y-1.5">
                <AcademicDate label="Classes start" date="15 Sep 2026" />
                <AcademicDate label="Mid-term exams" date="15 Dec 2026" />
                <AcademicDate label="Final exams" date="15 Jan 2027" />
                <AcademicDate label="Result announcement" date="28 Feb 2027" />
              </div>
            </div>
            <Button className="cms-gold-metallic cms-shimmer h-10 gap-1.5 rounded-lg font-semibold">
              <Save className="size-3.5" /> Save academic settings
            </Button>
          </div>
        ) : null}

        {tab === "sms" ? (
          <div className="max-w-2xl space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] p-3">
              <div className="flex items-center gap-2">
                <Mail className="size-3.5 text-[#B8941F]" />
                <span className="text-xs text-[#F8F6F0]">SMS gateway enabled</span>
              </div>
              <Switch checked={smsEnabled} onCheckedChange={setSmsEnabled} />
            </div>
            <div>
              <Label className="cms-mono mb-1.5 text-[9px]">Provider</Label>
              <Select value={smsGateway} onValueChange={setSmsGateway} disabled={!smsEnabled}>
                <SelectTrigger className="h-10 rounded-lg border-[#232323] bg-[#0A0A0A] text-sm text-[#F8F6F0]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-[#232323] bg-[#181818]">
                  {["twilio", "jazz", "zong", "telenor", "warid"].map((p) => (
                    <SelectItem key={p} value={p} className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F]">
                      {p.charAt(0).toUpperCase() + p.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="cms-mono mb-1.5 text-[9px]">API key</Label>
                <Input
                  type="password"
                  placeholder="••••••••••••••••"
                  disabled={!smsEnabled}
                  className="h-10 rounded-lg border-[#232323] bg-[#0A0A0A] font-mono text-sm text-[#F8F6F0] placeholder:text-[#6E6A63]"
                />
              </div>
              <div>
                <Label className="cms-mono mb-1.5 text-[9px]">Sender ID</Label>
                <Input
                  placeholder="PINEHILLS"
                  disabled={!smsEnabled}
                  className="h-10 rounded-lg border-[#232323] bg-[#0A0A0A] font-mono text-sm text-[#F8F6F0] placeholder:text-[#6E6A63]"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="cms-mono mb-1.5 text-[9px]">Account SID</Label>
                <Input
                  placeholder="ACxxxxxxxxxx"
                  disabled={!smsEnabled}
                  className="h-10 rounded-lg border-[#232323] bg-[#0A0A0A] font-mono text-sm text-[#F8F6F0] placeholder:text-[#6E6A63]"
                />
              </div>
              <div>
                <Label className="cms-mono mb-1.5 text-[9px]">Default country code</Label>
                <Select defaultValue="+92" disabled={!smsEnabled}>
                  <SelectTrigger className="h-10 rounded-lg border-[#232323] bg-[#0A0A0A] text-sm text-[#F8F6F0]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-[#232323] bg-[#181818]">
                    <SelectItem value="+92" className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F]">+92 (Pakistan)</SelectItem>
                    <SelectItem value="+1" className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F]">+1 (USA)</SelectItem>
                    <SelectItem value="+44" className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F]">+44 (UK)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] p-3 text-xs text-[#9A958C]">
              <Phone className="size-3.5 text-[#B8941F]" />
              <p>
                Test recipient: <span className="font-mono text-[#F8F6F0]">+92 300 0000000</span>
              </p>
              <Button
                variant="outline"
                size="sm"
                disabled={!smsEnabled}
                className="ml-auto h-8 gap-1.5 rounded-md border-[#232323] bg-[#0F0F0F] text-[10px] text-[#B5B0A6] hover:border-[#B8941F]/40 hover:text-[#E8D9A8]"
              >
                Send test SMS
              </Button>
            </div>
            <Button
              disabled={!smsEnabled}
              className="cms-gold-metallic cms-shimmer h-10 gap-1.5 rounded-lg font-semibold"
            >
              <Save className="size-3.5" /> Save gateway config
            </Button>
          </div>
        ) : null}

        {tab === "biometric" ? (
          <div className="max-w-2xl space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] p-3">
              <div className="flex items-center gap-2">
                <Fingerprint className="size-3.5 text-[#B8941F]" />
                <span className="text-xs text-[#F8F6F0]">Biometric device enabled</span>
              </div>
              <Switch checked={biometricEnabled} onCheckedChange={setBiometricEnabled} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="cms-mono mb-1.5 text-[9px]">Device model</Label>
                <Input
                  defaultValue="ZKTeco SF100"
                  disabled={!biometricEnabled}
                  className="h-10 rounded-lg border-[#232323] bg-[#0A0A0A] text-sm text-[#F8F6F0]"
                />
              </div>
              <div>
                <Label className="cms-mono mb-1.5 text-[9px]">Serial number</Label>
                <Input
                  defaultValue="SN-PH-2023-001"
                  disabled={!biometricEnabled}
                  className="h-10 rounded-lg border-[#232323] bg-[#0A0A0A] font-mono text-sm text-[#F8F6F0]"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="cms-mono mb-1.5 text-[9px]">API endpoint</Label>
                <Input
                  defaultValue="http://192.168.1.100:8080/api"
                  disabled={!biometricEnabled}
                  className="h-10 rounded-lg border-[#232323] bg-[#0A0A0A] font-mono text-sm text-[#F8F6F0]"
                />
              </div>
              <div>
                <Label className="cms-mono mb-1.5 text-[9px]">API token</Label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  disabled={!biometricEnabled}
                  className="h-10 rounded-lg border-[#232323] bg-[#0A0A0A] font-mono text-sm text-[#F8F6F0]"
                />
              </div>
            </div>
            <div className="rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] p-3">
              <div className="flex items-center gap-2">
                <Cpu className="size-3.5 text-[#B8941F]" />
                <p className="cms-mono text-[9px]">Device status</p>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-3 text-xs">
                <div>
                  <p className="text-[#9A958C]">Connection</p>
                  <p className="mt-1 flex items-center gap-1.5 text-[#7BC4B0]">
                    <span className="cms-dot cms-dot-success" /> Online
                  </p>
                </div>
                <div>
                  <p className="text-[#9A958C]">Last sync</p>
                  <p className="mt-1 text-[#F8F6F0]">{timeAgo(new Date(Date.now() - 600000).toISOString())}</p>
                </div>
                <div>
                  <p className="text-[#9A958C]">Enrolled users</p>
                  <p className="mt-1 font-mono text-[#F8F6F0]">128 / 200</p>
                </div>
              </div>
            </div>
            <Button
              disabled={!biometricEnabled}
              className="cms-gold-metallic cms-shimmer h-10 gap-1.5 rounded-lg font-semibold"
            >
              <Save className="size-3.5" /> Save device config
            </Button>
          </div>
        ) : null}

        {tab === "users" ? (
          <div>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs text-[#9A958C]">
                {users.length} CMS users with admin access
              </p>
              <Button
                size="sm"
                className="cms-gold-metallic cms-shimmer h-9 gap-1.5 rounded-lg font-semibold"
              >
                <Plus className="size-3.5" /> Add CMS user
              </Button>
            </div>
            <CmsDataTable
              data={users}
              columns={userColumns}
              rowKey={(u) => u.id}
              searchPlaceholder="Search by name, email…"
              searchKeys={(u) => `${u.name} ${u.email}`}
              filters={[
                {
                  key: "role",
                  label: "Role",
                  options: [
                    { label: "All roles", value: "all" },
                    ...Object.keys(ROLES_PERMISSIONS).map((r) => ({
                      label: r.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()),
                      value: r,
                    })),
                  ],
                  onFilter: (u, v) => u.role === v,
                },
              ]}
            />
          </div>
        ) : null}

        {tab === "roles" ? (
          <div className="space-y-4">
            <div className="overflow-x-auto rounded-xl border border-[#1A1A1A] bg-[#0A0A0A]">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#1F1F1F] text-left">
                    <th className="cms-mono px-3 py-2.5">Role</th>
                    <th className="cms-mono px-3 py-2.5">Module</th>
                    {PERM_LABELS.map((p) => (
                      <th key={p} className="cms-mono px-3 py-2.5 text-center">
                        {p}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(ROLES_PERMISSIONS).map(([role, perms]) =>
                    perms.map((m, i) => (
                      <tr
                        key={`${role}-${m.module}`}
                        className={cn(
                          "border-b border-[#1A1A1A]",
                          i === 0 && "border-t-2 border-t-[#B8941F]/30",
                        )}
                      >
                        {i === 0 ? (
                          <td
                            rowSpan={perms.length}
                            className="border-r border-[#1F1F1F] px-3 py-2.5 align-top"
                          >
                            <Badge
                              variant="outline"
                              className="border-[#B8941F]/40 bg-[#B8941F]/10 font-mono text-[10px] uppercase tracking-wider text-[#E8D9A8]"
                            >
                              {role.replace(/_/g, " ")}
                            </Badge>
                          </td>
                        ) : null}
                        <td className="px-3 py-2.5 text-[#F8F6F0]">{m.module}</td>
                        {m.perms.map((p, idx) => (
                          <td key={idx} className="px-3 py-2.5 text-center">
                            {p ? (
                              <span className="inline-flex size-5 items-center justify-center rounded-md border border-[#2E7D6B]/30 bg-[#2E7D6B]/10 text-[#7BC4B0]">
                                <Check className="size-3" />
                              </span>
                            ) : (
                              <span className="inline-flex size-5 items-center justify-center rounded-md border border-[#232323] bg-[#0F0F0F] text-[#6E6A63]">
                                <Lock className="size-2.5" />
                              </span>
                            )}
                          </td>
                        ))}
                      </tr>
                    )),
                  )}
                </tbody>
              </table>
            </div>
            <p className="text-[10px] leading-relaxed text-[#6E6A63]">
              Roles are enforced server-side on every API request. The matrix
              above reflects the current configuration. Custom roles require
              a database schema change.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function AcademicDate({ label, date }: { label: string; date: string }) {
  return (
    <div className="flex items-center justify-between text-[#9A958C]">
      <span>{label}</span>
      <span className="font-mono text-[#F8F6F0]">{date}</span>
    </div>
  );
}
