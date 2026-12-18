"use client";

/**
 * CMS — System health panel. Receives a fully server-computed snapshot;
 * renders KPI tiles, the audit trail and integration env readiness.
 */
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Activity,
  AlertTriangle,
  Blocks,
  CalendarHeart,
  Database,
  FileText,
  FolderOpen,
  Inbox,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";

export type SystemHealthData = {
  dbOk: boolean;
  dbLatencyMs: number | null;
  users: number;
  students: number;
  staff: number;
  courses: number;
  enrollments: number;
  mediaAssets: number;
  mediaBytes: number;
  failedLogins24h: number;
  requestsPending: number;
  applicationsPending: number;
  webhookEvents24h: number;
  activeTheme: string | null;
  activeThemeBanner: string | null;
  pktToday: string;
  audit: {
    id: string;
    actorEmail: string;
    actorRole: string;
    action: string;
    entity: string;
    createdAt: string;
  }[];
  integrations: { provider: string; displayName: string; ready: boolean; missing: string[] }[];
  generatedAt: string;
};

function bytesToHuman(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function Tile({
  icon: Icon,
  label,
  value,
  hint,
  tone = "default",
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "warn" | "good";
}) {
  const toneClass =
    tone === "warn" ? "text-amber-600" : tone === "good" ? "text-emerald-600" : "text-foreground";
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Icon className="h-4 w-4" aria-hidden />
        <p className="text-xs font-medium uppercase tracking-wider">{label}</p>
      </div>
      <p className={`mt-2 font-display text-2xl font-bold ${toneClass}`}>{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function CmsSystemHealthPanel({ data }: { data: SystemHealthData }) {
  const warn = data.failedLogins24h >= 5;

  return (
    <div className="space-y-6">
      {/* DB status band */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-4">
        <Database className={`h-5 w-5 ${data.dbOk ? "text-emerald-600" : "text-destructive"}`} aria-hidden />
        <div className="flex-1">
          <p className="text-sm font-semibold">
            Database {data.dbOk ? "reachable" : "unreachable"}
            {data.dbLatencyMs !== null ? ` · ${data.dbLatencyMs} ms round-trip` : ""}
          </p>
          <p className="text-xs text-muted-foreground">
            Snapshot taken {new Date(data.generatedAt).toLocaleString()} · PKT calendar day {data.pktToday}
          </p>
        </div>
        {data.activeTheme ? (
          <Badge variant="secondary" className="gap-1.5">
            <CalendarHeart className="h-3 w-3" aria-hidden /> {data.activeTheme}
          </Badge>
        ) : null}
      </div>

      {/* KPI tiles */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Tile icon={Users} label="Users" value={String(data.users)} hint={`${data.staff} staff · ${data.students} students`} />
        <Tile icon={UserCheck} label="Enrollments" value={String(data.enrollments)} hint={`${data.courses} courses published catalogue`} />
        <Tile
          icon={FolderOpen}
          label="Media storage"
          value={bytesToHuman(data.mediaBytes)}
          hint={`${data.mediaAssets} assets (chunks + inline)`}
        />
        <Tile
          icon={AlertTriangle}
          label="Failed logins · 24h"
          value={String(data.failedLogins24h)}
          hint={warn ? "Review AuditLog — possible brute force" : "Within normal range"}
          tone={warn ? "warn" : "good"}
        />
        <Tile icon={FileText} label="Admissions open" value={String(data.applicationsPending)} hint="Applications in an active pipeline state" />
        <Tile icon={Inbox} label="Requests pending" value={String(data.requestsPending)} hint="Student requests awaiting review" />
        <Tile icon={Blocks} label="Connector events · 24h" value={String(data.webhookEvents24h)} hint="Inbound webhooks + test pings" />
        <Tile icon={Activity} label="Active theme" value={data.activeTheme ?? "None"} hint={data.activeThemeBanner ?? "Default palette in effect"} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Integration readiness */}
        <div className="rounded-xl border bg-card p-4">
          <h3 className="text-sm font-semibold">Integration readiness (env)</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Env-var NAMES only — values are never displayed. Configure from the Integration Centre.
          </p>
          <ul className="mt-3 space-y-2">
            {data.integrations.map((i) => (
              <li key={i.provider} className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{i.displayName}</p>
                  {i.missing.length > 0 ? (
                    <p className="truncate font-mono text-[10px] text-muted-foreground">missing: {i.missing.join(", ")}</p>
                  ) : (
                    <p className="font-mono text-[10px] text-emerald-600">all required vars present</p>
                  )}
                </div>
                <Badge variant={i.ready ? "default" : "secondary"} className="shrink-0">
                  {i.ready ? "ready" : "needs env"}
                </Badge>
              </li>
            ))}
          </ul>
        </div>

        {/* Audit trail */}
        <div className="rounded-xl border bg-card p-4">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden /> Audit trail — latest 12
          </h3>
          <ScrollArea className="mt-3 h-[300px] rounded-lg border">
            <ul className="divide-y">
              {data.audit.length === 0 ? (
                <li className="p-4 text-sm text-muted-foreground">No audit entries yet.</li>
              ) : (
                data.audit.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-3 p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm">
                        <span className="font-mono text-xs font-semibold">{a.action}</span> · {a.entity}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {a.actorEmail} ({a.actorRole})
                      </p>
                    </div>
                    <p className="shrink-0 font-mono text-[10px] text-muted-foreground">
                      {new Date(a.createdAt).toLocaleString()}
                    </p>
                  </li>
                ))
              )}
            </ul>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}
