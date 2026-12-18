"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SchoolReveal } from "@/components/school/reveal";
import { SCHOOL } from "@/lib/school-content";

const EASE = [0.22, 1, 0.36, 1] as const;

/* ============================== HERO ============================== */

function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);

  return (
    <section
      ref={ref}
      className="relative flex min-h-[68vh] items-end overflow-hidden bg-[var(--school-dark)]"
    >
      <motion.div style={reduce ? undefined : { y: imgY }} className="absolute inset-0">
        <Image
          src="/real-assets/school/library.jpg"
          alt="Pine Hills Contact"
          fill
          priority
          fetchPriority="high"
          className="h-full w-full object-cover"
        />
      </motion.div>
      <div
        className="absolute inset-0"
        aria-hidden
        style={{
          background:
            "linear-gradient(180deg, rgba(10,10,10,0.4) 0%, rgba(10,10,10,0.2) 40%, rgba(10,10,10,0.92) 100%)",
        }}
      />
      <div className="relative mx-auto w-full max-w-[1280px] px-5 pb-20 pt-32 sm:px-8 lg:px-12 lg:pb-28">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE, delay: 0.15 }}
        >
          <p
            className="text-[11px] uppercase tracking-[0.22em] text-[var(--school-gold)]"
            style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
          >
            Contact
          </p>
          <h1 className="school-display mt-6 max-w-4xl text-[clamp(40px,6vw,80px)] leading-[0.98] text-[var(--school-ivory)]">
            We would be glad to hear from you.
          </h1>
          <p className="mt-7 max-w-2xl text-[16px] leading-[1.7] text-[var(--school-ivory)]/65">
            For admissions, general enquiries, or to schedule a campus visit,
            please reach the school office by phone, email, or the form below.
          </p>
        </motion.div>
      </div>
    </section>
  );
}

/* ============================== CONTACT GRID ============================== */

