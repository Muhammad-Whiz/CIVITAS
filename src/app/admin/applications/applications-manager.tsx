"use client";

/**
 * Admissions Control Centre (spec §19) - pipeline tabs, searchable table,
 * detail dialog with status machine + admin notes + ApplicationEvent timeline.
 */
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRightLeft,
  Check,
  ClipboardList,
  Loader2,
  NotebookPen,
  Search,
  StickyNote,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  APP_STATUSES,
  AdminDate,
  EmptyState,
  StatusBadge,
  statusLabel,
} from "@/components/admin/ui-bits";
import { FadeIn } from "@/components/admin/motion-bits";
import { cn } from "@/lib/utils";

type AppEvent = {
  id: string;
  status: string;
  note: string | null;
  actor: string | null;
  createdAt: string | Date;
};

export type AdminApplication = {
  id: string;
  referenceId: string;
  fullName: string;
  email: string;
  phone: string;
  cnic: string;
  gender: string;
  program: string;
  lastQualification: string;
  obtainedMarks: string;
  totalMarks: string;
  city: string;
  message: string | null;
  status: string;
  adminNotes: string | null;
  campaignLabel: string | null;
  createdAt: string | Date;
  updatedAt: string | Date;
  timeline: AppEvent[];
};

type Props = {
  initialApplications: AdminApplication[];
  canManage: boolean;
  initialStatus?: string;
  initialRef?: string;
};

