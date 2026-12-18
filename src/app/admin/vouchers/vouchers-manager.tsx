"use client";

/**
 * Vouchers manager - list with status filter, generate dialog, detail dialog with status change.
 * Uses local-only state; re-fetches nothing automatically except via manager state.
 */
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Loader2,
  Plus,
  Receipt,
  Search,
  Send,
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
import { AdminDate, EmptyState, formatPKR } from "@/components/admin/ui-bits";
import { FadeIn } from "@/components/admin/motion-bits";

export type AdminVoucherStudent = {
  id: string;
  rollNo: string;
  programName: string;
  semester: number;
  user: { name: string; email: string };
};

export type AdminVoucher = {
  id: string;
  voucherNo: string;
  studentId: string;
  semester: number | null;
  amount: number;
  description: string;
  issueDate: string | Date;
  dueDate: string | Date;
  status: string;
  paidAt: string | Date | null;
  paymentMethod: string | null;
  transactionId: string | null;
  generatedBy: string | null;
  createdAt: string | Date;
  student: AdminVoucherStudent;
};

const STATUSES = ["PENDING", "PAID", "CANCELLED", "EXPIRED"] as const;
const PAYMENT_METHODS = ["BANK", "ONLINE", "CASH", "DRAFT"] as const;

const STATUS_BADGES: Record<string, string> = {
  PENDING: "border-gold/40 bg-gold-soft text-amber-900 dark:text-amber-200",
  PAID: "border-green-600/30 bg-green-100 text-green-800 dark:border-green-400/30 dark:bg-green-950 dark:text-green-300",
  CANCELLED: "border-red-600/30 bg-red-100 text-red-800 dark:border-red-400/30 dark:bg-red-950 dark:text-red-300",
  EXPIRED: "border-border bg-secondary text-muted-foreground",
};

type GenerateForm = {
  studentId: string;
  amount: string;
  description: string;
  dueDate: string;
  semester: string;
};

