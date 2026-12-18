/**
 * Audit logging (spec §26) - every sensitive action recorded:
 * who · what · when · from where · before · after.
 * NEVER log passwords, tokens or secrets.
 */
import { d1Exec, genId } from "@/lib/d1";

export type AuditInput = {
  actorEmail: string;
  actorRole: string;
  action: "LOGIN" | "LOGIN_FAILED" | "LOGOUT" | "UPDATE" | "CREATE" | "DELETE" | "STATUS_CHANGE" | "EXPORT" | "PASSWORD_CHANGE";
  entity: string;
  entityId?: string;
  before?: unknown;
  after?: unknown;
  ip?: string;
  userAgent?: string;
};

export async function audit(input: AuditInput) {
  try {
    const id = genId("audit-");
    const before = input.before !== undefined ? JSON.stringify(input.before).slice(0, 4000) : null;
    const after = input.after !== undefined ? JSON.stringify(input.after).slice(0, 4000) : null;
    const userAgent = input.userAgent ? input.userAgent.slice(0, 300) : null;
    const entityId = input.entityId ?? null;
    const ip = input.ip ?? null;

    await d1Exec(
      "INSERT INTO AuditLog (id, actorEmail, actorRole, action, entity, entityId, before, after, ip, userAgent, createdAt) VALUES (?,?,?,?,?,?,?,?,?,?,datetime('now'))",
      id,
      input.actorEmail,
      input.actorRole,
      input.action,
      input.entity,
      entityId,
      before,
      after,
      ip,
      userAgent
    );
  } catch (e) {
    // Audit must never break the request path - log and continue
    console.error("[audit] failed to persist audit event", e);
  }
}
