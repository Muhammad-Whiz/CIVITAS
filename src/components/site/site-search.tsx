"use client";

/**
 * SiteSearch — "The Grand Index" (signature command palette)
 *
 * A Stripe/Linear-grade site search: press ⌘K (or Ctrl+K) anywhere, or tap
 * the search pill in the header, and a frosted-glass index floats over the
 * page — ink aurora silk behind it, a candy gradient ring around it, and a
 * grouped, keyboard-navigable result list inside it.
 *
 * Groups (each with its own signature accent + icon):
 *   Programmes  — jade      · every degree & diploma
 *   Pages       — gold      · institutional sections
 *   News        — lagoon    · journal & campus stories
 *   Portals     — orchid    · student / admin entry points
 *
 * Accessibility: role="dialog" aria-modal, focus moves into the input,
 * arrow keys traverse results, Enter opens, Escape closes, focus returns.
 * Reduced motion: entrances are plain fades. Scroll is locked while open.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  Compass,
  GraduationCap,
  Lock,
  Search,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { AuroraCanvas } from "@/components/site/canvas/aurora-canvas";
import { DEPARTMENTS, NAV, NEWS } from "@/lib/content";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Search index — built once from the real content model                */
/* ------------------------------------------------------------------ */

type SearchGroup = "Programmes" | "Pages" | "News" | "Portals";

type SearchEntry = {
  title: string;
  desc: string;
  href: string;
  group: SearchGroup;
  keywords: string;
};

const GROUP_ACCENT: Record<SearchGroup, string> = {
  Programmes: "#7FD8B4", // jade mint
  Pages: "#F2B705", // signature gold
  News: "#3FD1C4", // lagoon aqua
  Portals: "#B9A6DF", // orchid lavender
};

const GROUP_ICON: Record<SearchGroup, React.ComponentType<{ className?: string }>> = {
  Programmes: GraduationCap,
  Pages: Compass,
  News: BookOpen,
  Portals: Lock,
};

const GROUP_ORDER: SearchGroup[] = ["Programmes", "Pages", "News", "Portals"];

/** Flatten the mega-menu children — every institutional page, one row. */
const PAGE_ENTRIES: SearchEntry[] = NAV.flatMap((section) => {
  const rows: SearchEntry[] = [
    {
      title: section.label,
      desc: `Open the ${section.label} overview`,
      href: section.href,
      group: "Pages",
      keywords: `${section.label} ${section.href} overview`,
    },
  ];
  for (const child of section.children ?? []) {
    rows.push({
      title: child.label,
      desc: child.desc,
      href: child.href,
      group: "Pages",
      keywords: `${child.label} ${section.label} ${child.desc}`,
    });
  }
  return rows;
});

const PROGRAM_ENTRIES: SearchEntry[] = DEPARTMENTS.flatMap((dept) =>
  dept.programs.map((p) => ({
    title: p.name,
    desc: `${dept.name} · ${p.duration} · ${p.level}`,
    href: `/academics/${dept.slug}#${p.slug}`,
    group: "Programmes" as SearchGroup,
    keywords: `${p.name} ${dept.name} ${p.duration} ${p.eligibility} programme degree diploma`,
  })),
);

const NEWS_ENTRIES: SearchEntry[] = NEWS.map((n) => ({
  title: n.title,
  desc: `${n.category} · campus story`,
  href: "/news",
  group: "News" as SearchGroup,
  keywords: `${n.title} ${n.category} news journal story`,
}));

const PORTAL_ENTRIES: SearchEntry[] = [
  {
    title: "Student Portal",
    desc: "Attendance, results and course material",
    href: "/portal",
    group: "Portals",
    keywords: "student portal login results attendance",
  },
  {
    title: "Faculty Portal",
    desc: "Teaching workspace for faculty members",
    href: "/teacher",
    group: "Portals",
    keywords: "teacher faculty portal workspace",
  },
  {
    title: "Apply Online",
    desc: "Start an admission application",
    href: "/apply",
    group: "Portals",
    keywords: "apply admission application online form",
  },
  {
    title: "Admission Schedule",
    desc: "Intake dates, deadlines and merit lists",
    href: "/admissions",
    group: "Portals",
    keywords: "admission schedule dates merit list deadline",
  },
];

