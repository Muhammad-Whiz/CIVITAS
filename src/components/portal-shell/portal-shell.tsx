"use client";

/**
 * PortalShell - shared dark "obsidian + gold" application shell for the
 * staff portals (Exam Controller / Principal). Mirrors the CMS ERP look
 * (obsidian background, glass topbar, gold active states) while staying
 * self-contained so it never touches CMS components.
 *
 * Features:
 *  - Collapsible desktop sidebar (persisted per-portal in sessionStorage)
 *  - Overlay drawer on mobile (auto-closes on navigation)
 *  - Sticky topbar with page title, user chip and sign-out
 *  - Active-route gold highlight driven by usePathname
 */

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardList,
  FileCheck2,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ScrollText,
  ShieldCheck,
  X,
} from "lucide-react";
import { initialsOf } from "@/lib/portal-format";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

/**
 * Icon registry — server layouts pass nav items as plain serialisable data
 * (component functions cannot cross the server → client boundary), so the
 * shell maps these keys to lucide icons on the client.
 */
const ICONS: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard,
  schedule: ClipboardList,
  shield: ShieldCheck,
  approvals: FileCheck2,
  reports: ScrollText,
};

export type PortalNavItem = {
  href: string;
  label: string;
  /** Registry key (see ICONS) — falls back to the dashboard icon. */
  icon: string;
  /** Match exactly instead of by prefix (dashboard roots). */
  exact?: boolean;
};

export type PortalShellUser = {
  name: string;
  email: string;
  role: string;
};

type PortalShellProps = {
  /** e.g. "Exam Controller" / "Principal's Office" */
  portalLabel: string;
  /** small mono tag under the brand, e.g. "Examinations Wing" */
  portalTag: string;
  nav: PortalNavItem[];
  user: PortalShellUser;
  /** sessionStorage key for the collapsed state */
  storageKey: string;
  children: React.ReactNode;
};

