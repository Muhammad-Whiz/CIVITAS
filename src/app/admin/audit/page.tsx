import type { Metadata } from "next";
import { ShieldAlert } from "lucide-react";
import { d1Query } from "@/lib/d1";
import { getAuthUser } from "@/lib/auth";
import { AuditTable, type AuditEntry } from "@/app/admin/audit/audit-table";
import { EmptyState } from "@/components/admin/ui-bits";

export const metadata: Metadata = { title: "Audit Log" };
export const dynamic = "force-dynamic";

export default async function AuditPage() {
  const user = await getAuthUser();
  const allowed = user?.role === "SUPER_ADMIN" || user?.role === "FACULTY";

  if (!allowed) {
    return (
      <div className="py-10">
        <EmptyState
          icon={<ShieldAlert />}
          title="Audit log is restricted"
          description="Only Super Admin and Faculty accounts can inspect the institutional audit trail. Your role does not include this permission."
        />
      </div>
    );
  }

  const entries = await d1Query<AuditEntry>(
    `SELECT id, actorEmail, actorRole, action, entity, entityId,
            before, after, ip, createdAt
       FROM AuditLog
       ORDER BY createdAt DESC
       LIMIT 200`,
  );

  return <AuditTable entries={entries} viewerRole={user!.role} />;
}
