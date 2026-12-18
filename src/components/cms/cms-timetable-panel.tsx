"use client";

/**
 * Pine Hills CMS - weekly timetable grid view.
 * Editable cells with course/teacher/room assignment.
 */
import { useMemo, useState } from "react";
import { Building2, CalendarDays, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface TimetableCourse {
  id: string;
  code: string;
  title: string;
  programSlug: string;
  semester: number;
  instructorName: string | null;
}

interface Props {
  courses: TimetableCourse[];
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SLOTS = [
  { id: "08:30", label: "08:30 - 10:00" },
  { id: "10:15", label: "10:15 - 11:45" },
  { id: "12:00", label: "12:00 - 13:30" },
  { id: "14:00", label: "14:00 - 15:30" },
  { id: "15:45", label: "15:45 - 17:15" },
];

const SAMPLE_CELLS: Record<string, string> = {
  "Mon-08:30": "BS Nursing · Year 1 · Sem 1",
  "Mon-10:15": "BS Radiology · Sem 3",
  "Tue-08:30": "B-Pharmacy · Sem 2",
  "Tue-12:00": "BS Anesthesia · Sem 5",
  "Wed-10:15": "Post RN BSN · Sem 1",
  "Wed-14:00": "BS Surgical · Sem 4",
  "Thu-08:30": "CNA · Block 2",
  "Thu-12:00": "LHV · Year 1",
  "Fri-10:15": "BS Nursing · Year 2 · Sem 3",
  "Sat-14:00": "BS Radiology · Sem 5",
};

const ROOMS = ["R-101", "R-102", "R-201", "R-202", "Lab-A", "Lab-B", "Clinical Block", "Library"];

export function CmsTimetablePanel({ courses }: Props) {
  const [program, setProgram] = useState<string>("all");
  const [section, setSection] = useState<string>("A");
  const [activeCell, setActiveCell] = useState<string | null>(null);

  const programs = useMemo(
    () => Array.from(new Set(courses.map((c) => c.programSlug))),
    [courses],
  );

  return (
    <div className="cms-frame overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-[#1F1F1F] p-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <CalendarDays className="size-4 text-[#B8941F]" />
          <Select value={program} onValueChange={setProgram}>
            <SelectTrigger className="h-9 w-auto gap-1 rounded-lg border-[#232323] bg-[#0A0A0A] px-3 text-xs text-[#F8F6F0]">
              <span className="cms-mono">Programme</span>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="border-[#232323] bg-[#181818]">
              <SelectItem value="all" className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F]">All</SelectItem>
              {programs.map((p) => (
                <SelectItem key={p} value={p} className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F]">
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={section} onValueChange={setSection}>
            <SelectTrigger className="h-9 w-auto gap-1 rounded-lg border-[#232323] bg-[#0A0A0A] px-3 text-xs text-[#F8F6F0]">
              <span className="cms-mono">Section</span>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="border-[#232323] bg-[#181818]">
              {["A", "B", "C"].map((s) => (
                <SelectItem key={s} value={s} className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F]">
                  Section {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 rounded-lg border-[#232323] bg-[#0F0F0F] text-xs text-[#B5B0A6] hover:border-[#B8941F]/40 hover:text-[#E8D9A8]"
          >
            <Building2 className="size-3.5" /> Rooms overview
          </Button>
          <Button
            size="sm"
            className="cms-gold-metallic cms-shimmer h-9 gap-1.5 rounded-lg font-semibold"
          >
            <Plus className="size-3.5" /> Add slot
          </Button>
        </div>
      </div>

      {/* Grid */}
      <div className="overflow-x-auto p-4">
        <table className="w-full min-w-[820px] border-separate border-spacing-1">
          <thead>
            <tr>
              <th className="cms-mono sticky left-0 z-10 w-20 rounded-lg border border-[#232323] bg-[#0A0A0A] px-3 py-2 text-[9px] text-[#6E6A63]">
                Time
              </th>
              {DAYS.map((d) => (
                <th
                  key={d}
                  className="cms-mono rounded-lg border border-[#232323] bg-[#0A0A0A] px-3 py-2 text-[10px] text-[#9A958C]"
                >
                  {d}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SLOTS.map((slot) => (
              <tr key={slot.id}>
                <td className="cms-mono sticky left-0 z-10 rounded-lg border border-[#232323] bg-[#0A0A0A] px-3 py-3 text-[9px] text-[#9A958C]">
                  {slot.id}
                  <span className="mt-1 block text-[7px] font-normal normal-case tracking-tight text-[#6E6A63]">
                    {slot.label}
                  </span>
                </td>
                {DAYS.map((d) => {
                  const key = `${d}-${slot.id}`;
                  const content = SAMPLE_CELLS[key];
                  const room = ROOMS[(DAYS.indexOf(d) + SLOTS.indexOf(slot)) % ROOMS.length];
                  return (
                    <td
                      key={key}
                      onClick={() => setActiveCell(activeCell === key ? null : key)}
                      className={cn(
                        "group relative min-h-[88px] cursor-pointer rounded-lg border p-2.5 align-top transition-all",
                        content
                          ? "border-[#B8941F]/30 bg-[#1A1606] hover:border-[#B8941F]/60"
                          : "border-dashed border-[#232323] bg-[#0A0A0A] hover:border-[#B8941F]/40 hover:bg-[#0F0F0F]",
                        activeCell === key && "ring-1 ring-[#B8941F]/60",
                      )}
                    >
                      {content ? (
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="cms-dot cms-dot-gold" />
                            <p className="cms-mono text-[9px] text-[#E8D9A8]">{slot.id}</p>
                          </div>
                          <p className="mt-1.5 text-xs font-semibold leading-tight text-[#F8F6F0]">
                            {content}
                          </p>
                          <p className="mt-1 text-[10px] text-[#9A958C]">
                            Room {room}
                          </p>
                          <p className="mt-0.5 text-[9px] text-[#6E6A63]">
                            {courses[0]?.instructorName ?? "Faculty TBD"}
                          </p>
                        </div>
                      ) : (
                        <div className="flex min-h-[60px] items-center justify-center">
                          <Plus className="size-3.5 text-[#6E6A63] opacity-0 transition-opacity group-hover:opacity-100" />
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Legend + course list */}
      <div className="grid gap-4 border-t border-[#1F1F1F] p-4 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h4 className="cms-mono mb-2">Legend</h4>
          <div className="flex flex-wrap gap-3 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="cms-dot cms-dot-gold" />
              <span className="text-[#9A958C]">Lecture slot</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="cms-dot cms-dot-info" />
              <span className="text-[#9A958C]">Lab slot</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="cms-dot cms-dot-success" />
              <span className="text-[#9A958C]">Clinical block</span>
            </div>
          </div>
          <div className="mt-3 rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] p-3">
            <p className="cms-mono mb-1.5 text-[9px] text-[#B8941F]">Active filter</p>
            <p className="text-xs text-[#F8F6F0]">
              Programme: <span className="font-mono text-[#E8D9A8]">{program === "all" ? "All" : program}</span>
            </p>
            <p className="text-xs text-[#F8F6F0]">
              Section: <span className="font-mono text-[#E8D9A8]">{section}</span>
            </p>
          </div>
        </div>

        <div>
          <h4 className="cms-mono mb-2">Courses available</h4>
          <div className="max-h-44 space-y-1 overflow-y-auto rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] p-2">
            {courses.length === 0 ? (
              <div className="px-2 py-6 text-center text-xs text-[#6E6A63]">
                No published courses.
              </div>
            ) : (
              courses.slice(0, 12).map((c) => (
                <div
                  key={c.id}
                  className="flex items-center gap-2 rounded-md p-1.5 text-xs hover:bg-[#181818]"
                >
                  <span className="font-mono text-[10px] text-[#E8D9A8]">{c.code}</span>
                  <span className="truncate text-[#F8F6F0]">{c.title}</span>
                  <span className="ml-auto font-mono text-[9px] text-[#6E6A63]">
                    Sem {c.semester}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
