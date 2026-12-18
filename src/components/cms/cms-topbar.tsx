"use client";

/**
 * Pine Hills CMS - top bar with global search, notifications, profile.
 * Compact obsidian bar, gold accents, monospace micro-labels.
 */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bell,
  ChevronDown,
  Command,
  ExternalLink,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings as SettingsIcon,
  Sparkles,
} from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CMS_NAV, type NavItem } from "@/components/cms/cms-sidebar";
import { initialsOf, roleLabel } from "@/components/cms/cms-ui-bits";
import { cn } from "@/lib/utils";

export interface CmsUser {
  name: string;
  email: string;
  role: string;
}

interface CmsTopbarProps {
  user: CmsUser;
  collapsed: boolean;
  onToggleSidebar: () => void;
  notifications?: Array<{
    id: string;
    title: string;
    description: string;
    createdAt: string;
    type: string;
  }>;
}

const SECTION_TITLES: Record<string, string> = Object.fromEntries(
  CMS_NAV.map((item: NavItem) => [item.href, item.title]),
);

export function CmsTopbar({ user, collapsed, onToggleSidebar, notifications = [] }: CmsTopbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const go = useCallback(
    (href: string) => {
      setPaletteOpen(false);
      router.push(href);
    },
    [router],
  );

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/login", { method: "DELETE" });
    } catch {
      // ignore
    }
    window.location.assign("/cms");
  }, []);

  const sectionTitle = useMemo(() => {
    if (SECTION_TITLES[pathname]) return SECTION_TITLES[pathname];
    const base = CMS_NAV.find((i) => pathname.startsWith(i.href));
    return base?.title ?? "Console";
  }, [pathname]);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-[#1A1A1A] bg-[#0A0A0A]/90 px-3 backdrop-blur-xl sm:px-5">
        <button
          onClick={onToggleSidebar}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="flex size-9 items-center justify-center rounded-lg text-[#9A958C] transition-colors hover:bg-[#181818] hover:text-[#F8F6F0]"
        >
          {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
        </button>
        <Separator orientation="vertical" className="h-5 bg-[#1F1F1F]" />
        <div className="min-w-0 flex-1">
          <p className="cms-mono text-[9px] text-[#6E6A63]">{sectionTitle}</p>
          <h1 className="cms-display truncate text-[15px] font-semibold text-[#F8F6F0]">
            {sectionTitle}
          </h1>
        </div>

        {/* Search trigger */}
        <Button
          variant="outline"
          onClick={() => setPaletteOpen(true)}
          aria-label="Open command palette (Control or Command + K)"
          className="hidden h-9 gap-2 rounded-lg border-[#232323] bg-[#0F0F0F] pr-3 text-xs text-[#9A958C] hover:border-[#B8941F]/40 hover:text-[#F8F6F0] sm:flex"
        >
          <Search className="size-3.5" />
          <span className="cms-mono">Search</span>
          <kbd className="pointer-events-none flex items-center gap-0.5 rounded border border-[#232323] bg-[#181818] px-1.5 py-0.5 font-mono text-[10px] text-[#6E6A63]">
            <Command className="size-2.5" />K
          </kbd>
        </Button>
        <Button
          variant="ghost"
          onClick={() => setPaletteOpen(true)}
          aria-label="Open command palette"
          className="size-9 rounded-lg p-0 text-[#9A958C] hover:bg-[#181818] hover:text-[#F8F6F0] sm:hidden"
        >
          <Search className="size-4" />
        </Button>

        {/* Notifications */}
        <Popover open={notifOpen} onOpenChange={setNotifOpen}>
          <PopoverTrigger asChild>
            <button
              aria-label="Notifications"
              className="relative flex size-9 items-center justify-center rounded-lg text-[#9A958C] transition-colors hover:bg-[#181818] hover:text-[#F8F6F0]"
            >
              <Bell className="size-4" />
              {notifications.length > 0 ? (
                <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-[#B8941F]" />
              ) : null}
            </button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            className="w-80 border-[#232323] bg-[#181818] p-0 text-[#F8F6F0]"
          >
            <div className="flex items-center justify-between border-b border-[#1F1F1F] px-4 py-3">
              <p className="cms-display text-sm font-semibold">Notifications</p>
              <Badge className="border-[#B8941F]/40 bg-[#B8941F]/10 font-mono text-[10px] text-[#E8D9A8]">
                {notifications.length} new
              </Badge>
            </div>
            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <Bell className="mx-auto size-5 text-[#6E6A63]" />
                  <p className="mt-2 text-xs text-[#9A958C]">You&apos;re all caught up.</p>
                </div>
              ) : (
                notifications.slice(0, 8).map((n) => (
                  <div
                    key={n.id}
                    className="border-b border-[#1A1A1A] px-4 py-3 transition-colors hover:bg-[#1F1F1F]"
                  >
                    <div className="flex items-start gap-2">
                      <span
                        className={cn(
                          "cms-dot mt-1.5",
                          n.type === "fee" && "cms-dot-gold",
                          n.type === "admission" && "cms-dot-info",
                          n.type === "attendance" && "cms-dot-warning",
                          n.type === "exam" && "cms-dot-success",
                        )}
                        aria-hidden
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-[#F8F6F0]">{n.title}</p>
                        <p className="mt-0.5 line-clamp-2 text-[11px] text-[#9A958C]">
                          {n.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </PopoverContent>
        </Popover>

        {/* Profile */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              aria-label="Account menu"
              className="flex items-center gap-2 rounded-lg border border-[#232323] bg-[#0F0F0F] py-1 pl-1 pr-2 transition-colors hover:border-[#B8941F]/40"
            >
              <Avatar className="size-7 rounded-md border border-[#B8941F]/30 bg-[#1A1606]">
                <AvatarFallback className="rounded-md bg-[#1A1606] font-mono text-[11px] font-bold text-[#E8D9A8]">
                  {initialsOf(user.name)}
                </AvatarFallback>
              </Avatar>
              <ChevronDown className="size-3 text-[#6E6A63]" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-60 border-[#232323] bg-[#181818] text-[#F8F6F0]"
          >
            <DropdownMenuLabel className="space-y-1">
              <p className="text-sm font-semibold text-[#F8F6F0]">{user.name}</p>
              <p className="truncate text-xs text-[#9A958C]">{user.email}</p>
              <Badge
                variant="outline"
                className="mt-1.5 border-[#B8941F]/40 bg-[#B8941F]/10 font-mono text-[10px] uppercase tracking-wider text-[#E8D9A8]"
              >
                {roleLabel(user.role)}
              </Badge>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-[#1F1F1F]" />
            <DropdownMenuItem asChild>
              <Link href="/cms/settings" className="cursor-pointer">
                <SettingsIcon className="size-3.5" /> Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/" className="cursor-pointer" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="size-3.5" /> Open public site
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-[#1F1F1F]" />
            <DropdownMenuItem
              onClick={logout}
              variant="destructive"
              className="cursor-pointer text-[#E08080] focus:bg-[#B33030]/15 focus:text-[#E08080]"
            >
              <LogOut className="size-3.5" /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <CommandDialog
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        className="border-[#232323]"
      >
        <CommandInput
          placeholder="Search pages and quick actions…"
          className="font-sans"
        />
        <CommandList className="max-h-[400px]">
          <CommandEmpty className="text-sm text-[#9A958C]">No results found.</CommandEmpty>
          <CommandGroup heading="Navigation">
            {CMS_NAV.map((item) => (
              <CommandItem
                key={item.href}
                value={item.title}
                onSelect={() => go(item.href)}
                className="text-sm text-[#B5B0A6] data-[selected=true]:bg-[#1F1F1F] data-[selected=true]:text-[#E8D9A8]"
              >
                <item.icon className="size-3.5" />
                {item.title}
                <span className="ml-auto font-mono text-[10px] text-[#6E6A63]">{item.href}</span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Quick actions">
            <CommandItem
              value="review new applications"
              onSelect={() => go("/cms/admissions?status=new")}
              className="text-sm text-[#B5B0A6] data-[selected=true]:bg-[#1F1F1F] data-[selected=true]:text-[#E8D9A8]"
            >
              <ClipboardListIcon /> Review new applications
              <Sparkles className="ml-auto size-3.5 text-[#B8941F]" />
            </CommandItem>
            <CommandItem
              value="post an announcement"
              onSelect={() => go("/cms/announcements?new=1")}
              className="text-sm text-[#B5B0A6] data-[selected=true]:bg-[#1F1F1F] data-[selected=true]:text-[#E8D9A8]"
            >
              <BellIcon /> Post an announcement
            </CommandItem>
            <CommandItem
              value="compose sms blast"
              onSelect={() => go("/cms/sms")}
              className="text-sm text-[#B5B0A6] data-[selected=true]:bg-[#1F1F1F] data-[selected=true]:text-[#E8D9A8]"
            >
              <MessageIcon /> Compose SMS blast
            </CommandItem>
            <CommandItem
              value="generate fee voucher"
              onSelect={() => go("/cms/fees?new=1")}
              className="text-sm text-[#B5B0A6] data-[selected=true]:bg-[#1F1F1F] data-[selected=true]:text-[#E8D9A8]"
            >
              <VoucherIcon /> Generate fee voucher
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}

function ClipboardListIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="8" height="4" x="8" y="2" rx="1" />
      <path d="M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2" />
      <path d="m9 14 2 2 4-4" />
    </svg>
  );
}
function BellIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10.268 21a2 2 0 0 0 3.464 0" />
      <path d="M3.262 15H3a8.004 8.004 0 0 0 7 8.816" />
      <path d="M21 8a8 8 0 0 0-3-6.16" />
      <path d="M16 12a4 4 0 0 0-4-4" />
      <path d="M22 16.92V12a10 10 0 0 0-16-7.95" />
      <path d="M5 12a8 8 0 0 0-1.95 4" />
    </svg>
  );
}
function MessageIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M7.9 20A9 9 0 0 0 3 18.85A9 9 0 0 1 12 3a9 9 0 0 1 9 9a9 9 0 0 1-8.5 8.5" />
      <path d="M3 18.85V21a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3" />
      <path d="M8 12h.01" />
      <path d="M12 12h.01" />
      <path d="M16 12h.01" />
    </svg>
  );
}
function VoucherIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 11V7a2 2 0 0 1 2-2h11l4 4v6a2 2 0 0 1-2 2" />
      <path d="M3 11h4v6h11" />
      <path d="M14 17v-3" />
      <path d="M10 17v-3" />
    </svg>
  );
}
