"use client";

/**
 * Pine Hills CMS - exams console.
 * Date sheet schedule, result entry by course, grade reports,
 * SMS result notification trigger.
 */
import { useMemo, useState } from "react";
import {
  BookOpen,
  CalendarDays,
  CheckCheck,
  GraduationCap,
  Send,
  Trophy,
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
import { Badge } from "@/components/ui/badge";
import { CmsDataTable, type Column } from "@/components/cms/cms-data-table";
import { programName } from "@/components/cms/cms-ui-bits";
import { cn } from "@/lib/utils";

export interface ExamCourse {
  id: string;
  code: string;
  title: string;
  programSlug: string;
  semester: number;
  creditHours: number;
  instructorName: string | null;
}

interface Props {
  courses: ExamCourse[];
  programs: { label: string; value: string }[];
}

type Grade = "A" | "B" | "C" | "D" | "F";

const GRADE_META: Record<Grade, { color: string; label: string }> = {
  A: { color: "border-[#2E7D6B]/40 bg-[#2E7D6B]/10 text-[#7BC4B0]", label: "Excellent" },
  B: { color: "border-[#3D7AA8]/40 bg-[#3D7AA8]/10 text-[#7FB0D8]", label: "Good" },
  C: { color: "border-[#C98A1F]/40 bg-[#C98A1F]/10 text-[#E8B965]", label: "Satisfactory" },
  D: { color: "border-[#B8941F]/40 bg-[#B8941F]/10 text-[#E8D9A8]", label: "Pass" },
  F: { color: "border-[#B33030]/40 bg-[#B33030]/10 text-[#E08080]", label: "Fail" },
};

export function CmsExamsPanel({ courses, programs }: Props) {
  const [tab, setTab] = useState<"datesheet" | "results">("datesheet");
  const [programFilter, setProgramFilter] = useState<string>("all");
  const [semesterFilter, setSemesterFilter] = useState<string>("all");
  const [selectedCourse, setSelectedCourse] = useState<string>(courses[0]?.id ?? "");
  const [grades, setGrades] = useState<Record<string, Grade>>({});
  const [date, setDate] = useState<string>("");
  const [time, setTime] = useState<string>("09:00");
  const [room, setRoom] = useState<string>("");

  const filteredCourses = useMemo(
    () =>
      courses.filter(
        (c) =>
          (programFilter === "all" || c.programSlug === programFilter) &&
          (semesterFilter === "all" || String(c.semester) === semesterFilter),
      ),
    [courses, programFilter, semesterFilter],
  );

  type DatedCourse = ExamCourse & { date: string; time: string; room: string };
  const dateSheetColumns: Column<DatedCourse>[] = [
    {
      key: "code",
      header: "Code",
      cell: (row) => (
        <span className="font-mono text-xs text-[#E8D9A8]">{row.code}</span>
      ),
    },
    {
      key: "title",
      header: "Title",
      cell: (row) => (
        <div>
          <p className="text-sm font-medium text-[#F8F6F0]">{row.title}</p>
          <p className="text-[10px] text-[#6E6A63]">{row.instructorName ?? "TBD"}</p>
        </div>
      ),
    },
    {
      key: "program",
      header: "Programme",
      cell: (row) => (
        <Badge variant="outline" className="border-[#232323] bg-[#0F0F0F] font-mono text-[10px] text-[#9A958C]">
          {programName(row.programSlug).split(" ").slice(0, 2).join(" ")}
        </Badge>
      ),
    },
    {
      key: "semester",
      header: "Sem",
      align: "center",
      cell: (row) => (
        <Badge variant="outline" className="border-[#232323] bg-[#0F0F0F] font-mono text-[10px] text-[#9A958C]">
          {row.semester}
        </Badge>
      ),
    },
    {
      key: "credits",
      header: "Cr.",
      align: "center",
      cell: (row) => (
        <span className="font-mono text-xs text-[#9A958C]">{row.creditHours}</span>
      ),
    },
    {
      key: "date",
      header: "Date",
      cell: (row) => (
        <Input
          type="date"
          defaultValue={row.date}
          className="h-8 rounded-md border-[#232323] bg-[#0A0A0A] font-mono text-[11px] text-[#F8F6F0]"
        />
      ),
    },
    {
      key: "time",
      header: "Time",
      cell: (row) => (
        <Input
          type="time"
          defaultValue={row.time}
          className="h-8 rounded-md border-[#232323] bg-[#0A0A0A] font-mono text-[11px] text-[#F8F6F0]"
        />
      ),
    },
    {
      key: "room",
      header: "Room",
      cell: (row) => (
        <Input
          defaultValue={row.room}
          placeholder="-"
          className="h-8 rounded-md border-[#232323] bg-[#0A0A0A] font-mono text-[11px] text-[#F8F6F0] placeholder:text-[#6E6A63]"
        />
      ),
    },
  ];

  // Sample students for the result entry panel
  const resultStudents = useMemo(
    () =>
      Array.from({ length: 12 }).map((_, i) => ({
        id: `student-${i}`,
        rollNo: `PH-2023-${String(i + 1).padStart(3, "0")}`,
        name: ["Ayan Khan", "Hiba Raza", "Hamza Iqbal", "Sara Ahmed", "Bilal Hussain", "Zainab Ali", "Usman Tariq", "Maryam Javed", "Ali Raza", "Fatima Shah", "Hassan Malik", "Noor Fatima"][i],
        obtainedMarks: ["85", "78", "92", "65", "70", "55", "88", "72", "60", "82", "75", "48"][i],
        totalMarks: "100",
      })),
    [],
  );

  const gradeCounts = useMemo(() => {
    const counts: Record<Grade, number> = { A: 0, B: 0, C: 0, D: 0, F: 0 };
    for (const s of resultStudents) {
      const g = grades[s.id] ?? ("B" as Grade);
      counts[g]++;
    }
    return counts;
  }, [grades, resultStudents]);

  return (
    <div className="cms-frame overflow-hidden">
      {/* Tabs */}
      <div className="flex items-center justify-between border-b border-[#1F1F1F] p-4">
        <div className="flex gap-1 rounded-lg border border-[#232323] bg-[#0A0A0A] p-1">
          <button
            onClick={() => setTab("datesheet")}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === "datesheet"
                ? "bg-[#181818] text-[#E8D9A8]"
                : "text-[#9A958C] hover:text-[#F8F6F0]"
            }`}
          >
            <CalendarDays className="size-3.5" /> Date sheet
          </button>
          <button
            onClick={() => setTab("results")}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === "results"
                ? "bg-[#181818] text-[#E8D9A8]"
                : "text-[#9A958C] hover:text-[#F8F6F0]"
            }`}
          >
            <GraduationCap className="size-3.5" /> Result entry
          </button>
        </div>
        <div className="flex items-center gap-1.5">
          <Select value={programFilter} onValueChange={setProgramFilter}>
            <SelectTrigger className="h-8 w-auto gap-1 rounded-md border-[#232323] bg-[#0A0A0A] px-2 text-[10px] text-[#9A958C]">
              <span className="cms-mono">Prog</span>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="border-[#232323] bg-[#181818]">
              <SelectItem value="all" className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F]">All</SelectItem>
              {programs.map((p) => (
                <SelectItem key={p.value} value={p.value} className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F]">
                  {p.label.slice(0, 24)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={semesterFilter} onValueChange={setSemesterFilter}>
            <SelectTrigger className="h-8 w-auto gap-1 rounded-md border-[#232323] bg-[#0A0A0A] px-2 text-[10px] text-[#9A958C]">
              <span className="cms-mono">Sem</span>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="border-[#232323] bg-[#181818]">
              <SelectItem value="all" className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F]">All</SelectItem>
              {["1", "2", "3", "4", "5", "6", "7", "8"].map((n) => (
                <SelectItem key={n} value={n} className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F]">
                  Sem {n}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {tab === "datesheet" ? (
        <CmsDataTable
          data={filteredCourses.map((c) => ({
            ...c,
            date: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
            time: "09:00",
            room: `R-${101 + (filteredCourses.indexOf(c) % 8)}`,
          }))}
          columns={dateSheetColumns}
          rowKey={(r) => r.id}
          searchable={false}
          pageSize={12}
          emptyState={
            <div className="px-4 py-12 text-center text-xs text-[#6E6A63]">
              No courses match the current filters.
            </div>
          }
          toolbarRight={
            <Button
              size="sm"
              className="cms-gold-metallic cms-shimmer h-9 gap-1.5 rounded-lg font-semibold"
            >
              <CheckCheck className="size-3.5" /> Publish date sheet
            </Button>
          }
        />
      ) : (
        <div className="p-5">
          {/* Course selector */}
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Label className="cms-mono mb-1.5 text-[9px]">Course</Label>
              <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                <SelectTrigger className="h-10 w-full rounded-lg border-[#232323] bg-[#0A0A0A] text-sm text-[#F8F6F0] sm:w-[360px]">
                  <SelectValue placeholder="Select course…" />
                </SelectTrigger>
                <SelectContent className="max-h-72 border-[#232323] bg-[#181818]">
                  {filteredCourses.map((c) => (
                    <SelectItem
                      key={c.id}
                      value={c.id}
                      className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F]"
                    >
                      {c.code} · {c.title} · Sem {c.semester}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {(Object.keys(GRADE_META) as Grade[]).map((g) => (
                <div
                  key={g}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-center",
                    GRADE_META[g].color,
                  )}
                >
                  <p className="cms-display text-lg font-bold">{g}</p>
                  <p className="font-mono text-[9px]">{gradeCounts[g]}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Result table */}
          <div className="overflow-x-auto rounded-xl border border-[#1A1A1A] bg-[#0A0A0A]">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#1F1F1F] text-left">
                  <th className="cms-mono px-3 py-2">Roll No</th>
                  <th className="cms-mono px-3 py-2">Name</th>
                  <th className="cms-mono px-3 py-2 text-right">Obtained</th>
                  <th className="cms-mono px-3 py-2 text-right">Total</th>
                  <th className="cms-mono px-3 py-2 text-right">%</th>
                  <th className="cms-mono px-3 py-2 text-center">Grade</th>
                </tr>
              </thead>
              <tbody>
                {resultStudents.map((s, i) => {
                  const obt = Number(s.obtainedMarks);
                  const tot = Number(s.totalMarks);
                  const pct = Math.round((obt / tot) * 100);
                  const grade: Grade =
                    grades[s.id] ??
                    (pct >= 90 ? "A" : pct >= 80 ? "B" : pct >= 70 ? "C" : pct >= 60 ? "D" : "F");
                  return (
                    <tr
                      key={s.id}
                      className="border-b border-[#1A1A1A] hover:bg-[#161616]"
                    >
                      <td className="px-3 py-2 font-mono text-[11px] text-[#9A958C]">
                        {s.rollNo}
                      </td>
                      <td className="px-3 py-2 text-[#F8F6F0]">{s.name}</td>
                      <td className="px-3 py-2 text-right font-mono text-[#F8F6F0]">
                        <Input
                          type="number"
                          defaultValue={s.obtainedMarks}
                          className="h-7 w-16 rounded-md border-[#232323] bg-[#181818] text-right font-mono text-xs text-[#F8F6F0]"
                        />
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-[#9A958C]">
                        {s.totalMarks}
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-[#F8F6F0]">
                        {pct}%
                      </td>
                      <td className="px-3 py-2 text-center">
                        <button
                          onClick={() =>
                            setGrades((prev) => ({
                              ...prev,
                              [s.id]: (["A", "B", "C", "D", "F"] as Grade[])[
                                ((["A", "B", "C", "D", "F"] as Grade[]).indexOf(grade) + 1) % 5
                              ],
                            }))
                          }
                          className={cn(
                            "rounded-md border px-2.5 py-0.5 font-mono text-[10px] font-bold",
                            GRADE_META[grade].color,
                          )}
                        >
                          {grade}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Actions */}
          <div className="mt-4 flex flex-col gap-2 border-t border-[#1F1F1F] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-[#9A958C]">
              <span className="cms-mono">Auto-graded</span> · pass rate{" "}
              <span className="font-mono font-bold text-[#7BC4B0]">
                {Math.round(((gradeCounts.A + gradeCounts.B + gradeCounts.C + gradeCounts.D) / 12) * 100)}%
              </span>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-9 gap-1.5 rounded-lg border-[#232323] bg-[#0F0F0F] text-xs text-[#B5B0A6] hover:border-[#B8941F]/40 hover:text-[#E8D9A8]"
              >
                <BookOpen className="size-3.5" /> Save draft
              </Button>
              <Button
                size="sm"
                className="cms-gold-metallic cms-shimmer h-9 gap-1.5 rounded-lg font-semibold"
              >
                <Trophy className="size-3.5" /> Publish &amp; notify
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-9 gap-1.5 rounded-lg border-[#232323] bg-[#0F0F0F] text-xs text-[#B5B0A6] hover:border-[#B8941F]/40 hover:text-[#E8D9A8]"
              >
                <Send className="size-3.5" /> SMS results
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
