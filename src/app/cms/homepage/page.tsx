import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { FadeIn } from "@/components/cms/cms-motion";
import {
  CmsHomepageSectionsManager,
  type HomepageSectionRow,
} from "@/components/cms/cms-homepage-sections-manager";
import { listHomepageSections } from "@/lib/site-chrome";

export const metadata: Metadata = { title: "Homepage sections" };
export const dynamic = "force-dynamic";

/**
 * /cms/homepage — visual homepage section editor (SUPER_ADMIN + CONTENT_EDITOR).
 * Controls the render order and visibility of every section on the public
 * homepage without touching code. Defaults are self-seeded on first read.
 */
export default async function CmsHomepagePage() {
  const guard = await requireRole(["SUPER_ADMIN", "CONTENT_EDITOR"]);
  if (!guard.ok) redirect("/cms");

  const rows = await listHomepageSections();
  const sections: HomepageSectionRow[] = rows.map((r) => ({
    key: r.key,
    label: r.label,
    sortOrder: r.sortOrder,
    isVisible: r.isVisible,
  }));

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Site chrome"
        title="Homepage sections"
        description="Compose the public homepage: reorder the sections and hide what you do not need. Everything applies instantly — no code deploy required."
      />
      <FadeIn delay={0.15}>
        <CmsHomepageSectionsManager initialSections={sections} />
      </FadeIn>
    </div>
  );
}
