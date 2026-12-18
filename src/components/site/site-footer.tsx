"use client";

/**
 * Pine Hills INAHS — Institutional Footer
 *
 * Editorial architecture, six movements:
 *   I.   The Dispatch      newsletter on Midnight Foundation (POST /api/newsletter)
 *   II.  The Colonnade     identity + directory divided by hairlines (Charcoal)
 *   III. The Registry      contact as an asymmetric information panel
 *   IV.  Recognition       institutional credentials as editorial metadata
 *   V.   The Signature     engraved PINEHILLS wordmark, pointer-lit champagne
 *   VI.  The Colophon      copyright, accreditation, developer credit, top
 *
 * All links, contact details, credentials and integrations are preserved
 * verbatim from the previous footer. Design tokens live in globals.css
 * (.site-footer scope) and do not affect the site's light/dark themes.
 */

import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Facebook,
  Instagram,
  Linkedin,
  Loader2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { toast } from "@/hooks/use-toast";
import { CLINICAL_PARTNERS, COLLEGE, DEPARTMENTS, RECOGNITION } from "@/lib/content";
import { AuroraCanvas } from "@/components/site/canvas/aurora-canvas";

export type SiteFooterCustomLink = { label: string; href: string };

/* ------------------------------------------------------------------ */
/* Behaviour helpers                                                    */
/* ------------------------------------------------------------------ */

/** Pointer-lit sheen: active unless the device is explicitly touch-only. */
function canLight(): boolean {
  if (typeof window === "undefined") return false;
  return (
    !window.matchMedia("(pointer: coarse)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function backToTop(): void {
  if (typeof window === "undefined") return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
}

/* ------------------------------------------------------------------ */
/* I. The Dispatch — newsletter                                         */
/* ------------------------------------------------------------------ */

type DispatchStatus = "idle" | "error" | "success";

function FooterDispatch() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<DispatchStatus>("idle");
  const [message, setMessage] = useState("");

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      toast({ title: "Please enter a valid email", variant: "destructive" });
      return;
    }
    setLoading(true);
    setStatus("idle");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        let detail = "Subscription failed. Please try again in a moment.";
        try {
          const data = (await res.json()) as { error?: string };
          if (data?.error) detail = String(data.error);
        } catch {
          /* keep the fallback detail */
        }
        throw new Error(detail);
      }
      setEmail("");
      setStatus("success");
      setMessage("You are on the list. Admission alerts and campus news are on their way.");
      toast({
        title: "You're on the list",
        description: "Admission alerts & campus news are on their way.",
      });
    } catch (err) {
      setStatus("error");
      setMessage(
        err instanceof Error && err.message
          ? err.message
          : "Subscription failed. Please try again in a moment."
      );
      toast({
        title: "Something went wrong",
        description: "Please try again in a moment.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      aria-labelledby="pf-dispatch-heading"
      className="relative border-b border-[color:var(--pf-line)] bg-[color:var(--pf-midnight)]"
    >
      {/* Living champagne silk — the Dispatch breathes with golden light,
          the candy-of-the-eye signature carried into the footer itself. */}
      <AuroraCanvas variant="gold" speed={0.42} className="opacity-[0.10]" />
      {/* A quiet Deep Forest breath beneath the seam with the page above */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(62% 72% at 50% 0%, rgba(16, 42, 35, 0.55), transparent 72%)",
        }}
      />
      <div className="relative container-editorial flex flex-col items-center py-16 text-center lg:py-20">
        <p className="pf-kicker text-[9.5px] tracking-[0.34em]">The Pine Hills Dispatch</p>
        <h2
          id="pf-dispatch-heading"
          className="pf-serif text-balance mt-6 max-w-2xl text-[30px] leading-[1.14] text-[color:var(--pf-ivory)] sm:text-[38px]"
          style={{ fontWeight: 470 }}
        >
          Admission alerts &amp; campus news, quietly delivered.
        </h2>
        <p className="mt-5 max-w-md text-[14px] leading-relaxed text-[color:var(--pf-ink-faint)]">
          Intake openings, merit lists and scholarship notices. Straight to your inbox, never any
          spam.
        </p>

        <form onSubmit={subscribe} className="mt-10 w-full max-w-xl">
          <div
            className="pf-field"
            data-invalid={status === "error" && !loading ? "true" : undefined}
          >
            <label htmlFor="footer-email" className="sr-only">
              Email address
            </label>
            <input
              id="footer-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === "error") {
                  setStatus("idle");
                  setMessage("");
                }
              }}
              placeholder="Email address"
              aria-invalid={status === "error"}
              aria-describedby="footer-email-msg"
              disabled={loading}
              className="h-14 flex-1 px-5 text-[14.5px] disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading}
              aria-busy={loading}
              className="pf-subscribe flex items-center gap-2.5 border-l border-[color:var(--pf-line)] px-6 sm:px-8"
            >
              {loading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                  <span className="pf-kicker text-[10px]">Sending</span>
                </>
              ) : (
                <>
                  <span className="pf-kicker text-[10px]">Subscribe</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </>
              )}
            </button>
          </div>

          {/* Accessible submission feedback: error, success, or silent idle */}
          <div id="footer-email-msg" aria-live="polite" className="min-h-[22px]">
            {status === "error" && message ? (
              <p className="mt-3 text-[12.5px] text-[#e5a393]">{message}</p>
            ) : null}
            {status === "success" && message ? (
              <p className="mt-3 text-[12.5px] text-[color:var(--pf-champagne)]">{message}</p>
            ) : null}
          </div>

          <p className="mt-1 text-[11px] text-[color:var(--pf-ink-faint)]">
            By subscribing you agree to receive updates from Pine Hills INAHS.
          </p>
        </form>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Shared directory primitives                                          */