function isActivePath(pathname: string, item: PortalNavItem): boolean {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function PortalShell({ portalLabel, portalTag, nav, user, storageKey, children }: PortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Restore persisted collapse state (SSR-safe: applied after mount,
  // deferred out of the synchronous effect body to avoid cascading renders).
  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = window.sessionStorage.getItem(storageKey);
    } catch {
      // ignore
    }
    if (stored !== "1") return;
    const raf = requestAnimationFrame(() => setCollapsed(true));
    return () => cancelAnimationFrame(raf);
  }, [storageKey]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(storageKey, collapsed ? "1" : "0");
    } catch {
      // ignore
    }
  }, [collapsed, storageKey]);

  const active = nav.find((item) => isActivePath(pathname, item));
  const pageTitle = active?.label ?? portalLabel;

  const signOut = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/session", { method: "DELETE" });
      router.push("/cms");
      router.refresh();
    } catch {
      setLoggingOut(false);
    }
  };

  const initials = initialsOf(user.name) || "PH";

  const navLinks = (onNavigate?: () => void) =>
    nav.map((item) => {
      const isActive = isActivePath(pathname, item);
      const Icon = ICONS[item.icon] ?? LayoutDashboard;
      return (
        <Link
          key={item.href}
          href={item.href}
          onClick={onNavigate}
          aria-current={isActive ? "page" : undefined}
          title={collapsed ? item.label : undefined}
          className={cn(
            "group relative flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8941F]",
            collapsed && "justify-center px-0",
            isActive
              ? "bg-white/[0.06] text-[#E8D9A8]"
              : "text-[#B5B0A6] hover:bg-white/[0.04] hover:text-[#F8F6F0]"
          )}
        >
          {isActive && <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-[#B8941F]" aria-hidden />}
          <Icon className={cn("size-4 shrink-0", isActive ? "text-[#B8941F]" : "text-[#6E6A63] group-hover:text-[#B8941F]")} aria-hidden />
          {!collapsed && <span className="truncate font-medium">{item.label}</span>}
        </Link>
      );
    });

  const brand = (
    <Link href={nav[0]?.href ?? "/"} className="flex items-center gap-3 rounded-xl px-2 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8941F]">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-[#B8941F]/30 bg-[#1A1606]">
        <Image src="/real-assets/logo.png" alt="Pine Hills INAHS crest" width={24} height={24} className="size-6 object-contain" />
      </span>
      {!collapsed && (
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="truncate text-sm font-bold tracking-tight text-[#F8F6F0]">Pine Hills INAHS</span>
          <span className="truncate font-mono text-[9px] uppercase tracking-[0.22em] text-[#B8941F]">{portalTag}</span>
        </span>
      )}
    </Link>
  );

  const signOutButton = () => (
    <button
      type="button"
      onClick={() => void signOut()}
      disabled={loggingOut}
      className={cn(
        "flex min-h-11 w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-[#B5B0A6] transition-colors hover:bg-[#B33030]/10 hover:text-[#E08A8A] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8941F]",
        collapsed && "justify-center px-0"
      )}
    >
      {loggingOut ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <LogOut className="size-4" aria-hidden />}
      {!collapsed && <span>{loggingOut ? "Signing out…" : "Sign out"}</span>}
    </button>
  );

  return (
    <div className="relative flex min-h-svh bg-[#0A0A0A] text-[#F8F6F0] antialiased">
      {/* ---------- Desktop sidebar ---------- */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-[#232323] bg-[#0A0A0A] transition-[width] duration-300 md:flex",
          collapsed ? "w-[76px]" : "w-[264px]"
        )}
      >
        <div className={cn("flex items-center border-b border-[#1F1F1F] px-3 py-4", collapsed && "justify-center px-0")}>
          {brand}
        </div>

        <nav aria-label={`${portalLabel} navigation`} className={cn("flex-1 space-y-1 overflow-y-auto px-3 py-4", collapsed && "px-2")}>
          {navLinks()}
        </nav>

        <div className="space-y-2 border-t border-[#1F1F1F] px-3 py-4">
          {!collapsed && (
            <div className="flex items-center gap-3 rounded-xl bg-white/[0.03] px-3 py-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#1B2D1B] font-mono text-[11px] font-semibold text-[#B8941F]">
                {initials}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold text-[#F8F6F0]">{user.name}</span>
                <span className="block truncate font-mono text-[9px] uppercase tracking-[0.16em] text-[#6E6A63]">
                  {user.role.replace(/_/g, " ")}
                </span>
              </span>
            </div>
          )}
          {collapsed && (
            <div className="flex justify-center">
              <span className="grid size-8 place-items-center rounded-full bg-[#1B2D1B] font-mono text-[11px] font-semibold text-[#B8941F]">
                {initials}
              </span>
            </div>
          )}
          {signOutButton()}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "flex min-h-11 w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-[#6E6A63] transition-colors hover:bg-white/[0.04] hover:text-[#B5B0A6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8941F]",
              collapsed && "justify-center px-0"
            )}
          >
            {(collapsed ? <PanelLeftOpen className="size-4" aria-hidden /> : <PanelLeftClose className="size-4" aria-hidden />)}
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>

      {/* ---------- Mobile drawer ---------- */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label={`${portalLabel} navigation`}>
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-[280px] flex-col border-r border-[#232323] bg-[#0A0A0A] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#1F1F1F] px-3 py-4">
              {brand}
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="grid size-9 place-items-center rounded-lg text-[#B5B0A6] hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8941F]"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">{navLinks(() => setMobileOpen(false))}</nav>
            <div className="space-y-2 border-t border-[#1F1F1F] px-3 py-4">
              <div className="flex items-center gap-3 rounded-xl bg-white/[0.03] px-3 py-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#1B2D1B] font-mono text-[11px] font-semibold text-[#B8941F]">
                  {initials}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold text-[#F8F6F0]">{user.name}</span>
                  <span className="block truncate font-mono text-[9px] uppercase tracking-[0.16em] text-[#6E6A63]">
                    {user.role.replace(/_/g, " ")}
                  </span>
                </span>
              </div>
              {signOutButton()}
            </div>
          </div>
        </div>
      )}

      {/* ---------- Main column ---------- */}
      <div className={cn("flex min-w-0 flex-1 flex-col transition-[padding] duration-300", collapsed ? "md:pl-[76px]" : "md:pl-[264px]")}>
        {/* NB: a <div>, not <header> — matches the CMS chrome-hiding convention. */}
        <div className="sticky top-0 z-30 border-b border-[#232323] bg-[#0A0A0A]/85 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="grid size-10 place-items-center rounded-lg border border-[#232323] text-[#B5B0A6] transition-colors hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8941F] md:hidden"
            >
              <Menu className="size-4" aria-hidden />
            </button>
            <div className="min-w-0">
              <p className="truncate font-mono text-[9px] uppercase tracking-[0.22em] text-[#B8941F]">{portalLabel}</p>
              <h1 className="truncate text-base font-bold tracking-tight text-[#F8F6F0]">{pageTitle}</h1>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <span className="hidden items-center gap-2 rounded-full border border-[#232323] bg-white/[0.03] px-3 py-1.5 sm:flex">
                <span className="cms-dot cms-dot-gold" aria-hidden />
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#B5B0A6]">{user.role.replace(/_/g, " ")}</span>
              </span>
              <span className="grid size-9 place-items-center rounded-full border border-[#232323] bg-[#1B2D1B] font-mono text-[11px] font-semibold text-[#B8941F]">
                {initials}
              </span>
            </div>
          </div>
          <div className="h-px w-full bg-gradient-to-r from-[#B8941F]/50 via-[#B8941F]/10 to-transparent" aria-hidden />
        </div>

        <main className="flex-1 px-4 pb-12 pt-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1400px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
