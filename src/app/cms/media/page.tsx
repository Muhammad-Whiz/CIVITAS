import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { redirect } from "next/navigation";
import { listMedia } from "@/lib/media";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { FadeIn } from "@/components/cms/cms-motion";
import { CmsMediaManager, type MediaItem } from "@/components/cms/cms-media-manager";

export const metadata: Metadata = { title: "Media Library" };
export const dynamic = "force-dynamic";

export default async function CmsMediaPage() {
  const guard = await requireRole(["SUPER_ADMIN", "ADMISSIONS_ADMIN", "ACADEMIC_ADMIN", "FINANCE_ADMIN", "CONTENT_EDITOR"]);
  if (!guard.ok) redirect("/cms");

  const assets = await listMedia({ limit: 300 });

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Website"
        title="Media Library"
        description="Upload and organize images and documents. Every asset gets a permanent URL that survives deploys — solving the historical image-loss problem."
      />
      <FadeIn>
        <CmsMediaManager initialAssets={assets as unknown as MediaItem[]} />
      </FadeIn>
    </div>
  );
}
