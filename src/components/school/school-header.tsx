"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SCHOOL_NAV } from "@/lib/school-content";
import { cn } from "@/lib/utils";
import { SchoolLogo } from "./logo";

const FOCUS_RING = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--school-gold)]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--school-ivory)]";

/**
 * Pine Hills School & College - minimal premium navbar (Gucci-like).
 * Clean horizontal links, no glassmorphism, just subtle border on scroll.
 */
export function SchoolHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (y) => {
    setScrolled(y > 16);
  });

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-[var(--school-ivory)]/95 backdrop-blur-sm border-b border-[var(--school-border)] py-3"
          : "bg-transparent py-5",
      )}
    >
      <div className="mx-auto flex w-full max-w-[1280px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link
          href="/"
          className={cn(
            "group inline-flex items-center transition-opacity duration-300 hover:opacity-90",
            FOCUS_RING,
            "rounded-full",
          )}
          aria-label="Pine Hills School & College - Home"
        >
          <SchoolLogo variant="dark" size={scrolled ? 36 : 40} />
        </Link>

        {/* Desktop nav - minimal text links */}
        <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
          {SCHOOL_NAV.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "school-accent relative text-[11px] font-medium transition-colors duration-300",
                  FOCUS_RING,
                  active
                    ? "text-[var(--school-text)]"
                    : "text-[var(--school-muted)] hover:text-[var(--school-text)]",
                )}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="school-nav-underline"
                    className="absolute -bottom-1.5 left-0 right-0 h-px bg-[var(--school-gold)]"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/admissions"
            className={cn(
              "hidden items-center gap-2 rounded-full bg-[var(--school-dark)] px-5 py-2 text-[11px] font-medium uppercase tracking-[0.15em] text-[var(--school-ivory)] transition-all duration-300 hover:bg-[var(--school-gold)] hover:text-[var(--school-dark)] sm:inline-flex",
              FOCUS_RING,
            )}
            style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
          >
            Apply
          </Link>

          {/* Mobile drawer trigger */}
          <button
            type="button"
            className={cn(
              "inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--school-text)] transition-colors hover:bg-[var(--school-border)]/40 lg:hidden",
              FOCUS_RING,
            )}
            onClick={() => setOpen((s) => !s)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer - minimal */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden"
          >
            <div className="mx-5 mt-3 border border-[var(--school-border)] bg-[var(--school-ivory)] p-3">
              <nav className="flex flex-col" aria-label="Mobile">
                {SCHOOL_NAV.map((item) => {
                  const active =
                    pathname === item.href ||
                    (item.href !== "/" && pathname.startsWith(item.href));
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "school-accent flex items-center justify-between border-b border-[var(--school-border)] px-2 py-4 text-[12px] font-medium transition-colors last:border-0",
                        active
                          ? "text-[var(--school-text)]"
                          : "text-[var(--school-muted)]",
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
              <Link
                href="/admissions"
                onClick={() => setOpen(false)}
                className="school-accent mt-3 flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--school-dark)] px-5 py-3 text-[11px] font-medium uppercase tracking-[0.15em] text-[var(--school-ivory)] transition-colors hover:bg-[var(--school-gold)] hover:text-[var(--school-dark)]"
              >
                Apply for Admission
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
