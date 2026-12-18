"use client";

/**
 * Pine Hills INAHS — Super-Luxury Editorial Navigation
 * ---------------------------------------------------------------------------
 * Three-band institutional chrome, Swiss-grade spacing, restrained gold light:
 *
 *   1. GOLD RIBBON          Signature Gold #F2B705 announcement marquee.
 *                           Collapses smoothly on scroll.
 *   2. INSTITUTIONAL BAR    Slim Deep Forest Green #102A23 strip: institution
 *                           label + direct phone line. Collapses on scroll.
 *   3. MAIN NAVIGATION      Warm Ivory #F5F1E7 (light) / Deep Forest Charcoal
 *                           #0B1210 (dark) bar. Shield emblem + editorial serif
 *                           masthead, six section links with champagne dots,
 *                           glass action pills, metallic gold Apply CTA.
 *
 * Every existing route, dropdown child, portal link, phone contact, theme
 * toggle and campaign-driven CTA is preserved. Zero em dashes in visible copy.
 */

import { AnimatePresence, motion, useReducedMotion, useMotionValue, useSpring } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  CalendarClock,
  CalendarDays,
  ChevronDown,
  Clock,
  Facebook,
  FileText,
  FlaskConical,
  GraduationCap,
  HeartPulse,
  Home,
  Instagram,
  Linkedin,
  MapPin,
  Menu,
  Moon,
  Search,
  Stethoscope,
  Sun,
  Users,
  X,
} from "lucide-react";
import { useTheme } from "next-themes";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { NAV, COLLEGE } from "@/lib/content";
import { SiteSearch, useSearchHotkey } from "@/components/site/site-search";
import { campaignStatusLine, useCampaign, type Campaign } from "./campaign-context";
import { AuroraCanvas, type AuroraVariant } from "./canvas/aurora-canvas";
import { cn } from "@/lib/utils";

/* Shared keyboard-focus ring — applied to every interactive element in the chrome.
   Mouse users never see it (focus-visible only), so the visual design is unchanged. */
const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/* ── Luxury palette (Royal Academic Collection) ─────────────────────────────
   Light: Warm Ivory surface, #18251F ink, #E2E4DB hairlines, crisp white glass.
   Dark:  Deep Forest Charcoal #0B1210 surface, #14201B raised glass,
          #F5F1E7 ink, #293A31 hairlines. Gold #F2B705 (= var(--gold)). */
const NAV_SURFACE =
  "bg-gradient-to-b from-[#F5F1E7]/96 to-[#F5F1E7]/90 dark:from-[#0B1210]/96 dark:to-[#0B1210]/90 backdrop-blur-xl";
const HAIRLINE = "border-[#E2E4DB] dark:border-[#293A31]";
const INK = "text-[#18251F] dark:text-[#F5F1E7]";
const INK_SOFT = "text-[#18251F]/62 dark:text-[#F5F1E7]/62";
const GLASS_PILL =
  "border-[#E2E4DB] bg-white/70 dark:border-[#293A31] dark:bg-[#14201B]/70 backdrop-blur-md";

/* Header container — the chrome aligns all three bands to one column. Slightly
   wider than .container-editorial at 2xl with tighter side padding so the full
   six-link row + four action pills always fit without pushing the Apply CTA
   off the viewport edge. */
const HEADER_CONTAINER =
  "mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 2xl:max-w-[1400px] 2xl:px-10";

type IconType = React.ComponentType<{ className?: string; strokeWidth?: number }>;

type Feature = {
  image?: string;
  badge?: string;
  title: string;
  subtitle: string;
  meta?: string[];
  ctas?: { label: string; href: string; icon: IconType }[];
  live?: boolean;
};

/* Per-section featured panels — surfaced inside every mega-menu (right column).
   Images are real institutional assets. No fabricated facts. */
const MEGA_FEATURES: Record<string, Feature> = {
  Institution: {
    image: "/real-assets/logo-official.png",
    badge: "Our Story",
    title: "Founded 2021",
    subtitle: "Khyber Medical University affiliated",
    meta: ["Abbottabad, KP", "8 programmes · 2 faculties"],
    ctas: [
      { label: "Schedule a Visit", href: "/contact", icon: MapPin },
      { label: "About Us", href: "/about", icon: ArrowUpRight },
    ],
  },
  Academics: {
    image: "/real-assets/nursing-college.jpg",
    badge: "Featured Programme",
    title: "BS Nursing",
    subtitle: "4-year professional degree",
    meta: ["Clinical at Ayub Medical", "KMU curriculum"],
    ctas: [
      { label: "View Curriculum", href: "/academics/nursing", icon: FileText },
      { label: "All Programmes", href: "/academics", icon: ArrowUpRight },
    ],
  },
  Admissions: {
    image: "/real-assets/campus-inhas.jpg",
    badge: "Intake Open",
    title: "Admissions Open",
    subtitle: "Fall 2026 intake",
    meta: ["Admissions Open", "5 simple steps"],
    ctas: [
      { label: "Apply Online", href: "/apply", icon: ArrowUpRight },
      { label: "Fee Structure", href: "/admissions/fee-structure", icon: FileText },
    ],
    live: true,
  },
  Experience: {
    image: "/real-assets/campus-inhas.jpg",
    badge: "Student Life",
    title: "Campus Life",
    subtitle: "Labs · Library · Hostels",
    meta: ["Modern facilities", "Separate hostels"],
    ctas: [
      { label: "Campus Tour", href: "/campus-life", icon: MapPin },
      { label: "Labs & Library", href: "/campus-life#labs", icon: ArrowUpRight },
    ],
  },
  Discover: {
    image: "/real-assets/nursing-college.jpg",
    badge: "Latest",
    title: "News & Events",
    subtitle: "Ceremonies · Visits · Announcements",
    meta: ["Capping ceremonies", "Hospital visits"],
    ctas: [
      { label: "Latest News", href: "/news", icon: ArrowUpRight },
      { label: "Journal", href: "/news#journal", icon: Calendar },
    ],
  },
};

