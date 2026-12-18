"use client";

/**
 * Inquiries inbox - list + detail drawer with respond form.
 * Marks inquiry as read on view (server does it via GET /api/admin/inquiries/[id]).
 */
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Inbox,
  Loader2,
  Mail,
  MailOpen,
  Send,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { AdminDate, EmptyState } from "@/components/admin/ui-bits";
import { FadeIn } from "@/components/admin/motion-bits";

export type AdminInquiry = {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  category: string;
  priority: string;
  status: string;
  assignedTo: string | null;
  response: string | null;
  isRead: boolean;
  createdAt: string | Date;
  updatedAt: string | Date;
};

const STATUSES = ["NEW", "READ", "RESPONDED", "CLOSED"] as const;
const PRIORITIES = ["Low", "Normal", "High", "Urgent"] as const;
const CATEGORIES = ["General", "Admissions", "Fees", "Academics", "Complaint"] as const;

const STATUS_BADGES: Record<string, string> = {
  NEW: "border-gold/40 bg-gold-soft text-amber-900 dark:text-amber-200",
  READ: "border-border bg-secondary text-secondary-foreground",
  RESPONDED: "border-teal-600/30 bg-teal-100 text-teal-800 dark:border-teal-400/30 dark:bg-teal-950 dark:text-teal-300",
  CLOSED: "border-green-600/30 bg-green-100 text-green-800 dark:border-green-400/30 dark:bg-green-950 dark:text-green-300",
};

const PRIORITY_BADGES: Record<string, string> = {
  Low: "border-border bg-secondary text-muted-foreground",
  Normal: "border-border bg-secondary text-secondary-foreground",
  High: "border-orange-500/30 bg-orange-100 text-orange-800 dark:border-orange-400/30 dark:bg-orange-950 dark:text-orange-300",
  Urgent: "border-red-600/30 bg-red-100 text-red-800 dark:border-red-400/30 dark:bg-red-950 dark:text-red-300",
};

