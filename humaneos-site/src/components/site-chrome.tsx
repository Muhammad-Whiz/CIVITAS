"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/* Site chrome — fixed institutional header with the required primary
   navigation (Platform · Solutions · Field App · Security · Protocol)
   and the two primary actions (Interactive Demo · Launch OS), plus a
   grouped full-screen mobile menu and the shared footer. The header
   always carries the honest status chip. */

const MODULES = [
  { href: "/field", label: "Humane Field" },
  { href: "/id", label: "Humane ID" },
  { href: "/supply", label: "Humane Supply" },
  { href: "/grants", label: "Humane Grants" },
  { href: "/ledger", label: "Humane Ledger" },
  { href: "/pulse", label: "Humane Pulse" },
];

const FOR_GROUPS = [
  { href: "/for/un-agencies", label: "UN agencies & clusters" },
  { href: "/for/international-ngos", label: "International NGOs" },
  { href: "/for/grassroots", label: "Grassroots & local NGOs" },
  { href: "/for/donors", label: "Institutional donors" },
];

const PRIMARY = [
  { href: "/platform", label: "Platform" },
  { href: "/field", label: "Field App" },
  { href: "/security", label: "Security" },
  { href: "/protocol", label: "Protocol" },
] as const;

const SITE_LINKS = [
  { href: "/manifesto", label: "Manifesto" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/app", label: "OS workspace" },
  { href: "/demo", label: "Crisis sandbox" },
  { href: "/developers", label: "Developers" },
  { href: "/pricing", label: "Access & pricing" },
  { href: "/access", label: "Early access" },
  { href: "/contact", label: "Contact" },
];

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const solutionsRef = useRef<HTMLDivElement | null>(null);
  const closeTimer = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => { document.documentElement.style.overflow = ""; };
  }, [open]);
  useEffect(() => {
    setOpen(false);
    setSolutionsOpen(false);
  }, [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSolutionsOpen(false);
    };
    const onPointer = (e: PointerEvent) => {
      if (solutionsRef.current && !solutionsRef.current.contains(e.target as Node)) {
        setSolutionsOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, []);

  const hoverOpen = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setSolutionsOpen(true);
  };
  const hoverClose = () => {
    closeTimer.current = window.setTimeout(() => setSolutionsOpen(false), 120);
  };

  const solutionsActive = [...MODULES, ...FOR_GROUPS].some((l) => pathname.startsWith(l.href));

  return (
    <div className="min-h-screen flex flex-col">
      <header className="fixed top-0 inset-x-0 z-50 border-b hairline bg-ivory/90 backdrop-blur-md">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-baseline gap-3 whitespace-nowrap" aria-label="Humanity OS home">
            <span className="font-display text-[22px] leading-none text-ink">Humanity OS</span>
            <span className="hidden md:inline font-mono text-[9px] uppercase tracking-[0.24em] text-brass">Research &amp; Development</span>
          </Link>

          {/* primary navigation — desktop */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-7">
            <Link
              href={PRIMARY[0].href}
              aria-current={pathname === PRIMARY[0].href ? "page" : undefined}
              className={`sweep font-mono text-[11px] uppercase tracking-[0.18em] transition-colors ${
                pathname === PRIMARY[0].href ? "text-clay" : "text-ink/70 hover:text-ink"
              }`}
            >
              Platform
            </Link>

            {/* Solutions dropdown */}
            <div
              ref={solutionsRef}
              className="relative"
              onMouseEnter={hoverOpen}
              onMouseLeave={hoverClose}
            >
              <button
                type="button"
                aria-haspopup="true"
                aria-expanded={solutionsOpen}
                onClick={() => setSolutionsOpen((v) => !v)}
                className={`font-mono text-[11px] uppercase tracking-[0.18em] transition-colors ${
                  solutionsActive || solutionsOpen ? "text-clay" : "text-ink/70 hover:text-ink"
                }`}
              >
                Solutions <span aria-hidden="true" className="text-[8px] align-middle">▾</span>
              </button>
              <div
                className={`absolute left-1/2 top-full z-50 w-[540px] -translate-x-1/2 pt-3 transition-all duration-200 ${
                  solutionsOpen ? "visible opacity-100 translate-y-0" : "invisible opacity-0 -translate-y-1"
                }`}
              >
                <div className="grid grid-cols-2 gap-px border hairline bg-ink/10 shadow-xl">
                  <div className="bg-ivory p-5">
                    <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-brass">Modules · planned</p>
                    <ul className="mt-3 space-y-2">
                      {MODULES.map((m) => (
                        <li key={m.href}>
                          <Link
                            href={m.href}
                            className="block text-[13px] font-semibold text-ink/80 hover:text-clay transition-colors"
                            onClick={() => setSolutionsOpen(false)}
                          >
                            {m.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-ivory p-5">
                    <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-brass">Built for</p>
                    <ul className="mt-3 space-y-2">
                      {FOR_GROUPS.map((f) => (
                        <li key={f.href}>
                          <Link
                            href={f.href}
                            className="block text-[13px] font-semibold text-ink/80 hover:text-clay transition-colors"
                            onClick={() => setSolutionsOpen(false)}
                          >
                            {f.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 border-t hairline pt-3 font-mono text-[9px] uppercase tracking-[0.18em] text-mute">
                      Access &amp; pricing → <Link href="/pricing" className="sweep text-ink/70 hover:text-clay" onClick={() => setSolutionsOpen(false)}>see the intended model</Link>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {PRIMARY.slice(1).map((p) => (
              <Link
                key={p.href}
                href={p.href}
                aria-current={pathname === p.href ? "page" : undefined}
                className={`sweep font-mono text-[11px] uppercase tracking-[0.18em] transition-colors ${
                  pathname === p.href ? "text-clay" : "text-ink/70 hover:text-ink"
                }`}
              >
                {p.label}
              </Link>
            ))}
          </nav>

          {/* primary actions */}
          <div className="hidden lg:flex items-center gap-4 whitespace-nowrap">
            <Link href="/demo" className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/70 hover:text-clay transition-colors">
              Interactive demo
            </Link>
            <Link href="/app" className="btn btn-primary py-2!">
              Launch OS
            </Link>
          </div>

          <button
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className="lg:hidden flex h-10 w-10 items-center justify-center rounded-full border hairline"
          >
            <span className="relative block h-3 w-4">
              <span className={`absolute left-0 top-0 h-px w-full bg-ink transition-all duration-300 ${open ? "translate-y-[6px] rotate-45" : ""}`} />
              <span className={`absolute left-0 top-[6px] h-px w-full bg-ink transition-all duration-300 ${open ? "opacity-0" : ""}`} />
              <span className={`absolute left-0 top-[12px] h-px w-full bg-ink transition-all duration-300 ${open ? "-translate-y-[6px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </header>

      {/* mobile overlay */}
      <div
        aria-hidden={!open}
        className={`fixed inset-0 z-[60] bg-ink text-ivory transition-[clip-path] duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] lg:hidden ${
          open ? "pointer-events-auto" : "pointer-events-none"
        }`}
        style={{ clipPath: open ? "polygon(0 0, 100% 0, 100% 100%, 0 100%)" : "polygon(0 0, 100% 0, 100% 0, 0 0)" }}
      >
        <button onClick={() => setOpen(false)} aria-label="Close menu" className="absolute right-5 top-5 h-11 w-11 rounded-full border border-ivory/30 text-ivory flex items-center justify-center">
          <span className="relative block h-3.5 w-4">
            <span className="absolute left-0 top-[7px] h-px w-full rotate-45 bg-current" />
            <span className="absolute left-0 top-[7px] h-px w-full -rotate-45 bg-current" />
          </span>
        </button>
        <div className="scroll-list flex h-full flex-col justify-start overflow-y-auto px-8 pt-20 pb-12">
          <div className="flex gap-3">
            <Link href="/demo" onClick={() => setOpen(false)} className="chip chip-soon">Interactive demo</Link>
            <Link href="/app" onClick={() => setOpen(false)} className="chip chip-rd bg-brass! text-ink!">Launch OS</Link>
          </div>

          <nav aria-label="Mobile primary" className="mt-8">
            <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-sage">Primary</p>
            <ul className="mt-3 space-y-1">
              {[{ href: "/", label: "Overview" }, ...PRIMARY, { href: "/manifesto", label: "Manifesto" }].map((n, i) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    onClick={() => setOpen(false)}
                    className="block font-display text-3xl leading-tight text-ivory hover:text-brass transition-colors"
                    style={{
                      transition: "opacity 500ms ease, transform 600ms cubic-bezier(0.22,1,0.36,1)",
                      transitionDelay: `${100 + i * 40}ms`,
                      opacity: open ? 1 : 0,
                      transform: open ? "none" : "translateY(14px)",
                    }}
                  >
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Mobile solutions" className="mt-8 grid grid-cols-2 gap-x-6">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-sage">Modules</p>
              <ul className="mt-3 space-y-2">
                {MODULES.map((m) => (
                  <li key={m.href}>
                    <Link href={m.href} onClick={() => setOpen(false)} className="font-mono text-[12px] uppercase tracking-[0.14em] text-ivory/80 hover:text-brass transition-colors">
                      {m.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-sage">Built for</p>
              <ul className="mt-3 space-y-2">
                {FOR_GROUPS.map((f) => (
                  <li key={f.href}>
                    <Link href={f.href} onClick={() => setOpen(false)} className="font-mono text-[12px] uppercase tracking-[0.14em] text-ivory/80 hover:text-brass transition-colors">
                      {f.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          <nav aria-label="Mobile site links" className="mt-8 grid grid-cols-2 gap-x-6">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-sage">Platform</p>
              <ul className="mt-3 space-y-2">
                {SITE_LINKS.slice(0, 5).map((s) => (
                  <li key={s.href}>
                    <Link href={s.href} onClick={() => setOpen(false)} className="font-mono text-[12px] uppercase tracking-[0.14em] text-ivory/80 hover:text-brass transition-colors">
                      {s.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-sage">Get involved</p>
              <ul className="mt-3 space-y-2">
                {SITE_LINKS.slice(5).map((s) => (
                  <li key={s.href}>
                    <Link href={s.href} onClick={() => setOpen(false)} className="font-mono text-[12px] uppercase tracking-[0.14em] text-ivory/80 hover:text-brass transition-colors">
                      {s.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          <p className="mt-10 font-mono text-[10px] uppercase tracking-[0.24em] text-sage">
            Humanity OS — Research &amp; Development · Coming soon
          </p>
        </div>
      </div>

      <main className="flex-1 pt-16">{children}</main>

      <footer className="mt-auto border-t hairline bg-ink text-ivory">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-14">
          <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
            <div>
              <p className="font-display text-3xl">Humanity OS</p>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-ivory/70">
                A unified, field-first humanitarian operating system. Currently at research and
                development — nothing on this site is finished software, and no capability is presented as shipped.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="chip chip-rd">Research &amp; Development</span>
                <span className="chip chip-soon">Coming soon</span>
              </div>
            </div>
            <nav aria-label="Footer" className="grid grid-cols-2 gap-x-14 gap-y-8 sm:grid-cols-4 font-mono text-[11px] uppercase tracking-[0.16em] text-ivory/70">
              <div>
                <p className="text-brass mb-3">Primary</p>
                <ul className="space-y-2">
                  {[{ href: "/", label: "Overview" }, ...PRIMARY, { href: "/manifesto", label: "Manifesto" }].map((n) => (
                    <li key={n.href}><Link href={n.href} className="hover:text-brass transition-colors">{n.label}</Link></li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-brass mb-3">Modules</p>
                <ul className="space-y-2">
                  {MODULES.map((m) => (
                    <li key={m.href}><Link href={m.href} className="hover:text-brass transition-colors">{m.label}</Link></li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-brass mb-3">Built for</p>
                <ul className="space-y-2">
                  {FOR_GROUPS.map((f) => (
                    <li key={f.href}><Link href={f.href} className="hover:text-brass transition-colors">{f.label}</Link></li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-brass mb-3">Platform</p>
                <ul className="space-y-2">
                  {SITE_LINKS.map((s) => (
                    <li key={s.href}><Link href={s.href} className="hover:text-brass transition-colors">{s.label}</Link></li>
                  ))}
                  <li><a href="https://muhammadwhiz.vercel.app" target="_blank" rel="noreferrer" className="hover:text-brass transition-colors">Founder portfolio ↗</a></li>
                </ul>
              </div>
            </nav>
          </div>
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-ivory/10 pt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/50">
            <span>©2026 Humanity OS · MuhammadWhiz — Founder / Creator</span>
            <span>No fabricated data. No premature claims. Ever.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
