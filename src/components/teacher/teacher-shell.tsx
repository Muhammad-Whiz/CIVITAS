"use client";

/**
 * Teacher Portal shell — compact sidebar + mobile top bar.
 * Visual language matches the CMS ERP shell (obsidian, gold left-rail
 * active states, mono labels) but slimmer: five module links, user
 * footer with sign-out. Mobile collapses into a Sheet drawer.
 */
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  CalendarCheck2,
  ClipboardPen,
  GraduationCap,
  LayoutDashboard,
  Loader2,
  type LucideIcon,
  Menu,
  BellRing,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export type TeacherUser = { name: string; email: string; role: string };

const NAV: { title: string; href: string; icon: LucideIcon }[] = [
  { title: "Dashboard", href: "/teacher", icon: LayoutDashboard },
  { title: "My Subjects", href: "/teacher/subjects", icon: BookOpen },
  { title: "Attendance", href: "/teacher/attendance", icon: CalendarCheck2 },
  { title: "Marks", href: "/teacher/marks", icon: ClipboardPen },
  { title: "Notifications", href: "/teacher/notifications", icon: BellRing },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/teacher") return pathname === "/teacher" || /^\/teacher\/?$/.test(pathname);
  return pathname === href || pathname.startsWith(`${href}/`);
}

async function signOut() {
  try {
    await fetch("/api/auth/login", { method: "DELETE" });
  } finally {
    window.location.href = "/cms";
  }
}

function NavLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <ul className="space-y-0.5" aria-label="Teacher portal navigation">
      {NAV.map((item) => {
        const active = isActive(pathname, item.href);
        const Icon = item.icon;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] transition-all duration-200",
                active
                  ? "bg-amber-500/10 text-[#E8D9A8]"
                  : "text-[#9A958C] hover:bg-white/[0.03] hover:text-[#F8F6F0]",
              )}
            >
              <span
                className={cn(
                  "absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-r-full bg-[#B8941F] transition-all duration-200",
                  active ? "opacity-100" : "opacity-0",
                )}
                aria-hidden
              />
              <Icon
                className={cn(
                  "size-4 shrink-0 transition-colors",
                  active ? "text-[#D4AF37]" : "text-[#8A857C] group-hover:text-[#E8D9A8]",
                )}
                strokeWidth={active ? 2 : 1.5}
              />
              <span className="truncate font-medium">{item.title}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/teacher" className="flex items-center gap-3 overflow-hidden rounded-lg focus-ring">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-[#B8941F]/30 bg-gradient-to-b from-[#1A1606] to-[#0E0B03] shadow-[0_4px_14px_rgba(212,175,55,0.12)]">
        <img src="/real-assets/logo.png" alt="Pine Hills INAHS crest" className="size-7 object-contain" />
      </div>
      {!compact ? (
        <div className="min-w-0 flex-1">
          <p className="cms-display truncate text-[13px] font-bold leading-tight text-[#F8F6F0]">Teacher Portal</p>
          <p className="cms-mono text-[9px] text-[#B8941F]">Pine Hills · INAHS</p>
        </div>
      ) : null}
    </Link>
  );
}

export function TeacherShell({ user, children }: { user: TeacherUser; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const doSignOut = async () => {
    setLoggingOut(true);
    await signOut();
  };

  const navWithClose = () => (
    <NavLinks
      pathname={pathname}
      onNavigate={() => {
        setMobileOpen(false);
        router.refresh();
      }}
    />
  );

  return (
    <div data-teacher-root className="relative flex min-h-svh bg-[#0A0A0A] text-[#F8F6F0] antialiased">
      {/* ---------- Desktop sidebar ---------- */}
      <aside
        data-teacher-sidebar
        className="sticky top-0 hidden h-svh w-[236px] shrink-0 flex-col border-r border-[#1A1A1A] bg-[#0A0A0A] lg:flex"
      >
        <div className="flex h-16 shrink-0 items-center border-b border-[#1A1A1A] px-4">
          <Brand />
        </div>
        <nav className="flex-1 overflow-y-auto px-2 py-3" aria-label="Teacher portal">
          {navWithClose()}
        </nav>
        <div className="border-t border-[#1A1A1A] p-3">
          <div className="relative overflow-hidden rounded-xl border border-[#1A1A1A] bg-gradient-to-b from-[#0F0F0F] to-[#0A0A0A] p-3">
            <div className="flex items-center gap-2">
              <GraduationCap className="size-3.5 text-[#B8941F]" />
              <p className="cms-mono text-[9px] text-[#9A958C]">Faculty</p>
            </div>
            <p className="mt-1.5 truncate text-[12px] font-medium leading-tight text-[#F8F6F0]">{user.name}</p>
            <p className="truncate text-[10px] text-[#6E6A63]">{user.email}</p>
            <button
              type="button"
              onClick={() => void doSignOut()}
              disabled={loggingOut}
              className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#232323] px-2 py-1.5 text-[11px] text-[#9A958C] transition-colors hover:border-[#B8941F]/40 hover:text-[#E8D9A8] disabled:opacity-60"
            >
              {loggingOut ? <Loader2 className="size-3 animate-spin" aria-hidden /> : <ShieldCheck className="size-3" aria-hidden />}
              Sign out
            </button>
            <div className="cms-gold-line-top mt-2.5" aria-hidden />
          </div>
        </div>
      </aside>

      {/* ---------- Mobile top bar ---------- */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-[#1A1A1A] bg-[#0A0A0A]/95 px-4 backdrop-blur lg:hidden">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              aria-label="Open navigation"
              className="flex size-10 items-center justify-center rounded-lg border border-[#232323] text-[#9A958C] transition-colors hover:text-[#F8F6F0]"
            >
              <Menu className="size-4" />
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-[264px] border-[#1A1A1A] bg-[#0A0A0A] p-0 text-[#F8F6F0]"
            >
              <div className="flex h-16 items-center border-b border-[#1A1A1A] px-4">
                <Brand />
              </div>
              <div className="px-2 py-3">
                <SheetTitle className="sr-only">Teacher portal navigation</SheetTitle>
                {navWithClose()}
              </div>
              <div className="border-t border-[#1A1A1A] p-4">
                <p className="truncate text-[12px] font-medium text-[#F8F6F0]">{user.name}</p>
                <p className="truncate text-[10px] text-[#6E6A63]">{user.email}</p>
              </div>
            </SheetContent>
          </Sheet>
          <Brand compact />
          <span className="ml-auto truncate text-[12px] text-[#9A958C]">{user.name}</span>
        </header>
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1200px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
