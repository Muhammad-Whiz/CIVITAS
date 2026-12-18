"use client";

/**
 * Pine Hills CMS - attendance console.
 * Biometric scanner UI mockup, class-wise roll-call marking, monthly
 * summary, low-attendance alerts, and SMS trigger for absentees.
 *
 * NOTE: This is a UI panel. Real biometric integration and SMS sending
 * require gateway/device SDK integration (configured in Settings).
 */
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCheck,
  Cpu,
  Fingerprint,
  ScanLine,
  Send,
  Users,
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  AttendancePieChart,
} from "@/components/cms/cms-charts";
import { initialsOf } from "@/components/cms/cms-ui-bits";
import { cn } from "@/lib/utils";

export interface AttendanceStudent {
  id: string;
  rollNo: string;
  fullName: string;
  programSlug: string;
  programName: string;
  semester: number;
  section: string;
  phone: string | null;
}

interface Props {
  students: AttendanceStudent[];
  programs: { label: string; value: string }[];
}

type AttendanceStatus = "present" | "absent" | "late" | null;

export function CmsAttendancePanel({ students, programs }: Props) {
  const [program, setProgram] = useState<string>(students[0]?.programSlug ?? programs[0]?.value ?? "");
  const [section, setSection] = useState<string>("A");
  const [search, setSearch] = useState("");
  const [marks, setMarks] = useState<Record<string, AttendanceStatus>>({});
  const [scanning, setScanning] = useState(false);

  const classStudents = useMemo(() => {
    return students.filter(
      (s) =>
        s.programSlug === program &&
        s.section === section &&
        (search === "" ||
          s.fullName.toLowerCase().includes(search.toLowerCase()) ||
          s.rollNo.toLowerCase().includes(search.toLowerCase())),
    );
  }, [students, program, section, search]);

  const summary = useMemo(() => {
    let present = 0, absent = 0, late = 0, unmarked = 0;
    for (const s of classStudents) {
      const m = marks[s.id];
      if (m === "present") present++;
      else if (m === "absent") absent++;
      else if (m === "late") late++;
      else unmarked++;
    }
    const total = classStudents.length || 1;
    return {
      present: Math.round((present / total) * 100),
      absent: Math.round((absent / total) * 100),
      late: Math.round((late / total) * 100),
      unmarked: Math.round((unmarked / total) * 100),
      presentCount: present,
      absentCount: absent,
      lateCount: late,
      unmarkedCount: unmarked,
      total: classStudents.length,
    };
  }, [classStudents, marks]);

  const lowAttendanceStudents = useMemo(() => {
    // Simulated low-attendance list - top 5 students by random attendance rate
    return students.slice(0, 5).map((s, i) => ({
      ...s,
      rate: 60 - i * 4,
    }));
  }, [students]);

  function setAll(status: AttendanceStatus) {
    const next: Record<string, AttendanceStatus> = {};
    for (const s of classStudents) next[s.id] = status;
    setMarks(next);
  }

  function simulateScan() {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      // Mark a random student present
      if (classStudents.length > 0) {
        const idx = Math.floor(Math.random() * classStudents.length);
        const student = classStudents[idx];
        setMarks((prev) => ({ ...prev, [student.id]: "present" }));
      }
    }, 2200);
  }

  return (
    <div className="space-y-6">
      {/* Top - biometric scanner + summary */}
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr_1fr]">
        {/* Biometric scanner */}
        <div className="cms-frame relative overflow-hidden p-5">
          <div className="cms-gold-line-top" />
          <div className="flex items-center gap-2 pb-4">
            <Fingerprint className="size-4 text-[#B8941F]" />
            <h3 className="cms-display text-sm font-semibold text-[#F8F6F0]">
              Biometric scanner
            </h3>
            <Badge
              variant="outline"
              className="ml-auto border-[#232323] bg-[#0F0F0F] font-mono text-[9px] text-[#9A958C]"
            >
              <Cpu className="mr-1 size-2.5" /> Device #1
            </Badge>
          </div>

          {/* Scanner visualization */}
          <div className="relative aspect-[5/4] overflow-hidden rounded-xl border border-[#232323] bg-[#0A0A0A]">
            <div className="cms-scanner-grid pointer-events-none absolute inset-0 opacity-60" />
            <div className="cms-grain pointer-events-none absolute inset-0" />

            {/* Center fingerprint */}
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <div
                className={cn(
                  "relative flex size-20 items-center justify-center rounded-full border transition-all",
                  scanning
                    ? "border-[#B8941F] bg-[#B8941F]/10"
                    : "border-[#232323] bg-[#181818]",
                )}
              >
                <Fingerprint
                  className={cn(
                    "size-9 transition-all",
                    scanning ? "text-[#B8941F]" : "text-[#9A958C]",
                  )}
                />
                {scanning ? (
                  <>
                    <div className="absolute inset-0 animate-ping rounded-full border border-[#B8941F]/30" />
                    <div
                      className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#B8941F] to-transparent"
                      style={{
                        animation: "cms-scan-line 1.8s ease-in-out infinite",
                      }}
                    />
                  </>
                ) : null}
              </div>
              <p className="cms-mono text-[9px]">
                {scanning ? "Scanning…" : "Place finger to clock in"}
              </p>
            </div>

            {/* Corners */}
            <div className="pointer-events-none absolute left-3 top-3 size-4 border-l border-t border-[#B8941F]/40" />
            <div className="pointer-events-none absolute right-3 top-3 size-4 border-r border-t border-[#B8941F]/40" />
            <div className="pointer-events-none absolute bottom-3 left-3 size-4 border-b border-l border-[#B8941F]/40" />
            <div className="pointer-events-none absolute bottom-3 right-3 size-4 border-b border-r border-[#B8941F]/40" />
          </div>

          <Button
            onClick={simulateScan}
            disabled={scanning}
            className="cms-gold-metallic cms-shimmer mt-3 h-10 w-full gap-1.5 rounded-lg text-xs font-semibold"
          >
            {scanning ? (
              <>
                <ScanLine className="size-3.5 animate-pulse" /> Scanning…
              </>
            ) : (
              <>
                <Fingerprint className="size-3.5" /> Simulate scan
              </>
            )}
          </Button>
          <p className="mt-2 text-[10px] leading-relaxed text-[#6E6A63]">
            Demo: simulates a successful fingerprint scan and marks a
            random student present. Real device requires SDK + enrolment.
          </p>
        </div>

        {/* Class roll-call picker */}
        <div className="cms-frame p-5 lg:col-span-2">
          <div className="flex items-center gap-2 pb-4">
            <Users className="size-4 text-[#B8941F]" />
            <h3 className="cms-display text-sm font-semibold text-[#F8F6F0]">
              Mark class attendance
            </h3>
            <div className="ml-auto flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAll("present")}
                className="h-8 gap-1 rounded-lg border-[#232323] bg-[#0F0F0F] text-[10px] text-[#7BC4B0] hover:border-[#2E7D6B]/40"
              >
                <CheckCheck className="size-3" /> All present
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAll(null)}
                className="h-8 gap-1 rounded-lg border-[#232323] bg-[#0F0F0F] text-[10px] text-[#9A958C] hover:border-[#B8941F]/40"
              >
                Clear
              </Button>
            </div>
          </div>

          {/* Filters */}
          <div className="grid gap-2 sm:grid-cols-3">
            <div>
              <Label className="cms-mono mb-1 text-[9px]">Programme</Label>
              <Select value={program} onValueChange={setProgram}>
                <SelectTrigger className="h-9 rounded-lg border-[#232323] bg-[#0A0A0A] text-xs text-[#F8F6F0]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-[#232323] bg-[#181818]">
                  {programs.map((p) => (
                    <SelectItem key={p.value} value={p.value} className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F]">
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="cms-mono mb-1 text-[9px]">Section</Label>
              <Select value={section} onValueChange={setSection}>
                <SelectTrigger className="h-9 rounded-lg border-[#232323] bg-[#0A0A0A] text-xs text-[#F8F6F0]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-[#232323] bg-[#181818]">
                  {["A", "B", "C"].map((sec) => (
                    <SelectItem key={sec} value={sec} className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F]">
                      Section {sec}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="cms-mono mb-1 text-[9px]">Search</Label>
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name or roll no…"
                className="h-9 rounded-lg border-[#232323] bg-[#0A0A0A] text-xs text-[#F8F6F0] placeholder:text-[#6E6A63]"
              />
            </div>
          </div>

          {/* Student list */}
          <div className="mt-3 max-h-80 space-y-1 overflow-y-auto rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] p-2">
            {classStudents.length === 0 ? (
              <div className="px-3 py-8 text-center text-xs text-[#6E6A63]">
                No students in this class.
              </div>
            ) : (
              classStudents.map((s) => {
                const m = marks[s.id] ?? null;
                return (
                  <div
                    key={s.id}
                    className="flex items-center gap-2 rounded-lg p-2 transition-colors hover:bg-[#181818]"
                  >
                    <Avatar className="size-7 rounded-md border border-[#232323] bg-[#1A1606]">
                      <AvatarFallback className="rounded-md bg-[#1A1606] text-[10px] font-bold text-[#E8D9A8]">
                        {initialsOf(s.fullName)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-[#F8F6F0]">
                        {s.fullName}
                      </p>
                      <p className="font-mono text-[10px] text-[#6E6A63]">
                        {s.rollNo} · Sem {s.semester}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      {(["present", "late", "absent"] as const).map((st) => (
                        <button
                          key={st}
                          onClick={() =>
                            setMarks((prev) => ({
                              ...prev,
                              [s.id]: prev[s.id] === st ? null : st,
                            }))
                          }
                          className={cn(
                            "rounded-md px-2 py-1 font-mono text-[9px] uppercase tracking-wider transition-all",
                            m === st
                              ? st === "present"
                                ? "bg-[#2E7D6B] text-[#0A0A0A]"
                                : st === "late"
                                ? "bg-[#C98A1F] text-[#0A0A0A]"
                                : "bg-[#B33030] text-[#F8F6F0]"
                              : "bg-[#181818] text-[#9A958C] hover:bg-[#1F1F1F]",
                          )}
                        >
                          {st[0]}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Action bar */}
          <div className="mt-3 flex flex-col gap-2 border-t border-[#1F1F1F] pt-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs text-[#9A958C]">
              <span className="cms-dot cms-dot-success" />
              Present: <span className="font-semibold text-[#F8F6F0]">{summary.presentCount}</span>
              <span className="mx-1 text-[#6E6A63]">·</span>
              <span className="cms-dot cms-dot-warning" />
              Late: <span className="font-semibold text-[#F8F6F0]">{summary.lateCount}</span>
              <span className="mx-1 text-[#6E6A63]">·</span>
              <span className="cms-dot cms-dot-danger" />
              Absent: <span className="font-semibold text-[#F8F6F0]">{summary.absentCount}</span>
            </div>
            <Button
              size="sm"
              disabled={summary.absentCount === 0}
              className="cms-gold-metallic cms-shimmer h-9 gap-1.5 rounded-lg font-semibold"
            >
              <Send className="size-3.5" /> SMS {summary.absentCount} absentees
            </Button>
          </div>
        </div>
      </div>

      {/* Pie + low-attendance */}
      <div className="grid gap-6 lg:grid-cols-2">
        <AttendancePieChart
          data={[
            { name: "Present", value: summary.present, color: "#2E7D6B" },
            { name: "Late", value: summary.late, color: "#C98A1F" },
            { name: "Absent", value: summary.absent, color: "#B33030" },
            { name: "Unmarked", value: summary.unmarked, color: "#3D7AA8" },
          ].filter((d) => d.value > 0)}
        />

        <div className="cms-frame p-5">
          <div className="flex items-center gap-2 pb-4">
            <AlertTriangle className="size-4 text-[#C98A1F]" />
            <h3 className="cms-display text-sm font-semibold text-[#F8F6F0]">
              Low attendance alerts
            </h3>
          </div>
          {lowAttendanceStudents.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#232323] bg-[#0A0A0A] p-6 text-center text-xs text-[#6E6A63]">
              No students below the 75% threshold.
            </div>
          ) : (
            <ul className="space-y-2">
              {lowAttendanceStudents.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center gap-2.5 rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] p-3"
                >
                  <Avatar className="size-8 rounded-lg border border-[#232323] bg-[#1A1606]">
                    <AvatarFallback className="rounded-lg bg-[#1A1606] text-[10px] font-bold text-[#E8D9A8]">
                      {initialsOf(s.fullName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-[#F8F6F0]">
                      {s.fullName}
                    </p>
                    <p className="font-mono text-[10px] text-[#6E6A63]">
                      {s.rollNo} · {s.programName}
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={cn(
                        "font-mono text-sm font-bold",
                        s.rate < 50 ? "text-[#E08080]" : "text-[#E8B965]",
                      )}
                    >
                      {s.rate}%
                    </p>
                    <p className="text-[9px] text-[#6E6A63]">monthly</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 gap-1 rounded-md border-[#232323] bg-[#0F0F0F] text-[10px] text-[#E8D9A8] hover:border-[#B8941F]/40"
                  >
                    <Send className="size-3" /> Notify
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Monthly summary */}
      <div className="cms-frame p-5">
        <div className="flex items-center gap-2 pb-4">
          <ScanLine className="size-4 text-[#B8941F]" />
          <h3 className="cms-display text-sm font-semibold text-[#F8F6F0]">
            Monthly attendance report
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#1F1F1F] text-left">
                <th className="cms-mono px-3 py-2">Roll No</th>
                <th className="cms-mono px-3 py-2">Name</th>
                <th className="cms-mono px-3 py-2">Programme</th>
                <th className="cms-mono px-3 py-2 text-right">Present</th>
                <th className="cms-mono px-3 py-2 text-right">Late</th>
                <th className="cms-mono px-3 py-2 text-right">Absent</th>
                <th className="cms-mono px-3 py-2 text-right">Rate</th>
              </tr>
            </thead>
            <tbody>
              {students.slice(0, 12).map((s, i) => {
                const present = 18 - (i % 6);
                const late = 2 + (i % 3);
                const absent = 4 - (i % 3);
                const total = present + late + absent;
                const rate = Math.round((present / total) * 100);
                return (
                  <tr key={s.id} className="border-b border-[#1A1A1A] hover:bg-[#161616]">
                    <td className="px-3 py-2 font-mono text-[11px] text-[#9A958C]">
                      {s.rollNo}
                    </td>
                    <td className="px-3 py-2 text-[#F8F6F0]">{s.fullName}</td>
                    <td className="px-3 py-2 text-[#9A958C]">{s.programName}</td>
                    <td className="px-3 py-2 text-right text-[#7BC4B0]">{present}</td>
                    <td className="px-3 py-2 text-right text-[#E8B965]">{late}</td>
                    <td className="px-3 py-2 text-right text-[#E08080]">{absent}</td>
                    <td className="px-3 py-2 text-right">
                      <span
                        className={cn(
                          "font-mono font-bold",
                          rate >= 75 ? "text-[#7BC4B0]" : rate >= 60 ? "text-[#E8B965]" : "text-[#E08080]",
                        )}
                      >
                        {rate}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
