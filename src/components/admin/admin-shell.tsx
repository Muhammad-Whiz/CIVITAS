"use client";

/**
 * Pine Hills CMS - application shell (spec §30/§31).
 * Compact pine-green sidebar, topbar with command palette trigger,
 * local theme toggle, user identity + logout. Cmd/Ctrl+K palette.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BarChart3,
  Bell,
  CalendarDays,
  ClipboardList,
  ExternalLink,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  Receipt,
  ScrollText,
  Search,
  Settings as SettingsIcon,
  Sparkles,
  Users,
} from "lucide-react";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { AdminThemeToggle } from "@/components/admin/theme-toggle";
import { initialsOf, roleLabel } from "@/components/admin/ui-bits";
import { cn } from "@/lib/utils";

export type AdminUser = { name: string; email: string; role: string };

const NAV_ITEMS = [
  { title: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { title: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { title: "Applications", href: "/admin/applications", icon: ClipboardList },
  { title: "Faculty", href: "/admin/faculty", icon: Users },
  { title: "Events", href: "/admin/events", icon: CalendarDays },
  { title: "Documents", href: "/admin/documents", icon: FileText },
  { title: "Inquiries", href: "/admin/inquiries", icon: Mail },
  { title: "Vouchers", href: "/admin/vouchers", icon: Receipt },
  { title: "Admissions Campaign", href: "/admin/campaign", icon: Megaphone },
  { title: "Announcements", href: "/admin/announcements", icon: Bell },
  { title: "Students", href: "/admin/students", icon: GraduationCap },
  { title: "Recognition", href: "/admin/recognition", icon: Award },
  { title: "Settings", href: "/admin/settings", icon: SettingsIcon },
  { title: "Audit Log", href: "/admin/audit", icon: ScrollText },
] as const;

const SECTION_TITLES: Record<string, string> = Object.fromEntries(
  NAV_ITEMS.map((item) => [item.href, item.title])
);

function isActivePath(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({ user, children }: { user: AdminUser; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [paletteOpen, setPaletteOpen] = useState(false);

  /* ----- Cmd/Ctrl + K command palette ----- */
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
    [router]
  );

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/session", { method: "DELETE" });
    } finally {
      window.location.assign("/admin/login");
    }
  }, []);

  const sectionTitle = useMemo(() => {
    if (SECTION_TITLES[pathname]) return SECTION_TITLES[pathname];
    const base = NAV_ITEMS.find((i) => i.href !== "/admin" && pathname.startsWith(i.href));
    return base?.title ?? "Console";
  }, [pathname]);

  const runLogout = useCallback(() => {
    void logout();
  }, [logout]);

  return (
    <SidebarProvider className="admin-pine-sidebar">
      <Sidebar collapsible="icon" variant="sidebar" className="border-r-0">
        {/* Brand */}
        <SidebarHeader className="bg-transparent p-0">
          <div className="flex h-14 items-center gap-2.5 px-4 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gold">
              <img src="/real-assets/logo.png" alt="Pine Hills INAHS crest" className="size-7 object-contain" />
            </span>
            <span className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
              <span className="block truncate font-display text-sm font-bold leading-tight text-white">Pine Hills INAHS</span>
              <span className="font-mono-label text-white/40">CMS Console</span>
            </span>
          </div>
        </SidebarHeader>

        <SidebarContent className="bg-transparent">
          <SidebarGroup className="px-2 py-2">
            <SidebarGroupLabel className="px-2 text-white/35 group-data-[collapsible=icon]:hidden">
              Manage
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {NAV_ITEMS.map((item) => {
                  const active = isActivePath(pathname, item.href);
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={active}
                        tooltip={item.title}
                        className={cn(
                          "rounded-lg text-white/65 hover:bg-white/10 hover:text-white data-[active=true]:bg-white/12 data-[active=true]:text-gold",
                          "h-9 text-[13px] font-medium"
                        )}
                      >
                        <Link href={item.href}>
                          <item.icon className="size-4 shrink-0" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        {/* Identity + logout */}
        <SidebarFooter className="bg-transparent p-2 pb-4">
          <div className="rounded-xl bg-white/5 p-2 group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:p-2">
            <div className="flex items-center gap-2.5">
              <Avatar className="size-8 border border-white/15">
                <AvatarFallback className="bg-gold/90 text-[11px] font-bold text-pine">
                  {initialsOf(user.name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
                <p className="truncate text-[13px] font-semibold leading-tight text-white">{user.name}</p>
                <p className="truncate text-[11px] leading-tight text-white/45">{user.email}</p>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between gap-2 group-data-[collapsible=icon]:mt-0 group-data-[collapsible=icon]:hidden">
              <Badge variant="outline" className="border-gold/40 bg-gold/15 font-mono-label text-gold">
                {roleLabel(user.role)}
              </Badge>
              <button
                onClick={runLogout}
                aria-label="Sign out"
                title="Sign out"
                className="flex size-7 items-center justify-center rounded-lg text-white/50 transition-colors hover:bg-white/10 hover:text-white"
              >
                <LogOut className="size-3.5" />
              </button>
            </div>
          </div>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="min-h-svh bg-background">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background/85 px-3 backdrop-blur sm:px-5">
          <SidebarTrigger aria-label="Toggle sidebar" className="text-muted-foreground hover:text-foreground" />
          <Separator orientation="vertical" className="h-5" />
          <h1 className="truncate font-display text-[15px] font-semibold tracking-tight">{sectionTitle}</h1>

          <div className="ml-auto flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette (Control or Command + K)"
              className="h-9 gap-2 rounded-full pr-2.5 font-normal text-muted-foreground hover:text-foreground"
            >
              <Search className="size-3.5" />
              <span className="hidden sm:inline">Search…</span>
              <kbd className="pointer-events-none hidden select-none items-center gap-0.5 rounded border border-border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground sm:inline-flex">
                ⌘K
              </kbd>
            </Button>

            <AdminThemeToggle />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  aria-label="Account menu"
                  className="ml-0.5 flex size-9 items-center justify-center rounded-full border border-border bg-card transition-colors hover:border-gold/50"
                >
                  <span className="text-[11px] font-bold">{initialsOf(user.name)}</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="space-y-0.5">
                  <p className="text-sm font-semibold">{user.name}</p>
                  <p className="truncate text-xs font-normal text-muted-foreground">{user.email}</p>
                  <Badge variant="outline" className="mt-1 border-gold/40 bg-gold-soft font-mono-label text-amber-900 dark:text-amber-200">
                    {roleLabel(user.role)}
                  </Badge>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/" className="cursor-pointer">
                    <ExternalLink className="size-3.5" /> View public website
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={runLogout} variant="destructive" className="cursor-pointer">
                  <LogOut className="size-3.5" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1200px]">{children}</div>
        </main>
      </SidebarInset>

      {/* Command palette (spec §31) */}
      <CommandDialog open={paletteOpen} onOpenChange={setPaletteOpen} title="Pine Hills CMS" description="Search pages and quick actions">
        <CommandInput placeholder="Type a command or search…" />
        <CommandList className="max-h-[360px]">
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Go to">
            {NAV_ITEMS.map((item) => (
              <CommandItem key={item.href} value={item.title} onSelect={() => go(item.href)}>
                <item.icon />
                {item.title}
                <span className="text-muted-foreground ml-auto font-mono text-[10px]">{item.href}</span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Quick actions">
            <CommandItem value="Review new applications" onSelect={() => go("/admin/applications?status=new")}>
              <ClipboardList />
              Review new applications
              <Sparkles className="text-gold ml-auto size-3.5" />
            </CommandItem>
            <CommandItem value="Edit admissions campaign" onSelect={() => go("/admin/campaign")}>
              <Megaphone />
              Edit admissions campaign
            </CommandItem>
            <CommandItem value="Post an announcement" onSelect={() => go("/admin/announcements?new=1")}>
              <Bell />
              Post an announcement
            </CommandItem>
            <CommandItem value="Inspect audit log" onSelect={() => go("/admin/audit")}>
              <ScrollText />
              Inspect audit log
            </CommandItem>
            <CommandItem value="Open public website" onSelect={() => go("/")}>
              <ExternalLink />
              Open public website
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </SidebarProvider>
  );
}
