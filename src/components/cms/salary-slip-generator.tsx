"use client";

/**
 * Pine Hills CMS 2026 — Salary slip generator client.
 *
 * Form: pick a staff record (or enter direct), set salary figures, generate
 * a PDF. The PDF is streamed back from /api/cms/pdf/salary-slip and previewed
 * in an <iframe>. A SalarySlip row is persisted server-side.
 *
 * Uses the pdf skill's Report production line structure (header band, info
 * table, line items, totals, signature block) — implemented in pdf-lib.
 *
 * Task: CMS-ELITE-REBUILD-1
 */
import { useState } from "react";
import { Loader2, FileText, AlertCircle, Download, Wallet } from "lucide-react";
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

interface StaffOption {
  id: string;
  name: string;
  designation: string;
  department: string;
}

export function SalarySlipGenerator({ staff }: { staff: StaffOption[] }) {
  const [mode, setMode] = useState<"pick" | "direct">("pick");
  const [staffId, setStaffId] = useState<string>(staff[0]?.id ?? "");
  const [staffName, setStaffName] = useState("");
  const [designation, setDesignation] = useState("");
  const [department, setDepartment] = useState("");
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });
  const [basicSalary, setBasicSalary] = useState(80000);
  const [allowances, setAllowances] = useState(15000);
  const [deductions, setDeductions] = useState(8000);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  const netPay = basicSalary + allowances - deductions;

  async function generate() {
    setLoading(true);
    setError(null);
    setPdfUrl(null);
    try {
      const body =
        mode === "pick"
          ? { staffId, basicSalary, allowances, deductions, month }
          : { staffName, designation, department, basicSalary, allowances, deductions, month };
      const res = await fetch("/api/cms/pdf/salary-slip", {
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
    <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
      {/* Form */}
      <Card className="cms-frame border-0 bg-transparent">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-[#E8D9A8]">
              <Wallet className="size-4" />
            </div>
            <div>
              <CardTitle className="cms-display text-base text-[#F8F6F0]">Pay slip details</CardTitle>
              <p className="text-xs text-[#9A958C]">Auto-generated · audit-logged</p>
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
              Pick staff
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
              <Label className="cms-mono text-[#9A958C]">Staff member</Label>
              {staff.length === 0 ? (
                <p className="rounded-lg border border-[#232323] bg-[#0F0F0F] p-3 text-xs text-[#6E6A63]">
                  No staff records yet — switch to direct entry to generate a sample slip.
                </p>
              ) : (
                <Select value={staffId} onValueChange={setStaffId}>
                  <SelectTrigger className="border-[#232323] bg-[#0F0F0F] text-[#F8F6F0]">
                    <SelectValue placeholder="Select staff" />
                  </SelectTrigger>
                  <SelectContent className="border-[#232323] bg-[#181818] text-[#F8F6F0]">
                    {staff.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name} · {s.designation}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label className="cms-mono text-[#9A958C]">Employee name</Label>
                <Input
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  placeholder="e.g. Dr. Ayesha Khan"
                  className="border-[#232323] bg-[#0F0F0F] text-[#F8F6F0]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="cms-mono text-[#9A958C]">Designation</Label>
                  <Input
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder="Professor"
                    className="border-[#232323] bg-[#0F0F0F] text-[#F8F6F0]"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="cms-mono text-[#9A958C]">Department</Label>
                  <Input
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="Nursing"
                    className="border-[#232323] bg-[#0F0F0F] text-[#F8F6F0]"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <Label className="cms-mono text-[#9A958C]">Pay period (YYYY-MM)</Label>
            <Input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="border-[#232323] bg-[#0F0F0F] text-[#F8F6F0]"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label className="cms-mono text-[#9A958C]">Basic (PKR)</Label>
              <Input
                type="number"
                value={basicSalary}
                onChange={(e) => setBasicSalary(Number(e.target.value) || 0)}
                className="border-[#232323] bg-[#0F0F0F] text-[#F8F6F0]"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="cms-mono text-[#9A958C]">Allowances</Label>
              <Input
                type="number"
                value={allowances}
                onChange={(e) => setAllowances(Number(e.target.value) || 0)}
                className="border-[#232323] bg-[#0F0F0F] text-[#F8F6F0]"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="cms-mono text-[#9A958C]">Deductions</Label>
              <Input
                type="number"
                value={deductions}
                onChange={(e) => setDeductions(Number(e.target.value) || 0)}
                className="border-[#232323] bg-[#0F0F0F] text-[#F8F6F0]"
              />
            </div>
          </div>

          {/* Net pay summary */}
          <div className="flex items-center justify-between rounded-lg border border-amber-500/30 bg-amber-500/[0.06] p-3">
            <span className="cms-mono text-[10px] text-[#9A958C]">Net pay</span>
            <span className="cms-display-tight text-lg text-[#D4AF37] tabular-nums">
              PKR {netPay.toLocaleString()}
            </span>
          </div>

          {error ? (
            <div className="flex items-start gap-2 rounded-lg border border-[#B33030]/30 bg-[#B33030]/10 p-3 text-xs text-[#E08080]">
              <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
              <p>{error}</p>
            </div>
          ) : null}

          <Button
            onClick={generate}
            disabled={loading || (mode === "pick" && !staffId) || (mode === "direct" && !staffName)}
            className="cms-gold-metallic cms-shimmer w-full rounded-lg font-semibold disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" /> Generating PDF…
              </>
            ) : (
              <>
                <FileText className="mr-2 size-4" /> Generate salary slip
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
              <a href={pdfUrl} download="salary-slip.pdf" target="_blank" rel="noopener noreferrer">
                <Button variant="ghost" size="sm" className="text-xs text-[#9A958C] hover:text-[#E8D9A8]">
                  <Download className="mr-1 size-3" /> Download
                </Button>
              </a>
            ) : null}
          </div>
        </CardHeader>
        <CardContent>
          {pdfUrl ? (
            <iframe
              src={pdfUrl}
              title="Salary slip preview"
              className="h-[560px] w-full rounded-lg border border-[#1A1A1A] bg-white"
            />
          ) : (
            <div className="flex h-[560px] flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-[#232323] bg-[#0F0F0F] text-center">
              <div className="flex size-12 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10 text-[#D4AF37]">
                <FileText className="size-5" />
              </div>
              <div>
                <p className="cms-display text-sm font-semibold text-[#F8F6F0]">No slip generated yet</p>
                <p className="mt-1 max-w-xs text-xs text-[#9A958C]">
                  Fill the form and click <span className="text-[#E8D9A8]">Generate salary slip</span>.
                  The PDF will appear here.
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
