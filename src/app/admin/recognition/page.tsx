import type { Metadata } from "next";
import { d1Query, fromBool } from "@/lib/d1";
import { getAuthUser } from "@/lib/auth";
import { RecognitionManager, type AdminRecognition } from "@/app/admin/recognition/recognition-manager";
import { EmptyState } from "@/components/admin/ui-bits";

export const metadata: Metadata = { title: "Recognition" };
export const dynamic = "force-dynamic";

type RecognitionRow = {
  id: string;
  name: string;
  shortName: string;
  category: string;
  relationshipType: string;
  description: string;
  detail: string | null;
  websiteUrl: string | null;
  logoUrl: string | null;
  verifiedAt: string | null;
  sortOrder: number;
  isPublished: number;
  createdAt: string;
  updatedAt: string;
};

export default async function RecognitionPage() {
  const user = await getAuthUser();
  const canManage = user?.role === "SUPER_ADMIN" || user?.role === "CONTENT_EDITOR";

  if (!canManage) {
    return (
      <div className="py-10">
        <EmptyState
          title="Recognition management is restricted"
          description="Only Super Admin and Content Editor accounts manage affiliations, regulatory bodies and clinical partners."
        />
      </div>
    );
  }

  const rows = await d1Query<RecognitionRow>(
    `SELECT * FROM Recognition
       ORDER BY sortOrder ASC, shortName ASC`,
  );

  const recognitions: AdminRecognition[] = rows.map((r) => ({
    id: r.id,
    name: r.name,
    shortName: r.shortName,
    category: r.category,
    relationshipType: r.relationshipType,
    description: r.description,
    detail: r.detail,
    websiteUrl: r.websiteUrl,
    logoUrl: r.logoUrl,
    verifiedAt: r.verifiedAt,
    sortOrder: r.sortOrder,
    isPublished: fromBool(r.isPublished),
  }));

  return <RecognitionManager recognitions={recognitions} />;
}
