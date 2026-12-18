"use client";

/**
 * Pine Hills CMS 2026 — Certificate generator client.
 *
 * Form: recipient name + type, title, optional description. POSTs to
 * /api/cms/pdf/certificate and previews the resulting decorative PDF.
 *
 * Uses the pdf skill's Report production line (decorative bordered
 * certificate variant).
 */
import { useState } from "react";
import { Loader2, FileText, AlertCircle, Download, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type CertType = "completion" | "merit" | "attendance" | "achievement" | "experience";

const CERT_PRESETS: Record<CertType, { title: string; description: string }> = {
  completion: {
    title: "Certificate of Completion",
    description: "has successfully completed the academic requirements of the programme as prescribed by the institute and Khyber Medical University.",
  },
  merit: {
    title: "Certificate of Merit",
    description: "is awarded this certificate of merit in recognition of outstanding academic performance during the academic year.",
  },
  attendance: {
    title: "Certificate of Attendance",
    description: "has maintained satisfactory attendance throughout the academic session as per institute policy.",
  },
  achievement: {
    title: "Certificate of Achievement",
    description: "is recognised for exceptional achievement in co-curricular and academic activities during the session.",
  },
  experience: {
    title: "Experience Certificate",
    description: "has served the institute in the capacity stated above and is issued this experience certificate on request.",
  },
};

export function CertificateGenerator() {
  const [recipientName, setRecipientName] = useState("");
  const [recipientType, setRecipientType] = useState<"student" | "staff">("student");
  const [certificateType, setCertificateType] = useState<CertType>("completion");
  const [title, setTitle] = useState(CERT_PRESETS.completion.title);
  const [description, setDescription] = useState(CERT_PRESETS.completion.description);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  function applyPreset(t: CertType) {
    setCertificateType(t);
    setTitle(CERT_PRESETS[t].title);
    setDescription(CERT_PRESETS[t].description);
  }

  async function generate() {
    setLoading(true);
    setError(null);
    setPdfUrl(null);
    try {
      const res = await fetch("/api/cms/pdf/certificate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipientName, recipientType, certificateType, title, description }),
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
              <CardTitle className="cms-display text-base text-[#F8F6F0]">Certificate</CardTitle>
              <p className="text-xs text-[#9A958C]">Decorative · branded</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label className="cms-mono text-[#9A958C]">Recipient name</Label>
            <Input
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="e.g. Ms. Ayesha Khan"
              className="border-[#232323] bg-[#0F0F0F] text-[#F8F6F0]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="cms-mono text-[#9A958C]">Recipient type</Label>
              <Select value={recipientType} onValueChange={(v) => setRecipientType(v as "student" | "staff")}>
                <SelectTrigger className="border-[#232323] bg-[#0F0F0F] text-[#F8F6F0]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-[#232323] bg-[#181818] text-[#F8F6F0]">
                  <SelectItem value="student">Student</SelectItem>
                  <SelectItem value="staff">Staff</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="cms-mono text-[#9A958C]">Certificate type</Label>
              <Select value={certificateType} onValueChange={(v) => applyPreset(v as CertType)}>
                <SelectTrigger className="border-[#232323] bg-[#0F0F0F] text-[#F8F6F0]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-[#232323] bg-[#181818] text-[#F8F6F0]">
                  <SelectItem value="completion">Completion</SelectItem>
                  <SelectItem value="merit">Merit</SelectItem>
                  <SelectItem value="attendance">Attendance</SelectItem>
                  <SelectItem value="achievement">Achievement</SelectItem>
                  <SelectItem value="experience">Experience</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="cms-mono text-[#9A958C]">Title</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="border-[#232323] bg-[#0F0F0F] text-[#F8F6F0]"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="cms-mono text-[#9A958C]">Description</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[100px] resize-none border-[#232323] bg-[#0F0F0F] text-[#F8F6F0]"
            />
          </div>

          {error ? (
            <div className="flex items-start gap-2 rounded-lg border border-[#B33030]/30 bg-[#B33030]/10 p-3 text-xs text-[#E08080]">
              <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
              <p>{error}</p>
            </div>
          ) : null}

          <Button
            onClick={generate}
            disabled={loading || !recipientName || !title}
            className="cms-gold-metallic cms-shimmer w-full rounded-lg font-semibold disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" /> Generating PDF…
              </>
            ) : (
              <>
                <FileText className="mr-2 size-4" /> Generate certificate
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
              <a href={pdfUrl} download="certificate.pdf" target="_blank" rel="noopener noreferrer">
                <Button variant="ghost" size="sm" className="text-xs text-[#9A958C] hover:text-[#E8D9A8]">
                  <Download className="mr-1 size-3" /> Download
                </Button>
              </a>
            ) : null}
          </div>
        </CardHeader>
        <CardContent>
          {pdfUrl ? (
            <iframe src={pdfUrl} title="Certificate preview" className="h-[640px] w-full rounded-lg border border-[#1A1A1A] bg-white" />
          ) : (
            <div className="flex h-[640px] flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-[#232323] bg-[#0F0F0F] text-center">
              <div className="flex size-12 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10 text-[#D4AF37]">
                <Award className="size-5" />
              </div>
              <div>
                <p className="cms-display text-sm font-semibold text-[#F8F6F0]">No certificate generated yet</p>
                <p className="mt-1 max-w-xs text-xs text-[#9A958C]">
                  Enter the recipient name, pick a certificate type, then click <span className="text-[#E8D9A8]">Generate certificate</span>.
                </p>
              </div>
              <Badge className="border-amber-500/30 bg-amber-500/10 font-mono text-[9px] uppercase tracking-wider text-[#D4AF37]">
                pdf-lib · Decorative bordered layout
              </Badge>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
