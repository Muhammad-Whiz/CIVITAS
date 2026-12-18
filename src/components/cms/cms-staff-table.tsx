"use client";

/**
 * Pine Hills CMS - staff + faculty directory table.
 *
 * Rebuilt (Task: STUDENT-FACULTY-MGMT-1) to add per-row actions on the
 * Staff tab (View / Edit / Reset Password / Impersonate / Soft-Delete)
 * plus a "New Staff" toolbar button → /cms/staff/new. Last-login column
 * on the Staff tab; role badge on the Staff tab.
 *
 * The Faculty tab is unchanged (Faculty is a separate CMS module with
 * its own CRUD at /api/admin/faculty).
 */
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  Eye,
  KeyRound,
  LogIn,
  MoreVertical,
  Pencil,
  Plus,
  ShieldAlert,
  Trash2,
  User,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CmsDataTable, type Column, type FilterOption } from "@/components/cms/cms-data-table";
import {
  CmsDate,
  initialsOf,
  roleLabel,
  timeAgo,
} from "@/components/cms/cms-ui-bits";
import { useToast } from "@/hooks/use-toast";

export interface StaffRow {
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
  lastLoginAt: string | null;
}

export interface FacultyRow {
  id: string;
  name: string;
  designation: string;
  department: string;
  qualification: string | null;
  email: string | null;
  phone: string | null;
  specialization: string | null;
  photoUrl: string | null;
  isActive: number;
}

interface Props {
  staff: StaffRow[];
  faculty: FacultyRow[];
  departments: string[];
}