export function InquiriesManager({
  initialInquiries,
  canManage,
}: {
  initialInquiries: AdminInquiry[];
  canManage: boolean;
}) {
  const { toast } = useToast();
  const [items, setItems] = useState<AdminInquiry[]>(initialInquiries);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<AdminInquiry | null>(null);
  const [response, setResponse] = useState("");
  const [status, setStatus] = useState("NEW");
  const [priority, setPriority] = useState("Normal");
  const [assignedTo, setAssignedTo] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminInquiry | null>(null);
  const [deleting, setDeleting] = useState(false);

  // When selecting an inquiry, fetch the latest from server (which marks it read)
  useEffect(() => {
    if (!selected) return;
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch(`/api/admin/inquiries/${selected.id}`);
        const data = (await res.json().catch(() => null)) as { inquiry?: AdminInquiry } | null;
        if (cancelled || !res.ok || !data?.inquiry) return;
        const fresh = data.inquiry;
        setItems((prev) => prev.map((x) => (x.id === fresh.id ? fresh : x)));
        setResponse(fresh.response ?? "");
        setStatus(fresh.status);
        setPriority(fresh.priority);
        setAssignedTo(fresh.assignedTo ?? "");
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selected]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((i) => {
      if (filterStatus !== "all" && i.status !== filterStatus) return false;
      if (filterCategory !== "all" && i.category !== filterCategory) return false;
      if (q && !`${i.name} ${i.subject} ${i.email} ${i.message}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, query, filterStatus, filterCategory]);

  const unreadCount = items.filter((i) => !i.isRead).length;
  const openCount = items.filter((i) => i.status !== "CLOSED").length;

  function openInquiry(i: AdminInquiry) {
    setSelected(i);
    setResponse(i.response ?? "");
    setStatus(i.status);
    setPriority(i.priority);
    setAssignedTo(i.assignedTo ?? "");
  }

  async function saveResponse() {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/inquiries/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ response, status, priority, assignedTo }),
      });
      const data = (await res.json().catch(() => null)) as
        | { inquiry?: AdminInquiry; error?: string }
        | null;
      if (!res.ok || !data?.inquiry) {
        toast({ title: "Update failed", description: data?.error ?? "Could not save response.", variant: "destructive" });
        return;
      }
      const updated = data.inquiry;
      setItems((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
      setSelected(updated);
      toast({ title: "Inquiry updated", description: updated.subject });
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/inquiries/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        toast({ title: "Delete failed", description: data?.error ?? "Could not delete.", variant: "destructive" });
        return;
      }
      setItems((prev) => prev.filter((x) => x.id !== deleteTarget.id));
      if (selected?.id === deleteTarget.id) setSelected(null);
      toast({ title: "Inquiry deleted", description: deleteTarget.subject });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      <FadeIn>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono-label text-muted-foreground">Admissions inbox</p>
            <h2 className="display-tight mt-1 text-2xl sm:text-3xl">Contact inquiries</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {unreadCount} unread · {openCount} open · {items.length} total
            </p>
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={0.05}>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-72">
            <Mail className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, subject, email…"
              aria-label="Search inquiries"
              className="h-9 rounded-full pl-9"
            />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger aria-label="Filter by status" className="h-9 w-[150px] rounded-full">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger aria-label="Filter by category" className="h-9 w-[150px] rounded-full">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </FadeIn>

      <FadeIn delay={0.1}>
        <Card className="rounded-2xl py-0">
          <CardContent className="p-0">
            {filtered.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={<Inbox />}
                  title={query || filterStatus !== "all" || filterCategory !== "all" ? "No inquiries match your filters" : "Inbox is empty"}
                  description={
                    query || filterStatus !== "all" || filterCategory !== "all"
                      ? "Try different filters or search terms."
                      : "Contact form submissions will appear here as they arrive."
                  }
                />
              </div>
            ) : (
              <div className="max-h-[640px] overflow-auto rounded-2xl">
                <Table>
                  <TableHeader className="sticky top-0 z-10 bg-card shadow-[0_1px_0_0_var(--border)]">
                    <TableRow>
                      <TableHead className="pl-5 w-10" />
                      <TableHead>Subject</TableHead>
                      <TableHead className="hidden md:table-cell">Category</TableHead>
                      <TableHead className="hidden sm:table-cell">Priority</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="hidden sm:table-cell">Received</TableHead>
                      <TableHead className="hidden lg:table-cell">Assigned</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((i) => (
                      <motion.tr
                        key={i.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.2 }}
                        onClick={() => openInquiry(i)}
                        className="cursor-pointer border-b transition-colors hover:bg-muted/40"
                      >
                        <TableCell className="pl-5">
                          {i.isRead ? (
                            <MailOpen className="size-3.5 text-muted-foreground" />
                          ) : (
                            <Mail className="size-3.5 text-gold" />
                          )}
                        </TableCell>
                        <TableCell className="max-w-md">
                          <span className={i.isRead ? "font-medium leading-tight" : "font-bold leading-tight"}>
                            {i.subject}
                          </span>
                          <span className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                            <span>{i.name}</span>
                            <span>·</span>
                            <span className="truncate">{i.email}</span>
                          </span>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <Badge variant="secondary">{i.category}</Badge>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <Badge variant="outline" className={PRIORITY_BADGES[i.priority] ?? ""}>
                            {i.priority}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={STATUS_BADGES[i.status] ?? ""}>
                            {i.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <AdminDate date={i.createdAt} />
                        </TableCell>
                        <TableCell className="hidden max-w-[160px] truncate lg:table-cell">
                          {i.assignedTo ?? "-"}
                        </TableCell>
                      </motion.tr>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </FadeIn>

      {/* Detail + respond dialog */}
      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-h-[88vh] max-w-2xl overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">{selected?.subject}</DialogTitle>
            <DialogDescription>
              From {selected?.name} &lt;{selected?.email}&gt; · <AdminDate date={selected?.createdAt ?? null} withTime /> PKT
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="rounded-xl border border-border bg-muted/30 p-4">
              <p className="font-mono-label text-muted-foreground">Message</p>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{selected?.message}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                <Badge variant="secondary">{selected?.category}</Badge>
                <Badge variant="outline" className={PRIORITY_BADGES[selected?.priority ?? ""] ?? ""}>
                  {selected?.priority}
                </Badge>
                <Badge variant="outline" className={STATUS_BADGES[selected?.status ?? ""] ?? ""}>
                  {selected?.status}
                </Badge>
              </div>
            </div>

            <div className="space-y-3">
              <p className="font-mono-label text-muted-foreground">Response & status</p>
              <Textarea
                value={response}
                onChange={(e) => setResponse(e.target.value)}
                rows={5}
                maxLength={8000}
                placeholder="Compose a response. Saving marks the inquiry as Responded."
                className="resize-none"
              />
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="iq-status">Status</Label>
                  <Select value={status} onValueChange={setStatus} disabled={!canManage}>
                    <SelectTrigger id="iq-status" aria-label="Status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="iq-priority">Priority</Label>
                  <Select value={priority} onValueChange={setPriority} disabled={!canManage}>
                    <SelectTrigger id="iq-priority" aria-label="Priority">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRIORITIES.map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="iq-assign">Assigned to</Label>
                  <Input
                    id="iq-assign"
                    value={assignedTo}
                    onChange={(e) => setAssignedTo(e.target.value)}
                    disabled={!canManage}
                    placeholder="Admin email"
                  />
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            {canManage && selected ? (
              <Button
                variant="ghost"
                onClick={() => setDeleteTarget(selected)}
                className="mr-auto text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="size-3.5" /> Delete
              </Button>
            ) : null}
            <Button variant="outline" onClick={() => setSelected(null)} className="rounded-full">
              Close
            </Button>
            <Button
              onClick={saveResponse}
              disabled={saving || !canManage}
              className="rounded-full bg-gold font-semibold text-pine hover:bg-gold/90"
            >
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} Save response
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this inquiry?</AlertDialogTitle>
            <AlertDialogDescription>
              “{deleteTarget?.subject}” from {deleteTarget?.name} will be removed permanently. The deletion is recorded in the audit log.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                void confirmDelete();
              }}
              disabled={deleting}
              className="rounded-full bg-destructive text-white hover:bg-destructive/90"
            >
              {deleting ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />} Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