function ContactGrid() {
  const items = [
    {
      icon: Phone,
      label: "Telephone",
      value: SCHOOL.phone,
      href: `tel:${SCHOOL.phoneHref}`,
      sub: SCHOOL.phoneAlt,
    },
    {
      icon: Mail,
      label: "Email",
      value: SCHOOL.admissionsEmail,
      href: `mailto:${SCHOOL.admissionsEmail}`,
      sub: SCHOOL.email,
    },
    {
      icon: MapPin,
      label: "Address",
      value: SCHOOL.address,
      href: "#message",
      sub: SCHOOL.hours,
    },
  ];
  return (
    <section className="bg-[var(--school-ivory)] py-24 lg:py-32">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <SchoolReveal className="mb-14">
          <p className="school-accent text-[11px] font-medium text-[var(--school-gold-deep)]">
            Reach the School
          </p>
          <h2 className="school-display mt-5 text-[clamp(32px,4.4vw,56px)] text-[var(--school-text)]">
            By phone, email, or in person.
          </h2>
        </SchoolReveal>

        <div className="grid grid-cols-1 gap-px border border-[var(--school-border)] bg-[var(--school-border)] md:grid-cols-3">
          {items.map((c, i) => (
            <SchoolReveal key={c.label} delay={i * 0.08} className="bg-white p-7">
              <span className="inline-flex h-10 w-10 items-center justify-center border border-[var(--school-border)]">
                <c.icon className="h-4 w-4 text-[var(--school-gold-deep)]" strokeWidth={1.5} />
              </span>
              <p
                className="mt-5 text-[10px] uppercase tracking-[0.18em] text-[var(--school-gold-deep)]"
                style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
              >
                {c.label}
              </p>
              <a
                href={c.href}
                className="school-display mt-2 block text-[20px] leading-tight text-[var(--school-text)] transition-colors hover:text-[var(--school-gold-deep)]"
              >
                {c.value}
              </a>
              <p className="mt-2 text-[13px] text-[var(--school-muted)]">{c.sub}</p>
            </SchoolReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================== FORM ============================== */

function ContactForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setError(null);

    const formData = new FormData(e.currentTarget);
    const payload = {
      name: String(formData.get("name") || ""),
      email: String(formData.get("email") || ""),
      phone: String(formData.get("phone") || ""),
      message: String(formData.get("message") || ""),
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setStatus("success");
        (e.target as HTMLFormElement).reset();
      } else {
        setError(data.error || "Submission failed. Please try again.");
        setStatus("error");
      }
    } catch {
      setError("Network error. Please try again.");
      setStatus("error");
    }
  }

  return (
    <section
      id="message"
      className="bg-[var(--school-ivory)] py-24 lg:py-32"
    >
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Side image + visiting hours */}
          <div className="lg:col-span-5">
            <SchoolReveal>
              <div className="relative aspect-[4/5] overflow-hidden bg-[var(--school-dark)]">
                <Image
                  src="/real-assets/school/portrait-teacher.jpg"
                  alt="Pine Hills faculty member"
                  fill
                  sizes="(max-width: 768px) 100vw, 40vw"
                  className="h-full w-full object-cover"
                />
              </div>
            </SchoolReveal>

            <SchoolReveal delay={0.12} className="mt-6">
              <div className="border border-[var(--school-border)] bg-white p-6">
                <p
                  className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-gold-deep)]"
                  style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
                >
                  Visiting Hours
                </p>
                <p className="mt-3 flex items-start gap-2.5 text-[14px] leading-[1.7] text-[var(--school-muted)]">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--school-gold-deep)]" strokeWidth={1.5} />
                  {SCHOOL.hours}
                </p>
                <p className="mt-3 border-t border-[var(--school-border)] pt-3 text-[14px] leading-[1.7] text-[var(--school-muted)]">
                  {SCHOOL.affiliation}
                </p>
              </div>
            </SchoolReveal>
          </div>

          {/* Form */}
          <div className="lg:col-span-7">
            <SchoolReveal delay={0.1}>
              <div className="border border-[var(--school-border)] bg-white p-6 sm:p-9">
                <p
                  className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-gold-deep)]"
                  style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
                >
                  Send a Message
                </p>
                <h2 className="school-display mt-4 text-[clamp(28px,3.6vw,40px)] text-[var(--school-text)]">
                  Write to us.
                </h2>
                <p className="mt-3 max-w-md text-[14px] leading-[1.7] text-[var(--school-muted)]">
                  We respond to every enquiry within two working days. For
                  admissions, please use the application form on the Admissions
                  page.
                </p>

                {status === "success" ? (
                  <div className="mt-8 flex flex-col items-center border border-[var(--school-border)] bg-[var(--school-ivory)] p-8 text-center">
                    <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[var(--school-gold)]/10">
                      <CheckCircle2 className="h-7 w-7 text-[var(--school-gold-deep)]" strokeWidth={1.5} />
                    </span>
                    <h3 className="school-display mt-5 text-[22px] text-[var(--school-text)]">
                      Message sent.
                    </h3>
                    <p className="mt-2 max-w-md text-[14px] leading-[1.7] text-[var(--school-muted)]">
                      Thank you for getting in touch. A member of the school
                      office will respond within two working days.
                    </p>
                    <button
                      type="button"
                      onClick={() => setStatus("idle")}
                      className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--school-border)] px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.15em] text-[var(--school-text)] transition-colors hover:border-[var(--school-gold)]"
                      style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                    {error && (
                      <div className="flex items-start gap-3 border border-red-200 bg-red-50 p-4 text-[13.5px] text-red-700">
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <Label htmlFor="name" className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-muted)]" style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}>
                          Full Name *
                        </Label>
                        <Input id="name" name="name" required minLength={2} maxLength={120} placeholder="Your name" className="mt-2 min-h-11 border-[var(--school-border)] bg-white" />
                      </div>
                      <div>
                        <Label htmlFor="phone" className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-muted)]" style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}>
                          Phone *
                        </Label>
                        <Input id="phone" name="phone" type="tel" required minLength={7} maxLength={30} placeholder="03XX-XXXXXXX" className="mt-2 min-h-11 border-[var(--school-border)] bg-white" />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="email" className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-muted)]" style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}>
                        Email *
                      </Label>
                      <Input id="email" name="email" type="email" required maxLength={200} placeholder="you@example.com" className="mt-2 min-h-11 border-[var(--school-border)] bg-white" />
                    </div>

                    <div>
                      <Label htmlFor="message" className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-muted)]" style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}>
                        Message *
                      </Label>
                      <Textarea id="message" name="message" required minLength={10} maxLength={4000} placeholder="How can we help?" className="mt-2 min-h-[140px] border-[var(--school-border)] bg-white" />
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-[11.5px] text-[var(--school-muted)]">
                        We will never share your details with third parties.
                      </p>
                      <button
                        type="submit"
                        disabled={status === "loading"}
                        className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--school-dark)] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.15em] text-[var(--school-ivory)] transition-all duration-300 hover:bg-[var(--school-gold)] hover:text-[var(--school-dark)] disabled:opacity-60"
                        style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
                      >
                        {status === "loading" ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            Sending
                          </>
                        ) : (
                          <>
                            Send Message
                            <Send className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </SchoolReveal>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================== CTA ============================== */

function Cta() {
  return (
    <section className="bg-[var(--school-dark)] py-20">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p
              className="text-[11px] uppercase tracking-[0.22em] text-[var(--school-gold)]"
              style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
            >
              Admissions 2026
            </p>
            <h2 className="school-display mt-3 text-[clamp(28px,3.6vw,40px)] text-[var(--school-ivory)]">
              Ready to apply for admission?
            </h2>
          </div>
          <Link
            href="/admissions"
            className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--school-gold)] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.15em] text-[var(--school-dark)] transition-all duration-300 hover:bg-[var(--school-ivory)]"
            style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
          >
            Apply for Admission
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function SchoolContactPage() {
  return (
    <>
      <Hero />
      <ContactGrid />
      <ContactForm />
      <Cta />
    </>
  );
}