/* ------------------------------------------------------------------ */

function Kicker({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="pf-kicker text-[10px]">
      <span className="pf-rule mr-3" aria-hidden />
      {children}
    </h3>
  );
}

function DirectoryLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="pf-ulink inline-block py-0.5 text-[14px]">
        {children}
      </Link>
    </li>
  );
}

/* ------------------------------------------------------------------ */
/* II. The Colonnade — identity + directory                             */
/* ------------------------------------------------------------------ */

function FooterColonnade({ customLinks }: { customLinks: SiteFooterCustomLink[] }) {
  const socials = [
    { icon: Facebook, href: COLLEGE.socials.facebook, label: "Facebook" },
    { icon: Linkedin, href: COLLEGE.socials.linkedin, label: "LinkedIn" },
    { icon: Instagram, href: COLLEGE.socials.instagram, label: "Instagram" },
  ];

  /* Faculty directories (real routes) and the two flagship nursing programmes */
  const [nursing, alliedHealth] = DEPARTMENTS;
  const flagshipPrograms = nursing.programs.slice(0, 2);

  return (
    <div className="container-editorial grid gap-y-14 py-16 sm:grid-cols-2 lg:grid-cols-12 lg:gap-x-0 lg:py-20">
      {/* Identity */}
      <div className="sm:col-span-2 lg:col-span-5 lg:pr-14">
        <div className="flex items-center gap-5">
          {/* Royal crest — the maroon & gold seal, reserved for the footer */}
          <img
            src="/real-assets/crest/crest-royal.webp"
            alt="Pine Hills INAHS royal crest"
            width={84}
            height={85}
            loading="eager"
            className="w-[72px] h-auto shrink-0 object-contain lg:w-[84px]"
          />
          <div className="border-l border-[color:var(--pf-line)] pl-5">
            <p
              className="pf-serif text-[26px] leading-none text-[color:var(--pf-ivory)]"
              style={{ fontWeight: 480 }}
            >
              Pine Hills
            </p>
            <p className="pf-kicker mt-3 text-[9px] leading-[1.8] tracking-[0.2em]">
              Institute of Nursing
              <br />
              &amp; Allied Health Sciences
            </p>
            <p className="pf-kicker mt-1.5 text-[9px] tracking-[0.3em] text-[color:var(--pf-champagne)]">
              Abbottabad · Pakistan
            </p>
          </div>
        </div>

        <p className="mt-8 max-w-sm text-[14px] leading-relaxed text-[color:var(--pf-ink-soft)]">
          A premier KMU-affiliated institution dedicated to excellence in nursing and allied health
          education, bridging theory and practice since {COLLEGE.founded}.
        </p>

        <p className="pf-kicker mt-7 text-[9.5px] tracking-[0.22em] text-[color:var(--pf-ink-faint)]">
          Established {COLLEGE.founded} · Affiliated with Khyber Medical University
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-[color:var(--pf-line)] pt-7">
          {socials.map(({ icon: Icon, href, label }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              aria-label={`${label} (opens in a new tab)`}
              className="pf-ulink inline-flex items-center gap-1.5 text-[12.5px]"
            >
              {label}
              <Icon className="h-3.5 w-3.5" aria-hidden />
            </a>
          ))}
        </div>
      </div>

      {/* Directory — Explore */}
      <nav
        aria-labelledby="pf-explore-heading"
        className="lg:col-span-3 lg:border-l lg:border-[color:var(--pf-line)] lg:pl-12"
      >
        <Kicker>Explore</Kicker>
        <ul className="mt-8 space-y-4">
          <DirectoryLink href="/welfare">Student Welfare</DirectoryLink>
          <DirectoryLink href="/apply">Apply Online</DirectoryLink>
          {/* CMS-managed custom links (/cms/navigation → footer Explore block) */}
          {customLinks.map((link) => (
            <DirectoryLink key={`${link.href}-${link.label}`} href={link.href}>
              {link.label}
            </DirectoryLink>
          ))}
        </ul>
      </nav>

      {/* Directory — Academic Programmes */}
      <nav
        aria-labelledby="pf-programmes-heading"
        className="sm:col-span-2 lg:col-span-4 lg:border-l lg:border-[color:var(--pf-line)] lg:pl-12"
      >
        <Kicker>Academic Programmes</Kicker>
        <ul className="mt-8 space-y-4">
          <DirectoryLink href={`/academics/${nursing.slug}`}>{nursing.name}</DirectoryLink>
          <DirectoryLink href={`/academics/${alliedHealth.slug}`}>{alliedHealth.name}</DirectoryLink>
          {flagshipPrograms.map((p) => (
            <DirectoryLink key={p.slug} href={`/academics/${nursing.slug}#${p.slug}`}>
              {p.name}
            </DirectoryLink>
          ))}
          <DirectoryLink href="/admissions/fee-structure">Fee Structure</DirectoryLink>
        </ul>
      </nav>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* III. The Registry — contact as architecture                          */
/* ------------------------------------------------------------------ */

function FooterRegistry() {
  return (
    <section
      aria-label="Institutional contact"
      className="relative border-t border-[color:var(--pf-line)] bg-[color:var(--pf-charcoal-deep)]"
    >
      {/* Living abyssal silk — the Registry glows with a quiet teal shimmer */}
      <AuroraCanvas variant="lagoon" speed={0.4} className="opacity-[0.10]" />
      {/* Deep Forest breath from the right edge */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(46% 90% at 100% 50%, rgba(16, 42, 35, 0.4), transparent 70%)",
        }}
      />
      <div className="relative container-editorial grid gap-y-10 py-14 lg:grid-cols-12 lg:gap-y-0 lg:py-16">
        <div className="lg:col-span-3 lg:pr-10">
          <Kicker>Institutional Contact</Kicker>
          <p className="mt-5 max-w-[28ch] text-[13px] leading-relaxed text-[color:var(--pf-ink-faint)]">
            Visitors are welcome during working hours.
          </p>
        </div>

        {/* Telephone */}
        <div className="lg:col-span-3 lg:border-l lg:border-[color:var(--pf-line)] lg:pl-10">
          <p className="pf-kicker text-[9px] text-[color:var(--pf-ink-faint)]">Telephone</p>
          <a
            href={`tel:${COLLEGE.phoneHref}`}
            className="pf-ulink pf-ulink-bright pf-serif mt-4 inline-block text-[23px] leading-none"
            style={{ fontWeight: 460 }}
          >
            {COLLEGE.phone}
          </a>
          <a
            href={`tel:${COLLEGE.phoneHref}`}
            className="pf-ulink pf-num mt-3.5 block w-fit text-[12px]"
          >
            {COLLEGE.phoneIntl}
          </a>
        </div>

        {/* Correspondence */}
        <div className="lg:col-span-3 lg:border-l lg:border-[color:var(--pf-line)] lg:pl-10">
          <p className="pf-kicker text-[9px] text-[color:var(--pf-ink-faint)]">Correspondence</p>
          <a
            href={`mailto:${COLLEGE.email}`}
            className="pf-ulink pf-ulink-bright pf-num mt-4 block w-fit break-all text-[13px]"
          >
            {COLLEGE.email}
          </a>
          <p className="mt-4 text-[12px] leading-relaxed text-[color:var(--pf-ink-faint)]">
            Prospectus requests &amp; admission enquiries.
          </p>
        </div>

        {/* Campus */}
        <div className="lg:col-span-3 lg:border-l lg:border-[color:var(--pf-line)] lg:pl-10">
          <p className="pf-kicker text-[9px] text-[color:var(--pf-ink-faint)]">Campus</p>
          <p className="mt-4 text-[13.5px] leading-relaxed text-[color:var(--pf-ink-soft)]">
            {COLLEGE.address}
          </p>
          <a
            href="https://maps.google.com/?q=Pine+Hills+Kalapul+Murree+Rd+Abbottabad"
            target="_blank"
            rel="noreferrer"
            className="pf-ulink mt-3 inline-flex items-center gap-1.5 text-[12px]"
          >
            Open in maps
            <ArrowUpRight className="h-3 w-3" aria-hidden />
          </a>
          <div className="mt-6 border-t border-[color:var(--pf-line)] pt-5">
            <p className="pf-kicker text-[9px] text-[color:var(--pf-ink-faint)]">Working hours</p>
            <p className="pf-num mt-2.5 text-[11.5px] leading-relaxed text-[color:var(--pf-stone)]">
              {COLLEGE.hours}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* IV. Recognition — credentials as editorial metadata                  */
/* ------------------------------------------------------------------ */

function FooterRecognition() {
  const clinicalPartners = CLINICAL_PARTNERS.map((c) => c.name).join(" · ");

  return (
    <section
      aria-labelledby="pf-recognition-heading"
      className="border-t border-[color:var(--pf-line)]"
    >
      <div className="container-editorial py-12 lg:py-14">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
          <Kicker>Recognition &amp; Affiliation</Kicker>
          <Link
            href="/recognition"
            className="pf-ulink inline-flex items-center gap-1.5 text-[11.5px]"
          >
            All credentials
            <ArrowUpRight className="h-3 w-3" aria-hidden />
          </Link>
        </div>

        <ul className="mt-9 grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-5">
          {RECOGNITION.map((r, i) => (
            <li
              key={r.shortName}
              className={i > 0 ? "lg:border-l lg:border-[color:var(--pf-line)] lg:pl-8" : undefined}
            >
              <p className="text-[13.5px] font-medium leading-snug text-[color:var(--pf-ink-soft)]">
                {r.name}
              </p>
              <p className="pf-kicker mt-2 text-[9px] tracking-[0.2em] text-[color:var(--pf-ink-faint)]">
                {r.category}
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-wrap items-baseline gap-x-8 gap-y-3 border-t border-[color:var(--pf-line)] pt-7">
          <span className="pf-kicker text-[9.5px] text-[color:var(--pf-ink-faint)]">
            Clinical Training
          </span>
          <p className="text-[13px] leading-relaxed text-[color:var(--pf-ink-faint)]">
            {clinicalPartners}
          </p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* V. The Signature — engraved PINEHILLS wordmark                       */
/* ------------------------------------------------------------------ */

function FooterSignature() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef(0);

  function setLit(on: boolean) {
    const el = stageRef.current;
    if (!el) return;
    if (on) el.dataset.lit = "true";
    else el.dataset.lit = "false";
  }

  function onWordmarkMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = stageRef.current;
    if (!el || !canLight()) return;
    if (frameRef.current) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0;
      el.style.setProperty("--wm-x", `${x.toFixed(2)}%`);
      el.style.setProperty("--wm-y", `${y.toFixed(2)}%`);
      setLit(true);
    });
  }

  function onWordmarkLeave() {
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    }
    setLit(false);
  }

  return (
    <div
      ref={stageRef}
      onPointerMove={onWordmarkMove}
      onPointerLeave={onWordmarkLeave}
      className="pf-stage select-none"
      aria-hidden
    >
      <div className="container-editorial">
        <div className="pf-wordmark">PINEHILLS</div>
        <div className="pf-sheen">PINEHILLS</div>
      </div>
      <div className="relative">
        <div className="pf-foundation" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* VI. The Colophon                                                     */
/* ------------------------------------------------------------------ */

function FooterColophon() {
  return (
    <div className="bg-[color:var(--pf-midnight)]">
      <div className="container-editorial flex flex-col items-center gap-6 py-9 text-center lg:flex-row lg:items-center lg:justify-between lg:text-left">
        <div className="space-y-2.5">
          <p className="text-[12.5px] text-[color:var(--pf-ink-faint)]">
            © {new Date().getFullYear()} Pine Hills Institute of Nursing &amp; Allied Health
            Sciences, Abbottabad. All rights reserved.
          </p>
          <p className="pf-kicker text-[9px] tracking-[0.2em] text-[color:var(--pf-ink-faint)]">
            Affiliated with Khyber Medical University · PNC Registered · HERA KP
          </p>
        </div>

        <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-9">
          <Link
            href="/developer"
            className="pf-ulink group inline-flex items-center gap-1.5 text-[11.5px]"
          >
            Designed &amp; developed by
            <span className="font-medium">Muhammad Whiz</span>
            <ArrowUpRight
              className="h-3 w-3 transition-transform duration-300 group-hover:-translate-y-0.5"
              aria-hidden
            />
          </Link>

          <button
            type="button"
            onClick={backToTop}
            aria-label="Back to top"
            className="group inline-flex items-center gap-3 text-[color:var(--pf-ink-soft)] transition-colors duration-300 hover:text-[color:var(--pf-champagne)]"
          >
            <span className="pf-kicker text-[9.5px] tracking-[0.24em]">Back to top</span>
            <span className="grid h-11 w-11 place-items-center rounded-full border border-[color:var(--pf-line-strong)] transition-all duration-500 group-hover:-translate-y-1 group-hover:border-[color:var(--pf-champagne)]">
              <ArrowUp className="h-3.5 w-3.5" aria-hidden />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Footer root                                                          */
/* ------------------------------------------------------------------ */

export function SiteFooter({ customLinks = [] }: { customLinks?: SiteFooterCustomLink[] } = {}) {
  return (
    <footer className="site-footer grain relative mt-auto overflow-hidden">
      {/* Seam with the page above: one restrained champagne hairline */}
      <div
        aria-hidden
        className="h-px w-full bg-[rgba(214,173,88,0.26)]"
      />

      <FooterDispatch />
      <FooterColonnade customLinks={customLinks} />
      <FooterRegistry />
      <FooterRecognition />
      <FooterSignature />
      <FooterColophon />
    </footer>
  );
}
