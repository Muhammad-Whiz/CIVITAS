"use client";

/**
 * Pine Hills CMS 2026 — AI test generator client.
 *
 * Form: subject, topic, difficulty, question count, optional title, save toggle.
 * On submit: POSTs to /api/cms/ai/test-generation and renders the returned
 * MCQs with the correct answer highlighted + explanation shown.
 *
 * Uses the LLM skill (z-ai-web-dev-sdk) on the backend.
 * All AI output must be reviewed by an educator before classroom use.
 *
 * Task: CMS-ELITE-REBUILD-1
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Loader2, FileText, AlertCircle, Check, RefreshCw, Download } from "lucide-react";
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
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface AiQuestion {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

interface GeneratedTest {
  id: string;
  title: string;
  subject: string;
  topic: string;
  difficulty: string;
  questionCount: number;
  questions: AiQuestion[];
}

interface RecentTest {
  id: string;
  title: string;
  subject: string;
  topic: string;
  difficulty: string;
  questionCount: number;
  status: string;
  createdBy: string | null;
  createdAt: string;
}

export function AiExamGenerator({ recentTests }: { recentTests: RecentTest[] }) {
  const router = useRouter();
  const [subject, setSubject] = useState("Anatomy & Physiology");
  const [topic, setTopic] = useState("Structure and function of the human heart");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [questionCount, setQuestionCount] = useState(8);
  const [title, setTitle] = useState("");
  const [save, setSave] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GeneratedTest | null>(null);

  async function generate() {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/cms/ai/test-generation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, topic, difficulty, questionCount, title, save }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error || `Request failed (${res.status})`);
        return;
      }
      if (data?.test) {
        setResult(data.test);
      } else if (data?.questions) {
        setResult({
          id: "preview",
          title: title || `${subject} · ${topic} (${difficulty})`,
          subject,
          topic,
          difficulty,
          questionCount: data.questions.length,
          questions: data.questions,
        });
      } else {
        setError("The AI returned an unexpected response. Please retry.");
      }
      if (save) router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Network error");
    } finally {
      setLoading(false);
    }
  }

  function downloadTest() {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${result.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
      {/* Form */}
      <Card className="cms-frame border-0 bg-transparent">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-[#E8D9A8]">
              <Sparkles className="size-4" />
            </div>
            <div>
              <CardTitle className="cms-display text-base text-[#F8F6F0]">Test parameters</CardTitle>
              <p className="text-xs text-[#9A958C]">Generative AI · z-ai-web-dev-sdk</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="subject" className="cms-mono text-[#9A958C]">Subject</Label>
            <Input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Anatomy & Physiology"
              className="border-[#232323] bg-[#0F0F0F] text-[#F8F6F0]"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="topic" className="cms-mono text-[#9A958C]">Topic</Label>
            <Textarea
              id="topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Structure and function of the human heart"
              className="min-h-[60px] resize-none border-[#232323] bg-[#0F0F0F] text-[#F8F6F0]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="cms-mono text-[#9A958C]">Difficulty</Label>
              <Select value={difficulty} onValueChange={(v) => setDifficulty(v as "easy" | "medium" | "hard")}>
                <SelectTrigger className="border-[#232323] bg-[#0F0F0F] text-[#F8F6F0]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-[#232323] bg-[#181818] text-[#F8F6F0]">
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="cms-mono text-[#9A958C]">Questions: {questionCount}</Label>
              <input
                type="range"
                min={1}
                max={20}
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="w-full accent-amber-500"
                aria-label="Number of questions"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="title" className="cms-mono text-[#9A958C]">Title (optional)</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Auto-generated from subject + topic if blank"
              className="border-[#232323] bg-[#0F0F0F] text-[#F8F6F0]"
            />
          </div>
          <div className="flex items-center justify-between rounded-lg border border-[#232323] bg-[#0F0F0F] p-3">
            <div>
              <p className="text-xs font-medium text-[#F8F6F0]">Save to AiTest table</p>
              <p className="text-[10px] text-[#9A958C]">Persist as a draft for later editing.</p>
            </div>
            <Switch checked={save} onCheckedChange={setSave} />
          </div>
          {error ? (
            <div className="flex items-start gap-2 rounded-lg border border-[#B33030]/30 bg-[#B33030]/10 p-3 text-xs text-[#E08080]">
              <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
              <p>{error}</p>
            </div>
          ) : null}
          <Button
            onClick={generate}
            disabled={loading || !subject || !topic}
            className="cms-gold-metallic cms-shimmer w-full rounded-lg font-semibold disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" /> Generating…
              </>
            ) : (
              <>
                <Sparkles className="mr-2 size-4" /> Generate test
              </>
            )}
          </Button>
          <p className="text-center text-[10px] text-[#6E6A63]">
            All AI output must be reviewed by an educator before classroom use.
          </p>
        </CardContent>
      </Card>

      {/* Result + recent */}
      <div className="space-y-6">
        {result ? (
          <Card className="cms-frame border-0 bg-transparent">
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="border-amber-500/30 bg-amber-500/10 font-mono text-[9px] uppercase tracking-wider text-[#D4AF37]">
                      <Check className="mr-1 size-2.5" /> Generated
                    </Badge>
                    <Badge className="border-[#3D7AA8]/40 bg-[#3D7AA8]/10 font-mono text-[9px] uppercase tracking-wider text-[#7FB0D8]">
                      {result.difficulty}
                    </Badge>
                  </div>
                  <CardTitle className="cms-display mt-2 text-base text-[#F8F6F0]">{result.title}</CardTitle>
                  <p className="mt-1 text-xs text-[#9A958C]">
                    {result.subject} · {result.topic} · {result.questionCount} questions
                  </p>
                </div>
                <Button variant="ghost" size="sm" onClick={downloadTest} className="shrink-0 text-xs text-[#9A958C] hover:text-[#E8D9A8]">
                  <Download className="mr-1 size-3" /> JSON
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {result.questions.map((q, i) => (
                <div key={i} className="rounded-xl border border-[#1A1A1A] bg-[#0F0F0F] p-4">
                  <div className="flex items-start gap-2">
                    <span className="cms-mono mt-0.5 shrink-0 text-[#B8941F]">Q{i + 1}</span>
                    <p className="text-sm font-medium text-[#F8F6F0]">{q.question}</p>
                  </div>
                  <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
                    {q.options.map((opt, oi) => (
                      <li
                        key={oi}
                        className={cn(
                          "flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs",
                          oi === q.answer
                            ? "border-[#2E7D6B]/40 bg-[#2E7D6B]/10 text-[#7BC4B0]"
                            : "border-[#1A1A1A] bg-[#0A0A0A] text-[#9A958C]",
                        )}
                      >
                        <span className="cms-mono shrink-0 text-[#6E6A63]">
                          {String.fromCharCode(65 + oi)}
                        </span>
                        <span className="flex-1">{opt}</span>
                        {oi === q.answer ? <Check className="size-3 text-[#7BC4B0]" /> : null}
                      </li>
                    ))}
                  </ul>
                  {q.explanation ? (
                    <p className="mt-2.5 border-l-2 border-[#B8941F]/40 bg-[#181818] px-3 py-2 text-[11px] leading-relaxed text-[#9A958C]">
                      <span className="cms-mono mr-1 text-[#B8941F]">Explanation ·</span>
                      {q.explanation}
                    </p>
                  ) : null}
                </div>
              ))}
            </CardContent>
          </Card>
        ) : (
          <Card className="cms-frame border-0 bg-transparent">
            <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <div className="flex size-12 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10 text-[#D4AF37]">
                <FileText className="size-5" />
              </div>
              <p className="cms-display text-sm font-semibold text-[#F8F6F0]">No test generated yet</p>
              <p className="max-w-sm text-xs text-[#9A958C]">
                Set your subject, topic and difficulty, then click <span className="text-[#E8D9A8]">Generate test</span>.
                The AI will return multiple-choice questions with answers and explanations.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Recent tests */}
        <Card className="cms-frame border-0 bg-transparent">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="cms-display text-sm text-[#F8F6F0]">Recent AI tests</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => router.refresh()} className="text-xs text-[#9A958C] hover:text-[#E8D9A8]">
                <RefreshCw className="mr-1 size-3" /> Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {recentTests.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#6E6A63]">No saved tests yet.</p>
            ) : (
              <ul className="space-y-1.5">
                {recentTests.slice(0, 8).map((t) => (
                  <li
                    key={t.id}
                    className="flex items-center gap-3 rounded-lg border border-[#1A1A1A] bg-[#0F0F0F] px-3 py-2 transition-colors hover:border-amber-500/20"
                  >
                    <FileText className="size-3.5 shrink-0 text-[#B8941F]" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-[#F8F6F0]">{t.title}</p>
                      <p className="cms-mono text-[9px] text-[#6E6A63]">
                        {t.subject} · {t.questionCount} Qs · {t.difficulty}
                      </p>
                    </div>
                    <Badge className="border-[#3D7AA8]/40 bg-[#3D7AA8]/10 font-mono text-[9px] uppercase tracking-wider text-[#7FB0D8]">
                      {t.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
