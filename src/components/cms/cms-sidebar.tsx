"use client";

/**
 * Pine Hills CMS 2026 — elite sidebar.
 * Collapsible (icon-only when collapsed), grouped by the 8 modules from the
 * One Click CMS 2026 proposal. Active item gets a gold left-rail + soft fill.
 * Hover reveals a tooltip with the module name when collapsed.
 *
 * Task: CMS-ELITE-REBUILD-1
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Blocks,
  Bus,
  CalendarDays,
  ClipboardList,
  FileText,
  Fingerprint,
  GraduationCap,
  KeyRound,
  LayoutDashboard,
  type LucideIcon,
  Megaphone,
  MessageSquare,
  Package,
  Receipt,
  ScrollText,
  Settings as SettingsIcon,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  Award,
  ClipboardCheck,
  Home,
  UserCog,
  BarChart3,
  Images,
  CalendarHeart,
  Inbox,
  PanelsTopLeft,
  ListTree,
  Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export type NavGroup =
  | "overview"
  | "ai_exams"
  | "people"
  | "lms"
  | "attendance"
  | "finance"
  | "comms"
  | "operations"
  | "admissions"
  | "website"
  | "system";

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  group: NavGroup;
  badge?: string;
  /** Mark brand-new modules added in CMS 2026 rebuild. */
  isNew?: boolean;
  /** Mark modules whose core feature is REAL in phase 1 (vs Coming Soon). */
  isLive?: boolean;
}

export const CMS_NAV: NavItem[] = [
  // ---- Overview ----
  { title: "Dashboard", href: "/cms/dashboard", icon: LayoutDashboard, group: "overview" },
  { title: "Reports", href: "/cms/reports", icon: BarChart3, group: "overview" },

  // ---- Module 1: AI & Examination Management ----
  { title: "Exams", href: "/cms/exams", icon: BookOpen, group: "ai_exams" },
  { title: "AI Test Creation", href: "/cms/ai-exam", icon: Sparkles, group: "ai_exams", isNew: true, isLive: true },
  { title: "DMC Generation", href: "/cms/dmc", icon: FileText, group: "ai_exams", isNew: true, isLive: true },
  { title: "Certificates", href: "/cms/certificates", icon: Award, group: "ai_exams", isNew: true, isLive: true },

  // ---- People (Students + Staff + HR) ----
  { title: "Students", href: "/cms/students", icon: GraduationCap, group: "people" },
  { title: "Staff", href: "/cms/staff", icon: Users, group: "people" },
  { title: "Salary Slips", href: "/cms/salary-slips", icon: Wallet, group: "people", isNew: true, isLive: true },

  // ---- Module 3: LMS & Learning Management ----
  { title: "Timetable", href: "/cms/timetable", icon: CalendarDays, group: "lms" },
  { title: "LMS Hub", href: "/cms/lms", icon: BookOpen, group: "lms", isNew: true },

  // ---- Module 4: Attendance Management ----
  { title: "Attendance", href: "/cms/attendance", icon: Fingerprint, group: "attendance" },
  { title: "Leave Applications", href: "/cms/leaves", icon: ClipboardCheck, group: "attendance", isNew: true },
  { title: "Scholarships", href: "/cms/scholarships", icon: Award, group: "attendance", isNew: true },

  // ---- Module 5: Finance, Fees & Inventory ----
  { title: "Fees", href: "/cms/fees", icon: Receipt, group: "finance" },
  { title: "Inventory & Vendors", href: "/cms/inventory", icon: Package, group: "finance", isNew: true },

  // ---- Module 6: Communication & Notifications ----
  { title: "Announcements", href: "/cms/announcements", icon: Megaphone, group: "comms" },
  { title: "SMS Center", href: "/cms/sms", icon: MessageSquare, group: "comms" },
  { title: "Assignments", href: "/cms/assignments", icon: ClipboardList, group: "comms", isNew: true },

  // ---- Module 7: Campus Operations & Portals ----
  { title: "Front Desk", href: "/cms/frontdesk", icon: ClipboardList, group: "operations", isNew: true },
  { title: "Hostel", href: "/cms/hostel", icon: Home, group: "operations", isNew: true },
  { title: "Transport", href: "/cms/transport", icon: Bus, group: "operations", isNew: true },
  { title: "Parent Portal", href: "/cms/parent-portal", icon: UserCog, group: "operations", isNew: true },

  // ---- Admissions pipeline ----
  { title: "Admissions", href: "/cms/admissions", icon: ClipboardList, group: "admissions" },

  // ---- Website (media & seasonal identity) ----
  { title: "Student Requests", href: "/cms/requests", icon: Inbox, group: "website", isNew: true, isLive: true },
  { title: "Media Library", href: "/cms/media", icon: Images, group: "website", isNew: true, isLive: true },
  { title: "Seasonal Themes", href: "/cms/seasonal", icon: CalendarHeart, group: "website", isNew: true, isLive: true },
  { title: "Homepage Sections", href: "/cms/homepage", icon: PanelsTopLeft, group: "website", isNew: true, isLive: true },
  { title: "Navigation", href: "/cms/navigation", icon: ListTree, group: "website", isNew: true, isLive: true },

  // ---- Module 8: System-wide ----
  { title: "Integration Centre", href: "/cms/integrations", icon: Blocks, group: "system", isNew: true, isLive: true },
  { title: "System Health", href: "/cms/health", icon: Activity, group: "system", isNew: true, isLive: true },
  { title: "Settings", href: "/cms/settings", icon: SettingsIcon, group: "system" },
  { title: "Change Password", href: "/cms/change-password", icon: KeyRound, group: "system" },
];

