"use client";

/**
 * StaffDetailActions — header actions for the staff detail page.
 *
 * Buttons: Edit / Reset Password / Impersonate / Soft-Delete.
 *
 * Defense-in-depth:
 *   - Reset Password is disabled if the staff row is the current user
 *     (use /cms/change-password instead).
 *   - Soft-Delete is disabled if the staff row is the current user
 *     (can't deactivate your own account through this route).
 *   - Both Impersonate and Soft-Delete are restricted to SUPER_ADMIN
 *     when the target is another SUPER_ADMIN.
 */
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  Eye,
  KeyRound,
  Loader2,
  LogIn,
  Pencil,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

interface StaffSummary {
  id: string;
  userId: string;
  employeeId: string;
  name: string;
  email: string;
  role: string;
}

interface Props {
  staff: StaffSummary;
  currentUserId: string;
  currentRole: string;
}

export function StaffDetailActions({ staff, currentUserId, currentRole }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [generatedPassword, setGeneratedPassword] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const isSelf = staff.userId === currentUserId;
  const isTargetSuperAdmin = staff.role === "SUPER_ADMIN";
  const canImpersonate = !isSelf && (!isTargetSuperAdmin || currentRole === "SUPER_ADMIN");
  const canDelete = !isSelf && (!isTargetSuperAdmin || currentRole === "SUPER_ADMIN");
  const canReset = !isSelf && (!isTargetSuperAdmin || currentRole === "SUPER_ADMIN");

  async function handleResetPassword() {
    setBusy(`reset-${staff.id}`);
    try {
      const res = await fetch(`/api/admin/staff/${staff.id}/reset-password`, {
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
      setResetOpen(true);
    } finally {
      setBusy(null);
    }
  }

  async function handleImpersonate() {
    setBusy(`imp-${staff.id}`);
    try {
      const res = await fetch(`/api/admin/staff/${staff.id}/impersonate`, { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as { redirectTo?: string; error?: string };
      if (!res.ok) {
        toast({
          title: "Impersonation failed",
          description: data.error ?? "Failed to impersonate staff.",
          variant: "destructive",
        });
        return;
      }
      window.location.assign(data.redirectTo ?? "/cms/dashboard");
    } finally {
      setBusy(null);
    }
  }

  async function handleSoftDelete() {
    setBusy(`del-${staff.id}`);
    try {
      const res = await fetch(`/api/admin/staff/${staff.id}`, { method: "DELETE" });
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
        description: `${staff.name} is now inactive.`,
      });
      setDeleteOpen(false);
      router.push("/cms/staff");
      router.refresh();
    } finally {
      setBusy(null);
    }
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
      <div className="flex flex-wrap items-center gap-2">
        <Button
          asChild
          variant="outline"
          size="sm"
          className="h-9 gap-1.5 rounded-lg border-[#232323] bg-[#0F0F0F] text-xs text-[#B5B0A6] hover:border-[#B8941F]/40 hover:text-[#E8D9A8]"
        >
          <Link href="/cms/staff">
            <Eye className="size-3.5" /> Back to directory
          </Link>
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            toast({
              title: "Edit form",
              description: "Use the directory's actions menu for inline edits.",
            })
          }
          className="h-9 gap-1.5 rounded-lg border-[#232323] bg-[#0F0F0F] text-xs text-[#B5B0A6] hover:border-[#B8941F]/40 hover:text-[#E8D9A8]"
        >
          <Pencil className="size-3.5" /> Edit
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleResetPassword}
          disabled={!canReset || busy === `reset-${staff.id}`}
          title={
            isSelf
              ? "Use /cms/change-password to change your own password."
              : isTargetSuperAdmin && currentRole !== "SUPER_ADMIN"
                ? "Only Super Admins may reset other Super Admin passwords."
                : undefined
          }
          className="h-9 gap-1.5 rounded-lg border-amber-500/30 bg-amber-500/10 text-xs text-[#E8D9A8] hover:bg-amber-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {busy === `reset-${staff.id}` ? <Loader2 className="size-3.5 animate-spin" /> : <KeyRound className="size-3.5" />}
          Reset password
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleImpersonate}
          disabled={!canImpersonate || busy === `imp-${staff.id}`}
          title={
            isSelf
              ? "You are already signed in as yourself."
              : isTargetSuperAdmin && currentRole !== "SUPER_ADMIN"
                ? "Only Super Admins may impersonate other Super Admins."
                : undefined
          }
          className="h-9 gap-1.5 rounded-lg border-[#2E7D6B]/40 bg-[#2E7D6B]/10 text-xs text-[#7BC4B0] hover:bg-[#2E7D6B]/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {busy === `imp-${staff.id}` ? <Loader2 className="size-3.5 animate-spin" /> : <LogIn className="size-3.5" />}
          Log in as
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setDeleteOpen(true)}
          disabled={!canDelete || busy === `del-${staff.id}`}
          title={
            isSelf
              ? "You cannot deactivate your own account through this route."
              : isTargetSuperAdmin && currentRole !== "SUPER_ADMIN"
                ? "Only Super Admins may deactivate other Super Admins."
                : undefined
          }
          className="h-9 gap-1.5 rounded-lg border-[#B33030]/40 bg-[#B33030]/10 text-xs text-[#E08080] hover:bg-[#B33030]/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Trash2 className="size-3.5" /> Soft-delete
        </Button>
      </div>

      {/* Reset password dialog */}
      <Dialog open={resetOpen} onOpenChange={(o) => !o && setResetOpen(false)}>
        <DialogContent className="border-[#232323] bg-[#181818] text-[#F8F6F0]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[#E8D9A8]">
              <KeyRound className="size-4" /> Password reset
            </DialogTitle>
            <DialogDescription className="text-[#9A958C]">
              New password for {staff.name} ({staff.email}). Share this with the staff member — they will not see it again.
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
              The password is shown here ONCE. It has been hashed with bcrypt cost 10 — even we cannot recover it.
              The staff member's <span className="font-mono">tokenVersion</span> was bumped, so all their other sessions are now logged out.
            </p>
          </div>
          <DialogFooter>
            <Button
              onClick={() => {
                setResetOpen(false);
                setGeneratedPassword(null);
              }}
              className="cms-gold-metallic cms-shimmer rounded-lg font-semibold"
            >
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Soft-delete confirmation */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent className="border-[#232323] bg-[#181818] text-[#F8F6F0]">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-[#E08080]">
              <ShieldAlert className="size-4" /> Deactivate this staff member?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[#9A958C]">
              {staff.name} will be marked inactive. They will not be able to sign in. Audit history is preserved.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-lg border-[#232323] bg-[#0F0F0F] text-[#B5B0A6] hover:text-[#F8F6F0]">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleSoftDelete}
              disabled={busy === `del-${staff.id}`}
              className="rounded-lg bg-[#B33030] text-white hover:bg-[#9A2828]"
            >
              {busy === `del-${staff.id}` ? "Deactivating…" : "Deactivate"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
