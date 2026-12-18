import type { Metadata } from "next";
import { d1Query, fromBool } from "@/lib/d1";
import { getAuthUser } from "@/lib/auth";
import { EmptyState } from "@/components/admin/ui-bits";
import { DocumentsManager, type AdminDocument } from "@/app/admin/documents/documents-manager";

export const metadata: Metadata = { title: "Documents" };
export const dynamic = "force-dynamic";

type DocumentRow = {
  id: string;
  title: string;
  category: string;
  version: string;
  fileUrl: string | null;
  fileSize: number | null;
  fileType: string | null;
  visibility: string;
  isPublished: number;
  uploadedBy: string | null;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
};

export default async function DocumentsPage() {
  const user = await getAuthUser();
  const canManage =
    user?.role === "SUPER_ADMIN" ||
    user?.role === "ACADEMIC_ADMIN" ||
    user?.role === "CONTENT_EDITOR";

  const documents = await d1Query<DocumentRow>(
    `SELECT * FROM SiteDocument
       ORDER BY category ASC, publishedAt DESC
       LIMIT 200`,
  );

  if (!canManage && documents.length === 0) {
    return (
      <div className="py-10">
        <EmptyState
          title="Documents management is restricted"
          description="Only Super Admin, Academic Admin and Content Editor accounts can add documents."
        />
      </div>
    );
  }

  const serializable: AdminDocument[] = documents.map((d) => ({
    id: d.id,
    title: d.title,
    category: d.category,
    version: d.version,
    fileUrl: d.fileUrl,
    fileType: d.fileType,
    visibility: d.visibility,
    isPublished: fromBool(d.isPublished),
    uploadedBy: d.uploadedBy,
    publishedAt: d.publishedAt,
  }));

  return <DocumentsManager initialDocuments={serializable} canManage={canManage} />;
}
