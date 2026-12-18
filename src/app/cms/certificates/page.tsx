import type { Metadata } from "next";
import { Award } from "lucide-react";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { CertificateGenerator } from "@/components/cms/certificate-generator";

export const metadata: Metadata = { title: "Certificates" };
export const dynamic = "force-dynamic";

export default async function CmsCertificatesPage() {
  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Module 1 · AI & Examination"
        title="Certificate generation"
        description="Generate decorative branded certificates — completion, merit, attendance, achievement or experience — for students and staff. Each certificate is persisted with a unique reference number."
        actions={null}
      />
      <CertificateGenerator />
      <div className="flex items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-500/[0.04] p-3 text-xs text-[#9A958C]">
        <Award className="size-3.5 shrink-0 text-[#B8941F]" />
        <p>
          Generated using the <span className="font-mono text-[#E8D9A8]">pdf-lib</span> library following the pdf skill's
          decorative bordered layout: gold rule + inner thin frame, centred crest, institution name, large certificate
          title, recipient name in display weight, wrapped description, reference + issue date footer, signature line
          and a gold seal.
        </p>
      </div>
    </div>
  );
}
