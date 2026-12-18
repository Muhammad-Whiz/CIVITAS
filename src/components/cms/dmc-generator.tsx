"use client";

/**
 * Pine Hills CMS 2026 — DMC (Detailed Marks Certificate) generator client.
 *
 * Form: pick a student (or enter direct), set subject marks, generate a PDF.
 * The PDF is streamed back from /api/cms/pdf/dmc and previewed in an iframe.
 *
 * Uses the pdf skill's Report production line structure.
 */
import { useState } from "react";
import { Loader2, FileText, AlertCircle, Download, Plus, Trash2, Award } from "lucide-react";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface StudentOption {
  id: string;
  name: string;
  rollNo: string;
  programName: string;
  semester: number;
  guardianName: string | null;
}

interface SubjectRow {
  subject: string;
  total: number;
  obtained: number;
  grade: string;
}

const SAMPLE_SUBJECTS = [
  "Anatomy & Physiology",
  "Fundamentals of Nursing",
  "Microbiology",
  "Biochemistry",
  "Psychology for Nurses",
  "Community Health Nursing",
];

function gradeFromPct(pct: number): string {
  if (pct >= 90) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 70) return "B";
  if (pct >= 60) return "C";
  if (pct >= 50) return "D";
  return "F";
}

export function DmcGenerator({ students }: { students: StudentOption[] }) {
  const [mode, setMode] = useState<"pick" | "direct">("pick");
  const [studentId, setStudentId] = useState<string>(students[0]?.id ?? "");
  const [studentName, setStudentName] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [programName, setProgramName] = useState("BS Nursing");
  const [rollNo, setRollNo] = useState("");
  const [semester, setSemester] = useState(1);
  const [subjects, setSubjects] = useState<SubjectRow[]>(
    SAMPLE_SUBJECTS.map((s) => {
      const obtained = 65 + Math.floor(Math.random() * 30);
      return { subject: s, total: 100, obtained, grade: gradeFromPct(obtained) };
    }),
  );
  const [gpa, setGpa] = useState(3.4);
  const [cgpa, setCgpa] = useState(3.2);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  const totalMarks = subjects.reduce((a, s) => a + s.total, 0);
  const obtained = subjects.reduce((a, s) => a + s.obtained, 0);
  const pct = totalMarks > 0 ? Math.round((obtained / totalMarks) * 100) : 0;

  function updateSubject(i: number, patch: Partial<SubjectRow>) {
    setSubjects((prev) =>
      prev.map((row, idx) => {
        if (idx !== i) return row;
        const next = { ...row, ...patch };
        if (patch.obtained !== undefined || patch.total !== undefined) {
          const t = next.total || 100;
          const o = next.obtained;
          next.grade = gradeFromPct(Math.round((o / t) * 100));
        }
        return next;
      }),
    );
  }

  function addSubject() {
    setSubjects((prev) => [...prev, { subject: "", total: 100, obtained: 0, grade: "F" }]);
  }

  function removeSubject(i: number) {
    setSubjects((prev) => prev.filter((_, idx) => idx !== i));
  }

  function useSample() {
    setSubjects(
      SAMPLE_SUBJECTS.map((s) => {
        const obtained = 65 + Math.floor(Math.random() * 30);
        return { subject: s, total: 100, obtained, grade: gradeFromPct(obtained) };
      }),
    );
  }

  async function generate() {
    setLoading(true);
    setError(null);
    setPdfUrl(null);
    try {
      const body =
        mode === "pick"
          ? { studentId, subjects, gpa, cgpa }
          : { studentName, fatherName, programName, rollNo, semester, subjects, gpa, cgpa };
      const res = await fetch("/api/cms/pdf/dmc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error || `Request failed (${res.status})`);
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setPdfUrl(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      {/* Form */}
      <Card className="cms-frame border-0 bg-transparent">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-[#E8D9A8]">
              <Award className="size-4" />
            </div>
            <div>
              <CardTitle className="cms-display text-base text-[#F8F6F0]">Student &amp; marks</CardTitle>
              <p className="text-xs text-[#9A958C]">Auto-graded · audit-logged</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <button
              onClick={() => setMode("pick")}
              className={`flex-1 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                mode === "pick"
                  ? "border-amber-500/40 bg-amber-500/10 text-[#E8D9A8]"
                  : "border-[#232323] bg-[#0F0F0F] text-[#9A958C] hover:text-[#F8F6F0]"
              }`}
            >
              Pick student
            </button>
            <button
              onClick={() => setMode("direct")}
              className={`flex-1 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                mode === "direct"
                  ? "border-amber-500/40 bg-amber-500/10 text-[#E8D9A8]"
                  : "border-[#232323] bg-[#0F0F0F] text-[#9A958C] hover:text-[#F8F6F0]"
              }`}
            >
              Direct entry
            </button>
          </div>

          {mode === "pick" ? (
            <div className="space-y-1.5">
              <Label className="cms-mono text-[#9A958C]">Student</Label>
              {students.length === 0 ? (
                <p className="rounded-lg border border-[#232323] bg-[#0F0F0F] p-3 text-xs text-[#6E6A63]">
                  No student records yet — switch to direct entry to generate a sample DMC.
                </p>
              ) : (
                <Select value={studentId} onValueChange={setStudentId}>
                  <SelectTrigger className="border-[#232323] bg-[#0F0F0F] text-[#F8F6F0]">
                    <SelectValue placeholder="Select student" />
                  </SelectTrigger>
                  <SelectContent className="border-[#232323] bg-[#181818] text-[#F8F6F0]">
                    {students.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name} · {s.rollNo}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="cms-mono text-[#9A958C]">Student name</Label>
                  <Input value={studentName} onChange={(e) => setStudentName(e.target.value)} className="border-[#232323] bg-[#0F0F0F] text-[#F8F6F0]" />
                </div>
                <div className="space-y-1.5">
                  <Label className="cms-mono text-[#9A958C]">Father / Guardian</Label>
                  <Input value={fatherName} onChange={(e) => setFatherName(e.target.value)} className="border-[#232323] bg-[#0F0F0F] text-[#F8F6F0]" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label className="cms-mono text-[#9A958C]">Programme</Label>
                  <Input value={programName} onChange={(e) => setProgramName(e.target.value)} className="border-[#232323] bg-[#0F0F0F] text-[#F8F6F0]" />
                </div>
                <div className="space-y-1.5">
                  <Label className="cms-mono text-[#9A958C]">Roll no</Label>
                  <Input value={rollNo} onChange={(e) => setRollNo(e.target.value)} className="border-[#232323] bg-[#0F0F0F] text-[#F8F6F0]" />
                </div>
                <div className="space-y-1.5">
                  <Label className="cms-mono text-[#9A958C]">Semester</Label>
                  <Input type="number" min={1} max={8} value={semester} onChange={(e) => setSemester(Number(e.target.value) || 1)} className="border-[#232323] bg-[#0F0F0F] text-[#F8F6F0]" />
                </div>
              </div>
            </div>
          )}

          {/* Subjects editor */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="cms-mono text-[#9A958C]">Subjects ({subjects.length})</Label>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={useSample} className="text-[10px] text-[#9A958C] hover:text-[#E8D9A8]">
                  Sample
                </Button>
                <Button variant="ghost" size="sm" onClick={addSubject} className="text-[10px] text-[#9A958C] hover:text-[#E8D9A8]">
                  <Plus className="mr-1 size-3" /> Add
                </Button>
              </div>
            </div>
            <div className="space-y-1.5">
              {subjects.map((s, i) => (
                <div key={i} className="flex items-center gap-2 rounded-lg border border-[#1A1A1A] bg-[#0F0F0F] p-2">
                  <Input
                    value={s.subject}
                    onChange={(e) => updateSubject(i, { subject: e.target.value })}
                    placeholder="Subject name"
                    className="flex-1 border-[#232323] bg-[#0A0A0A] text-xs text-[#F8F6F0]"
                  />
                  <Input
                    type="number"
                    value={s.obtained}
                    onChange={(e) => updateSubject(i, { obtained: Number(e.target.value) || 0 })}
                    className="w-16 border-[#232323] bg-[#0A0A0A] text-right text-xs text-[#F8F6F0]"
                    aria-label="Obtained marks"
                  />
                  <span className="text-[10px] text-[#6E6A63]">/ {s.total}</span>
                  <Badge className="w-10 justify-center border-[#B8941F]/40 bg-[#B8941F]/10 font-mono text-[9px] text-[#E8D9A8]">
                    {s.grade}
                  </Badge>
                  <button onClick={() => removeSubject(i)} className="text-[#6E6A63] transition-colors hover:text-[#E08080]" aria-label={`Remove ${s.subject}`}>
                    <Trash2 className="size-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="cms-mono text-[#9A958C]">GPA (this semester)</Label>
              <Input type="number" step={0.01} min={0} max={4} value={gpa} onChange={(e) => setGpa(Number(e.target.value) || 0)} className="border-[#232323] bg-[#0F0F0F] text-[#F8F6F0]" />
            </div>
            <div className="space-y-1.5">
              <Label className="cms-mono text-[#9A958C]">CGPA (cumulative)</Label>
              <Input type="number" step={0.01} min={0} max={4} value={cgpa} onChange={(e) => setCgpa(Number(e.target.value) || 0)} className="border-[#232323] bg-[#0F0F0F] text-[#F8F6F0]" />
            </div>
          </div>

          {/* Aggregate summary */}
          <div className="flex items-center justify-between rounded-lg border border-amber-500/30 bg-amber-500/[0.06] p-3">
            <div>
              <span className="cms-mono text-[10px] text-[#9A958C]">Aggregate</span>
              <p className="text-xs text-[#F8F6F0]">
                <span className="tabular-nums">{obtained}</span>
                <span className="text-[#6E6A63]"> / </span>
                <span className="tabular-nums">{totalMarks}</span>
              </p>
            </div>
            <Badge className={`font-mono text-xs ${pct >= 50 ? "border-[#2E7D6B]/40 bg-[#2E7D6B]/10 text-[#7BC4B0]" : "border-[#B33030]/40 bg-[#B33030]/10 text-[#E08080]"}`}>
              {pct}% · {pct >= 50 ? "PASS" : "FAIL"}
            </Badge>
          </div>

          {error ? (
            <div className="flex items-start gap-2 rounded-lg border border-[#B33030]/30 bg-[#B33030]/10 p-3 text-xs text-[#E08080]">
              <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
              <p>{error}</p>
            </div>
          ) : null}

          <Button
            onClick={generate}
            disabled={loading || subjects.length === 0 || (mode === "pick" && !studentId) || (mode === "direct" && !studentName)}
            className="cms-gold-metallic cms-shimmer w-full rounded-lg font-semibold disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" /> Generating PDF…
              </>
            ) : (
              <>
                <FileText className="mr-2 size-4" /> Generate DMC
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Preview */}
      <Card className="cms-frame border-0 bg-transparent">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="cms-display text-sm text-[#F8F6F0]">Preview</CardTitle>
            {pdfUrl ? (
              <a href={pdfUrl} download="dmc.pdf" target="_blank" rel="noopener noreferrer">
                <Button variant="ghost" size="sm" className="text-xs text-[#9A958C] hover:text-[#E8D9A8]">
                  <Download className="mr-1 size-3" /> Download
                </Button>
              </a>
            ) : null}
          </div>
        </CardHeader>
        <CardContent>
          {pdfUrl ? (
            <iframe src={pdfUrl} title="DMC preview" className="h-[640px] w-full rounded-lg border border-[#1A1A1A] bg-white" />
          ) : (
            <div className="flex h-[640px] flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-[#232323] bg-[#0F0F0F] text-center">
              <div className="flex size-12 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10 text-[#D4AF37]">
                <FileText className="size-5" />
              </div>
              <div>
                <p className="cms-display text-sm font-semibold text-[#F8F6F0]">No DMC generated yet</p>
                <p className="mt-1 max-w-xs text-xs text-[#9A958C]">
                  Pick a student (or enter direct), adjust subject marks, then click <span className="text-[#E8D9A8]">Generate DMC</span>.
                </p>
              </div>
              <Badge className="border-amber-500/30 bg-amber-500/10 font-mono text-[9px] uppercase tracking-wider text-[#D4AF37]">
                pdf-lib · Report production line
              </Badge>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
