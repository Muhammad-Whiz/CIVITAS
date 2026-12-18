"use client";

/**
 * /teacher/marks — assessment entry (client island).
 * Course → assessment (title + total marks) → per-student obtained marks
 * with live auto-grade preview → POST creates one DRAFT ExamRecord per
 * student. Existing DRAFT/VERIFIED/PUBLISHED entries render read-only.
 * Server contract: GET/POST /api/teacher/marks (403 for unassigned courses).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ClipboardPen,
  FileCheck2,
  Loader2,
  RefreshCw,
  Save,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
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
import { computeGrade } from "@/lib/grade";
import { cn } from "@/lib/utils";

type CourseItem = { id: string; code: string; title: string; semester: number };

type StudentRow = { studentId: string; rollNo: string; name: string; section: string };

type RecordRow = {
  id: string;
  studentId: string | null;
  studentName: string | null;
  rollNo: string | null;
  title: string;
  subject: string;
  totalMarks: number;
  obtainedMarks: number;
  grade: string;
  status: string;
  examDate: string;
  remarks: string | null;
  createdAt: string;
};

const STATUS_STYLES: Record<string, string> = {
  DRAFT: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  VERIFIED: "border-sky-500/40 bg-sky-500/10 text-sky-300",
  PUBLISHED: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  REJECTED: "border-red-500/40 bg-red-500/10 text-red-300",
};

const GRADE_STYLES: Record<string, string> = {
  "A+": "text-emerald-300",
  A: "text-emerald-300",
  B: "text-sky-300",
  C: "text-amber-300",
  D: "text-orange-300",
  F: "text-red-300",
};

type RowState = { obtained: string; remarks: string };

export function MarksClient({ initialCourseId }: { initialCourseId: string | null }) {
  const { toast } = useToast();
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [courseId, setCourseId] = useState<string>(initialCourseId ?? "");
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [records, setRecords] = useState<RecordRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [totalMarks, setTotalMarks] = useState("");
  const [rows, setRows] = useState<Record<string, RowState>>({});
  const requestSeq = useRef(0);

  /* ---------- Load course list ---------- */
  useEffect(() => {
    let alive = true;
    (async () => {
      setCoursesLoading(true);
      try {
        const res = await fetch("/api/teacher/courses", { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!alive) return;
        setCourses(data.courses ?? []);
        if (!initialCourseId && data.courses?.length > 0) setCourseId(data.courses[0].id);
        if (initialCourseId && !data.courses?.some((c: CourseItem) => c.id === initialCourseId)) {
          setCourseId("");
        }
      } catch (e) {
        if (alive) setError("Could not load your courses. Please refresh the page.");
        console.error("[teacher/marks] courses fetch failed", e);
      } finally {
        if (alive) setCoursesLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [initialCourseId]);

  /* ---------- Load students + my existing records ---------- */
  const loadCourseData = useCallback(async () => {
    if (!courseId) return;
    const seq = ++requestSeq.current;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/teacher/marks?courseId=${encodeURIComponent(courseId)}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        if (res.status === 403) throw new Error(body.error ?? "You are not assigned to this course.");
        throw new Error(body.error ?? "Could not load marks data.");
      }
      const data = await res.json();
      if (seq !== requestSeq.current) return;
      setStudents(data.students ?? []);
      setRecords(data.records ?? []);
      const next: Record<string, RowState> = {};
      for (const s of data.students as StudentRow[]) next[s.studentId] = { obtained: "", remarks: "" };
      setRows(next);
    } catch (e) {
      if (seq !== requestSeq.current) return;
      setStudents([]);
      setRecords([]);
      setError(e instanceof Error ? e.message : "Could not load marks data.");
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    void loadCourseData();
  }, [loadCourseData]);

  const selectedCourse = courses.find((c) => c.id === courseId) ?? null;
  const totalNum = Number(totalMarks);

  const formValid = useMemo(() => {
    if (title.trim().length < 2) return false;
    if (!Number.isFinite(totalNum) || totalNum <= 0) return false;
    const filled = Object.values(rows).filter((r) => r.obtained.trim() !== "");
    if (filled.length === 0) return false;
    return filled.every((r) => {
      const v = Number(r.obtained);
      return Number.isFinite(v) && v >= 0 && v <= totalNum;
    });
  }, [title, totalNum, rows]);

  const filledCount = Object.values(rows).filter((r) => r.obtained.trim() !== "").length;

  const setRow = (studentId: string, patch: Partial<RowState>) =>
    setRows((prev) => ({ ...prev, [studentId]: { ...prev[studentId], ...patch } }));

  const submit = async () => {
    if (!courseId || !formValid) return;
    setSaving(true);
    try {
      const entries = students
        .filter((s) => rows[s.studentId]?.obtained.trim() !== "")
        .map((s) => ({
          studentId: s.studentId,
          obtainedMarks: Number(rows[s.studentId].obtained),
          remarks: rows[s.studentId]?.remarks.trim() ? rows[s.studentId].remarks.trim() : undefined,
        }));
      const res = await fetch("/api/teacher/marks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, title: title.trim(), totalMarks: totalNum, entries }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? "Could not save marks entries.");
      toast({
        title: "Marks saved as DRAFT",
        description: `${body.created ?? entries.length} ExamRecord row(s) created — awaiting Exam Controller verification.`,
      });
      setTitle("");
      setTotalMarks("");
      const reset: Record<string, RowState> = {};
      for (const key of Object.keys(rows)) reset[key] = { obtained: "", remarks: "" };
      setRows(reset);
      await loadCourseData();
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Save failed",
        description: e instanceof Error ? e.message : "Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1.5">
        <p className="cms-eyebrow">Teacher Portal · Assessment Entry</p>
        <h1 className="cms-display-tight text-2xl text-[#F8F6F0] sm:text-3xl">Marks</h1>
        <p className="text-[13px] text-[#9A958C]">
          Entries are saved as DRAFT — the Exam Controller verifies and publishes. Grades follow
          A+ ≥90 · A ≥80 · B ≥70 · C ≥60 · D ≥50 · F.
        </p>
      </header>

      <div className="cms-frame grid grid-cols-1 gap-4 p-4 sm:grid-cols-[1fr_auto] sm:items-end sm:p-5">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="marks-course" className="cms-mono text-[9px]">
            Course
          </Label>
          <Select value={courseId} onValueChange={setCourseId} disabled={coursesLoading || courses.length === 0}>
            <SelectTrigger id="marks-course" className="w-full border-[#232323] text-[13px]">
              <SelectValue placeholder={coursesLoading ? "Loading courses…" : "Select a course"} />
            </SelectTrigger>
            <SelectContent className="border-[#232323] bg-[#141414] text-[#F8F6F0]">
              {courses.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.code} — {c.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Reload marks data"
          onClick={() => void loadCourseData()}
          disabled={loading || !courseId}
          className="border-[#232323] text-[#9A958C] hover:text-[#F8F6F0]"
        >
          {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <RefreshCw className="size-4" aria-hidden />}
        </Button>
      </div>

      {error ? (
        <div role="alert" className="flex items-center gap-2 rounded-xl border border-[#B33030]/50 bg-[#B33030]/10 p-4 text-[13px] text-[#E8B4B4]">
          <AlertTriangle className="size-4 shrink-0 text-[#B33030]" aria-hidden />
          {error}
        </div>
      ) : null}

      {/* ---------- Entry form ---------- */}
      {selectedCourse ? (
        <section aria-label={`Marks entry for ${selectedCourse.title}`} className="flex flex-col gap-4">
          <div className="cms-frame flex flex-col gap-4 p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="cms-mono text-[9px] text-[#B8941F]">{selectedCourse.code}</span>
              <span className="text-[13px] font-medium text-[#F8F6F0]">{selectedCourse.title}</span>
              <span className="rounded-full border border-[#232323] px-2 py-0.5 text-[10px] text-[#9A958C]">
                {students.length} enrolled · {filledCount} filled
              </span>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="assessment-title" className="cms-mono text-[9px]">
                  Assessment title
                </Label>
                <Input
                  id="assessment-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Quiz 2 — Cardiovascular System"
                  maxLength={120}
                  className="border-[#232323] text-[13px] text-[#F8F6F0]"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="total-marks" className="cms-mono text-[9px]">
                  Total marks
                </Label>
                <Input
                  id="total-marks"
                  type="number"
                  min={1}
                  max={1000}
                  value={totalMarks}
                  onChange={(e) => setTotalMarks(e.target.value)}
                  placeholder="e.g. 20"
                  className="border-[#232323] text-[13px] text-[#F8F6F0]"
                />
              </div>
            </div>

            <div className="cms-frame max-h-96 overflow-y-auto teacher-scroll">
              {loading ? (
                <div className="space-y-3 p-4">
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-3">
                      <Skeleton className="h-8 w-8 rounded-lg bg-[#1C1C1C]" />
                      <Skeleton className="h-3.5 w-40 bg-[#1C1C1C]" />
                      <Skeleton className="ml-auto h-8 w-28 bg-[#1C1C1C]" />
                    </div>
                  ))}
                </div>
              ) : students.length === 0 ? (
                <div className="flex flex-col items-center gap-2 p-8 text-center">
                  <ClipboardPen className="size-7 text-[#6E6A63]" aria-hidden />
                  <p className="text-[13px] font-medium text-[#F8F6F0]">No enrolled students</p>
                  <p className="max-w-xs text-[12px] text-[#6E6A63]">
                    Enrolments appear here once students are added to this course.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[#1F1F1F]">
                  {students.map((s) => {
                    const row = rows[s.studentId] ?? { obtained: "", remarks: "" };
                    const v = Number(row.obtained);
                    const preview =
                      row.obtained.trim() !== "" && Number.isFinite(v) && totalNum > 0
                        ? computeGrade(Math.min(v, totalNum), totalNum)
                        : null;
                    const invalid =
                      row.obtained.trim() !== "" &&
                      (!Number.isFinite(v) || v < 0 || (totalNum > 0 && v > totalNum));
                    return (
                      <li key={s.studentId} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:gap-4 sm:p-3.5">
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#232323] bg-[#141414] text-[10px] font-semibold text-[#B5B0A6]">
                            {s.rollNo.slice(-3)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-medium text-[#F8F6F0]">{s.name}</p>
                            <p className="cms-mono text-[8px] text-[#6E6A63]">{s.rollNo}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            min={0}
                            max={totalMarks || undefined}
                            value={row.obtained}
                            onChange={(e) => setRow(s.studentId, { obtained: e.target.value })}
                            placeholder="Obtained"
                            aria-label={`Obtained marks for ${s.name}`}
                            className={cn(
                              "h-9 w-24 border-[#232323] text-[13px] text-[#F8F6F0]",
                              invalid && "border-[#B33030] focus-visible:ring-[#B33030]",
                            )}
                          />
                          <Input
                            value={row.remarks}
                            onChange={(e) => setRow(s.studentId, { remarks: e.target.value })}
                            placeholder="Remarks (optional)"
                            aria-label={`Remarks for ${s.name}`}
                            className="h-9 w-40 border-[#232323] text-[12px] text-[#F8F6F0] sm:w-48"
                          />
                          <span
                            aria-live="polite"
                            className={cn(
                              "flex h-9 w-11 shrink-0 items-center justify-center rounded-lg border border-[#232323] bg-[#141414] text-[13px] font-bold",
                              preview ? GRADE_STYLES[preview] ?? "text-[#F8F6F0]" : "text-[#3D3D3D]",
                            )}
                          >
                            {preview ?? "—"}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                onClick={() => void submit()}
                disabled={saving || !formValid}
                className="cms-gold-metallic text-[12px] font-semibold"
              >
                {saving ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : <Save className="size-3.5" aria-hidden />}
                Submit as DRAFT ({filledCount})
              </Button>
              <span className="inline-flex items-center gap-1.5 text-[10px] text-[#6E6A63]">
                <Sparkles className="size-3 text-[#B8941F]" aria-hidden />
                Grades are auto-calculated; verify obtained marks before submitting.
              </span>
            </div>
          </div>
        </section>
      ) : null}

      {/* ---------- Existing entries (read-only) ---------- */}
      <section aria-labelledby="existing-marks-heading" className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 id="existing-marks-heading" className="cms-display text-lg text-[#F8F6F0]">
            My entries for this course
          </h2>
          <span className="cms-mono text-[9px] text-[#6E6A63]">Read-only · status set by Exam Controller</span>
        </div>
        <div className="cms-frame max-h-96 overflow-y-auto teacher-scroll">
          {loading ? (
            <div className="space-y-2 p-4">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-10 w-full bg-[#1C1C1C]" />
              ))}
            </div>
          ) : records.length === 0 ? (
            <div className="flex flex-col items-center gap-2 p-8 text-center">
              <FileCheck2 className="size-7 text-[#6E6A63]" aria-hidden />
              <p className="text-[13px] font-medium text-[#F8F6F0]">No entries yet</p>
              <p className="max-w-xs text-[12px] text-[#6E6A63]">
                Submit an assessment above — rows land here with DRAFT status until verified.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-[#1F1F1F] hover:bg-transparent">
                  <TableHead className="h-10 text-[10px] uppercase tracking-wider text-[#6E6A63]">Student</TableHead>
                  <TableHead className="h-10 text-[10px] uppercase tracking-wider text-[#6E6A63]">Assessment</TableHead>
                  <TableHead className="h-10 text-right text-[10px] uppercase tracking-wider text-[#6E6A63]">Score</TableHead>
                  <TableHead className="h-10 text-center text-[10px] uppercase tracking-wider text-[#6E6A63]">Grade</TableHead>
                  <TableHead className="h-10 text-center text-[10px] uppercase tracking-wider text-[#6E6A63]">Status</TableHead>
                  <TableHead className="h-10 text-right text-[10px] uppercase tracking-wider text-[#6E6A63]">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((r) => (
                  <TableRow key={r.id} className="border-[#1F1F1F]">
                    <TableCell className="py-2.5 text-[12.5px] text-[#F8F6F0]">
                      <span className="block truncate">{r.studentName ?? "—"}</span>
                      <span className="cms-mono text-[8px] text-[#6E6A63]">{r.rollNo ?? ""}</span>
                    </TableCell>
                    <TableCell className="py-2.5 text-[12.5px] text-[#B5B0A6]">
                      <span className="block max-w-52 truncate">{r.title}</span>
                    </TableCell>
                    <TableCell className="py-2.5 text-right text-[12.5px] text-[#B5B0A6]">
                      {r.obtainedMarks} / {r.totalMarks}
                    </TableCell>
                    <TableCell className="py-2.5 text-center">
                      <span className={cn("text-[13px] font-bold", GRADE_STYLES[r.grade] ?? "text-[#F8F6F0]")}>
                        {r.grade}
                      </span>
                    </TableCell>
                    <TableCell className="py-2.5 text-center">
                      <span
                        className={cn(
                          "inline-block rounded-full border px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wider",
                          STATUS_STYLES[r.status] ?? "border-[#232323] text-[#9A958C]",
                        )}
                      >
                        {r.status}
                      </span>
                    </TableCell>
                    <TableCell className="py-2.5 text-right text-[11px] text-[#6E6A63]">
                      {new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(new Date(r.createdAt))}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </section>
    </div>
  );
}
