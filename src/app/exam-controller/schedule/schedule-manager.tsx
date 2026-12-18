"use client";

/**
 * Exam Schedule manager — filter / search / create / edit / publish / lock /
 * delete ExamSchedule rows through the guarded exam-controller API.
 *
 * Business rules (enforced server-side, mirrored in the UI):
 *  - New exams must be scheduled in the future
 *  - Locked rows cannot be edited (unlock first)
 *  - Published rows cannot be deleted (unpublish first)
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarPlus,
  Loader2,
  Lock,
  LockOpen,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  Eye,
  EyeOff,
} from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/portal-format";
import { cn } from "@/lib/utils";

type Exam = {
  id: string;
  title: string;
  programSlug: string;
  semester: number;
  subject: string;
  examDate: string;
  startTime: string;
  durationMin: number;
  venue: string | null;
  totalMarks: number;
  isPublished: boolean;
  isLocked: boolean;
};

type Program = { slug: string; name: string | null };

type FormState = {
  title: string;
  programSlug: string;
  semester: string;
  subject: string;
  examDate: string;
  startTime: string;
  durationMin: string;
  venue: string;
  totalMarks: string;
};

const emptyForm: FormState = {
  title: "",
  programSlug: "",
  semester: "1",
  subject: "",
  examDate: "",
  startTime: "09:00",
  durationMin: "120",
  venue: "",
  totalMarks: "100",
};

function formSchema(isNew: boolean) {
  return z.object({
    title: z.string().trim().min(3, "Title must be at least 3 characters").max(160),
    programSlug: z.string().trim().min(2, "Programme slug is required, e.g. bsn").max(60),
    semester: z.coerce.number({ message: "Semester is required" }).int("Semester must be a whole number").min(1, "Semester must be 1-8").max(8, "Semester must be 1-8"),
    subject: z.string().trim().min(2, "Subject is required").max(160),
    examDate: z
      .string()
      .min(1, "Exam date is required")
      .refine(
        (v) => !isNew || new Date(v).getTime() > Date.now(),
        "Exam date must be in the future",
      ),
    startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Start time must be HH:MM (24h)"),
    durationMin: z.coerce.number({ message: "Duration is required" }).int().min(15, "Minimum 15 minutes").max(480, "Maximum 480 minutes"),
    venue: z.string().trim().max(120, "Venue cannot exceed 120 characters").optional(),
    totalMarks: z.coerce.number({ message: "Total marks is required" }).min(1, "Total marks must be positive").max(1000, "Maximum 1000"),
  });
}

const SEMESTERS = ["1", "2", "3", "4", "5", "6", "7", "8"];

export function ScheduleManager() {
  const { toast } = useToast();
  const [exams, setExams] = useState<Exam[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [counts, setCounts] = useState({ total: 0, published: 0, locked: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [program, setProgram] = useState("all");
  const [semester, setSemester] = useState("all");
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  // Dialogs
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Exam | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Exam | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounce the search box.
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setDebouncedQ(q), 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [q]);

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setRefreshing(true);
      try {
        const params = new URLSearchParams();
        if (program !== "all") params.set("program", program);
        if (semester !== "all") params.set("semester", semester);
        if (debouncedQ) params.set("q", debouncedQ);
        const res = await fetch(`/api/exam-controller/schedule?${params.toString()}`, { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to load exam schedule");
        setExams(data.exams as Exam[]);
        setPrograms(data.programs as Program[]);
        setCounts(data.counts ?? { total: 0, published: 0, locked: 0 });
        setError(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load exam schedule");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [program, semester, debouncedQ],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormErrors({});
    setDialogOpen(true);
  };

  const openEdit = (exam: Exam) => {
    setEditing(exam);
    setForm({
      title: exam.title,
      programSlug: exam.programSlug,
      semester: String(exam.semester),
      subject: exam.subject,
      examDate: exam.examDate.slice(0, 10),
      startTime: exam.startTime,
      durationMin: String(exam.durationMin),
      venue: exam.venue ?? "",
      totalMarks: String(exam.totalMarks),
    });
    setFormErrors({});
    setDialogOpen(true);
  };

  const setField = (key: keyof FormState, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setFormErrors((errs) => {
      if (!errs[key]) return errs;
      const next = { ...errs };
      delete next[key];
      return next;
    });
  };

  const submit = async () => {
    const parsed = formSchema(!editing).safeParse(form);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (!errs[key]) errs[key] = issue.message;
      }
      setFormErrors(errs);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: parsed.data.title,
        programSlug: parsed.data.programSlug,
        semester: parsed.data.semester,
        subject: parsed.data.subject,
        examDate: parsed.data.examDate,
        startTime: parsed.data.startTime,
        durationMin: parsed.data.durationMin,
        venue: parsed.data.venue || null,
        totalMarks: parsed.data.totalMarks,
      };
      const res = editing
        ? await fetch(`/api/exam-controller/schedule/${editing.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/exam-controller/schedule", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to save exam schedule");

      toast({
        title: editing ? "Exam updated" : "Exam created",
        description: `${payload.subject} — ${formatDate(parsed.data.examDate)} ${payload.startTime}`,
      });
      setDialogOpen(false);
      await load(true);
    } catch (e) {
      toast({
        title: "Could not save exam",
        description: e instanceof Error ? e.message : "Unexpected error",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleField = async (exam: Exam, field: "isPublished" | "isLocked") => {
    const next = !exam[field];
    setBusyId(`${field}-${exam.id}`);
    try {
      const res = await fetch(`/api/exam-controller/schedule/${exam.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to update exam");
      setExams((rows) => rows.map((r) => (r.id === exam.id ? (data.exam as Exam) : r)));
      toast({
        title:
          field === "isPublished"
            ? next
              ? "Exam published"
              : "Exam unpublished"
            : next
              ? "Exam locked"
              : "Exam unlocked",
        description: `${exam.subject} — ${exam.title}`,
      });
    } catch (e) {
      toast({
        title: "Update failed",
        description: e instanceof Error ? e.message : "Unexpected error",
        variant: "destructive",
      });
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setBusyId(`del-${target.id}`);
    try {
      const res = await fetch(`/api/exam-controller/schedule/${target.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to delete exam");
      setExams((rows) => rows.filter((r) => r.id !== target.id));
      toast({ title: "Exam deleted", description: `${target.subject} — ${target.title}` });
    } catch (e) {
      toast({
        title: "Delete failed",
        description: e instanceof Error ? e.message : "Unexpected error",
        variant: "destructive",
      });
    } finally {
      setBusyId(null);
      setDeleteTarget(null);
    }
  };

  const programsById = useMemo(() => new Map(programs.map((p) => [p.slug, p.name])), [programs]);

  const actionButton =
    "grid size-9 place-items-center rounded-lg border border-[#232323] bg-[#141414] text-[#B5B0A6] transition-colors hover:border-[#B8941F]/50 hover:text-[#E8D9A8] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8941F]";

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <section className="cms-frame-elevated cms-gold-line-top p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="cms-eyebrow">Examinations Wing</p>
            <h2 className="cms-display-tight mt-2 text-2xl text-[#F8F6F0] sm:text-3xl">Exam Schedule</h2>
            <p className="mt-1.5 text-sm text-[#9A958C]">
              {counts.total} scheduled · {counts.published} published · {counts.locked} locked
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => void load()}
              disabled={refreshing}
              className="min-h-11 border-[#232323] bg-[#141414] text-[#F8F6F0] hover:bg-[#1C1C1C] hover:text-[#F8F6F0]"
            >
              <RefreshCw className={cn("size-4 text-[#B8941F]", refreshing && "animate-spin")} aria-hidden />
              Refresh
            </Button>
            <Button
              type="button"
              onClick={openCreate}
              className="cms-gold-metallic min-h-11 font-semibold"
            >
              <CalendarPlus className="size-4" aria-hidden />
              New exam
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_150px_150px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#6E6A63]" aria-hidden />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search subject or title…"
              aria-label="Search exams by subject or title"
              className="min-h-11 border-[#232323] pl-9 text-[#F8F6F0] placeholder:text-[#6E6A63]"
            />
          </div>
          <Select value={program} onValueChange={setProgram}>
            <SelectTrigger className="min-h-11 border-[#232323] text-[#F8F6F0]" aria-label="Filter by programme">
              <SelectValue placeholder="Programme" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All programmes</SelectItem>
              {programs.map((p) => (
                <SelectItem key={p.slug} value={p.slug}>
                  {p.name ?? p.slug}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={semester} onValueChange={setSemester}>
            <SelectTrigger className="min-h-11 border-[#232323] text-[#F8F6F0]" aria-label="Filter by semester">
              <SelectValue placeholder="Semester" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All semesters</SelectItem>
              {SEMESTERS.map((s) => (
                <SelectItem key={s} value={s}>
                  Semester {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </section>

      {/* Table */}
      <section className="cms-frame p-4 sm:p-6" aria-label="Exam schedule table">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-[#9A958C]">
            <Loader2 className="mr-2 size-5 animate-spin text-[#B8941F]" aria-hidden />
            Loading schedule…
          </div>
        ) : error ? (
          <div className="rounded-xl border border-[#B33030]/40 bg-[#B33030]/10 p-6 text-center text-sm text-[#E08A8A]">
            {error}
            <div className="mt-3">
              <Button type="button" variant="outline" onClick={() => void load()} className="min-h-10 border-[#B33030]/50 text-[#E08A8A] hover:bg-[#B33030]/10 hover:text-[#E08A8A]">
                Try again
              </Button>
            </div>
          </div>
        ) : exams.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#232323] p-12 text-center">
            <CalendarPlus className="mx-auto size-8 text-[#4A463F]" aria-hidden />
            <p className="mt-3 text-sm text-[#9A958C]">No exams match your filters.</p>
            <p className="mt-1 text-xs text-[#6E6A63]">Adjust the filters or schedule a new exam.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-[#232323] hover:bg-transparent">
                  <TableHead className="text-[#6E6A63]">Exam</TableHead>
                  <TableHead className="text-[#6E6A63]">Programme</TableHead>
                  <TableHead className="text-[#6E6A63]">Date &amp; time</TableHead>
                  <TableHead className="text-[#6E6A63]">Venue</TableHead>
                  <TableHead className="text-[#6E6A63]">Marks</TableHead>
                  <TableHead className="text-[#6E6A63]">Status</TableHead>
                  <TableHead className="text-right text-[#6E6A63]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {exams.map((exam) => (
                  <TableRow key={exam.id} className="border-[#1F1F1F] text-[#F8F6F0] hover:bg-white/[0.02]">
                    <TableCell className="max-w-[220px]">
                      <p className="truncate font-semibold">{exam.subject}</p>
                      <p className="mt-0.5 truncate text-xs text-[#9A958C]">{exam.title}</p>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-sm text-[#B5B0A6]">
                      {exam.programSlug.toUpperCase()}
                      <span className="ml-1.5 font-mono text-[10px] text-[#6E6A63]">S{exam.semester}</span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-sm">
                      {formatDate(exam.examDate)}
                      <span className="ml-1.5 font-mono text-[10px] text-[#6E6A63]">{exam.startTime} · {exam.durationMin}m</span>
                    </TableCell>
                    <TableCell className="max-w-[140px] truncate text-sm text-[#B5B0A6]">{exam.venue ?? "—"}</TableCell>
                    <TableCell className="whitespace-nowrap font-mono text-xs text-[#B5B0A6]">{exam.totalMarks}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge
                          variant="outline"
                          className={cn(
                            "border font-mono text-[9px] uppercase tracking-[0.14em]",
                            exam.isPublished
                              ? "border-[#2E4A2E] bg-[#1B2D1B] text-[#7BC89B]"
                              : "border-[#4A463F] bg-transparent text-[#9A958C]"
                          )}
                        >
                          {exam.isPublished ? "Published" : "Draft"}
                        </Badge>
                        {exam.isLocked && (
                          <Badge variant="outline" className="border-[#5A2323] bg-[#2A1212] font-mono text-[9px] uppercase tracking-[0.14em] text-[#E08A8A]">
                            Locked
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          className={actionButton}
                          onClick={() => void toggleField(exam, "isPublished")}
                          disabled={busyId !== null}
                          aria-label={exam.isPublished ? `Unpublish ${exam.subject}` : `Publish ${exam.subject}`}
                          title={exam.isPublished ? "Unpublish (hide from students)" : "Publish (visible to students)"}
                        >
                          {busyId === `isPublished-${exam.id}` ? (
                            <Loader2 className="size-4 animate-spin" aria-hidden />
                          ) : exam.isPublished ? (
                            <EyeOff className="size-4" aria-hidden />
                          ) : (
                            <Eye className="size-4" aria-hidden />
                          )}
                        </button>
                        <button
                          type="button"
                          className={actionButton}
                          onClick={() => void toggleField(exam, "isLocked")}
                          disabled={busyId !== null}
                          aria-label={exam.isLocked ? `Unlock ${exam.subject}` : `Lock ${exam.subject}`}
                          title={exam.isLocked ? "Unlock for editing" : "Lock (freezes all edits)"}
                        >
                          {busyId === `isLocked-${exam.id}` ? (
                            <Loader2 className="size-4 animate-spin" aria-hidden />
                          ) : exam.isLocked ? (
                            <LockOpen className="size-4 text-[#E08A8A]" aria-hidden />
                          ) : (
                            <Lock className="size-4" aria-hidden />
                          )}
                        </button>
                        <button
                          type="button"
                          className={actionButton}
                          onClick={() => openEdit(exam)}
                          disabled={exam.isLocked || busyId !== null}
                          aria-label={`Edit ${exam.subject}`}
                          title={exam.isLocked ? "Locked — unlock first" : "Edit exam"}
                        >
                          <Pencil className="size-4" aria-hidden />
                        </button>
                        <button
                          type="button"
                          className={cn(actionButton, "hover:border-[#B33030]/60 hover:text-[#E08A8A]")}
                          onClick={() => setDeleteTarget(exam)}
                          disabled={exam.isPublished || exam.isLocked || busyId !== null}
                          aria-label={`Delete ${exam.subject}`}
                          title={exam.isPublished ? "Published exams cannot be deleted" : exam.isLocked ? "Locked — unlock first" : "Delete exam"}
                        >
                          <Trash2 className="size-4" aria-hidden />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      {/* Create / edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={(open) => { if (!open && !saving) setDialogOpen(false); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto border-[#232323] bg-[#121212] text-[#F8F6F0] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="cms-display text-xl">{editing ? "Edit exam" : "Schedule new exam"}</DialogTitle>
            <DialogDescription className="text-[#9A958C]">
              {editing
                ? "Update the exam details. Locked exams cannot be edited."
                : "New exams must be scheduled for a future date. Students only see published exams."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <div className="grid gap-1.5">
              <Label htmlFor="ex-title" className="text-[#B5B0A6]">Title</Label>
              <Input
                id="ex-title"
                value={form.title}
                onChange={(e) => setField("title", e.target.value)}
                placeholder="Mid-Term Examination"
                className="min-h-11 border-[#232323] text-[#F8F6F0] placeholder:text-[#6E6A63]"
                aria-invalid={!!formErrors.title}
              />
              {formErrors.title && <p className="text-xs text-[#E08A8A]">{formErrors.title}</p>}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="ex-program" className="text-[#B5B0A6]">Programme slug</Label>
                <Input
                  id="ex-program"
                  list="ecp-program-slugs"
                  value={form.programSlug}
                  onChange={(e) => setField("programSlug", e.target.value)}
                  placeholder="bsn"
                  className="min-h-11 border-[#232323] text-[#F8F6F0] placeholder:text-[#6E6A63]"
                  aria-invalid={!!formErrors.programSlug}
                />
                <datalist id="ecp-program-slugs">
                  {programs.map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {p.name ?? ""}
                    </option>
                  ))}
                </datalist>
                {formErrors.programSlug && <p className="text-xs text-[#E08A8A]">{formErrors.programSlug}</p>}
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="ex-semester" className="text-[#B5B0A6]">Semester</Label>
                <Select value={form.semester} onValueChange={(v) => setField("semester", v)}>
                  <SelectTrigger id="ex-semester" className="min-h-11 border-[#232323] text-[#F8F6F0]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SEMESTERS.map((s) => (
                      <SelectItem key={s} value={s}>Semester {s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {formErrors.semester && <p className="text-xs text-[#E08A8A]">{formErrors.semester}</p>}
              </div>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="ex-subject" className="text-[#B5B0A6]">Subject</Label>
              <Input
                id="ex-subject"
                value={form.subject}
                onChange={(e) => setField("subject", e.target.value)}
                placeholder="Anatomy & Physiology"
                className="min-h-11 border-[#232323] text-[#F8F6F0] placeholder:text-[#6E6A63]"
                aria-invalid={!!formErrors.subject}
              />
              {formErrors.subject && <p className="text-xs text-[#E08A8A]">{formErrors.subject}</p>}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="ex-date" className="text-[#B5B0A6]">Exam date</Label>
                <Input
                  id="ex-date"
                  type="date"
                  value={form.examDate}
                  onChange={(e) => setField("examDate", e.target.value)}
                  className="min-h-11 border-[#232323] text-[#F8F6F0]"
                  aria-invalid={!!formErrors.examDate}
                />
                {formErrors.examDate && <p className="text-xs text-[#E08A8A]">{formErrors.examDate}</p>}
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="ex-time" className="text-[#B5B0A6]">Start time (PKT)</Label>
                <Input
                  id="ex-time"
                  type="time"
                  value={form.startTime}
                  onChange={(e) => setField("startTime", e.target.value)}
                  className="min-h-11 border-[#232323] text-[#F8F6F0]"
                  aria-invalid={!!formErrors.startTime}
                />
                {formErrors.startTime && <p className="text-xs text-[#E08A8A]">{formErrors.startTime}</p>}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="ex-duration" className="text-[#B5B0A6]">Duration (minutes)</Label>
                <Input
                  id="ex-duration"
                  type="number"
                  min={15}
                  max={480}
                  value={form.durationMin}
                  onChange={(e) => setField("durationMin", e.target.value)}
                  className="min-h-11 border-[#232323] text-[#F8F6F0]"
                  aria-invalid={!!formErrors.durationMin}
                />
                {formErrors.durationMin && <p className="text-xs text-[#E08A8A]">{formErrors.durationMin}</p>}
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="ex-marks" className="text-[#B5B0A6]">Total marks</Label>
                <Input
                  id="ex-marks"
                  type="number"
                  min={1}
                  max={1000}
                  value={form.totalMarks}
                  onChange={(e) => setField("totalMarks", e.target.value)}
                  className="min-h-11 border-[#232323] text-[#F8F6F0]"
                  aria-invalid={!!formErrors.totalMarks}
                />
                {formErrors.totalMarks && <p className="text-xs text-[#E08A8A]">{formErrors.totalMarks}</p>}
              </div>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="ex-venue" className="text-[#B5B0A6]">Venue (optional)</Label>
              <Input
                id="ex-venue"
                value={form.venue}
                onChange={(e) => setField("venue", e.target.value)}
                placeholder="Examination Hall A"
                className="min-h-11 border-[#232323] text-[#F8F6F0] placeholder:text-[#6E6A63]"
                aria-invalid={!!formErrors.venue}
              />
              {formErrors.venue && <p className="text-xs text-[#E08A8A]">{formErrors.venue}</p>}
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={saving}
              className="min-h-11 border-[#232323] bg-transparent text-[#B5B0A6] hover:bg-[#1C1C1C] hover:text-[#F8F6F0]"
            >
              Cancel
            </Button>
            <Button type="button" onClick={() => void submit()} disabled={saving} className="cms-gold-metallic min-h-11 font-semibold">
              {saving && <Loader2 className="size-4 animate-spin" aria-hidden />}
              {editing ? "Save changes" : "Schedule exam"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <AlertDialogContent className="border-[#232323] bg-[#121212] text-[#F8F6F0]">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this exam?</AlertDialogTitle>
            <AlertDialogDescription className="text-[#9A958C]">
              {deleteTarget?.subject} — {deleteTarget?.title} on{" "}
              {deleteTarget ? formatDate(deleteTarget.examDate) : ""}. This action cannot be
              undone and is recorded in the audit log.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-[#232323] bg-transparent text-[#B5B0A6] hover:bg-[#1C1C1C] hover:text-[#F8F6F0]">
              Keep exam
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                void confirmDelete();
              }}
              className="bg-[#B33030] text-[#F8F6F0] hover:bg-[#8F2626]"
            >
              {busyId === `del-${deleteTarget?.id}` ? <Loader2 className="size-4 animate-spin" aria-hidden /> : "Delete exam"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
