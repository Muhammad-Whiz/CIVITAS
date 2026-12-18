import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { FadeIn } from "@/components/cms/cms-motion";
import { CmsNavigationManager, type NavFooterRow, type NavHeaderRow } from "@/components/cms/cms-navigation-manager";
import { listNavItems } from "@/lib/site-chrome";

export const metadata: Metadata = { title: "Navigation" };
export const dynamic = "force-dynamic";

/**
 * /cms/navigation — navigation editor (SUPER_ADMIN + CONTENT_EDITOR).
 * Header menus: visibility + order. Footer: custom quick links (CRUD).
 */
export default async function CmsNavigationPage() {
  const guard = await requireRole(["SUPER_ADMIN", "CONTENT_EDITOR"]);
  if (!guard.ok) redirect("/cms");

  const data = await listNavItems();
  const header: NavHeaderRow[] = data.header.map((h) => ({
    label: h.label,
    isVisible: h.isVisible,
    sortOrder: h.sortOrder,
  }));
  const footer: NavFooterRow[] = data.footer.map((f) => ({
    id: f.id,
    label: f.label,
    href: f.href,
    isVisible: f.isVisible,
    sortOrder: f.sortOrder,
  }));

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Site chrome"
        title="Navigation"
        description="Manage what visitors see: reorder or hide header menus and curate the custom links that appear in the footer's Explore block."
      />
      <FadeIn delay={0.15}>
        <CmsNavigationManager initialHeader={header} initialFooter={footer} />
      </FadeIn>
    </div>
  );
}
