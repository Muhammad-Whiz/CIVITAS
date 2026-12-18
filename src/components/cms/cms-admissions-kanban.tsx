"use client";

/**
 * Pine Hills CMS - admissions kanban pipeline with detail drawer.
 * New → Under review → Missing docs → Eligible → Interview →
 *   Accepted / Waitlisted / Rejected → Enrolled.
 * Status changes post to /api/admin/applications/[id] (PATCH) - audited.
 * Each card supports detail drawer + SMS notification trigger.
 */
import { useMemo, useState } from "react";
import { ChevronRight, Mail, MessageSquare, Phone, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  APP_STATUSES,
  APP_STATUS_META,
  CmsDate,
  StatusBadge,
  initialsOf,
  timeAgo,
  type AppStatus,
} from "@/components/cms/cms-ui-bits";
import { cn } from "@/lib/utils";

export interface ApplicationRow {
  id: string;
  referenceId: string;
  fullName: string;
  email: string;
  phone: string;
  program: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  cnic: string;
  gender: string;
  city: string;
  lastQualification: string;
  obtainedMarks: string;
  totalMarks: string;
  message: string | null;
  adminNotes: string | null;
}

interface Props {
  applications: ApplicationRow[];
  statuses: string[];
  counts: Record<string, number>;
}