const GROUP_LABELS: Record<NavGroup, string> = {
  overview: "Overview",
  ai_exams: "AI & Examination",
  people: "People & HR",
  lms: "LMS & Learning",
  attendance: "Attendance & Leaves",
  finance: "Finance & Inventory",
  comms: "Communication",
  operations: "Campus Operations",
  admissions: "Admissions",
  website: "Website",
  system: "System",
};

const GROUP_ORDER: NavGroup[] = [
  "overview",
  "ai_exams",
  "people",
  "lms",
  "attendance",
  "finance",
  "comms",
  "operations",
  "admissions",
  "website",
  "system",
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/cms/dashboard") return pathname === "/cms/dashboard" || pathname === "/cms";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Nav list component (hoisted to module scope so it is not re-created during
 * render — react-hooks/static-components). Rendered inside the sidebar shell.
 */
function CmsNavList({ pathname, collapsed }: { pathname: string; collapsed: boolean }) {
  return (
    <nav className="flex-1 overflow-y-auto px-2 py-3 cms-scroll" aria-label="CMS navigation">
      {GROUP_ORDER.map((group) => {
        const items = CMS_NAV.filter((i) => i.group === group);
        if (items.length === 0) return null;
        return (
          <div key={group} className="mb-3.5">
            {!collapsed ? (
              <div className="cms-mono px-3 py-2 text-[9px]">{GROUP_LABELS[group]}</div>
            ) : (
              <div className="mx-2 my-2 h-px bg-[#1A1A1A]" aria-hidden />
            )}
            <ul className="space-y-0.5">
              {items.map((item) => {
                const active = isActive(pathname, item.href);
                const Icon = item.icon;
                const link = (
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] transition-all duration-200",
                      collapsed && "justify-center px-0",
                      active
                        ? "bg-amber-500/10 text-[#E8D9A8]"
                        : "text-[#9A958C] hover:bg-white/[0.03] hover:text-[#F8F6F0]",
                    )}
                  >
                    {/* Active gold left-rail */}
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
                    {!collapsed ? <span className="truncate font-medium">{item.title}</span> : null}
                    {!collapsed && item.isNew ? (
                      <span className="ml-auto rounded-full border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-wider text-[#D4AF37]">
                        New
                      </span>
                    ) : null}
                    {!collapsed && item.badge ? (
                      <span className="ml-auto rounded-full bg-[#B8941F]/20 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#E8D9A8]">
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                );
                return (
                  <li key={item.href}>
                    {collapsed ? (
                      <Tooltip>
                        <TooltipTrigger asChild>{link}</TooltipTrigger>
                        <TooltipContent side="right" sideOffset={8} className="border-[#232323] bg-[#181818] text-[#F8F6F0]">
                          <p className="text-xs font-medium">{item.title}</p>
                          <p className="cms-mono text-[9px] text-[#B8941F]">{GROUP_LABELS[group]}</p>
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      link
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

export function CmsSidebar({
  collapsed = false,
  impersonator = null,
  target = null,
}: {
  collapsed?: boolean;
  impersonator?: { sub: string; email: string; name: string } | null;
  target?: { name: string; email: string } | null;
}) {
  const pathname = usePathname();

  return (
    <TooltipProvider delayDuration={150}>
      <aside
        data-cms-sidebar
        className={cn(
          "cms-sidebar-shell flex h-full flex-col border-r border-[#1A1A1A] bg-[#0A0A0A] transition-all duration-300",
          collapsed ? "w-[76px]" : "w-[256px]",
        )}
      >
        {/* Brand */}
        <div className="flex h-16 shrink-0 items-center border-b border-[#1A1A1A] px-4">
          <Link
            href="/cms/dashboard"
            className="flex items-center gap-3 overflow-hidden focus-ring rounded-lg"
          >
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-[#B8941F]/30 bg-gradient-to-b from-[#1A1606] to-[#0E0B03] shadow-[0_4px_14px_rgba(212,175,55,0.12)]">
              <img
                src="/real-assets/logo.png"
                alt="Pine Hills INAHS crest"
                className="size-7 object-contain"
              />
            </div>
            {!collapsed ? (
              <div className="min-w-0 flex-1">
                <p className="cms-display truncate text-[13px] font-bold leading-tight text-[#F8F6F0]">
                  Pine Hills
                </p>
                <p className="cms-mono text-[9px] text-[#B8941F]">CMS · 2026</p>
              </div>
            ) : null}
          </Link>
        </div>

        <CmsNavList pathname={pathname} collapsed={collapsed} />

        {/* Footer */}
        <div className="border-t border-[#1A1A1A] p-3">
          {impersonator && target ? (
            <div
              role="status"
              className={cn(
                "relative mb-2 overflow-hidden rounded-xl border border-amber-500/30 bg-gradient-to-br from-amber-950/40 to-red-950/30 p-3",
                collapsed && "px-2",
              )}
            >
              <div className="flex items-center gap-2">
                <ShieldAlert className="size-3.5 shrink-0 text-amber-400" />
                {!collapsed ? (
                  <p className="cms-mono text-[9px] uppercase tracking-wider text-amber-300/90">
                    Impersonating
                  </p>
                ) : null}
              </div>
              {!collapsed ? (
                <>
                  <p className="mt-1 truncate text-[11px] font-medium text-amber-100">
                    {target.name}
                  </p>
                  <p className="truncate text-[10px] text-amber-200/70">
                    {target.email}
                  </p>
                  <p className="mt-1.5 text-[9px] leading-snug text-amber-200/50">
                    Audit trail: {impersonator.email}
                  </p>
                </>
              ) : (
                <p className="mt-1 text-center text-[9px] text-amber-200/70">IMP</p>
              )}
              <div className="cms-gold-line-top mt-2" aria-hidden />
            </div>
          ) : null}
          {!collapsed ? (
            <div className="relative overflow-hidden rounded-xl border border-[#1A1A1A] bg-gradient-to-b from-[#0F0F0F] to-[#0A0A0A] p-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-3.5 text-[#B8941F]" />
                <p className="cms-mono text-[9px] text-[#9A958C]">Secure session</p>
              </div>
              <p className="mt-1.5 text-[11px] leading-tight text-[#6E6A63]">
                Encrypted · 8h expiry · audit-logged
              </p>
              <div className="cms-gold-line-top mt-2" aria-hidden />
            </div>
          ) : (
            <div className="flex justify-center">
              <ScrollText className="size-4 text-[#6E6A63]" />
            </div>
          )}
        </div>
      </aside>
    </TooltipProvider>
  );
}
