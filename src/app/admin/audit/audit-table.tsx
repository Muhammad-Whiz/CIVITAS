"use client";

/**
 * Audit trail viewer (spec §26) - latest 200 entries, newest first.
 * who · what · when · from where · before/after.
 */
import { useMemo, useState } from "react";
import { Search, ScrollText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { AdminDate, AuditActionBadge, EmptyState, roleLabel } from "@/components/admin/ui-bits";
import { FadeIn } from "@/components/admin/motion-bits";

export type AuditEntry = {
  id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  entity: string;
  entityId: string | null;
  before: string | null;
  after: string | null;
  ip: string | null;
  createdAt: string | Date;
};

function shortDetail(before: string | null, after: string | null): string {
  try {
    if (after) {
      const o = JSON.parse(after) as Record<string, unknown>;
      const k = Object.keys(o)[0];
      if (k) return `${k} → ${String(o[k]).slice(0, 40)}`;
    }
    if (before) {
      const o = JSON.parse(before) as Record<string, unknown>;
      const k = Object.keys(o)[0];
      if (k) return `${k}: ${String(o[k]).slice(0, 40)}`;
    }
  } catch {
    /* raw strings are fine */
  }
  return before ?? after ?? "";
}

export function AuditTable({ entries, viewerRole }: { entries: AuditEntry[]; viewerRole: string }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) =>
      `${e.actorEmail} ${e.actorRole} ${e.action} ${e.entity} ${e.entityId ?? ""} ${e.ip ?? ""}`.toLowerCase().includes(q)
    );
  }, [entries, query]);

  const distinctActors = useMemo(() => new Set(entries.map((e) => e.actorEmail)).size, [entries]);

  return (
    <div className="space-y-5">
      <FadeIn>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono-label text-muted-foreground">Security · Spec §26</p>
            <h2 className="display-tight mt-1 text-2xl sm:text-3xl">Audit Log</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Latest {entries.length} entries, newest first · {distinctActors} distinct actor{distinctActors === 1 ? "" : "s"} · viewed as {roleLabel(viewerRole)}
            </p>
          </div>
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search actor, action, entity, IP…"
              aria-label="Search audit log"
              className="h-9 rounded-full pl-9"
            />
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={0.05}>
        <Card className="rounded-2xl py-0">
          <CardContent className="p-0">
            {filtered.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={<ScrollText />}
                  title={query ? "No entries match your search" : "No audit entries yet"}
                  description={
                    query
                      ? "Try a different actor, action or entity."
                      : "Every sign-in and content mutation is recorded here automatically."
                  }
                />
              </div>
            ) : (
              <div className="max-h-[620px] overflow-auto rounded-2xl">
                <Table>
                  <TableHeader className="sticky top-0 z-10 bg-card shadow-[0_1px_0_0_var(--border)]">
                    <TableRow>
                      <TableHead className="pl-5">Actor</TableHead>
                      <TableHead className="hidden sm:table-cell">Role</TableHead>
                      <TableHead>Action</TableHead>
                      <TableHead>Entity</TableHead>
                      <TableHead className="hidden lg:table-cell">Change</TableHead>
                      <TableHead className="hidden xl:table-cell">IP</TableHead>
                      <TableHead className="pr-5">When</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((e) => (
                      <TableRow key={e.id} className="transition-colors hover:bg-muted/40">
                        <TableCell className="max-w-[220px] truncate pl-5 font-medium">{e.actorEmail}</TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <span className="text-xs text-muted-foreground">{roleLabel(e.actorRole)}</span>
                        </TableCell>
                        <TableCell>
                          <AuditActionBadge action={e.action} />
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">{e.entity}</span>
                          {e.entityId ? (
                            <span className="block max-w-[160px] truncate font-mono text-[11px] text-muted-foreground">
                              {e.entityId}
                            </span>
                          ) : null}
                        </TableCell>
                        <TableCell className="hidden max-w-[240px] lg:table-cell">
                          {e.before || e.after ? (
                            <TooltipProvider delayDuration={150}>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span className="block max-w-[240px] truncate font-mono text-[11px] text-muted-foreground">
                                    {shortDetail(e.before, e.after)}
                                  </span>
                                </TooltipTrigger>
                                <TooltipContent className="max-w-xs break-all font-mono text-[11px]">
                                  {e.before ? <p>before: {e.before}</p> : null}
                                  {e.after ? <p>after: {e.after}</p> : null}
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell className="hidden font-mono text-[11px] text-muted-foreground xl:table-cell">
                          {e.ip ?? "-"}
                        </TableCell>
                        <TableCell className="pr-5">
                          <AdminDate date={e.createdAt} withTime />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </FadeIn>
    </div>
  );
}