/* Per-section column headers — two semantic category labels above the chunked
   link columns of every mega-menu. Structure without touching the flat NAV. */
const MEGA_HEADERS: Record<string, [string, string]> = {
  Institution: ["OUR STORY", "GOVERNANCE"],
  Academics: ["PROGRAMMES", "FACULTY"],
  Experience: ["CAMPUS LIFE", "FACILITIES"],
  Discover: ["NEWS", "JOURNAL"],
  Admissions: ["ADMISSIONS", "RESOURCES"],
};

/* Per-link micro-icons — 16px glyphs paired with every key menu link.
   Lookup by child label; falls back to ArrowUpRight (defensive). */
const MEGA_ICONS: Record<string, IconType> = {
  "About Pine Hills": Building2,
  Leadership: Users,
  Governance: Building2,
  "Recognition & Affiliations": Award,
  "Quality Enhancement Cell": FileText,
  Careers: Briefcase,
  "Our History": Clock,
  // Academics
  "All Programmes": GraduationCap,
  Nursing: HeartPulse,
  "Allied Health": Stethoscope,
  "Clinical Education": Stethoscope,
  Faculty: Users,
  // Experience
  "Campus Life": MapPin,
  "Labs & Skill Centres": FlaskConical,
  "Library & e-Library": BookOpen,
  Hostels: Home,
  // Discover
  "News & Events": CalendarDays,
  Journal: BookOpen,
  // Admissions
  "Admissions Overview": CalendarDays,
  "Admission Criteria": FileText,
  "Admission Schedule": CalendarClock,
  "Fee Structure": FileText,
  "Apply Online": ArrowUpRight,
};

/* Per-section signature silk — every dropdown carries its own AuroraCanvas
   colorway wash behind the links (candy-of-the-eye, still legible). */
const MEGA_SILK: Record<string, AuroraVariant> = {
  Institution: "cream",
  Academics: "jade",
  Admissions: "bordeaux",
  Experience: "rose",
  Discover: "ink",
};

/* ═══ PER-LINK SIGNATURE NAV — the candy-of-the-eye system ═══
   Six menus, six accent colorways, six distinct hover animations.
   Each accent also tints that menu's mega-panel ring, icon chips,
   section headers and the link's champagne dot, so hovering a link
   feels like opening its own little world. */
const NAV_SIGNATURE: Record<
  string,
  { accent: string; anim: string; dot?: boolean }
> = {
  // Institution — heritage champagne gold, the HALO bloom
  Institution: { accent: "#F2B705", anim: "nav-anim-halo" },
  // Academics — jade mint, the SWEEP underline
  Academics: { accent: "#7FD8B4", anim: "nav-anim-sweep" },
  // Experience — terracotta rose, the LIFT float
  Experience: { accent: "#E8926F", anim: "nav-anim-lift" },
  // Discover — lagoon aqua, the SHIMMER streak through the letters
  Discover: { accent: "#3FD1C4", anim: "nav-anim-shimmer" },
  // Welfare — orchid lavender, the BLOOM letter-spacing
  Welfare: { accent: "#B9A6DF", anim: "nav-anim-bloom" },
  // Admissions — ember sunset, the ORBIT comet ring
  Admissions: { accent: "#F2A24B", anim: "nav-anim-orbit" },
};

/* MagneticWrap — Framer Motion spring-shifts the inner content toward the
   cursor on hover, then springs back when the pointer leaves. Applied to the
   Apply CTA, phone button, Student Portal button, mobile CTAs and the drawer
   close button. */
function MagneticWrap({
  children,
  className,
  strength = 0.35,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 300, damping: 20 });
  const sy = useSpring(y, { stiffness: 300, damping: 20 });

  const handleMove = (e: React.MouseEvent<HTMLSpanElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left - rect.width / 2) * strength);
    y.set((e.clientY - rect.top - rect.height / 2) * strength);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.span
      style={{ x: sx, y: sy }}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      className={cn("inline-flex", className)}
    >
      {children}
    </motion.span>
  );
}

/* ChampagneDot — the signature link indicator. A 5px dot that springs to
   full glow when its link is hovered, active, or when the mega-menu is
   open. It carries its menu's own signature accent (--lk), so each section
   lights up in its own color. At rest it sits quietly at 40% opacity. */