const INDEX: SearchEntry[] = [...PROGRAM_ENTRIES, ...PAGE_ENTRIES, ...NEWS_ENTRIES, ...PORTAL_ENTRIES];

/* ------------------------------------------------------------------ */
/* Component                                                            */
/* ------------------------------------------------------------------ */

export function SiteSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>{open && <SearchPalette key="grand-index" onClose={onClose} />}</AnimatePresence>
  );
}

/* The palette itself — mounted only while open, so query and cursor state
   reset naturally on every open (no setState-in-effect reset needed). */
function SearchPalette({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  /* Scoring search — prefix > word-boundary > substring, then group order. */
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Empty state → curated quick index (programmes + key pages first)
      return INDEX.filter((e) =>
        (e.group === "Programmes" && /bsn|bs |post/i.test(e.title)) ||
        ["Admissions Overview", "Campus Life", "News & Events", "About Pine Hills"].includes(e.title) ||
        e.group === "Portals",
      ).slice(0, 9);
    }
    const scored = INDEX.map((e) => {
      const hay = `${e.title} ${e.keywords}`.toLowerCase();
      let score = 0;
      if (e.title.toLowerCase().startsWith(q)) score = 100;
      else if (new RegExp(`\\b${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(e.title.toLowerCase())) score = 80;
      else if (e.title.toLowerCase().includes(q)) score = 60;
      else if (hay.includes(q)) score = 30;
      return { e, score, groupRank: GROUP_ORDER.indexOf(e.group) };
    })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score || a.groupRank - b.groupRank);
    return scored.slice(0, 12).map((r) => r.e);
  }, [query]);

  /* Move focus into the field; lock scroll while the palette is open. */
  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(t);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const go = useCallback(
    (href: string) => {
      onClose();
      router.push(href);
    },
    [onClose, router],
  );

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((c) => Math.min(c + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((c) => Math.max(c - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = results[cursor];
      if (target) go(target.href);
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  /* Keep the cursor item in view. */
  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-idx="${cursor}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[100050] flex items-start justify-center px-4 pt-[10vh] sm:pt-[13vh]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        role="dialog"
        aria-modal="true"
        aria-label="Search Pine Hills"
      >
        {/* Backdrop — ink silk + deep blur, the palette floats in space */}
        <motion.button
          type="button"
          aria-label="Close search"
          tabIndex={-1}
          onClick={onClose}
          className="absolute inset-0 cursor-default bg-[#0B1210]/62 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <AuroraCanvas variant="ink" speed={0.5} className="opacity-45" />
        </motion.button>

        {/* Candy gradient ring around the palette */}
        <motion.div
          initial={reduce ? { opacity: 0, y: 8 } : { opacity: 0, y: 18, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-2xl rounded-[26px] p-[1.5px] shadow-[0_40px_120px_-20px_rgba(0,0,0,0.7)]"
          style={{
            background:
              "linear-gradient(150deg, rgba(242,183,5,0.75) 0%, rgba(226,228,219,0.4) 32%, rgba(127,216,180,0.35) 62%, rgba(242,183,5,0.5) 100%)",
          }}
        >
          <div className="relative overflow-hidden rounded-[24.5px] border border-white/10 bg-[#0E1512]/96 shadow-inner backdrop-blur-2xl">
            {/* silk wash + crown hairline */}
            <AuroraCanvas variant="ink" speed={0.4} className="opacity-[0.16]" />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent"
            />

            {/* ── Search field ── */}
            <div className="relative z-10 flex items-center gap-3 border-b border-white/8 px-5">
              <Search className="h-[18px] w-[18px] shrink-0 text-gold" aria-hidden />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setCursor(0);
                }}
                onKeyDown={onKeyDown}
                placeholder="Search programmes, pages, news, portals…"
                aria-label="Search Pine Hills"
                className="h-14 w-full bg-transparent text-[15px] text-[#F5F1E7] placeholder:text-[#F5F1E7]/38 focus:outline-none"
                autoComplete="off"
                spellCheck={false}
              />
              <kbd className="hidden shrink-0 items-center gap-1 rounded-md border border-white/12 bg-white/5 px-2 py-1 font-mono-label text-[9px] text-[#F5F1E7]/55 sm:flex">
                ESC
              </kbd>
            </div>

            {/* ── Results ── */}
            <div ref={listRef} className="relative z-10 max-h-[52vh] overflow-y-auto p-2.5" role="listbox" aria-label="Search results">
              {results.length === 0 && (
                <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
                  <span className="grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-white/5">
                    <Search className="h-4.5 w-4.5 text-[#F5F1E7]/40" aria-hidden />
                  </span>
                  <p className="text-[14px] font-medium text-[#F5F1E7]/80">Nothing found for “{query}”</p>
                  <p className="text-[12px] text-[#F5F1E7]/45">
                    Try a programme name, “admissions”, “hostel” or “news”.
                  </p>
                </div>
              )}

              {results.length > 0 && !query && (
                <p className="px-3 pb-1.5 pt-2 font-mono-label text-[9px] tracking-[0.22em] text-gold/70">
                  QUICK INDEX
                </p>
              )}

              {results.map((r, i) => {
                const Icon = GROUP_ICON[r.group];
                const accent = GROUP_ACCENT[r.group];
                const active = i === cursor;
                return (
                  <button
                    key={`${r.group}-${r.title}-${r.href}`}
                    type="button"
                    role="option"
                    aria-selected={active}
                    data-idx={i}
                    onMouseEnter={() => setCursor(i)}
                    onClick={() => go(r.href)}
                    className={cn(
                      "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors duration-200",
                      active ? "bg-white/8" : "hover:bg-white/5",
                    )}
                  >
                    <span
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-transform duration-300 group-hover:scale-105"
                      style={{
                        background: `color-mix(in srgb, ${accent} 16%, transparent)`,
                        color: accent,
                        boxShadow: active ? `0 0 14px color-mix(in srgb, ${accent} 30%, transparent)` : undefined,
                      }}
                    >
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] font-semibold text-[#F5F1E7]">
                        {r.title}
                      </span>
                      <span className="block truncate text-[11.5px] text-[#F5F1E7]/50">{r.desc}</span>
                    </span>
                    <span
                      className="font-mono-label hidden shrink-0 rounded-full px-2 py-0.5 text-[8.5px] sm:inline-flex"
                      style={{
                        background: `color-mix(in srgb, ${accent} 12%, transparent)`,
                        color: accent,
                      }}
                    >
                      {r.group.toUpperCase()}
                    </span>
                    <ArrowUpRight
                      className={cn(
                        "h-4 w-4 shrink-0 transition-all duration-300",
                        active ? "translate-x-0.5 -translate-y-0.5 text-gold" : "text-[#F5F1E7]/25",
                      )}
                      aria-hidden
                    />
                  </button>
                );
              })}
            </div>

            {/* ── Footer legend ── */}
            <div className="relative z-10 flex items-center justify-between gap-3 border-t border-white/8 px-5 py-2.5">
              <div className="flex items-center gap-4 font-mono-label text-[9px] text-[#F5F1E7]/45">
                <span className="flex items-center gap-1.5">
                  <kbd className="rounded border border-white/12 bg-white/5 px-1.5 py-0.5">↑↓</kbd> navigate
                </span>
                <span className="flex items-center gap-1.5">
                  <kbd className="rounded border border-white/12 bg-white/5 px-1.5 py-0.5">↵</kbd> open
                </span>
              </div>
              <span className="font-mono-label text-[9px] tracking-[0.18em] text-gold/60">
                PINE HILLS INDEX
              </span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/* SearchTrigger — the header pill + the global ⌘K listener             */
/* ------------------------------------------------------------------ */

export function useSearchHotkey(onOpen: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpen();
      }
      // Slash, when not typing in a field, also opens — the Aesop touch.
      if (e.key === "/") {
        const t = e.target as HTMLElement | null;
        const typing =
          t &&
          (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
        if (!typing) {
          e.preventDefault();
          onOpen();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onOpen]);
}