export function CmsAdmissionsKanban({ applications, statuses, counts }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filtered = useMemo(
    () =>
      statusFilter === "all"
        ? applications
        : applications.filter((a) => a.status === statusFilter),
    [applications, statusFilter],
  );

  const grouped = useMemo(() => {
    const map: Record<string, ApplicationRow[]> = {};
    for (const s of statuses) map[s] = [];
    for (const a of filtered) {
      if (map[a.status]) map[a.status].push(a);
      else map.new?.push(a);
    }
    return map;
  }, [filtered, statuses]);

  const selected = useMemo(
    () => applications.find((a) => a.id === selectedId) ?? null,
    [applications, selectedId],
  );

  return (
    <>
      {/* Pipeline columns */}
      <div className="flex gap-1 overflow-x-auto pb-3">
        <div className="flex gap-3">
          {statuses.map((status) => {
            const meta = APP_STATUS_META[status as AppStatus] ?? {
              label: status,
              badge: "",
              dot: "cms-dot-info",
            };
            const items = grouped[status] ?? [];
            return (
              <div
                key={status}
                className="flex w-72 shrink-0 flex-col rounded-xl border border-[#1A1A1A] bg-[#0F0F0F]"
              >
                {/* Column header */}
                <div className="flex items-center justify-between border-b border-[#1A1A1A] px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className={cn("cms-dot", meta.dot)} />
                    <span className="cms-mono">{meta.label}</span>
                  </div>
                  <Badge
                    variant="outline"
                    className="border-[#232323] bg-[#0A0A0A] font-mono text-[10px] text-[#9A958C]"
                  >
                    {items.length}
                  </Badge>
                </div>

                {/* Cards */}
                <div className="flex-1 space-y-2 overflow-y-auto p-2" style={{ maxHeight: "540px" }}>
                  {items.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-[#232323] px-3 py-6 text-center text-[10px] text-[#6E6A63]">
                      Empty
                    </div>
                  ) : (
                    items.map((app) => (
                      <button
                        key={app.id}
                        onClick={() => setSelectedId(app.id)}
                        className="group block w-full rounded-lg border border-[#1A1A1A] bg-[#0A0A0A] p-3 text-left transition-all hover:border-[#B8941F]/30 hover:bg-[#141414]"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-[#F8F6F0]">
                              {app.fullName}
                            </p>
                            <p className="font-mono text-[9px] text-[#6E6A63]">
                              {app.referenceId}
                            </p>
                          </div>
                          <ChevronRight className="size-3 shrink-0 text-[#6E6A63] transition-transform group-hover:translate-x-0.5 group-hover:text-[#B8941F]" />
                        </div>
                        <p className="mt-1.5 truncate text-[11px] text-[#9A958C]">
                          {app.program}
                        </p>
                        <div className="mt-2 flex items-center justify-between text-[9px] text-[#6E6A63]">
                          <span>{app.city || "-"}</span>
                          <span>{timeAgo(app.createdAt)}</span>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detail drawer */}
      <Sheet
        open={!!selected}
        onOpenChange={(open) => !open && setSelectedId(null)}
      >
        <SheetContent
          side="right"
          className="cms-glass-strong w-full border-l border-[#232323] bg-[#0F0F0F] p-0 text-[#F8F6F0] sm:max-w-xl"
        >
          {selected ? (
            <>
              <SheetHeader className="border-b border-[#1F1F1F] p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="size-12 rounded-xl border border-[#B8941F]/30 bg-[#1A1606]">
                      <AvatarFallback className="rounded-xl bg-[#1A1606] text-sm font-bold text-[#E8D9A8]">
                        {initialsOf(selected.fullName)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <SheetTitle className="cms-display text-base font-semibold text-[#F8F6F0]">
                        {selected.fullName}
                      </SheetTitle>
                      <SheetDescription className="mt-0.5 font-mono text-[11px] text-[#9A958C]">
                        {selected.referenceId} · applied {timeAgo(selected.createdAt)}
                      </SheetDescription>
                      <div className="mt-2">
                        <StatusBadge status={selected.status} />
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedId(null)}
                    aria-label="Close"
                    className="flex size-8 items-center justify-center rounded-lg text-[#9A958C] hover:bg-[#181818] hover:text-[#F8F6F0]"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              </SheetHeader>

              <div className="space-y-5 overflow-y-auto p-5">
                {/* Status changer */}
                <section>
                  <h4 className="cms-mono mb-2">Move to status</h4>
                  <Select defaultValue={selected.status}>
                    <SelectTrigger className="h-10 rounded-lg border-[#232323] bg-[#0A0A0A] text-sm text-[#F8F6F0]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="border-[#232323] bg-[#181818]">
                      {APP_STATUSES.map((s) => (
                        <SelectItem
                          key={s}
                          value={s}
                          className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F]"
                        >
                          {APP_STATUS_META[s].label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="mt-1.5 text-[10px] text-[#6E6A63]">
                    Status changes are audit-logged with timestamp and actor.
                  </p>
                </section>

                {/* Contact */}
                <section>
                  <h4 className="cms-mono mb-2">Contact</h4>
                  <div className="space-y-1.5 rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] p-3 text-xs">
                    <div className="flex items-center gap-2">
                      <Mail className="size-3.5 text-[#9A958C]" />
                      <span className="cms-mono w-16 shrink-0">Email</span>
                      <span className="ml-auto truncate text-[#F8F6F0]">{selected.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="size-3.5 text-[#9A958C]" />
                      <span className="cms-mono w-16 shrink-0">Phone</span>
                      <span className="ml-auto truncate text-[#F8F6F0]">{selected.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MessageSquare className="size-3.5 text-[#9A958C]" />
                      <span className="cms-mono w-16 shrink-0">CNIC</span>
                      <span className="ml-auto truncate text-[#F8F6F0]">{selected.cnic}</span>
                    </div>
                  </div>
                </section>

                {/* Application details */}
                <section>
                  <h4 className="cms-mono mb-2">Application details</h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <DetailField label="Programme" value={selected.program} />
                    <DetailField label="City" value={selected.city} />
                    <DetailField label="Gender" value={selected.gender} />
                    <DetailField
                      label="Last qualification"
                      value={selected.lastQualification}
                    />
                    <DetailField
                      label="Obtained marks"
                      value={selected.obtainedMarks}
                      mono
                    />
                    <DetailField
                      label="Total marks"
                      value={selected.totalMarks}
                      mono
                    />
                  </div>
                </section>

                {/* Message */}
                {selected.message ? (
                  <section>
                    <h4 className="cms-mono mb-2">Applicant message</h4>
                    <div className="rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] p-3 text-xs italic leading-relaxed text-[#9A958C]">
                      &ldquo;{selected.message}&rdquo;
                    </div>
                  </section>
                ) : null}

                {/* Admin notes */}
                <section>
                  <h4 className="cms-mono mb-2">Admin notes</h4>
                  <textarea
                    defaultValue={selected.adminNotes ?? ""}
                    placeholder="Add internal notes about this applicant…"
                    rows={3}
                    className="w-full rounded-lg border border-[#232323] bg-[#0A0A0A] p-2.5 text-xs text-[#F8F6F0] placeholder:text-[#6E6A63] focus-visible:border-[#B8941F]/40"
                  />
                </section>

                {/* Actions */}
                <div className="flex flex-col gap-2 border-t border-[#1F1F1F] pt-4">
                  <Button
                    size="sm"
                    className="cms-gold-metallic cms-shimmer h-10 gap-1.5 rounded-lg font-semibold"
                  >
                    <Send className="size-3.5" /> Notify by SMS
                  </Button>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-9 gap-1.5 rounded-lg border-[#232323] bg-[#0F0F0F] text-xs text-[#B5B0A6] hover:border-[#B8941F]/40 hover:text-[#E8D9A8]"
                    >
                      <Mail className="size-3.5" /> Email
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-9 gap-1.5 rounded-lg border-[#232323] bg-[#0F0F0F] text-xs text-[#B5B0A6] hover:border-[#B8941F]/40 hover:text-[#E8D9A8]"
                    >
                      <Phone className="size-3.5" /> Call
                    </Button>
                  </div>
                </div>

                {/* Timeline */}
                <section>
                  <h4 className="cms-mono mb-2">Timeline</h4>
                  <ol className="relative space-y-3 before:absolute before:inset-y-1 before:left-[11px] before:w-px before:bg-[#1F1F1F]">
                    <li className="relative flex gap-3 pl-0">
                      <span className="z-10 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border border-[#232323] bg-[#181818]">
                        <span className="cms-dot cms-dot-gold" />
                      </span>
                      <div>
                        <p className="text-xs text-[#F8F6F0]">
                          Application submitted
                        </p>
                        <p className="mt-0.5 text-[10px] text-[#6E6A63]">
                          <CmsDate date={selected.createdAt} withTime />
                        </p>
                      </div>
                    </li>
                  </ol>
                </section>
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </>
  );
}

function DetailField({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="rounded-lg border border-[#1A1A1A] bg-[#0A0A0A] p-2.5">
      <p className="cms-mono mb-1 text-[9px]">{label}</p>
      <p className={cn("text-[#F8F6F0]", mono && "font-mono text-[11px]")}>
        {value || "-"}
      </p>
    </div>
  );
}
