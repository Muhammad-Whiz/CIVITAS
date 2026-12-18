"use client";

/**
 * Pine Hills CMS - students data table with detail drawer + actions.
 *
 * Rebuilt (Task: STUDENT-FACULTY-MGMT-1) to add:
 *   - "Last login" column (from User.lastLoginAt)
 *   - Per-row actions dropdown (View / Edit / Reset Password /
 *     Impersonate / Soft-Delete)
 *   - "New Student" toolbar button → /cms/students/new
 *   - Reset Password dialog (shows the generated password in a
 *     copyable input so the admin can share it with the student)
 *   - Soft-Delete confirmation AlertDialog (warns that the action
 *     is reversible only by re-activating the User row in the DB)
 *   - Impersonate action: POST /api/admin/students/[id]/impersonate
 *     then redirect to /portal/dashboard (the server sets the cookie)
 *
 * The detail drawer still shows contact / academic / fees / documents.
 */
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Copy,
  Eye,
  FileText,
  GraduationCap,
  KeyRound,
  LogIn,
  Mail,
  MoreVertical,
  Pencil,
  Phone,
  Plus,
  ShieldAlert,
  Trash2,
  User as UserIcon,
  X,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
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
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import {
  CmsDataTable,
  type Column,
  type FilterOption,
} from "@/components/cms/cms-data-table";
import {
  CmsDate,
  StudentStatusBadge,
  formatPKR,
  initialsOf,
  programName,
  timeAgo,
} from "@/components/cms/cms-ui-bits";
import { useToast } from "@/hooks/use-toast";

export interface StudentRow {
  id: string;
  userId: string;
  rollNo: string;
  fullName: string | null;
  email: string | null;
  programSlug: string;
  programName: string;
  semester: number;
  section: string;
  status: string;
  cnic: string | null;
  phone: string | null;
  guardianName: string | null;
  admissionDate: string;
  lastLoginAt: string | null;
  isActive: boolean;
  activeCourses: number;
  completedCourses: number;
  feePaid: number;
  feeDue: number;
  feeOutstanding: number;
}

interface Props {
  rows: StudentRow[];
  programs: FilterOption[];
  semesters: FilterOption[];
  statuses: FilterOption[];
}