export function CmsStaffTable({ staff, faculty, departments }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [tab, setTab] = useState<"staff" | "faculty">("staff");
  const [busy, setBusy] = useState<string | null>(null);
  const [resetTarget, setResetTarget] = useState<StaffRow | null>(null);
  const [generatedPassword, setGeneratedPassword] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StaffRow | null>(null);
  const [copied, setCopied] = useState(false);

  const depOptions: FilterOption[] = [
    { label: "All departments", value: "all" },
    ...departments.map((d) => ({ label: d, value: d })),
  ];

  async function handleResetPassword(s: StaffRow) {
    setBusy(`reset-${s.id}`);
    try {
      const res = await fetch(`/api/admin/staff/${s.id}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = (await res.json().catch(() => ({}))) as { newPassword?: string; error?: string };
      if (!res.ok) {
        toast({
          title: "Reset failed",
          description: data.error ?? "Failed to reset password.",
          variant: "destructive",
        });
        return;
      }
      setGeneratedPassword(data.newPassword ?? null);
      setResetTarget(s);
    } finally {
      setBusy(null);
    }
  }

  async function handleImpersonate(s: StaffRow) {
    setBusy(`imp-${s.id}`);
    try {
      const res = await fetch(`/api/admin/staff/${s.id}/impersonate`, { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as { redirectTo?: string; error?: string };
      if (!res.ok) {
        toast({
          title: "Impersonation failed",
          description: data.error ?? "Failed to impersonate staff.",
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "Impersonating staff member",
        description: `You are now signed in as ${s.name}.`,
      });
      window.location.assign(data.redirectTo ?? "/cms/dashboard");
    } finally {
      setBusy(null);
    }
  }

  async function handleSoftDelete(s: StaffRow) {
    setBusy(`del-${s.id}`);
    try {
      const res = await fetch(`/api/admin/staff/${s.id}`, { method: "DELETE" });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok) {
        toast({
          title: "Delete failed",
          description: data.error ?? "Failed to deactivate staff.",
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "Staff deactivated",
        description: `${s.name} is now inactive.`,
      });
      setDeleteTarget(null);
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  const staffColumns: Column<StaffRow>[] = [
    {
      key: "employeeId",
      header: "Emp ID",
      sortable: true,
      cell: (row) => (
        <Link
          href={`/cms/staff/${row.id}`}
          className="font-mono text-xs text-[#E8D9A8] hover:underline"
        >
          {row.employeeId}
        </Link>
      ),
      value: (row) => row.employeeId,
    },
    {
      key: "name",
      header: "Name",
      sortable: true,
      cell: (row) => (
        <Link
          href={`/cms/staff/${row.id}`}
          className="flex items-center gap-2.5 text-left"
        >
          <Avatar className="size-8 rounded-lg border border-[#B8941F]/30 bg-[#1A1606]">
            <AvatarFallback className="rounded-lg bg-[#1A1606] text-[10px] font-bold text-[#E8D9A8]">
              {initialsOf(row.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-sm font-medium text-[#F8F6F0]">{row.name}</p>
            <p className="text-[11px] text-[#9A958C]">{row.email}</p>
          </div>
        </Link>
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
          {roleLabel(row.role)}
        </Badge>
      ),
      value: (row) => row.role,
    },
    {
      key: "designation",
      header: "Designation",
      sortable: true,
      cell: (row) => <span className="text-sm text-[#B5B0A6]">{row.designation}</span>,
      value: (row) => row.designation,
    },
    {
      key: "department",
      header: "Department",
      sortable: true,
      cell: (row) => (
        <Badge
          variant="outline"
          className="border-[#232323] bg-[#0F0F0F] font-mono text-[10px] text-[#9A958C]"
        >
          {row.department}
        </Badge>
      ),
      value: (row) => row.department,
    },
    {
      key: "qualification",
      header: "Qualification",
      cell: (row) => (
        <span className="text-xs text-[#9A958C]">
          {row.qualification ?? "-"}
        </span>
      ),
    },
    {
      key: "lastLogin",
      header: "Last login",
      cell: (row) =>
        row.lastLoginAt ? (
          <span className="text-xs text-[#B5B0A6]" title={row.lastLoginAt}>
            {timeAgo(row.lastLoginAt)}
          </span>
        ) : (
          <span className="text-xs text-[#6E6A63]">never</span>
        ),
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
          {row.isActive ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "",
      align: "right",
      cell: (row) => (
        <div className="flex justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                aria-label={`Actions for ${row.name}`}
                className="flex size-8 items-center justify-center rounded-lg text-[#9A958C] transition-colors hover:bg-[#181818] hover:text-[#F8F6F0]"
              >
                <MoreVertical className="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-48 border-[#232323] bg-[#181818] text-[#F8F6F0]"
            >
              <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-[#6E6A63]">
                Staff actions
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-[#1F1F1F]" />
              <DropdownMenuItem asChild>
                <Link href={`/cms/staff/${row.id}`} className="cursor-pointer">
                  <Eye className="size-3.5" /> View details
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`/cms/staff/${row.id}?edit=1`} className="cursor-pointer">
                  <Pencil className="size-3.5" /> Edit
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-[#1F1F1F]" />
              <DropdownMenuItem
                onClick={() => handleResetPassword(row)}
                disabled={busy === `reset-${row.id}`}
                className="cursor-pointer text-[#E8D9A8] focus:bg-[#1F1F1F] focus:text-[#E8D9A8]"
              >
                <KeyRound className="size-3.5" /> Reset password
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleImpersonate(row)}
                disabled={busy === `imp-${row.id}`}
                className="cursor-pointer text-[#7BC4B0] focus:bg-[#1F1F1F] focus:text-[#7BC4B0]"
              >
                <LogIn className="size-3.5" /> Log in as staff
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-[#1F1F1F]" />
              <DropdownMenuItem
                onClick={() => setDeleteTarget(row)}
                disabled={busy === `del-${row.id}`}
                className="cursor-pointer text-[#E08080] focus:bg-[#B33030]/15 focus:text-[#E08080]"
              >
                <Trash2 className="size-3.5" /> Soft-delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];

  const facultyColumns: Column<FacultyRow>[] = [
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
            <p className="text-[11px] text-[#9A958C]">{row.email ?? "-"}</p>
          </div>
        </div>
      ),
      value: (row) => row.name,
    },
    {
      key: "designation",
      header: "Designation",
      sortable: true,
      cell: (row) => <span className="text-sm text-[#B5B0A6]">{row.designation}</span>,
      value: (row) => row.designation,
    },
    {
      key: "department",
      header: "Department",
      sortable: true,
      cell: (row) => (
        <Badge
          variant="outline"
          className="border-[#232323] bg-[#0F0F0F] font-mono text-[10px] text-[#9A958C]"
        >
          {row.department}
        </Badge>
      ),
      value: (row) => row.department,
    },
    {
      key: "specialization",
      header: "Specialization",
      cell: (row) => (
        <span className="text-xs text-[#9A958C]">{row.specialization ?? "-"}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      align: "right",
      cell: (row) => (
        <Badge
          variant="outline"
          className={
            row.isActive === 1
              ? "border-[#2E7D6B]/40 bg-[#2E7D6B]/10 font-mono text-[10px] text-[#7BC4B0]"
              : "border-[#B33030]/40 bg-[#B33030]/10 font-mono text-[10px] text-[#E08080]"
          }
        >
          {row.isActive === 1 ? "Active" : "Inactive"}
        </Badge>
      ),
    },
  ];

  function copyPassword() {
    if (!generatedPassword) return;
    navigator.clipboard.writeText(generatedPassword).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="cms-frame overflow-hidden">
      {/* Tab strip */}
      <div className="flex items-center justify-between border-b border-[#1F1F1F] p-4">
        <div className="flex gap-1 rounded-lg border border-[#232323] bg-[#0A0A0A] p-1">
          <button
            onClick={() => setTab("staff")}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === "staff"
                ? "bg-[#181818] text-[#E8D9A8]"
                : "text-[#9A958C] hover:text-[#F8F6F0]"
            }`}
          >
            <User className="size-3.5" /> Staff ({staff.length})
          </button>
          <button
            onClick={() => setTab("faculty")}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === "faculty"
                ? "bg-[#181818] text-[#E8D9A8]"
                : "text-[#9A958C] hover:text-[#F8F6F0]"
            }`}
          >
            <Users className="size-3.5" /> Faculty ({faculty.length})
          </button>
        </div>
        {tab === "staff" ? (
          <Link
            href="/cms/staff/new"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 px-3 text-xs font-semibold text-[#1A0E0E] shadow-[0_2px_14px_rgba(212,175,55,0.3)] transition-all hover:shadow-[0_2px_20px_rgba(212,175,55,0.5)]"
          >
            <Plus className="size-3.5" /> New Staff
          </Link>
        ) : null}
      </div>

      {tab === "staff" ? (
        <CmsDataTable
          data={staff}
          columns={staffColumns}
          rowKey={(r) => r.id}
          searchPlaceholder="Search by name, employee ID, email, designation…"
          searchKeys={(r) => `${r.employeeId} ${r.name} ${r.email} ${r.designation} ${r.department}`}
          filters={[
            {
              key: "department",
              label: "Department",
              options: depOptions,
              onFilter: (r, v) => r.department === v,
            },
          ]}
        />
      ) : (
        <CmsDataTable
          data={faculty}
          columns={facultyColumns}
          rowKey={(r) => r.id}
          searchPlaceholder="Search by name, specialization…"
          searchKeys={(r) => `${r.name} ${r.specialization ?? ""} ${r.email ?? ""}`}
          filters={[
            {
              key: "department",
              label: "Department",
              options: depOptions,
              onFilter: (r, v) => r.department === v,
            },
          ]}
        />
      )}

      {/* Reset password result dialog */}
      <Dialog open={!!generatedPassword} onOpenChange={(o) => !o && setGeneratedPassword(null)}>
        <DialogContent className="border-[#232323] bg-[#181818] text-[#F8F6F0]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[#E8D9A8]">
              <KeyRound className="size-4" /> Password reset
            </DialogTitle>
            <DialogDescription className="text-[#9A958C]">
              {resetTarget
                ? `New password for ${resetTarget.name} (${resetTarget.email}). Share this with the staff member — they will not see it again.`
                : "Share the new password with the staff member."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <label className="cms-mono text-[9px] text-[#9A958C]">New password</label>
            <div className="flex gap-2">
              <Input
                readOnly
                value={generatedPassword ?? ""}
                className="font-mono text-sm text-[#E8D9A8] border-[#232323] bg-[#0F0F0F]"
                onFocus={(e) => e.currentTarget.select()}
              />
              <Button
                type="button"
                onClick={copyPassword}
                className="cms-gold-metallic cms-shimmer h-10 gap-1.5 rounded-lg font-semibold"
              >
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
            <p className="text-[10px] leading-snug text-[#6E6A63]">
              The password is shown here ONCE. It has been hashed with bcrypt cost 10 — even we cannot recover it. The staff member's <span className="font-mono">tokenVersion</span> was bumped, so all their other sessions are now logged out.
            </p>
          </div>
          <DialogFooter>
            <Button
              onClick={() => {
                setGeneratedPassword(null);
                setResetTarget(null);
              }}
              className="cms-gold-metallic cms-shimmer rounded-lg font-semibold"
            >
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Soft-delete confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent className="border-[#232323] bg-[#181818] text-[#F8F6F0]">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-[#E08080]">
              <ShieldAlert className="size-4" /> Deactivate this staff member?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[#9A958C]">
              {deleteTarget
                ? `${deleteTarget.name} will be marked inactive. They will not be able to sign in. Audit history is preserved.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-lg border-[#232323] bg-[#0F0F0F] text-[#B5B0A6] hover:text-[#F8F6F0]">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteTarget && handleSoftDelete(deleteTarget)}
              disabled={busy === `del-${deleteTarget?.id}`}
              className="rounded-lg bg-[#B33030] text-white hover:bg-[#9A2828]"
            >
              {busy === `del-${deleteTarget?.id}` ? "Deactivating…" : "Deactivate"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