export function ApplicationsManager({ initialApplications, canManage, initialStatus, initialRef }: Props) {
  const { toast } = useToast();
  const [apps, setApps] = useState<AdminApplication[]>(initialApplications);
  const [tab, setTab] = useState<string>(
    initialStatus && (APP_STATUSES as readonly string[]).includes(initialStatus) ? initialStatus : "all"
  );
  const [query, setQuery] = useState("");
  /* Deep-link: /admin/applications?ref=PH-… opens the detail dialog.
     Resolved synchronously from initial props (no effect needed). */
  const deepLinkMatch = initialRef
    ? initialApplications.find((a) => a.referenceId.toLowerCase() === initialRef.toLowerCase())
    : undefined;
  const [selectedId, setSelectedId] = useState<string | null>(deepLinkMatch?.id ?? null);
  const [pendingStatus, setPendingStatus] = useState<string>("");
  const [notesDraft, setNotesDraft] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);

  const selected = useMemo(() => apps.find((a) => a.id === selectedId) ?? null, [apps, selectedId]);

  function openDialog(app: AdminApplication) {
    setSelectedId(app.id);
    setPendingStatus(app.status);
    setNotesDraft(app.adminNotes ?? "");
  }

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: apps.length };
    for (const s of APP_STATUSES) c[s] = 0;
    for (const a of apps) c[a.status] = (c[a.status] ?? 0) + 1;
    return c;
  }, [apps]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return apps.filter((a) => {
      if (tab !== "all" && a.status !== tab) return false;
      if (!q) return true;
      return [a.referenceId, a.fullName, a.email, a.phone, a.city, a.program]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [apps, tab, query]);

  async function patchApp(id: string, payload: { status?: string; adminNotes?: string }) {
    const res = await fetch(`/api/admin/applications/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => null)) as
      | { application?: AdminApplication; error?: string }
      | null;
    if (!res.ok || !data?.application) {
      toast({
        title: "Update failed",
        description: data?.error ?? "The server rejected the change.",
        variant: "destructive",
      });
      return null;
    }
    const updated = data.application;
    setApps((prev) => prev.map((a) => (a.id === id ? { ...updated, timeline: updated.timeline ?? a.timeline } : a)));
    return updated;
  }

  async function applyStatus() {
    if (!selected || !pendingStatus || pendingStatus === selected.status) return;
    setSavingStatus(true);
    const updated = await patchApp(selected.id, { status: pendingStatus });
    setSavingStatus(false);
    if (updated) {
      toast({
        title: "Status updated",
        description: `${updated.referenceId} → ${statusLabel(updated.status)}. Timeline + audit log recorded.`,
      });
    }
  }

  async function saveNotes() {
    if (!selected) return;
    setSavingNotes(true);
    const updated = await patchApp(selected.id, { adminNotes: notesDraft });
    setSavingNotes(false);
    if (updated) {
      toast({ title: "Notes saved", description: `${updated.referenceId}. Internal notes updated.` });
    }
  }

  const hasQuery = query.trim().length > 0;

  return (
    <div className="space-y-5">
      <FadeIn>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono-label text-muted-foreground">Admissions · Pipeline</p>
            <h2 className="display-tight mt-1 text-2xl sm:text-3xl">Applications</h2>
          </div>
          <p className="max-w-md text-sm text-muted-foreground">
            {canManage
              ? "Click a row to review an application, move it through the pipeline and keep internal notes. Every change is audit-logged."
              : "Read-only view. Status changes are restricted to Super Admin and Admissions."}
          </p>
        </div>
      </FadeIn>

      {/* Tabs + search */}
      <FadeIn delay={0.05}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <Tabs value={tab} onValueChange={setTab} className="w-full lg:w-auto">
            <TabsList className="h-auto w-full flex-wrap justify-start gap-1 rounded-xl bg-muted/60 p-1 lg:w-auto">
              <TabsTrigger value="all" className="rounded-lg data-[state=active]:bg-card">
                All <Count n={counts.all} />
              </TabsTrigger>
              {APP_STATUSES.map((s) => (
                <TabsTrigger key={s} value={s} className="rounded-lg data-[state=active]:bg-card">
                  {statusLabel(s)} <Count n={counts[s] ?? 0} />
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <div className="relative w-full lg:w-72">
            <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, reference, city…"
              aria-label="Search applications"
              className="h-9 rounded-full pl-9"
            />
          </div>
        </div>
      </FadeIn>

      {/* Table */}
      <FadeIn delay={0.1}>
        <Card className="rounded-2xl py-0">
          <CardContent className="p-0">
            {filtered.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={<ClipboardList />}
                  title={hasQuery || tab !== "all" ? "No applications match this view" : "No applications yet"}
                  description={
                    hasQuery || tab !== "all"
                      ? "Try a different status tab or clear the search."
                      : "Applications submitted through the public website appear here instantly."
                  }
                />
              </div>
            ) : (
              <div className="max-h-[560px] overflow-auto rounded-2xl">
                <Table>
                  <TableHeader className="sticky top-0 z-10 bg-card shadow-[0_1px_0_0_var(--border)]">
                    <TableRow>
                      <TableHead className="pl-5">Reference</TableHead>
                      <TableHead>Applicant</TableHead>
                      <TableHead className="hidden md:table-cell">Programme</TableHead>
                      <TableHead className="hidden xl:table-cell">Contact</TableHead>
                      <TableHead className="hidden lg:table-cell">City</TableHead>
                      <TableHead className="hidden sm:table-cell">Submitted</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-12 pr-5" aria-label="Actions" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((app) => (
                      <TableRow
                        key={app.id}
                        onClick={() => openDialog(app)}
                        className="cursor-pointer transition-colors hover:bg-muted/50"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            openDialog(app);
                          }
                        }}
                        aria-label={`Open application ${app.referenceId}`}
                      >
                        <TableCell className="pl-5 font-mono text-xs text-muted-foreground">{app.referenceId}</TableCell>
                        <TableCell>
                          <span className="font-medium">{app.fullName}</span>
                          <span className="block text-xs text-muted-foreground md:hidden">{app.program}</span>
                        </TableCell>
                        <TableCell className="hidden max-w-[170px] truncate md:table-cell">{app.program}</TableCell>
                        <TableCell className="hidden xl:table-cell">
                          <span className="block text-xs">{app.phone}</span>
                          <span className="block max-w-[170px] truncate text-xs text-muted-foreground">{app.email}</span>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">{app.city}</TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <AdminDate date={app.createdAt} />
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={app.status} />
                        </TableCell>
                        <TableCell className="pr-5" onClick={(e) => e.stopPropagation()}>
                          {canManage ? <QuickNote app={app} onSaved={(u) => { if (selectedId === app.id) setNotesDraft(u.adminNotes ?? ""); }} /> : null}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </FadeIn>

      {/* Detail dialog */}
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelectedId(null)}>
        <DialogContent className="max-h-[88vh] max-w-3xl overflow-y-auto rounded-2xl sm:rounded-2xl">
          {selected ? (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2.5 pr-6">
                  <DialogTitle className="font-display text-lg">{selected.fullName}</DialogTitle>
                  <StatusBadge status={selected.status} />
                  <Badge variant="outline" className="font-mono text-[11px] text-muted-foreground">
                    {selected.referenceId}
                  </Badge>
                </div>
                <DialogDescription>
                  Submitted <AdminDate date={selected.createdAt} withTime />
                  {selected.campaignLabel ? ` · ${selected.campaignLabel} intake` : ""}
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-6 md:grid-cols-[1.15fr_1fr]">
                {/* Left - full application fields */}
                <div className="space-y-4">
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl border bg-muted/30 p-4 text-sm">
                    <Field label="Email">{selected.email}</Field>
                    <Field label="Phone">{selected.phone}</Field>
                    <Field label="CNIC">{selected.cnic}</Field>
                    <Field label="Gender">
                      <span className="capitalize">{selected.gender}</span>
                    </Field>
                    <Field label="Programme">{selected.program}</Field>
                    <Field label="City">{selected.city}</Field>
                    <Field label="Last qualification">{selected.lastQualification}</Field>
                    <Field label="Marks">
                      {selected.obtainedMarks} / {selected.totalMarks}
                    </Field>
                  </dl>
                  {selected.message ? (
                    <div className="rounded-xl border p-4">
                      <p className="font-mono-label text-muted-foreground">Applicant message</p>
                      <p className="mt-1.5 text-sm leading-relaxed">{selected.message}</p>
                    </div>
                  ) : null}

                  {/* Status machine (restricted roles) */}
                  {canManage ? (
                    <div className="rounded-xl border p-4">
                      <Label className="font-mono-label text-muted-foreground">Move through pipeline</Label>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <Select value={pendingStatus} onValueChange={setPendingStatus}>
                          <SelectTrigger className="h-9 w-full sm:w-52" aria-label="Application status">
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                          <SelectContent>
                            {APP_STATUSES.map((s) => (
                              <SelectItem key={s} value={s}>
                                {statusLabel(s)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Button
                          size="sm"
                          onClick={applyStatus}
                          disabled={savingStatus || !pendingStatus || pendingStatus === selected.status}
                          className="rounded-full bg-gold font-semibold text-pine hover:bg-gold/90"
                        >
                          {savingStatus ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}
                          Apply status
                        </Button>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                        Changing status records an ApplicationEvent and an audit entry with before/after values.
                      </p>
                    </div>
                  ) : null}

                  {/* Admin notes */}
                  <div className="rounded-xl border p-4">
                    <div className="flex items-center justify-between gap-2">
                      <Label htmlFor="admin-notes" className="font-mono-label text-muted-foreground">
                        Internal notes
                      </Label>
                      {canManage ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={saveNotes}
                          disabled={savingNotes || notesDraft === (selected.adminNotes ?? "")}
                          className="h-7 rounded-full px-3 text-xs"
                        >
                          {savingNotes ? <Loader2 className="size-3 animate-spin" /> : <NotebookPen className="size-3" />}
                          Save notes
                        </Button>
                      ) : null}
                    </div>
                    <Textarea
                      id="admin-notes"
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      disabled={!canManage}
                      maxLength={3000}
                      rows={3}
                      placeholder={canManage ? "e.g. Verified documents on 12 Aug, awaiting KMU equivalence" : ""}
                      className="mt-2 resize-none rounded-lg"
                    />
                  </div>
                </div>

                {/* Right - timeline */}
                <div className="md:border-l md:pl-6">
                  <p className="font-mono-label text-muted-foreground">Pipeline timeline</p>
                  {selected.timeline.length === 0 ? (
                    <p className="mt-3 rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
                      No events recorded yet.
                    </p>
                  ) : (
                    <ol className="relative mt-3 space-y-4 before:absolute before:inset-y-1 before:left-[11px] before:w-px before:bg-border">
                      {selected.timeline.map((ev, i) => (
                        <motion.li
                          key={ev.id}
                          initial={{ opacity: 0, x: 8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.25, delay: i * 0.04 }}
                          className="relative flex gap-3"
                        >
                          <span
                            className={cn(
                              "z-10 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border bg-card",
                              i === 0 ? "border-gold/60 text-gold" : "border-border text-muted-foreground"
                            )}
                          >
                            <ArrowRightLeft className="size-3" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <StatusBadge status={ev.status} />
                            </div>
                            {ev.note ? <p className="mt-1 text-xs leading-relaxed">{ev.note}</p> : null}
                            <p className="mt-0.5 text-[11px] text-muted-foreground">
                              <AdminDate date={ev.createdAt} withTime />
                              {ev.actor ? ` · by ${ev.actor}` : ""}
                            </p>
                          </div>
                        </motion.li>
                      ))}
                    </ol>
                  )}

                  <Separator className="my-5" />
                  <div className="space-y-1.5 text-xs text-muted-foreground">
                    <p>
                      Last updated <AdminDate date={selected.updatedAt} withTime />
                    </p>
                    <p className="leading-relaxed">
                      Pipeline: new → under review → missing docs → eligible → interview → accepted / waitlisted / rejected → enrolled.
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Count({ n }: { n: number }) {
  return (
    <span className="ml-1.5 inline-block min-w-5 rounded-full bg-background px-1.5 text-center font-mono text-[10px] leading-5 text-muted-foreground">
      {n}
    </span>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="font-mono-label text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 break-words">{children}</dd>
    </div>
  );
}

function QuickNote({
  app,
  onSaved,
}: {
  app: AdminApplication;
  onSaved: (updated: AdminApplication) => void;
}) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState(app.adminNotes ?? "");
  const [saving, setSaving] = useState(false);

  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) setNote(app.adminNotes ?? "");
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Quick note for ${app.referenceId}`}
          title="Quick note"
          className="size-8 text-muted-foreground hover:text-foreground"
        >
          <StickyNote className="size-3.5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 rounded-xl p-3">
        <div className="space-y-2">
          <Label className="font-mono-label text-muted-foreground">Quick note · {app.referenceId}</Label>
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            maxLength={3000}
            placeholder="Internal note. Visible to staff only"
            className="resize-none rounded-lg text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setOpen(false)}
              className="h-7 rounded-full px-3 text-xs"
            >
              <X className="size-3" /> Cancel
            </Button>
            <Button
              size="sm"
              disabled={saving || note === (app.adminNotes ?? "")}
              onClick={async () => {
                setSaving(true);
                const res = await fetch(`/api/admin/applications/${app.id}`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ adminNotes: note }),
                });
                const data = (await res.json().catch(() => null)) as
                  | { application?: AdminApplication; error?: string }
                  | null;
                setSaving(false);
                if (!res.ok || !data?.application) {
                  toast({
                    title: "Update failed",
                    description: data?.error ?? "The server rejected the change.",
                    variant: "destructive",
                  });
                  return;
                }
                setOpen(false);
                onSaved(data.application);
                toast({ title: "Notes saved", description: `${app.referenceId}. Internal notes updated.` });
              }}
              className="h-7 rounded-full bg-gold px-3 text-xs font-semibold text-pine hover:bg-gold/90"
            >
              {saving ? <Loader2 className="size-3 animate-spin" /> : <Check className="size-3" />} Save
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
