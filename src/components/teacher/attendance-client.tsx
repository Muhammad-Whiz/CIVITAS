"use client";

/**
 * /teacher/attendance — daily register (client island).
 * Course → PKT date → enrolled students with PRESENT/ABSENT/LATE/LEAVE/EXCUSED
 * radios (default PRESENT, previously-marked statuses restored) → bulk save.
 * Server contract: GET/POST /api/teacher/attendance (403 for unassigned courses).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CalendarCheck2,
  CalendarDays,
  CheckCheck,
  Loader2,
  RefreshCw,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

type CourseItem = {
  id: string;
  code: string;
  title: string;
  semester: number;
  activeEnrollments: number;
};

type StudentRow = {
  studentId: string;
  rollNo: string;
  name: string;
  section: string;
  semester: number;
  existing: { status: string; note: string | null; updatedAt: string } | null;
};

type StatusOption = { value: string; label: string; dot: string; activeText: string };

const STATUSES: StatusOption[] = [
  { value: "PRESENT", label: "P", dot: "bg-emerald-400", activeText: "text-emerald-300" },
  { value: "ABSENT", label: "A", dot: "bg-red-400", activeText: "text-red-300" },
  { value: "LATE", label: "L", dot: "bg-amber-400", activeText: "text-amber-300" },
  { value: "LEAVE", label: "LV", dot: "bg-sky-400", activeText: "text-sky-300" },
  { value: "EXCUSED", label: "EX", dot: "bg-stone-400", activeText: "text-stone-300" },
];

type EntryState = { status: string; note: string };

export function AttendanceClient({ initialCourseId }: { initialCourseId: string | null }) {
  const { toast } = useToast();
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [courseId, setCourseId] = useState<string>(initialCourseId ?? "");
  const [date, setDate] = useState<string>("");
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [entries, setEntries] = useState<Record<string, EntryState>>({});
  const [loadingRegister, setLoadingRegister] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestSeq = useRef(0);

  /* ---------- Load course list (+ server-provided PKT today) ---------- */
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
        setDate(data.today ?? new Date().toISOString().slice(0, 10));
        if (!initialCourseId && data.courses?.length > 0) setCourseId(data.courses[0].id);
        if (initialCourseId && !data.courses?.some((c: CourseItem) => c.id === initialCourseId)) {
          setCourseId("");
        }
      } catch (e) {
        if (alive) setError("Could not load your courses. Please refresh the page.");
        console.error("[teacher/attendance] courses fetch failed", e);
      } finally {
        if (alive) setCoursesLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [initialCourseId]);

  /* ---------- Load register when course/date changes ---------- */
  const loadRegister = useCallback(async () => {
    if (!courseId || !date) return;
    const seq = ++requestSeq.current;
    setLoadingRegister(true);
    setError(null);
    try {
      const res = await fetch(`/api/teacher/attendance?courseId=${encodeURIComponent(courseId)}&date=${encodeURIComponent(date)}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        if (res.status === 403) throw new Error(body.error ?? "You are not assigned to this course.");
        throw new Error(body.error ?? "Could not load the register.");
      }
      const data = await res.json();
      if (seq !== requestSeq.current) return;
      setStudents(data.students ?? []);
      const next: Record<string, EntryState> = {};
      for (const s of data.students as StudentRow[]) {
        next[s.studentId] = { status: s.existing?.status ?? "PRESENT", note: s.existing?.note ?? "" };
      }
      setEntries(next);
    } catch (e) {
      if (seq !== requestSeq.current) return;
      setStudents([]);
      setEntries({});
      setError(e instanceof Error ? e.message : "Could not load the register.");
    } finally {
      if (seq === requestSeq.current) setLoadingRegister(false);
    }
  }, [courseId, date]);

  useEffect(() => {
    void loadRegister();
  }, [loadRegister]);

  const selectedCourse = courses.find((c) => c.id === courseId) ?? null;

  const summary = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of Object.values(entries)) counts[s.status] = (counts[s.status] ?? 0) + 1;
    return counts;
  }, [entries]);

  const previouslyMarked = students.filter((s) => s.existing).length;

  const setEntry = (studentId: string, patch: Partial<EntryState>) => {
    setEntries((prev) => ({ ...prev, [studentId]: { ...prev[studentId], ...patch } }));
  };

  const markAll = (status: string) => {
    setEntries((prev) => {
      const next: Record<string, EntryState> = {};
      for (const key of Object.keys(prev)) next[key] = { ...prev[key], status };
      return next;
    });
  };

  const save = async () => {
    if (!courseId || !date || students.length === 0) return;
    setSaving(true);
    try {
      const res = await fetch("/api/teacher/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          date,
          entries: students.map((s) => ({
            studentId: s.studentId,
            status: entries[s.studentId]?.status ?? "PRESENT",
            note: entries[s.studentId]?.note?.trim() ? entries[s.studentId].note.trim() : undefined,
          })),
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? "Could not save the register.");
      toast({
        title: "Register saved",
        description: `${body.saved ?? students.length} entr${(body.saved ?? students.length) === 1 ? "y" : "ies"} recorded for ${date}.`,
      });
      await loadRegister(); // re-sync persisted statuses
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
      {/* ---------- Header + controls ---------- */}
      <header className="flex flex-col gap-1.5">
        <p className="cms-eyebrow">Teacher Portal · Class Register</p>
        <h1 className="cms-display-tight text-2xl text-[#F8F6F0] sm:text-3xl">Attendance</h1>
        <p className="text-[13px] text-[#9A958C]">
          Daily roll marking per course. Dates follow the Asia/Karachi academic day.
        </p>
      </header>

      <div className="cms-frame grid grid-cols-1 gap-4 p-4 sm:grid-cols-[1fr_180px_auto] sm:items-end sm:p-5">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="course-select" className="cms-mono text-[9px]">
            Course
          </Label>
          <Select value={courseId} onValueChange={setCourseId} disabled={coursesLoading || courses.length === 0}>
            <SelectTrigger id="course-select" className="w-full border-[#232323] text-[13px]">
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
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="register-date" className="cms-mono text-[9px]">
            Date (PKT)
          </Label>
          <Input
            id="register-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="border-[#232323] text-[13px] text-[#F8F6F0]"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Reload register"
            onClick={() => void loadRegister()}
            disabled={loadingRegister || !courseId}
            className="border-[#232323] text-[#9A958C] hover:text-[#F8F6F0]"
          >
            {loadingRegister ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <RefreshCw className="size-4" aria-hidden />}
          </Button>
        </div>
      </div>

      {error ? (
        <div role="alert" className="flex items-center gap-2 rounded-xl border border-[#B33030]/50 bg-[#B33030]/10 p-4 text-[13px] text-[#E8B4B4]">
          <AlertTriangle className="size-4 shrink-0 text-[#B33030]" aria-hidden />
          {error}
        </div>
      ) : null}

      {/* ---------- Register ---------- */}
      {selectedCourse ? (
        <section aria-label={`Attendance register for ${selectedCourse.title}`} className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="cms-mono text-[9px] text-[#B8941F]">{selectedCourse.code}</span>
            <span className="text-[13px] font-medium text-[#F8F6F0]">{selectedCourse.title}</span>
            <span className="rounded-full border border-[#232323] px-2 py-0.5 text-[10px] text-[#9A958C]">
              {students.length} enrolled
            </span>
            {previouslyMarked > 0 ? (
              <span className="rounded-full border border-[#B8941F]/30 bg-[#B8941F]/10 px-2 py-0.5 text-[10px] text-[#E8D9A8]">
                {previouslyMarked} previously marked
              </span>
            ) : null}
            <div className="ml-auto flex flex-wrap items-center gap-1.5">
              {STATUSES.map((s) =>
                summary[s.value] ? (
                  <span key={s.value} className="inline-flex items-center gap-1 rounded-full border border-[#232323] px-2 py-0.5 text-[10px] text-[#9A958C]">
                    <span className={cn("h-1.5 w-1.5 rounded-full", s.dot)} aria-hidden />
                    {s.value} {summary[s.value]}
                  </span>
                ) : null,
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => markAll("PRESENT")}
              disabled={students.length === 0 || saving}
              className="border-[#232323] text-[11px] text-[#9A958C] hover:text-[#F8F6F0]"
            >
              <CheckCheck className="size-3.5" aria-hidden /> Mark all present
            </Button>
            <Button
              type="button"
              onClick={() => void save()}
              disabled={saving || students.length === 0}
              className="cms-gold-metallic text-[11px] font-semibold"
            >
              {saving ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : <Save className="size-3.5" aria-hidden />}
              Save register
            </Button>
            <span className="text-[10px] text-[#6E6A63]">Saving overwrites earlier marks for {date}.</span>
          </div>

          <div className="cms-frame max-h-96 overflow-y-auto teacher-scroll">
            {loadingRegister ? (
              <div className="space-y-3 p-4">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="h-9 w-9 rounded-lg bg-[#1C1C1C]" />
                    <div className="flex-1 space-y-1.5">
                      <Skeleton className="h-3.5 w-44 bg-[#1C1C1C]" />
                      <Skeleton className="h-3 w-24 bg-[#1C1C1C]" />
                    </div>
                    <Skeleton className="h-8 w-64 bg-[#1C1C1C]" />
                  </div>
                ))}
              </div>
            ) : students.length === 0 ? (
              <div className="flex flex-col items-center gap-2 p-8 text-center">
                <CalendarDays className="size-7 text-[#6E6A63]" aria-hidden />
                <p className="text-[13px] font-medium text-[#F8F6F0]">No enrolled students</p>
                <p className="max-w-xs text-[12px] text-[#6E6A63]">
                  This register is empty — enrolments appear once students are added to the course.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#1F1F1F]">
                {students.map((s) => {
                  const entry = entries[s.studentId] ?? { status: "PRESENT", note: "" };
                  return (
                    <li key={s.studentId} className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:gap-4 sm:p-3.5">
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-[#232323] bg-[#141414] text-[10px] font-semibold text-[#B5B0A6]">
                          {s.rollNo.slice(-3)}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium text-[#F8F6F0]">{s.name}</p>
                          <p className="cms-mono text-[8px] text-[#6E6A63]">
                            {s.rollNo} · Sec {s.section}
                            {s.existing ? ` · saved ${s.existing.status}` : ""}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1.5 sm:w-auto">
                        <RadioGroup
                          value={entry.status}
                          onValueChange={(v) => setEntry(s.studentId, { status: v })}
                          className="flex flex-wrap items-center gap-1.5"
                          aria-label={`Attendance status for ${s.name}`}
                        >
                          {STATUSES.map((opt) => {
                            const active = entry.status === opt.value;
                            return (
                              <Label
                                key={opt.value}
                                htmlFor={`st-${s.studentId}-${opt.value}`}
                                className={cn(
                                  "flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-medium transition-all",
                                  active
                                    ? `border-[#B8941F]/50 bg-[#B8941F]/10 ${opt.activeText}`
                                    : "border-[#232323] text-[#6E6A63] hover:border-[#3D3D3D] hover:text-[#9A958C]",
                                )}
                              >
                                <RadioGroupItem value={opt.value} id={`st-${s.studentId}-${opt.value}`} className="peer sr-only" />
                                <span className={cn("h-1.5 w-1.5 rounded-full", opt.dot)} aria-hidden />
                                {opt.label}
                                <span className="sr-only">{opt.value}</span>
                              </Label>
                            );
                          })}
                        </RadioGroup>
                      </div>
                      <Input
                        value={entry.note}
                        onChange={(e) => setEntry(s.studentId, { note: e.target.value })}
                        placeholder="Note (optional)"
                        aria-label={`Note for ${s.name}`}
                        className="h-8 w-full border-[#232323] text-[12px] text-[#F8F6F0] sm:w-44"
                      />
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      ) : !coursesLoading ? (
        <div className="cms-frame flex flex-col items-center gap-2 p-8 text-center">
          <CalendarCheck2 className="size-8 text-[#6E6A63]" aria-hidden />
          <p className="text-[13px] font-medium text-[#F8F6F0]">
            {courses.length === 0 ? "No assigned courses" : "Select a course"}
          </p>
          <p className="max-w-sm text-[12px] text-[#6E6A63]">
            {courses.length === 0
              ? "You have no course assignments yet — contact the academic admin office."
              : "Choose one of your assigned courses to open its daily register."}
          </p>
        </div>
      ) : null}
    </div>
  );
}
