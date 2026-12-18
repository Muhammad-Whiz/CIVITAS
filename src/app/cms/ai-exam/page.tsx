import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { d1Query } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { AiExamGenerator } from "@/components/cms/ai-exam-generator";

export const metadata: Metadata = { title: "AI Test Creation" };
export const dynamic = "force-dynamic";

export default async function CmsAiExamPage() {
  const recentTests = await d1Query<{
    id: string;
    title: string;
    subject: string;
    topic: string;
    difficulty: string;
    questionCount: number;
    status: string;
    createdBy: string | null;
    createdAt: string;
  }>(
    `SELECT id, title, subject, topic, difficulty, questionCount, status, createdBy, createdAt FROM AiTest ORDER BY datetime(createdAt) DESC LIMIT 12`,
  );

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Module 1 · AI & Examination"
        title="AI test creation"
        description="Generate syllabus-aligned multiple-choice questions with the generative AI engine. Every output must be reviewed by an educator before classroom use."
        actions={null}
      />
      <AiExamGenerator recentTests={recentTests} />
      <div className="flex items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-500/[0.04] p-3 text-xs text-[#9A958C]">
        <Sparkles className="size-3.5 shrink-0 text-[#B8941F]" />
        <p>
          The AI is instructed to return four-option MCQs with answers and explanations as strict JSON.
          Generated tests are saved to the <span className="font-mono text-[#E8D9A8]">AiTest</span> table with draft status — review and publish from the Exams module.
        </p>
      </div>
    </div>
  );
}