function ChampagneDot({ lit, accent }: { lit: boolean; accent?: string }) {
  return (
    <motion.span
      aria-hidden="true"
      className="ml-1.5 inline-flex h-2.5 w-2.5 items-center justify-center"
      animate={{ scale: lit ? 1.35 : 1, opacity: lit ? 1 : 0.4 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
    >
      <span
        className="inline-block h-[5px] w-[5px] rounded-full transition-shadow duration-300"
        style={{
          background: accent ?? "var(--gold)",
          ...(lit
            ? {
                boxShadow: `0 0 10px 1.5px ${accent ?? "var(--gold)"}, 0 0 0 3px ${
                  accent ? `${accent}44` : "color-mix(in srgb, var(--gold) 26%, transparent)"
                }`,
              }
            : undefined),
        }}
      />
    </motion.span>
  );
}

/* ChevronGlyph — rotating chevron for the mobile drawer accordion. */
function ChevronGlyph({ expanded }: { expanded: boolean }) {
  return (
    <motion.span
      aria-hidden="true"
      className="inline-flex"
      animate={{ rotate: expanded ? 180 : 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
    >
      <ChevronDown className="h-4 w-4 text-gold" />
    </motion.span>
  );
}

function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      aria-label="Toggle light and dark theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      // next-themes mutates the <html> class after hydration; suppress the
      // cosmetic mismatch on the rotating icon so React doesn't warn.
      suppressHydrationWarning
      className={cn(
        "relative grid h-10 w-10 place-items-center rounded-full border shadow-sm transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-gold/60 hover:shadow-[0_0_16px_rgba(242,183,5,0.14)]",
        GLASS_PILL,
        FOCUS_RING,
        className
      )}
    >
      <motion.span
        key={resolvedTheme ?? "initial"}
        initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
        animate={{ rotate: 0, opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="block"
      >
        <Sun className="hidden h-[17px] w-[17px] text-[#18251F]/70 dark:block dark:text-[#F5F1E7]/75" />
        <Moon className="block h-[17px] w-[17px] text-[#18251F]/70 dark:hidden dark:text-[#F5F1E7]/75" />
      </motion.span>
    </button>
  );
}

/* Right-column featured panel — image, live status badge (for Admissions),
   meta line and quick CTAs. Renders real institutional content only. */
function MegaMenuFeature({ section, campaign }: { section: string; campaign: Campaign }) {
  const feature = MEGA_FEATURES[section];
  if (!feature) return null;
  return (
    <div className="flex flex-col gap-3 overflow-hidden rounded-2xl border border-gold/15 bg-[#FFFFFF]/60 p-3 dark:border-gold/10 dark:bg-[#0B1210]/50">
      {feature.image && (
        <div className="card-media relative aspect-[16/10] overflow-hidden">
          <Image
            src={feature.image}
            alt={feature.title}
            fill
            sizes="(min-width:1024px) 340px, 100vw"
            className="object-cover transition-transform duration-700 hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#102A23]/85 via-[#102A23]/15 to-transparent" />
          <div className="absolute left-3 top-3 flex items-center gap-1.5">
            {feature.badge && (
              <span className="font-mono-label rounded-full bg-gold px-2 py-0.5 text-[9px] text-[#241a0c]">
                {feature.badge}
              </span>
            )}
            {feature.live && (
              <span className="font-mono-label inline-flex items-center gap-1.5 rounded-full bg-[#102A23]/85 px-2 py-0.5 text-[9px] text-[#F5F1E7]">
                <span className="h-1.5 w-1.5 rounded-full bg-gold animate-pulse-ring" />
                Live
              </span>
            )}
          </div>
          <div className="absolute bottom-2.5 left-3 right-3">
            <p className="font-editorial text-[17px] font-semibold leading-tight text-white">
              {feature.title}
            </p>
            <p className="text-[11px] text-white/85">{feature.subtitle}</p>
          </div>
        </div>
      )}
      {feature.meta && feature.meta.length > 0 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 px-1">
          {feature.meta.map((m) => (
            <li key={m} className="font-mono-label text-[9px] text-muted-foreground">
              {m}
            </li>
          ))}
        </ul>
      )}
      {feature.ctas && feature.ctas.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {feature.ctas.map((cta) => (
            <Link
              key={cta.label}
              href={cta.href}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border border-[#E2E4DB] bg-[#FFFFFF]/70 px-3 py-1.5 text-[11px] font-medium text-[#18251F] transition-all duration-300 hover:border-gold hover:text-[#8a6d00] dark:border-[#293A31] dark:bg-[#14201B]/70 dark:text-[#F5F1E7] dark:hover:text-gold",
                FOCUS_RING
              )}
            >
              <cta.icon className="h-3 w-3" />
              {cta.label}
            </Link>
          ))}
        </div>
      )}
      {section === "Admissions" && campaign && (
        <p className="font-mono-label px-1 text-[9px] text-muted-foreground">
          {campaignStatusLine(campaign)}
        </p>
      )}
    </div>
  );
}

export type SiteHeaderNavOverrides = { hidden: string[]; order: string[] };

export function SiteHeader({ navOverrides }: { navOverrides?: SiteHeaderNavOverrides } = {}) {
  const pathname = usePathname();
  const campaign = useCampaign();
  const reduce = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  /* The Grand Index — signature command-palette search (⌘K / "/" / pill) */
  const [searchOpen, setSearchOpen] = useState(false);
  const openSearch = useCallback(() => {
    setOpenMenu(null);
    setSearchOpen(true);
  }, []);
  useSearchHotkey(openSearch);

  /* CMS navigation overrides — hide/reorder top-level menus from
     /cms/navigation. Falls back to the built-in NAV when absent. */
  const navItems = useMemo(() => {
    const hidden = new Set(navOverrides?.hidden ?? []);
    const order = navOverrides?.order ?? [];
    const visible = NAV.filter((item) => !hidden.has(item.label));
    if (order.length === 0) return visible;
    return [...visible].sort((a, b) => {
      const ia = order.indexOf(a.label);
      const ib = order.indexOf(b.label);
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    });
  }, [navOverrides]);

  // Per-CTA hover state — drives Framer Motion spring physics on the
  // Student Portal arrow + Apply Online diagonal arrow.
  const [portalHover, setPortalHover] = useState(false);
  const [applyHover, setApplyHover] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  /* Scroll behavior — the two upper bands (gold ribbon + institutional bar)
     collapse and the main navigation pins itself to the viewport edge. */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Body scroll lock when mobile drawer is open. */
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  /* Close desktop dropdown, mobile drawer, and any expanded mobile accordion
     on every route change. Render-time state adjustment (React's recommended
     pattern) instead of an effect. */
  const [prevPath, setPrevPath] = useState(pathname);
  if (pathname !== prevPath) {
    setPrevPath(pathname);
    setOpenMenu(null);
    setHoveredItem(null);
    setMobileOpen(false);
    setMobileExpanded(null);
  }

  /* Escape closes any open menu/drawer — standard WAI-ARIA pattern. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpenMenu(null);
      setHoveredItem(null);
      setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* Focus trap + arrow-key navigation inside the open mega-menu. Tab cycles
     within the menu; ArrowUp/ArrowDown move between menu items. */
  useEffect(() => {
    if (!openMenu || !menuRef.current) return;
    const menu = menuRef.current;
    const handleKey = (e: KeyboardEvent) => {
      const focusable = menu.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])'
      );
      if (focusable.length === 0) return;
      const items = Array.from(focusable);
      const idx = items.findIndex((el) => el === document.activeElement);
      if (e.key === "Tab") {
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (idx === -1) items[0]?.focus();
        else items[(idx + 1) % items.length]?.focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (idx === -1) items[items.length - 1]?.focus();
        else items[(idx - 1 + items.length) % items.length]?.focus();
      }
    };
    menu.addEventListener("keydown", handleKey);
    return () => menu.removeEventListener("keydown", handleKey);
  }, [openMenu]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href.split("#")[0]);

  const collapse = { duration: reduce ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] as const };

  const ctaLabel = campaign?.ctaLabel ?? "Apply Online";
  const ctaHref = campaign?.ctaHref ?? "/apply";

  return (
    <header className="sticky top-0 z-[80]">
      {/* ══════════════════ 1 · GOLD RIBBON ══════════════════
          Signature Gold #F2B705 announcement marquee. Ink-on-gold copy,
          deep-forest separators, a crimson urgency pulse and a live Apply
          Now link. Collapses smoothly on scroll so the navigation pins. */}
      <motion.div
        initial={false}
        animate={{ height: scrolled ? 0 : 30, opacity: scrolled ? 0 : 1 }}
        transition={collapse}
        className="overflow-hidden bg-[#F2B705]"
      >
        <div className="flex w-max animate-marquee items-center gap-8 py-[5px]">
          {[0, 1, 2, 3].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center gap-8" aria-hidden={dup > 0}>
              <span className="flex items-center gap-2 whitespace-nowrap text-[11.5px] font-bold tracking-wide text-[#241a0c]">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#102A23]" />
                Session 2026 Admissions Open
              </span>
              <span className="text-[#241a0c]/35" aria-hidden="true">•</span>
              <Link
                href="/apply"
                className="cursor-pointer whitespace-nowrap text-[11.5px] font-semibold tracking-wide text-[#102A23] underline-offset-2 hover:underline"
              >
                Apply Now
              </Link>
              <span className="text-[#241a0c]/35" aria-hidden="true">•</span>
              <span className="flex items-center gap-2 whitespace-nowrap text-[11.5px] font-bold tracking-wide text-[#241a0c]">
                <span className="inline-block h-2 w-2 rounded-full bg-[#8f1d14] shadow-[0_0_8px_2px_rgba(143,29,20,0.55)]" />
                Limited Seats Available
              </span>
              <span className="text-[#241a0c]/35" aria-hidden="true">•</span>
              <span className="flex items-center gap-2 whitespace-nowrap text-[11.5px] font-extrabold tracking-wide text-[#102A23]">
                <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-[#102A23] shadow-[0_0_10px_3px_rgba(16,42,35,0.5)]" />
                LAST ADMISSION DATE: DECEMBER 15
              </span>
              <span className="text-[#241a0c]/35" aria-hidden="true">•</span>
              <Link
                href="/apply"
                className="cursor-pointer whitespace-nowrap text-[11.5px] font-bold uppercase tracking-wider text-[#102A23] underline-offset-2 hover:underline"
              >
                Apply Before It Closes
              </Link>
              <span className="text-[#241a0c]/35" aria-hidden="true">•</span>
              <span className="whitespace-nowrap text-[11.5px] font-semibold tracking-wide text-[#241a0c]/85">
                Secure Your Future Today
              </span>
              <span className="text-[#241a0c]/35" aria-hidden="true">•</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* ══════════════════ 2 · INSTITUTIONAL BAR ══════════════════
          Slim Deep Forest Green #102A23 strip. Institution label on the
          left, live intake status chip on the right. Collapses on scroll. */}
      <motion.div
        initial={false}
        animate={{ height: scrolled ? 0 : 34, opacity: scrolled ? 0 : 1 }}
        transition={collapse}
        className="hidden overflow-hidden bg-[#102A23] md:block"
      >
        <div className={cn(HEADER_CONTAINER, "flex h-[34px] items-center justify-between gap-4")}>
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="relative block h-[18px] w-[18px] shrink-0">
              <Image
                src="/real-assets/logo.png"
                alt=""
                fill
                sizes="18px"
                className="object-contain"
              />
            </span>
            <span className="font-mono-label truncate text-[8.5px] tracking-[0.2em] text-[#F5F1E7]/80">
              <span className="hidden xl:inline">Pine Hills Institute of Nursing &amp; Allied Health Sciences</span>
              <span className="xl:hidden">Pine Hills INAHS</span>
              <span className="mx-2 text-gold/70" aria-hidden="true">•</span>
              <span className="text-[#F5F1E7]/55">KMU Affiliated · Est. 2021 · Abbottabad</span>
            </span>
          </div>
          <Link
            href="/apply"
            aria-label="Fall 2026 intake open — apply online"
            className={cn(
              "group flex shrink-0 items-center gap-2",
              FOCUS_RING
            )}
          >
            <span className="relative inline-flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold/60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-gold" />
            </span>
            <span className="font-mono-label text-[8.5px] tracking-[0.22em] text-[#F5F1E7]/75 transition-colors duration-300 group-hover:text-gold">
              Fall 2026 Intake Open
            </span>
            <span className="hidden font-mono-label text-[8px] tracking-[0.18em] text-gold/85 lg:inline">
              Apply
            </span>
          </Link>
        </div>
      </motion.div>

      {/* ══════════════════ 3 · MAIN NAVIGATION ══════════════════ */}
      <div
        className={cn(
          "border-b transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
          NAV_SURFACE,
          HAIRLINE,
          scrolled
            ? "shadow-[0_1px_28px_rgba(24,37,31,0.08)] dark:shadow-[0_1px_28px_rgba(0,0,0,0.55)]"
            : "shadow-none"
        )}
        onMouseLeave={() => {
          setOpenMenu(null);
          setHoveredItem(null);
        }}
        // Close the desktop dropdown when focus leaves the entire nav+dropdown
        // subtree (e.g. user tabs into the page content).
        onBlur={(e) => {
          const next = e.relatedTarget as Node | null;
          if (!next || !e.currentTarget.contains(next)) setOpenMenu(null);
        }}
      >
        <div className={HEADER_CONTAINER}>
          <div
            className={cn(
              "flex items-center justify-between gap-3 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
              scrolled ? "h-16" : "h-[74px]"
            )}
          >
            {/* Masthead — shield emblem + editorial serif title + tracked subtitle */}
            <Link
              href="/"
              aria-label="Pine Hills INAHS · Home"
              className={cn("group flex shrink-0 items-center gap-3", FOCUS_RING)}
            >
              <span className="relative block h-10 w-10 shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-[6deg] xl:h-[46px] xl:w-[46px]">
                <Image
                  src="/real-assets/logo.png"
                  alt="Pine Hills INAHS crest"
                  fill
                  sizes="46px"
                  className="object-contain drop-shadow-sm"
                  priority
                />
              </span>
              <span className="flex flex-col leading-none">
                <span
                  className={cn(
                    "font-editorial text-[19px] font-semibold tracking-[-0.01em] xl:text-[21px]",
                    INK
                  )}
                >
                  Pine Hills
                </span>
                <span
                  className={cn(
                    "font-mono-label mt-[6px] text-[8px] !tracking-[0.22em] xl:mt-[7px] xl:text-[8.5px]",
                    INK_SOFT
                  )}
                >
                  INAHS <span className="text-gold" aria-hidden="true">•</span> Abbottabad
                </span>
              </span>
            </Link>

            {/* Desktop nav — six sections, champagne dot indicators, mega menus.
                Appears from xl (1280px) up; below that the drawer takes over.
                Swiss sizing grows slightly at 2xl. */}
            <nav aria-label="Primary" className="hidden min-w-0 items-center xl:flex">
              {navItems.map((item) => {
                const active = isActive(item.href);
                const hasChildren = !!item.children;
                const expanded = hasChildren && openMenu === item.label;
                const lit = expanded || hoveredItem === item.label || (active && !hasChildren);
                /* Per-link signature — each menu carries its own accent
                   colorway (--lk) and its own hover animation. */
                const sig = NAV_SIGNATURE[item.label];
                return (
                  <div
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => {
                      setHoveredItem(item.label);
                      if (hasChildren) setOpenMenu(item.label);
                    }}
                    onFocus={() => {
                      if (hasChildren) setOpenMenu(item.label);
                    }}
                  >
                    <Link
                      href={item.href}
                      data-active={active && !hasChildren}
                      aria-current={active && !hasChildren ? "page" : undefined}
                      aria-haspopup={hasChildren ? "menu" : undefined}
                      aria-expanded={hasChildren ? expanded : undefined}
                      aria-controls={hasChildren ? `mega-${item.label}` : undefined}
                      id={`trigger-${item.label}`}
                      onMouseLeave={() => setHoveredItem(null)}
                      style={sig ? ({ ["--lk" as string]: sig.accent } as React.CSSProperties) : undefined}
                      className={cn(
                        "link-sweep nav-link-ink nav-pill flex items-center whitespace-nowrap rounded-full px-2 py-2 text-[12px] font-medium tracking-[0.01em] transition-colors duration-500 xl:px-1.5 xl:py-2 xl:text-[11.5px] 2xl:px-2.5 2xl:text-[12.5px]",
                        sig?.anim,
                        lit ? INK : INK_SOFT,
                        FOCUS_RING
                      )}
                    >
                      {/* Signature lamp — an accent-tinted pill that glides
                          from link to link as you hover (and rests on the
                          active section). Each menu carries its own color. */}
                      {lit && (
                        <motion.span
                          aria-hidden="true"
                          layoutId={reduce ? undefined : "nav-lamp"}
                          transition={
                            reduce
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 420, damping: 34 }
                          }
                          className="pointer-events-none absolute inset-0 rounded-full"
                          style={{
                            background: `color-mix(in srgb, ${
                              sig?.accent ?? "#F2B705"
                            } 11%, transparent)`,
                            boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${
                              sig?.accent ?? "#F2B705"
                            } 26%, transparent)`,
                          }}
                        />
                      )}
                      {sig?.anim === "nav-anim-shimmer" ? (
                        <span className="nav-shimmer-text">{item.label}</span>
                      ) : (
                        item.label
                      )}
                      {hasChildren && <ChampagneDot lit={lit} accent={sig?.accent} />}
                    </Link>
                  </div>
                );
              })}
            </nav>

            {/* Actions — theme · search · Student Portal · Apply Online */}
            <div className="flex shrink-0 items-center gap-1.5" onFocus={() => setOpenMenu(null)}>
              {/* The Grand Index — signature search pill (⌘K). A quiet glass
                  button with a gold Search glyph and a kbd hint. */}
              <MagneticWrap className="hidden lg:inline-flex" strength={0.35}>
                <button
                  type="button"
                  onClick={openSearch}
                  aria-label="Search the site (Command K)"
                  aria-keyshortcuts="Meta+K"
                  className={cn(
                    "group relative inline-flex h-9 items-center gap-2 rounded-full border px-3.5 shadow-sm transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-[0_0_18px_rgba(242,183,5,0.16)]",
                    GLASS_PILL,
                    FOCUS_RING
                  )}
                >
                  <Search className="h-3.5 w-3.5 text-[#8a6d00] transition-transform duration-500 group-hover:scale-110 dark:text-gold" />
                  <span className="font-mono-label hidden whitespace-nowrap text-[9.5px] text-[#18251F]/80 2xl:inline dark:text-[#F5F1E7]/85">
                    Search
                  </span>
                  <kbd className="hidden rounded border border-black/10 bg-black/5 px-1.5 py-px font-mono-label text-[8px] text-[#18251F]/60 xl:inline-block dark:border-white/10 dark:bg-white/10 dark:text-[#F5F1E7]/60">
                    ⌘K
                  </kbd>
                </button>
              </MagneticWrap>

              <ThemeToggle />

              {/* Student Portal — frosted glass secondary signature button */}
              <MagneticWrap className="hidden md:inline-flex" strength={0.35}>
                <Link
                  href="/portal"
                  onMouseEnter={() => setPortalHover(true)}
                  onMouseLeave={() => setPortalHover(false)}
                  className={cn(
                    "group relative inline-flex h-9 items-center gap-2 rounded-full border px-3.5 shadow-sm transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-[0_0_18px_rgba(242,183,5,0.16)]",
                    GLASS_PILL,
                    FOCUS_RING
                  )}
                >
                  <span className="font-mono-label whitespace-nowrap text-[9.5px] text-[#18251F]/80 dark:text-[#F5F1E7]/85">
                    Student Portal
                  </span>
                  <motion.span
                    className="relative inline-flex text-[#8a6d00] dark:text-gold"
                    animate={{ x: portalHover ? 3 : 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 20 }}
                    aria-hidden="true"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </motion.span>
                </Link>
              </MagneticWrap>

              {/* Apply Online — metallic Signature Gold CTA with sheen, shimmer
                  sweep and a quiet perimeter glow. The one element allowed to
                  carry the full gold light. */}
              <MagneticWrap className="hidden sm:inline-flex" strength={0.45}>
                <Link
                  href={ctaHref}
                  onMouseEnter={() => setApplyHover(true)}
                  onMouseLeave={() => setApplyHover(false)}
                  className={cn(
                    "group gold-metallic relative inline-flex h-9 items-center gap-1 overflow-hidden rounded-full px-4 text-[12.5px] font-semibold text-[#241a0c] shadow-[0_0_20px_rgba(242,183,5,0.14)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-[0_0_28px_rgba(242,183,5,0.32)]",
                    FOCUS_RING
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-b from-white/25 to-transparent"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/45 to-transparent transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-full"
                  />
                  <span className="relative whitespace-nowrap">{ctaLabel}</span>
                  <motion.span
                    className="relative inline-flex"
                    animate={{ x: applyHover ? 4 : 0, y: applyHover ? -4 : 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 20 }}
                    aria-hidden="true"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </motion.span>
                </Link>
              </MagneticWrap>

              <button
                type="button"
                aria-label="Open menu"
                aria-expanded={mobileOpen}
                aria-controls="mobile-drawer"
                onClick={() => setMobileOpen(true)}
                className={cn(
                  "grid h-9 w-9 place-items-center rounded-full border transition-all duration-500 hover:border-gold/60 xl:hidden",
                  HAIRLINE,
                  INK,
                  FOCUS_RING
                )}
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Mega-menu canvas — crisp warm-white panel (light) / raised forest
            glass (dark), hairline borders, a gold hairline crown, deep shadow.
            Two link columns with micro-icons + the featured institutional
            panel. Staggered spring entrance. */}
        <AnimatePresence>
          {openMenu && (
            <motion.div
              key={openMenu}
              ref={menuRef}
              id={`mega-${openMenu}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="absolute left-0 right-0 top-full hidden xl:block"
              role="menu"
              aria-label={`${openMenu} menu`}
            >
              <div className={HEADER_CONTAINER}>
                {/* Gradient-ring shell — the candy frame: a 1.5px accent-to-glass
                    gradient border wrapped around the panel itself, tinted in the
                    open menu's own signature colorway. */}
                <div
                  className="mt-1 rounded-[27px] p-[1.5px] shadow-[0_30px_90px_-16px_rgba(24,37,31,0.18)] dark:shadow-[0_30px_90px_-16px_rgba(0,0,0,0.7)]"
                  style={{
                    ["--lk" as string]: NAV_SIGNATURE[openMenu]?.accent ?? "#F2B705",
                    background: `linear-gradient(150deg, ${
                      NAV_SIGNATURE[openMenu]?.accent ?? "#F2B705"
                    }88 0%, rgba(226,228,219,0.65) 30%, rgba(226,228,219,0.35) 60%, ${
                      NAV_SIGNATURE[openMenu]?.accent ?? "#F2B705"
                    }55 100%)`,
                  }}
                >
                  <div
                    className="relative overflow-hidden rounded-[25.5px] bg-[#FDFBF4]/96 p-6 backdrop-blur-2xl dark:bg-[#14201B]/97"
                    style={{ ["--silk" as string]: MEGA_SILK[openMenu] ?? "ink" }}
                  >
                    {/* Per-section signature silk — each dropdown has its own
                        living colorway wash (candy behind the glass). */}
                    <AuroraCanvas
                      key={openMenu}
                      variant={MEGA_SILK[openMenu] ?? "ink"}
                      speed={0.45}
                      className="opacity-[0.08] dark:opacity-[0.17]"
                    />
                    {/* Gold hairline crown — the luxury signature line */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent"
                    />
                    {/* Bottom candy shimmer line */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-8 bottom-0 z-10 h-px bg-gradient-to-r from-transparent via-gold/35 to-transparent"
                    />
                    <div className="relative z-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_280px]">
                    {/* Link columns — chunked in half with semantic headers */}
                    {(() => {
                      const children =
                        NAV.find((n) => n.label === openMenu)?.children ?? [];
                      const headers: [string, string] =
                        MEGA_HEADERS[openMenu] ?? (["EXPLORE", "MORE"] as [string, string]);
                      const mid = Math.max(1, Math.ceil(children.length / 2));
                      const cols = [children.slice(0, mid), children.slice(mid)];
                      return cols.map((col, colIdx) => {
                        const header = headers[colIdx] ?? "EXPLORE";
                        return (
                          <div
                            key={colIdx}
                            role="menu"
                            aria-label={`${openMenu} · ${header}`}
                            className="flex flex-col gap-0.5"
                          >
                            <p
                              className="font-mono-label mb-2 px-2 text-[9.5px] tracking-[0.22em]"
                              style={{ color: NAV_SIGNATURE[openMenu]?.accent ?? "#F2B705" }}
                            >
                              {header}
                            </p>
                            {col.map((child, i) => {
                              const Icon = MEGA_ICONS[child.label] ?? ArrowUpRight;
                              const idx = colIdx * mid + i;
                              return (
                                <motion.div
                                  key={child.label}
                                  initial={{ opacity: 0, y: 6 }}
                                  animate={{
                                    opacity: 1,
                                    y: 0,
                                    transition: {
                                      delay: idx * 0.04,
                                      duration: 0.32,
                                      ease: [0.22, 1, 0.36, 1],
                                    },
                                  }}
                                >
                                  <Link
                                    href={child.href}
                                    role="menuitem"
                                    className={cn(
                                      "group flex items-center gap-2.5 rounded-xl px-2 py-2 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-gold/[0.06] dark:hover:bg-gold/[0.09]",
                                      FOCUS_RING
                                    )}
                                  >
                                    <span
                                      className="grid h-7 w-7 shrink-0 place-items-center rounded-lg transition-colors duration-300 group-hover:brightness-110"
                                      style={{
                                        background: `color-mix(in srgb, ${
                                          NAV_SIGNATURE[openMenu]?.accent ?? "#F2B705"
                                        } 14%, transparent)`,
                                        color: NAV_SIGNATURE[openMenu]?.accent ?? "#F2B705",
                                      }}
                                    >
                                      <Icon className="h-4 w-4" />
                                    </span>
                                    <span className="flex flex-col gap-0.5 leading-tight">
                                      <span
                                        className={cn(
                                          "font-display text-[13.5px] font-semibold transition-colors duration-300 group-hover:text-[#8a6d00] dark:group-hover:text-gold",
                                          INK
                                        )}
                                      >
                                        {child.label}
                                      </span>
                                      <span className="font-mono-label text-[9px] font-normal text-muted-foreground/85">
                                        {child.desc}
                                      </span>
                                    </span>
                                  </Link>
                                </motion.div>
                              );
                            })}
                          </div>
                        );
                      });
                    })()}

                    {/* Featured highlight panel — fades in last */}
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        transition: { delay: 0.2, duration: 0.36, ease: [0.22, 1, 0.36, 1] },
                      }}
                    >
                      <MegaMenuFeature section={openMenu} campaign={campaign} />
                    </motion.div>
                  </div>

                  {/* Menu footer — accent meta line + one-tap section overview.
                      Gives every dropdown a decisive ending (and an escape hatch
                      straight to the section's landing page). */}
                  <div className="relative z-10 mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E4DB]/70 pt-3 dark:border-[#293A31]/70">
                    <p
                      className="font-mono-label text-[9px] tracking-[0.2em]"
                      style={{
                        color: NAV_SIGNATURE[openMenu]?.accent ?? "#F2B705",
                      }}
                    >
                      {openMenu.toUpperCase()} · EVERYTHING IN ONE PLACE
                    </p>
                    <Link
                      href={NAV.find((n) => n.label === openMenu)?.href ?? "#"}
                      className={cn(
                        "group inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium transition-all duration-300 hover:border-gold hover:text-[#8a6d00] dark:hover:text-gold",
                        "border-[#E2E4DB] bg-white/70 text-[#18251F] dark:border-[#293A31] dark:bg-[#14201B]/70 dark:text-[#F5F1E7]",
                        FOCUS_RING
                      )}
                    >
                      {openMenu} overview
                      <ArrowUpRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                  </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Candy hairline — a slow gold light travelling along the nav base */}
        <span aria-hidden="true" className="nav-candy-hairline block" />
      </div>

      {/* ══════════════════ MOBILE DRAWER ══════════════════
          Full-screen Deep Forest gradient with staggered reveal and
          accordion children. Gold accents throughout. */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[100] flex flex-col xl:hidden"
            id="mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            style={{
              height: "100svh",
              background: "linear-gradient(180deg, #102A23 0%, #0B1210 100%)",
            }}
          >
            <div className="container-editorial flex h-[74px] items-center justify-between border-b border-[#F5F1E7]/10">
              <span className="flex items-center gap-3.5">
                <span className="relative block h-[42px] w-[42px] shrink-0">
                  <Image
                    src="/real-assets/logo.png"
                    alt="Pine Hills INAHS crest"
                    fill
                    sizes="42px"
                    className="object-contain"
                  />
                </span>
                <span className="flex flex-col leading-none">
                  <span className="font-editorial text-[20px] font-semibold text-[#F5F1E7]">
                    Pine Hills
                  </span>
                  <span className="font-mono-label mt-[6px] text-[8px] !tracking-[0.3em] text-[#F5F1E7]/55">
                    INAHS <span className="text-gold" aria-hidden="true">•</span> Abbottabad
                  </span>
                </span>
              </span>
              <MagneticWrap strength={0.4}>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setMobileOpen(false)}
                  autoFocus
                  className={cn(
                    "grid h-10 w-10 place-items-center rounded-full border border-[#F5F1E7]/15 text-[#F5F1E7] transition-colors hover:border-gold hover:text-gold",
                    FOCUS_RING
                  )}
                >
                  <X className="h-5 w-5" />
                </button>
              </MagneticWrap>
            </div>
            <nav aria-label="Mobile" className="container-editorial flex-1 overflow-y-auto py-6">
              <motion.ul
                initial="hidden"
                animate="show"
                variants={{
                  hidden: {},
                  show: { transition: { staggerChildren: 0.05, delayChildren: 0.08 } },
                }}
                className="flex flex-col"
              >
                {navItems.map((item) => {
                  const expanded = mobileExpanded === item.label;
                  return (
                    <motion.li
                      key={item.label}
                      variants={{
                        hidden: { opacity: 0, x: -18 },
                        show: {
                          opacity: 1,
                          x: 0,
                          transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
                        },
                      }}
                      className="border-b border-[#F5F1E7]/10"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            setMobileExpanded((prev) => (prev === item.label ? null : item.label))
                          }
                          aria-expanded={expanded}
                          aria-controls={`mobile-section-${item.label}`}
                          className={cn(
                            "flex flex-1 items-baseline justify-between py-3.5 text-left font-editorial text-[25px] font-semibold tracking-tight text-[#F5F1E7]",
                            FOCUS_RING
                          )}
                        >
                          <span>{item.label}</span>
                          <span className="font-mono-label text-[10px] text-gold">
                            0{navItems.indexOf(item) + 1}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setMobileExpanded((prev) => (prev === item.label ? null : item.label))
                          }
                          aria-label={`Toggle ${item.label} submenu`}
                          className={cn(
                            "grid h-9 w-9 place-items-center rounded-full border border-[#F5F1E7]/15 text-[#F5F1E7]",
                            FOCUS_RING
                          )}
                        >
                          <ChevronGlyph expanded={expanded} />
                        </button>
                      </div>
                      <AnimatePresence initial={false}>
                        {expanded && item.children && (
                          <motion.div
                            id={`mobile-section-${item.label}`}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <Link
                              href={item.href}
                              onClick={() => setMobileOpen(false)}
                              className={cn(
                                "mt-1 inline-flex items-center gap-1 rounded-full border border-gold/40 px-3 py-1.5 text-[12px] text-gold",
                                FOCUS_RING
                              )}
                            >
                              <ArrowUpRight className="h-3 w-3" />
                              View {item.label}
                            </Link>
                            <div className="flex flex-col gap-0.5 pb-4 pt-2">
                              {item.children.map((c) => (
                                <Link
                                  key={c.label}
                                  href={c.href}
                                  onClick={() => setMobileOpen(false)}
                                  className={cn(
                                    "flex flex-col gap-0.5 rounded-xl px-3 py-2 text-[#F5F1E7]/90 transition-colors hover:bg-[#F5F1E7]/5",
                                    FOCUS_RING
                                  )}
                                >
                                  <span className="font-display text-[15px] font-semibold">
                                    {c.label}
                                  </span>
                                  <span className="font-mono-label text-[9px] text-[#F5F1E7]/50">
                                    {c.desc}
                                  </span>
                                </Link>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.li>
                  );
                })}
              </motion.ul>
            </nav>
            <div className="container-editorial flex items-center gap-3 border-t border-[#F5F1E7]/10 py-5">
              {/* Grand Index — mobile search entry */}
              <MagneticWrap strength={0.35}>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openSearch();
                  }}
                  aria-label="Search the site"
                  className={cn(
                    "grid size-12 place-items-center rounded-full border border-[#F5F1E7]/20 text-[#F5F1E7] transition-colors hover:border-gold hover:text-gold",
                    FOCUS_RING
                  )}
                >
                  <Search className="h-4 w-4" />
                </button>
              </MagneticWrap>
              <MagneticWrap strength={0.35}>
                <Link
                  href="/portal"
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex h-12 items-center gap-2 rounded-full border border-[#F5F1E7]/20 px-5 font-semibold text-[#F5F1E7]",
                    FOCUS_RING
                  )}
                >
                  <GraduationCap className="h-4 w-4 text-gold" /> Portal
                </Link>
              </MagneticWrap>
              <MagneticWrap strength={0.45} className="flex-1">
                <Link
                  href={ctaHref}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "gold-metallic flex h-12 w-full items-center justify-center gap-2 rounded-full px-3 text-[14px] font-semibold text-[#241a0c] shadow-[0_0_22px_rgba(242,183,5,0.2)]",
                    FOCUS_RING
                  )}
                >
                  <span className="hidden whitespace-nowrap sm:inline">{ctaLabel}</span>
                  <span className="whitespace-nowrap sm:hidden">Apply</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" />
                </Link>
              </MagneticWrap>
              <ThemeToggle />
            </div>
            <div className="container-editorial flex items-center gap-5 pb-8">
              <a
                href={COLLEGE.socials.facebook}
                aria-label="Facebook"
                target="_blank"
                rel="noreferrer"
                className={cn("text-[#F5F1E7]/60 transition-colors hover:text-gold", FOCUS_RING)}
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a
                href={COLLEGE.socials.linkedin}
                aria-label="LinkedIn"
                target="_blank"
                rel="noreferrer"
                className={cn("text-[#F5F1E7]/60 transition-colors hover:text-gold", FOCUS_RING)}
              >
                <Linkedin className="h-5 w-5" />
              </a>
              <a
                href={COLLEGE.socials.instagram}
                aria-label="Instagram"
                target="_blank"
                rel="noreferrer"
                className={cn("text-[#F5F1E7]/60 transition-colors hover:text-gold", FOCUS_RING)}
              >
                <Instagram className="h-5 w-5" />
              </a>
              <span className="ml-auto font-mono-label text-[8.5px] text-[#F5F1E7]/40">
                Abbottabad · Khyber Pakhtunkhwa
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══ THE GRAND INDEX — signature command palette (⌘K / "/" / pill) ═══ */}
      <SiteSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
