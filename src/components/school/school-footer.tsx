"use client";

import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Youtube } from "lucide-react";
import Link from "next/link";
import { SCHOOL_NAV, SCHOOL } from "@/lib/school-content";
import { SchoolLogo } from "./logo";

export function SchoolFooter() {
  return (
    <footer
      className="relative mt-auto overflow-hidden bg-[var(--school-dark)] text-[var(--school-ivory)]"
    >
      <div className="relative mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        {/* Top band */}
        <div className="grid grid-cols-1 gap-12 border-b border-[var(--school-border-dark)] py-16 md:grid-cols-12 md:py-20">
          {/* Brand */}
          <div className="md:col-span-5">
            <SchoolLogo variant="light" />
            <p className="school-display mt-8 max-w-md text-[26px] leading-[1.18] text-[var(--school-ivory)]">
              {SCHOOL.tagline}
            </p>
            <p className="mt-5 max-w-md text-[14px] leading-[1.7] text-[var(--school-ivory)]/50">
              A community of scholars in the heart of Abbottabad. Preparing young
              minds from Middle School through FSc Pre-Medical for university and
              a life of purpose.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="inline-flex h-9 w-9 items-center justify-center border border-[var(--school-border-dark)] text-[var(--school-ivory)]/60 transition-all duration-300 hover:border-[var(--school-gold)] hover:text-[var(--school-gold)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--school-gold)]/60"
                >
                  <s.icon className="h-4 w-4" strokeWidth={1.5} />
                </a>
              ))}
            </div>
          </div>

          {/* Nav columns */}
          <div className="md:col-span-3 md:col-start-7">
            <p className="school-accent text-[var(--school-gold)]">Explore</p>
            <ul className="mt-6 space-y-4">
              {SCHOOL_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="school-accent text-[11px] font-medium text-[var(--school-ivory)]/60 transition-colors duration-300 hover:text-[var(--school-gold)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="school-accent text-[var(--school-gold)]">Admissions Office</p>
            <ul className="mt-6 space-y-5 text-[14px] text-[var(--school-ivory)]/60">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--school-gold)]" strokeWidth={1.5} />
                <span className="leading-relaxed">{SCHOOL.address}</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--school-gold)]" strokeWidth={1.5} />
                <a href={`tel:${SCHOOL.phoneHref}`} className="hover:text-[var(--school-gold)]">
                  {SCHOOL.phone}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[var(--school-gold)]" strokeWidth={1.5} />
                <a
                  href={`mailto:${SCHOOL.admissionsEmail}`}
                  className="break-all hover:text-[var(--school-gold)]"
                >
                  {SCHOOL.admissionsEmail}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom strip */}
        <div className="flex flex-col items-start justify-between gap-4 py-8 text-[11px] uppercase tracking-[0.15em] text-[var(--school-ivory)]/40 sm:flex-row sm:items-center">
          <p style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}>
            © {new Date().getFullYear()} {SCHOOL.name}
          </p>
          <p style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}>
            {SCHOOL.affiliation}
          </p>
          <p style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}>
            Est. {SCHOOL.founded} · {SCHOOL.city}
          </p>
        </div>
      </div>
    </footer>
  );
}

const SOCIAL_LINKS = [
  { label: "Facebook", href: SCHOOL.socials.facebook, icon: Facebook },
  { label: "Instagram", href: SCHOOL.socials.instagram, icon: Instagram },
  { label: "LinkedIn", href: SCHOOL.socials.linkedin, icon: Linkedin },
  { label: "YouTube", href: SCHOOL.socials.youtube, icon: Youtube },
] as const;
