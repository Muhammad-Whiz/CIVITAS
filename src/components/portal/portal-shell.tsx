"use client";

/**
 * PortalShell - the Student Portal application shell.
 *
 * Rendered by /portal/layout.tsx for every route under /portal. On the
 * sign-in screen (pathname "/portal") it renders children bare so the
 * premium split-screen login gets the full viewport; everywhere else it
 * wraps content in the shadcn sidebar shell (collapsible "icon" mode,
 * Sheet sidebar on mobile, sticky topbar with breadcrumb + theme toggle
 * + user menu).
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  ChevronDown,
  ExternalLink,
  FileText,
  KeyRound,
  LayoutDashboard,
  Megaphone,
  Receipt,
  SendHorizonal,
  UserRound,
} from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { PortalThemeToggle } from "@/components/portal/portal-theme-toggle";
import { useLogout } from "@/components/portal/logout-button";
import { initialsOf } from "@/lib/portal-format";
import { cn } from "@/lib/utils";

type ShellUser = {
  name: string;
  email: string;
  rollNo?: string;
  programName?: string;
  semester?: number;
};

const NAV_ITEMS = [
  { title: "Dashboard", href: "/portal/dashboard", icon: LayoutDashboard },
  { title: "My Courses", href: "/portal/courses", icon: BookOpen },
  { title: "Requests", href: "/portal/requests", icon: SendHorizonal },
  { title: "Documents", href: "/portal/documents", icon: FileText },
  { title: "Fees", href: "/portal/fees", icon: Receipt },
  { title: "Announcements", href: "/portal/announcements", icon: Megaphone },
  { title: "Calendar", href: "/portal/calendar", icon: CalendarDays },
  { title: "Profile", href: "/portal/profile", icon: UserRound },
  { title: "Change Password", href: "/portal/change-password", icon: KeyRound },
] as const;

function Brand() {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton size="lg" asChild tooltip="Pine Hills - Student Portal">
          <Link href="/portal/dashboard" className="gap-3" aria-label="Pine Hills Student Portal - Dashboard">
            <span className="relative grid size-8 shrink-0 place-items-center overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-black/10">
              <Image src="/real-assets/logo.png" alt="" width={26} height={26} className="h-[26px] w-[26px] object-contain" />
            </span>
            <span className="flex min-w-0 flex-col leading-none">
              <span className="font-display text-[15px] font-bold tracking-tight text-sidebar-foreground">Pine Hills</span>
              <span className="font-mono-label mt-1 text-[9px] tracking-[0.2em] text-gold">Student Portal</span>
            </span>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

export function PortalShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [user, setUser] = useState<ShellUser | null>(null);
  const { logout, loggingOut } = useLogout();

  const isAuthScreen = pathname === "/portal" || pathname === "/portal/login";

  useEffect(() => {
    if (isAuthScreen) return;
    let cancelled = false;
    fetch("/api/portal/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data?.student) {
          setUser({
            name: data.student.name,
            email: data.student.email,
            rollNo: data.student.rollNo,
            programName: data.student.programName,
            semester: data.student.semester,
          });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isAuthScreen]);

  // Sign-in screen - no application chrome.
  if (isAuthScreen) return <>{children}</>;

  const active = NAV_ITEMS.find((item) =>
    item.href === "/portal/dashboard" ? pathname === item.href : pathname.startsWith(item.href)
  );
  const pageTitle = active?.title ?? "Student Portal";

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader className="border-b border-sidebar-border/70 pb-3">
          <Brand />
        </SidebarHeader>

        <SidebarContent className="px-1 py-2">
          <SidebarGroup>
            <SidebarGroupLabel>Digital Campus</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {NAV_ITEMS.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={active?.href === item.href}
                      tooltip={item.title}
                      className="min-h-11 data-[active=true]:shadow-[inset_2px_0_0_0_var(--gold)]"
                    >
                      <Link href={item.href}>
                        <item.icon aria-hidden />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="border-t border-sidebar-border/70 pb-4">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Main website" className="min-h-11">
                <Link href="/" target="_blank" rel="noreferrer">
                  <ExternalLink aria-hidden />
                  <span>Main website</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip="Sign out"
                onClick={() => void logout()}
                disabled={loggingOut}
                className="min-h-11 text-sidebar-foreground/80 hover:bg-destructive/10 hover:text-destructive active:bg-destructive/10 active:text-destructive"
              >
                <LogOutIcon spinning={loggingOut} />
                <span>{loggingOut ? "Signing out…" : "Sign out"}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="min-h-svh">
        {/* NB: a <div>, not <header> - the shared app-chrome CSS hides the
            public site's first <header> when body[data-chrome="app"]. */}
        <div className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <SidebarTrigger className="size-9" aria-label="Toggle sidebar" />
            <Separator orientation="vertical" className="h-5" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  {active ? (
                    <BreadcrumbLink asChild>
                      <Link href="/portal/dashboard">Student Portal</Link>
                    </BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage>Student Portal</BreadcrumbPage>
                  )}
                </BreadcrumbItem>
                {active && (
                  <>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage>{pageTitle}</BreadcrumbPage>
                    </BreadcrumbItem>
                  </>
                )}
              </BreadcrumbList>
            </Breadcrumb>

            <div className="ml-auto flex items-center gap-2">
              <PortalThemeToggle />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="Account menu"
                    className="flex min-h-11 items-center gap-2 rounded-full border border-border bg-background/60 py-1 pl-1 pr-2.5 transition-colors hover:border-gold focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Avatar className="size-7">
                      <AvatarFallback className="bg-pine font-semibold text-gold text-[11px] dark:bg-pine-deep">
                        {user ? initialsOf(user.name) : <UserRound className="h-3.5 w-3.5" aria-hidden />}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden max-w-[160px] truncate text-[13px] font-medium sm:block">
                      {user?.name ?? "Student"}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 rounded-2xl">
                  <DropdownMenuLabel className="py-3">
                    <span className="block truncate text-sm font-semibold">{user?.name ?? "Student"}</span>
                    {user?.rollNo ? (
                      <span className="mt-0.5 block font-mono-label text-[10px] text-gold">
                        {user.rollNo} · Sem {user.semester}
                      </span>
                    ) : null}
                    {user?.email ? (
                      <span className="mt-1 block truncate text-xs font-normal text-muted-foreground">{user.email}</span>
                    ) : null}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild className="min-h-11">
                    <Link href="/portal/profile">
                      <UserRound aria-hidden />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="min-h-11">
                    <Link href="/" target="_blank" rel="noreferrer">
                      <ExternalLink aria-hidden />
                      Main website
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="min-h-11 text-destructive focus:text-destructive"
                    disabled={loggingOut}
                    onSelect={(event) => {
                      event.preventDefault();
                      void logout();
                    }}
                  >
                    <LogOutIcon spinning={loggingOut} />
                    {loggingOut ? "Signing out…" : "Sign out"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          <div className="h-px w-full bg-linear-to-r from-gold/50 via-gold/10 to-transparent" aria-hidden />
        </div>

        <div className="flex-1 px-4 pb-10 pt-6 sm:px-6 lg:px-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}

function LogOutIcon({ spinning }: { spinning: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-4 w-4", spinning && "animate-spin")}
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" x2="9" y1="12" y2="12" />
    </svg>
  );
}
