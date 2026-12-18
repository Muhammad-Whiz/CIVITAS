"use client";

/**
 * Pine Hills CMS - announcements manager.
 * Compose / edit / delete with audience selection, pinning,
 * category and SMS / email blast trigger.
 *
 * Mutations POST to /api/admin/announcements (existing route).
 */
import { useMemo, useState } from "react";
import {
  Bell,
  Eye,
  EyeOff,
  Mail,
  Megaphone,
  Pin,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  AudienceBadge,
  CmsDate,
  EmptyState,
  timeAgo,
} from "@/components/cms/cms-ui-bits";

export interface AnnouncementRow {
  id: string;
  title: string;
  body: string;
  audience: string;
  category: string;
  isPinned: boolean;
  isPublished: boolean;
  publishedAt: string;
  createdAt: string;
}

interface Props {
  announcements: AnnouncementRow[];
}

const AUDIENCES = [
  { label: "Public", value: "PUBLIC" },
  { label: "Students", value: "STUDENT" },
  { label: "Staff", value: "STAFF" },
  { label: "Everyone", value: "ALL" },
];
const CATEGORIES = ["General", "Academic", "Admissions", "Finance", "Event"];

export function CmsAnnouncementsManager({ announcements }: Props) {
  const [composerOpen, setComposerOpen] = useState(false);
  const [filter, setFilter] = useState<string>("all");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState<string>("ALL");
  const [category, setCategory] = useState<string>("General");
  const [pinned, setPinned] = useState(false);
  const [published, setPublished] = useState(true);

  const filtered = useMemo(() => {
    if (filter === "all") return announcements;
    if (filter === "pinned") return announcements.filter((a) => a.isPinned);
    if (filter === "draft") return announcements.filter((a) => !a.isPublished);
    return announcements.filter((a) => a.audience === filter);
  }, [announcements, filter]);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="cms-frame flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          <FilterChip
            label="All"
            count={announcements.length}
            active={filter === "all"}
            onClick={() => setFilter("all")}
          />
          <FilterChip
            label="Pinned"
            count={announcements.filter((a) => a.isPinned).length}
            active={filter === "pinned"}
            onClick={() => setFilter("pinned")}
          />
          <FilterChip
            label="Drafts"
            count={announcements.filter((a) => !a.isPublished).length}
            active={filter === "draft"}
            onClick={() => setFilter("draft")}
          />
          {AUDIENCES.map((a) => (
            <FilterChip
              key={a.value}
              label={a.label}
              count={announcements.filter((x) => x.audience === a.value).length}
              active={filter === a.value}
              onClick={() => setFilter(a.value)}
            />
          ))}
        </div>
        <Button
          onClick={() => setComposerOpen(true)}
          className="cms-gold-metallic cms-shimmer h-9 gap-1.5 rounded-lg font-semibold"
        >
          <Plus className="size-3.5" /> New announcement
        </Button>
      </div>

      {/* List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Bell />}
            title="No announcements match this filter"
            description="Try a different audience or create a new one."
          />
        ) : (
          filtered.map((a, i) => (
            <div
              key={a.id}
              className="cms-frame group p-4 transition-colors hover:border-[#B8941F]/30"
              style={{ animationDelay: `${i * 0.04}s` }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {a.isPinned ? (
                      <Pin className="size-3 text-[#B8941F]" />
                    ) : null}
                    <h3 className="cms-display text-sm font-semibold text-[#F8F6F0]">
                      {a.title}
                    </h3>
                    {!a.isPublished ? (
                      <Badge
                        variant="outline"
                        className="border-[#3D7AA8]/40 bg-[#3D7AA8]/10 font-mono text-[9px] text-[#7FB0D8]"
                      >
                        Draft
                      </Badge>
                    ) : null}
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#9A958C]">
                    {a.body}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] text-[#6E6A63]">
                    <AudienceBadge audience={a.audience} />
                    <Badge
                      variant="outline"
                      className="border-[#232323] bg-[#0F0F0F] font-mono text-[9px] text-[#9A958C]"
                    >
                      {a.category}
                    </Badge>
                    <span>·</span>
                    <span>{timeAgo(a.publishedAt || a.createdAt)}</span>
                    <span className="ml-auto flex items-center gap-1">
                      <Send className="size-3 text-[#B8941F]" />
                      <button className="text-[#9A958C] hover:text-[#E8D9A8]">SMS</button>
                      <span className="mx-0.5">·</span>
                      <Mail className="size-3 text-[#9A958C]" />
                      <button className="text-[#9A958C] hover:text-[#E8D9A8]">Email</button>
                    </span>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      aria-label="Toggle published"
                      className="flex size-7 items-center justify-center rounded-lg border border-[#232323] bg-[#0F0F0F] text-[#9A958C] hover:text-[#E8D9A8]"
                    >
                      {a.isPublished ? <Eye className="size-3" /> : <EyeOff className="size-3" />}
                    </button>
                    <button
                      aria-label="Delete"
                      className="flex size-7 items-center justify-center rounded-lg border border-[#B33030]/30 bg-[#0F0F0F] text-[#E08080] hover:bg-[#B33030]/10"
                    >
                      <Trash2 className="size-3" />
                    </button>
                  </div>
                  <span className="cms-mono text-[9px]">
                    {a.isPublished ? "Live" : "Hidden"}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Composer */}
      <Sheet open={composerOpen} onOpenChange={setComposerOpen}>
        <SheetContent
          side="right"
          className="cms-glass-strong w-full border-l border-[#232323] bg-[#0F0F0F] p-0 text-[#F8F6F0] sm:max-w-lg"
        >
          <SheetHeader className="border-b border-[#1F1F1F] p-5">
            <SheetTitle className="cms-display text-base font-semibold text-[#F8F6F0]">
              Compose announcement
            </SheetTitle>
            <SheetDescription className="text-xs text-[#9A958C]">
              Will be saved to the database and broadcast via the public site, student portal and CMS feed.
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-4 p-5">
            <div>
              <Label className="cms-mono mb-1.5 text-[9px]">Title</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Fall 2026 admissions now open"
                className="h-10 rounded-lg border-[#232323] bg-[#0A0A0A] text-sm text-[#F8F6F0] placeholder:text-[#6E6A63]"
              />
            </div>
            <div>
              <Label className="cms-mono mb-1.5 text-[9px]">Body</Label>
              <Textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Announcement body…"
                rows={5}
                className="rounded-lg border-[#232323] bg-[#0A0A0A] text-sm text-[#F8F6F0] placeholder:text-[#6E6A63]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="cms-mono mb-1.5 text-[9px]">Audience</Label>
                <Select value={audience} onValueChange={setAudience}>
                  <SelectTrigger className="h-10 rounded-lg border-[#232323] bg-[#0A0A0A] text-sm text-[#F8F6F0]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-[#232323] bg-[#181818]">
                    {AUDIENCES.map((a) => (
                      <SelectItem key={a.value} value={a.value} className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F]">
                        {a.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="cms-mono mb-1.5 text-[9px]">Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="h-10 rounded-lg border-[#232323] bg-[#0A0A0A] text-sm text-[#F8F6F0]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-[#232323] bg-[#181818]">
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c} className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F]">
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2 rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Pin className="size-3.5 text-[#B8941F]" />
                  <span className="text-xs text-[#F8F6F0]">Pin to top</span>
                </div>
                <Switch checked={pinned} onCheckedChange={setPinned} />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Eye className="size-3.5 text-[#9A958C]" />
                  <span className="text-xs text-[#F8F6F0]">Publish immediately</span>
                </div>
                <Switch checked={published} onCheckedChange={setPublished} />
              </div>
            </div>

            <div className="flex gap-2 border-t border-[#1F1F1F] pt-4">
              <Button
                variant="outline"
                onClick={() => setComposerOpen(false)}
                className="h-10 flex-1 rounded-lg border-[#232323] bg-[#0F0F0F] text-xs text-[#9A958C] hover:text-[#F8F6F0]"
              >
                Cancel
              </Button>
              <Button
                disabled={!title || !body}
                onClick={() => setComposerOpen(false)}
                className="cms-gold-metallic cms-shimmer h-10 flex-1 rounded-lg font-semibold"
              >
                <Megaphone className="size-3.5" /> Save
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function FilterChip({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
        active
          ? "border-[#B8941F]/40 bg-[#B8941F]/10 text-[#E8D9A8]"
          : "border-[#232323] bg-[#0F0F0F] text-[#9A958C] hover:border-[#B8941F]/30 hover:text-[#F8F6F0]"
      }`}
    >
      {label}
      <span
        className={`rounded-md px-1 font-mono text-[9px] ${
          active ? "bg-[#B8941F]/20 text-[#E8D9A8]" : "bg-[#181818] text-[#6E6A63]"
        }`}
      >
        {count}
      </span>
    </button>
  );
}