function toLocalDateInput(d: Date | string | null): string {
  if (!d) return "";
  const dt = typeof d === "string" ? new Date(d) : d;
  if (Number.isNaN(dt.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
}

const nextWeek = (): string => {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return toLocalDateInput(d);
};

const EMPTY_FORM: GenerateForm = {
  studentId: "",
  amount: "",
  description: "",
  dueDate: nextWeek(),
  semester: "",
};

export function VouchersManager({
  initialVouchers,
  students,
  canManage,
}: {
  initialVouchers: AdminVoucher[];
  students: AdminVoucherStudent[];
  canManage: boolean;
}) {
  const { toast } = useToast();
  const [items, setItems] = useState<AdminVoucher[]>(initialVouchers);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [genOpen, setGenOpen] = useState(false);
  const [form, setForm] = useState<GenerateForm>(EMPTY_FORM);
  const [generating, setGenerating] = useState(false);
  const [selected, setSelected] = useState<AdminVoucher | null>(null);
  const [newStatus, setNewStatus] = useState<string>("PENDING");
  const [paymentMethod, setPaymentMethod] = useState<string>("BANK");
  const [transactionId, setTransactionId] = useState<string>("");
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((v) => {
      if (filterStatus !== "all" && v.status !== filterStatus) return false;
      if (q) {
        const hay = `${v.voucherNo} ${v.student.user.name} ${v.student.rollNo} ${v.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, query, filterStatus]);

  const totalPending = items
    .filter((v) => v.status === "PENDING")
    .reduce((acc, v) => acc + v.amount, 0);
  const totalCollected = items
    .filter((v) => v.status === "PAID")
    .reduce((acc, v) => acc + v.amount, 0);

  function openGenerate() {
    setForm({ ...EMPTY_FORM, dueDate: nextWeek() });
    setGenOpen(true);
  }

  function openDetail(v: AdminVoucher) {
    setSelected(v);
    setNewStatus(v.status);
    setPaymentMethod(v.paymentMethod ?? "BANK");
    setTransactionId(v.transactionId ?? "");
  }

  async function generate() {
    if (!form.studentId) {
      toast({ title: "Student required", description: "Pick a student for this voucher.", variant: "destructive" });
      return;
    }
    const amount = Number(form.amount);
    if (!amount || amount <= 0) {
      toast({ title: "Amount invalid", description: "Enter a positive amount in PKR.", variant: "destructive" });
      return;
    }
    if (form.description.trim().length < 3) {
      toast({ title: "Description required", description: "Short description (min 3 characters).", variant: "destructive" });
      return;
    }
    if (!form.dueDate) {
      toast({ title: "Due date required", variant: "destructive" });
      return;
    }
    setGenerating(true);
    try {
      const res = await fetch("/api/admin/vouchers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: form.studentId,
          amount,
          description: form.description,
          dueDate: new Date(form.dueDate).toISOString(),
          semester: form.semester ? Number(form.semester) : undefined,
        }),
      });
      const data = (await res.json().catch(() => null)) as
        | { voucher?: AdminVoucher; error?: string }
        | null;
      if (!res.ok || !data?.voucher) {
        toast({ title: "Generate failed", description: data?.error ?? "Could not generate voucher.", variant: "destructive" });
        return;
      }
      setItems((prev) => [data.voucher!, ...prev]);
      setGenOpen(false);
      toast({ title: "Voucher generated", description: data.voucher!.voucherNo });
    } finally {
      setGenerating(false);
    }
  }

  async function saveStatus() {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/vouchers/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          paymentMethod: newStatus === "PAID" ? paymentMethod : undefined,
          transactionId: newStatus === "PAID" ? transactionId : undefined,
        }),
      });
      const data = (await res.json().catch(() => null)) as
        | { voucher?: AdminVoucher; error?: string }
        | null;
      if (!res.ok || !data?.voucher) {
        toast({ title: "Update failed", description: data?.error ?? "Could not update voucher.", variant: "destructive" });
        return;
      }
      const updated = data.voucher;
      setItems((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
      setSelected(updated);
      toast({ title: "Voucher updated", description: `${updated.voucherNo} → ${updated.status}` });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <FadeIn>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono-label text-muted-foreground">Finance</p>
            <h2 className="display-tight mt-1 text-2xl sm:text-3xl">Fee vouchers</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {formatPKR(totalPending)} pending · {formatPKR(totalCollected)} collected · {items.length} vouchers
            </p>
          </div>
          {canManage && students.length > 0 ? (
            <Button onClick={openGenerate} className="rounded-full bg-gold font-semibold text-pine hover:bg-gold/90">
              <Plus className="size-4" /> Generate voucher
            </Button>
          ) : null}
        </div>
      </FadeIn>

      <FadeIn delay={0.05}>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by voucher no, student…"
              aria-label="Search vouchers"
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
        </div>
      </FadeIn>

      <FadeIn delay={0.1}>
        <Card className="rounded-2xl py-0">
          <CardContent className="p-0">
            {filtered.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={<Receipt />}
                  title={query || filterStatus !== "all" ? "No vouchers match your filters" : "No vouchers generated yet"}
                  description={
                    query || filterStatus !== "all"
                      ? "Try different filters or search terms."
                      : "Generate a fee voucher against a student to track collection here."
                  }
                />
              </div>
            ) : (
              <div className="max-h-[560px] overflow-auto rounded-2xl">
                <Table>
                  <TableHeader className="sticky top-0 z-10 bg-card shadow-[0_1px_0_0_var(--border)]">
                    <TableRow>
                      <TableHead className="pl-5">Voucher</TableHead>
                      <TableHead>Student</TableHead>
                      <TableHead className="hidden md:table-cell text-right">Amount</TableHead>
                      <TableHead className="hidden sm:table-cell">Due</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="hidden lg:table-cell">Generated by</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((v) => (
                      <motion.tr
                        key={v.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.2 }}
                        onClick={() => openDetail(v)}
                        className="cursor-pointer border-b transition-colors hover:bg-muted/40"
                      >
                        <TableCell className="pl-5 font-mono text-xs">
                          <span className="font-semibold">{v.voucherNo}</span>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">{v.description}</p>
                        </TableCell>
                        <TableCell>
                          <span className="font-medium leading-tight">{v.student.user.name}</span>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {v.student.rollNo} · Sem {v.semester ?? v.student.semester}
                          </p>
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-right font-semibold tabular-nums">
                          {formatPKR(v.amount)}
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <AdminDate date={v.dueDate} />
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={STATUS_BADGES[v.status] ?? ""}>
                            {v.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="hidden max-w-[160px] truncate lg:table-cell">
                          {v.generatedBy ?? "-"}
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

      {/* Generate dialog */}
      <Dialog open={genOpen} onOpenChange={setGenOpen}>
        <DialogContent className="max-h-[88vh] max-w-lg overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">Generate fee voucher</DialogTitle>
            <DialogDescription>
              Creates a <span className="font-mono text-xs">VCH-YYYY-XXXXX</span> numbered voucher against a student record. Status starts as Pending.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="v-student">Student *</Label>
              <Select value={form.studentId} onValueChange={(v) => setForm((f) => ({ ...f, studentId: v }))}>
                <SelectTrigger id="v-student" aria-label="Student">
                  <SelectValue placeholder="Pick a student" />
                </SelectTrigger>
                <SelectContent>
                  {students.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.user.name} · {s.rollNo} · {s.programName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {students.length === 0 ? (
                <p className="text-xs text-muted-foreground">No students found. Register a student first.</p>
              ) : null}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="v-amount">Amount (PKR) *</Label>
                <Input
                  id="v-amount"
                  type="number"
                  min={1}
                  step={1}
                  value={form.amount}
                  onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                  placeholder="50000"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="v-due">Due date *</Label>
                <Input
                  id="v-due"
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="v-sem">Semester</Label>
                <Input
                  id="v-sem"
                  type="number"
                  min={1}
                  max={20}
                  value={form.semester}
                  onChange={(e) => setForm((f) => ({ ...f, semester: e.target.value }))}
                  placeholder="Inherits student semester if blank"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="v-desc">Description *</Label>
              <Textarea
                id="v-desc"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                rows={3}
                maxLength={200}
                placeholder="e.g. Spring 2026 tuition, BS Nursing Semester 4"
                className="resize-none"
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setGenOpen(false)} className="rounded-full">
              Cancel
            </Button>
            <Button
              onClick={generate}
              disabled={generating || students.length === 0}
              className="rounded-full bg-gold font-semibold text-pine hover:bg-gold/90"
            >
              {generating ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
              Generate voucher
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail dialog */}
      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-h-[88vh] max-w-lg overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">{selected?.voucherNo}</DialogTitle>
            <DialogDescription>
              {selected?.student.user.name} · {selected?.student.rollNo} · {selected?.student.programName}
            </DialogDescription>
          </DialogHeader>

          {selected ? (
            <div className="space-y-4">
              <dl className="grid grid-cols-2 gap-y-3 rounded-xl border border-border bg-muted/30 p-4 text-sm">
                <dt className="font-mono-label text-muted-foreground">Amount</dt>
                <dd className="text-right font-semibold tabular-nums">{formatPKR(selected.amount)}</dd>
                <dt className="font-mono-label text-muted-foreground">Description</dt>
                <dd className="text-right">{selected.description}</dd>
                <dt className="font-mono-label text-muted-foreground">Issued</dt>
                <dd className="text-right"><AdminDate date={selected.issueDate} /></dd>
                <dt className="font-mono-label text-muted-foreground">Due</dt>
                <dd className="text-right"><AdminDate date={selected.dueDate} /></dd>
                <dt className="font-mono-label text-muted-foreground">Generated by</dt>
                <dd className="text-right truncate">{selected.generatedBy ?? "-"}</dd>
                <dt className="font-mono-label text-muted-foreground">Paid at</dt>
                <dd className="text-right">{selected.paidAt ? <AdminDate date={selected.paidAt} /> : "-"}</dd>
              </dl>

              <div className="space-y-3">
                <p className="font-mono-label text-muted-foreground">Update status</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="v-status">Status</Label>
                    <Select value={newStatus} onValueChange={setNewStatus} disabled={!canManage}>
                      <SelectTrigger id="v-status" aria-label="Status">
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
                    <Label htmlFor="v-method">Payment method</Label>
                    <Select
                      value={paymentMethod}
                      onValueChange={setPaymentMethod}
                      disabled={!canManage || newStatus !== "PAID"}
                    >
                      <SelectTrigger id="v-method" aria-label="Payment method">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PAYMENT_METHODS.map((m) => (
                          <SelectItem key={m} value={m}>
                            {m}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="v-txn">Transaction / reference ID</Label>
                  <Input
                    id="v-txn"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    disabled={!canManage || newStatus !== "PAID"}
                    placeholder="Bank deposit slip / online transfer reference"
                    maxLength={160}
                  />
                </div>
              </div>
            </div>
          ) : null}

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setSelected(null)} className="rounded-full">
              Close
            </Button>
            <Button
              onClick={saveStatus}
              disabled={saving || !canManage}
              className="rounded-full bg-gold font-semibold text-pine hover:bg-gold/90"
            >
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