export function CmsStudentsTable({ rows, programs, semesters, statuses }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [resetTarget, setResetTarget] = useState<StudentRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StudentRow | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [generatedPassword, setGeneratedPassword] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const selected = useMemo(
    () => rows.find((r) => r.id === selectedId) ?? null,
    [rows, selectedId],
  );

  async function handleResetPassword(student: StudentRow) {
    setBusy(`reset-${student.id}`);
    try {
      const res = await fetch(`/api/admin/students/${student.id}/reset-password`, {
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
      setResetTarget(student);
      toast({
        title: "Password reset",
        description: "All the student's other sessions have been logged out.",
      });
    } finally {
      setBusy(null);
    }
  }

  async function handleImpersonate(student: StudentRow) {
    setBusy(`imp-${student.id}`);
    try {
      const res = await fetch(`/api/admin/students/${student.id}/impersonate`, {
        method: "POST",
      });
      const data = (await res.json().catch(() => ({}))) as { redirectTo?: string; error?: string };
      if (!res.ok) {
        toast({
          title: "Impersonation failed",
          description: data.error ?? "Failed to impersonate student.",
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "Impersonating student",
        description: `You are now signed in as ${student.fullName ?? student.rollNo}.`,
      });
      // Hard navigation so the new cookie + server components re-render cleanly.
      window.location.assign(data.redirectTo ?? "/portal/dashboard");
    } finally {
      setBusy(null);
    }
  }

  async function handleSoftDelete(student: StudentRow) {
    setBusy(`del-${student.id}`);
    try {
      const res = await fetch(`/api/admin/students/${student.id}`, { method: "DELETE" });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok) {
        toast({
          title: "Delete failed",
          description: data.error ?? "Failed to soft-delete student.",
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "Student deactivated",
        description: `${student.fullName ?? student.rollNo} is now DROPPED. Their account is inactive.`,
      });
      setDeleteTarget(null);
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  const columns: Column<StudentRow>[] = [
    {
      key: "rollNo",
      header: "Roll No",
      sortable: true,
      cell: (row) => (
        <button
          onClick={() => setSelectedId(row.id)}
          className="font-mono text-xs text-[#E8D9A8] hover:underline"
        >
          {row.rollNo}
        </button>
      ),
      value: (row) => row.rollNo,
    },
    {
      key: "name",
      header: "Student",
      sortable: true,
      cell: (row) => (
        <button
          onClick={() => setSelectedId(row.id)}
          className="flex items-center gap-2.5 text-left"
        >
          <Avatar className="size-8 rounded-lg border border-[#B8941F]/30 bg-[#1A1606]">
            <AvatarFallback className="rounded-lg bg-[#1A1606] text-[10px] font-bold text-[#E8D9A8]">
              {initialsOf(row.fullName ?? row.rollNo)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-[#F8F6F0]">
              {row.fullName ?? "-"}
            </p>
            <p className="truncate text-[11px] text-[#9A958C]">{row.email ?? "-"}</p>
          </div>
        </button>
      ),
      value: (row) => row.fullName ?? "",
    },
    {
      key: "program",
      header: "Programme",
      sortable: true,
      cell: (row) => (
        <div className="max-w-[180px]">
          <p className="truncate text-xs text-[#B5B0A6]">{row.programName}</p>
          <p className="cms-mono text-[9px] text-[#6E6A63]">{row.programSlug}</p>
        </div>
      ),
      value: (row) => row.programName,
    },
    {
      key: "semester",
      header: "Sem/Sec",
      sortable: true,
      align: "center",
      cell: (row) => (
        <Badge
          variant="outline"
          className="border-[#232323] bg-[#0F0F0F] font-mono text-[10px] text-[#9A958C]"
        >
          {row.semester}·{row.section}
        </Badge>
      ),
      value: (row) => row.semester,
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
      cell: (row) => <StudentStatusBadge status={row.status} />,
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
                aria-label={`Actions for ${row.fullName ?? row.rollNo}`}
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
                Student actions
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-[#1F1F1F]" />
              <DropdownMenuItem asChild>
                <Link href={`/cms/students/${row.id}`} className="cursor-pointer">
                  <Eye className="size-3.5" /> View details
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`/cms/students/${row.id}?edit=1`} className="cursor-pointer">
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
                <LogIn className="size-3.5" /> Log in as student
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

  function exportCsv() {
    const header = [
      "rollNo",
      "fullName",
      "email",
      "programSlug",
      "programName",
      "semester",
      "section",
      "status",
      "cnic",
      "phone",
      "guardianName",
      "admissionDate",
      "lastLoginAt",
      "isActive",
    ];
    const lines = [header.join(",")];
    for (const r of rows) {
      lines.push(
        header
          .map((h) => {
            const v = (r as unknown as Record<string, unknown>)[h];
            const s = v == null ? "" : String(v);
            return s.includes(",") ? `"${s.replace(/"/g, '""')}"` : s;
          })
          .join(","),
      );
    }
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pinehills-students-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function copyPassword() {
    if (!generatedPassword) return;
    navigator.clipboard.writeText(generatedPassword).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <>
      <CmsDataTable
        data={rows}
        columns={columns}
        rowKey={(r) => r.id}
        searchPlaceholder="Search by name, roll no, email…"
        searchKeys={(r) =>
          `${r.rollNo} ${r.fullName ?? ""} ${r.email ?? ""} ${r.programName}`
        }
        filters={[
          { key: "program", label: "Programme", options: programs, onFilter: (r, v) => r.programSlug === v },
          { key: "semester", label: "Semester", options: semesters, onFilter: (r, v) => String(r.semester) === v },
          { key: "status", label: "Status", options: statuses, onFilter: (r, v) => r.status === v },
        ]}
        onRowClick={(r) => setSelectedId(r.id)}
        toolbarRight={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={exportCsv}
              className="h-9 gap-1.5 rounded-lg border-[#232323] bg-[#0F0F0F] text-xs text-[#B5B0A6] hover:border-[#B8941F]/40 hover:text-[#E8D9A8]"
            >
              Export CSV
            </Button>
            <Link
              href="/cms/students/new"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 px-3 text-xs font-semibold text-[#1A0E0E] shadow-[0_2px_14px_rgba(212,175,55,0.3)] transition-all hover:shadow-[0_2px_20px_rgba(212,175,55,0.5)]"
            >
              <Plus className="size-3.5" /> New Student
            </Link>
          </>
        }
      />

      {/* Detail drawer */}
      <Sheet
        open={!!selected}
        onOpenChange={(open) => !open && setSelectedId(null)}
      >
        <SheetContent
          side="right"
          className="cms-glass-strong w-full border-l border-[#232323] bg-[#0F0F0F] p-0 text-[#F8F6F0] sm:max-w-xl"
        >
          {selected ? (
            <>
              <SheetHeader className="border-b border-[#1F1F1F] p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="size-12 rounded-xl border border-[#B8941F]/30 bg-[#1A1606]">
                      <AvatarFallback className="rounded-xl bg-[#1A1606] text-sm font-bold text-[#E8D9A8]">
                        {initialsOf(selected.fullName ?? selected.rollNo)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <SheetTitle className="cms-display text-base font-semibold text-[#F8F6F0]">
                        {selected.fullName ?? "-"}
                      </SheetTitle>
                      <SheetDescription className="mt-0.5 text-xs text-[#9A958C]">
                        {selected.rollNo} · {selected.programName}
                      </SheetDescription>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <StudentStatusBadge status={selected.status} />
                        <Badge
                          variant="outline"
                          className={
                            selected.isActive
                              ? "border-[#2E7D6B]/40 bg-[#2E7D6B]/10 font-mono text-[10px] text-[#7BC4B0]"
                              : "border-[#B33030]/40 bg-[#B33030]/10 font-mono text-[10px] text-[#E08080]"
                          }
                        >
                          {selected.isActive ? "Account active" : "Account inactive"}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedId(null)}
                    aria-label="Close"
                    className="flex size-8 items-center justify-center rounded-lg text-[#9A958C] hover:bg-[#181818] hover:text-[#F8F6F0]"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              </SheetHeader>

              <div className="space-y-5 overflow-y-auto p-5">
                {/* Actions row */}
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={`/cms/students/${selected.id}`}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#232323] bg-[#0F0F0F] text-xs text-[#B5B0A6] hover:border-[#B8941F]/40 hover:text-[#E8D9A8]"
                  >
                    <Eye className="size-3.5" /> View / Edit
                  </Link>
                  <button
                    onClick={() => handleResetPassword(selected)}
                    disabled={busy === `reset-${selected.id}`}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 text-xs text-[#E8D9A8] hover:bg-amber-500/20 disabled:opacity-60"
                  >
                    <KeyRound className="size-3.5" /> Reset password
                  </button>
                  <button
                    onClick={() => handleImpersonate(selected)}
                    disabled={busy === `imp-${selected.id}`}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#2E7D6B]/40 bg-[#2E7D6B]/10 text-xs text-[#7BC4B0] hover:bg-[#2E7D6B]/20 disabled:opacity-60"
                  >
                    <LogIn className="size-3.5" /> Log in as
                  </button>
                  <button
                    onClick={() => setDeleteTarget(selected)}
                    disabled={busy === `del-${selected.id}`}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#B33030]/40 bg-[#B33030]/10 text-xs text-[#E08080] hover:bg-[#B33030]/20 disabled:opacity-60"
                  >
                    <Trash2 className="size-3.5" /> Soft-delete
                  </button>
                </div>

                {/* Contact */}
                <section>
                  <h4 className="cms-mono mb-2">Contact</h4>
                  <div className="grid gap-2 rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] p-3 text-xs">
                    <DetailRow
                      icon={<Mail className="size-3.5" />}
                      label="Email"
                      value={selected.email ?? "-"}
                    />
                    <DetailRow
                      icon={<Phone className="size-3.5" />}
                      label="Phone"
                      value={selected.phone ?? "-"}
                    />
                    <DetailRow
                      icon={<UserIcon className="size-3.5" />}
                      label="CNIC"
                      value={selected.cnic ?? "-"}
                    />
                    <DetailRow
                      icon={<UserIcon className="size-3.5" />}
                      label="Guardian"
                      value={selected.guardianName ?? "-"}
                    />
                  </div>
                </section>

                {/* Academic */}
                <section>
                  <h4 className="cms-mono mb-2">Academic</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <MiniStat
                      icon={<GraduationCap className="size-3.5" />}
                      label="Programme"
                      value={programName(selected.programSlug)}
                    />
                    <MiniStat
                      icon={<BookOpen className="size-3.5" />}
                      label="Semester / Section"
                      value={`${selected.semester} · ${selected.section}`}
                    />
                  </div>
                  <div className="mt-2 rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] p-3 text-xs">
                    <p className="cms-mono mb-1">Admission date</p>
                    <p className="text-[#F8F6F0]">
                      <CmsDate date={selected.admissionDate} />
                    </p>
                    <p className="cms-mono mt-2 mb-1">Last login</p>
                    <p className="text-[#F8F6F0]">
                      {selected.lastLoginAt ? (
                        <>
                          <CmsDate date={selected.lastLoginAt} withTime /> ·{" "}
                          <span className="text-[#9A958C]">{timeAgo(selected.lastLoginAt)}</span>
                        </>
                      ) : (
                        <span className="text-[#6E6A63]">never</span>
                      )}
                    </p>
                  </div>
                </section>

                {/* Fees */}
                <section>
                  <h4 className="cms-mono mb-2">Fees</h4>
                  <div className="grid grid-cols-3 gap-2 rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] p-3 text-xs">
                    <FeeStat label="Paid" value={formatPKR(selected.feePaid)} color="text-[#7BC4B0]" />
                    <FeeStat label="Due" value={formatPKR(selected.feeDue)} color="text-[#F8F6F0]" />
                    <FeeStat
                      label="Outstanding"
                      value={formatPKR(selected.feeOutstanding)}
                      color="text-[#E08080]"
                    />
                  </div>
                </section>

                {/* Documents */}
                <section>
                  <h4 className="cms-mono mb-2">Documents</h4>
                  <div className="rounded-xl border border-dashed border-[#232323] bg-[#0A0A0A] p-3 text-center text-xs text-[#6E6A63]">
                    <FileText className="mx-auto mb-1 size-4" />
                    Documents are listed on the student detail page.
                  </div>
                </section>
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>

      {/* Reset password result dialog */}
      <Dialog open={!!generatedPassword} onOpenChange={(o) => !o && setGeneratedPassword(null)}>
        <DialogContent className="border-[#232323] bg-[#181818] text-[#F8F6F0]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[#E8D9A8]">
              <KeyRound className="size-4" /> Password reset
            </DialogTitle>
            <DialogDescription className="text-[#9A958C]">
              {resetTarget
                ? `New password for ${resetTarget.fullName ?? resetTarget.rollNo} (${resetTarget.email ?? "no email"}). Share this with the student — they will not see it again.`
                : "Share the new password with the student."}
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
              The password is shown here ONCE. It has been hashed with bcrypt cost 10 — even we cannot
              recover it. The student's <span className="font-mono">tokenVersion</span> was bumped, so
              all their other sessions are now logged out.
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
              <ShieldAlert className="size-4" /> Soft-delete this student?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[#9A958C]">
              {deleteTarget
                ? `${deleteTarget.fullName ?? deleteTarget.rollNo} will be marked DROPPED and their User account deactivated. They will not be able to sign in. Audit history is preserved. This is reversible by re-activating the User row in the DB.`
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
    </>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 py-0.5">
      <span className="text-[#9A958C]">{icon}</span>
      <span className="cms-mono w-20 shrink-0">{label}</span>
      <span className="ml-auto truncate text-[#F8F6F0]">{value}</span>
    </div>
  );
}

function MiniStat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] p-3">
      <div className="flex items-center gap-1.5 text-[#9A958C]">
        {icon}
        <span className="cms-mono text-[9px]">{label}</span>
      </div>
      <p className="mt-1 text-xs font-medium text-[#F8F6F0]">{value}</p>
    </div>
  );
}

function FeeStat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div>
      <p className="cms-mono">{label}</p>
      <p className={`mt-1 font-semibold tabular-nums ${color}`}>{value}</p>
    </div>
  );
}
