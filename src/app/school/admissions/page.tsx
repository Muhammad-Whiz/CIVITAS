"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SchoolReveal } from "@/components/school/reveal";
import {
  ADMISSION_STEPS,
  ELIGIBILITY,
  FEE_STRUCTURE,
  LEVELS,
  SCHOOL,
} from "@/lib/school-content";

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
      className="relative flex min-h-[78vh] items-end overflow-hidden bg-[var(--school-dark)]"
    >
      <motion.div style={reduce ? undefined : { y: imgY }} className="absolute inset-0">
        <Image
          src="/real-assets/school/graduation.jpg"
          alt="Pine Hills Admissions"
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
            "linear-gradient(180deg, rgba(10,10,10,0.45) 0%, rgba(10,10,10,0.25) 40%, rgba(10,10,10,0.92) 100%)",
        }}
      />
      <div className="relative mx-auto w-full max-w-[1280px] px-5 pb-20 pt-32 sm:px-8 lg:px-12 lg:pb-32">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE, delay: 0.15 }}
        >
          <p
            className="text-[11px] uppercase tracking-[0.22em] text-[var(--school-gold)]"
            style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
          >
            Admissions Open for 2026
          </p>
          <h1 className="school-display mt-6 max-w-4xl text-[clamp(40px,6vw,80px)] leading-[0.98] text-[var(--school-ivory)]">
            Admissions are open. Begin the application.
          </h1>
          <p className="mt-7 max-w-2xl text-[16px] leading-[1.7] text-[var(--school-ivory)]/65">
            Applications are invited for Grade 6 through FSc Pre-Medical. Entrance
            assessments begin in February. Seats per section are limited.
          </p>
        </motion.div>
      </div>
    </section>
  );
}

/* ============================== STEPS ============================== */

function Steps() {
  return (
    <section className="bg-[var(--school-ivory)] py-24 lg:py-32">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <SchoolReveal className="mb-16">
          <p className="school-accent text-[11px] font-medium text-[var(--school-gold-deep)]">
            The Process
          </p>
          <h2 className="school-display mt-5 text-[clamp(32px,4.4vw,56px)] text-[var(--school-text)]">
            Four steps from enquiry to enrolment.
          </h2>
        </SchoolReveal>

        <ol className="grid grid-cols-1 gap-y-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-8">
          {ADMISSION_STEPS.map((step, i) => (
            <SchoolReveal key={step.step} delay={i * 0.08}>
              <li>
                <p
                  className="school-display text-[64px] leading-none text-[var(--school-gold)]"
                  style={{ fontFeatureSettings: '"lnum" on, "tnum" on' }}
                >
                  {step.step}
                </p>
                <div className="school-gold-line mt-4 w-12" />
                <h3 className="school-display mt-5 text-[20px] text-[var(--school-text)]">
                  {step.title}
                </h3>
                <p className="mt-2 text-[14px] leading-[1.7] text-[var(--school-muted)]">
                  {step.body}
                </p>
              </li>
            </SchoolReveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ============================== ELIGIBILITY ============================== */

function Eligibility() {
  return (
    <section className="bg-[var(--school-dark)] py-24 lg:py-32">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <SchoolReveal className="mb-14">
          <p
            className="text-[11px] uppercase tracking-[0.22em] text-[var(--school-gold)]"
            style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
          >
            Eligibility
          </p>
          <h2 className="school-display mt-5 text-[clamp(28px,4vw,44px)] text-[var(--school-ivory)]">
            Who can apply, at each level.
          </h2>
        </SchoolReveal>

        <div className="grid grid-cols-1 gap-px border border-[var(--school-border-dark)] bg-[var(--school-border-dark)] lg:grid-cols-3">
          {ELIGIBILITY.map((e, i) => (
            <SchoolReveal key={e.level} delay={i * 0.08} className="bg-[var(--school-dark-soft)] p-7">
              <h3 className="school-display text-[18px] text-[var(--school-ivory)]">
                {e.level}
              </h3>
              <dl className="mt-5 space-y-3 text-[13.5px]">
                <div className="flex justify-between gap-3 border-b border-[var(--school-border-dark)] pb-2.5">
                  <dt
                    className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-ivory)]/45"
                    style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
                  >
                    Age
                  </dt>
                  <dd className="text-right text-[var(--school-ivory)]/80">{e.age}</dd>
                </div>
                <div className="border-b border-[var(--school-border-dark)] pb-2.5">
                  <dt
                    className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-ivory)]/45"
                    style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
                  >
                    Prior Qualification
                  </dt>
                  <dd className="mt-1 text-[var(--school-ivory)]/80">{e.prior}</dd>
                </div>
                <div>
                  <dt
                    className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-ivory)]/45"
                    style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
                  >
                    Assessment
                  </dt>
                  <dd className="mt-1 text-[var(--school-ivory)]/80">{e.assessment}</dd>
                </div>
              </dl>
            </SchoolReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================== FEES ============================== */

function Fees() {
  return (
    <section className="bg-[var(--school-ivory)] py-24 lg:py-32">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <SchoolReveal className="mb-14">
          <p className="school-accent text-[11px] font-medium text-[var(--school-gold-deep)]">
            Fee Structure
          </p>
          <h2 className="school-display mt-5 text-[clamp(32px,4.4vw,56px)] text-[var(--school-text)]">
            Transparent fees for 2026.
          </h2>
        </SchoolReveal>

        {/* Desktop table */}
        <SchoolReveal>
          <div className="hidden overflow-hidden border border-[var(--school-border)] md:block">
            <table className="w-full text-left">
              <thead className="bg-[var(--school-dark)] text-[var(--school-ivory)]">
                <tr>
                  {["Level", "Admission", "Tuition", "Security", "Lab", "Notes"].map((h) => (
                    <th
                      key={h}
                      className="px-6 py-4 text-[10px] uppercase tracking-[0.18em] font-medium text-[var(--school-ivory)]/80"
                      style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--school-border)] bg-white">
                {FEE_STRUCTURE.map((row) => (
                  <tr key={row.level} className="align-top">
                    <td className="px-6 py-5">
                      <p className="school-display text-[16px] text-[var(--school-text)]">{row.level}</p>
                    </td>
                    <td className="px-6 py-5 text-[14px] text-[var(--school-muted)]">{row.admission}</td>
                    <td className="px-6 py-5 text-[14px] text-[var(--school-muted)]">{row.tuition}</td>
                    <td className="px-6 py-5 text-[14px] text-[var(--school-muted)]">{row.security}</td>
                    <td className="px-6 py-5 text-[14px] text-[var(--school-muted)]">{row.lab}</td>
                    <td className="px-6 py-5 text-[13px] italic text-[var(--school-muted)]">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SchoolReveal>

        {/* Mobile cards */}
        <div className="grid grid-cols-1 gap-4 md:hidden">
          {FEE_STRUCTURE.map((row, i) => (
            <SchoolReveal key={row.level} delay={i * 0.08}>
              <div className="border border-[var(--school-border)] bg-white p-5">
                <p className="school-display text-[17px] text-[var(--school-text)]">{row.level}</p>
                <dl className="mt-4 space-y-2.5 text-[13.5px]">
                  <div className="flex justify-between">
                    <dt className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-muted)]" style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}>Admission</dt>
                    <dd className="text-[var(--school-text)]">{row.admission}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-muted)]" style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}>Tuition</dt>
                    <dd className="text-[var(--school-text)]">{row.tuition}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-muted)]" style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}>Security</dt>
                    <dd className="text-[var(--school-text)]">{row.security}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-muted)]" style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}>Lab</dt>
                    <dd className="text-[var(--school-text)]">{row.lab}</dd>
                  </div>
                  <p className="pt-2 text-[12px] italic text-[var(--school-muted)]">{row.note}</p>
                </dl>
              </div>
            </SchoolReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================== APPLY FORM ============================== */

function ApplyForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [refId, setRefId] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setError(null);

    const formData = new FormData(e.currentTarget);
    const levelSlug = String(formData.get("level") || "");
    const level = LEVELS.find((l) => l.slug === levelSlug);
    const fullName = String(formData.get("fullName") || "");
    const parentName = String(formData.get("parentName") || "");
    const email = String(formData.get("email") || "");
    const phone = String(formData.get("phone") || "");
    const lastQualification = String(formData.get("lastQualification") || "");
    const marks = String(formData.get("marks") || "");
    const city = String(formData.get("city") || "");
    const notes = String(formData.get("notes") || "");

    const message = [
      `Applicant: ${fullName}`,
      `Parent/Guardian: ${parentName}`,
      `Level: ${level?.name || levelSlug}`,
      `Last qualification: ${lastQualification}`,
      `Marks: ${marks}`,
      `City: ${city}`,
      notes ? `Notes: ${notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const payload = {
      name: fullName,
      email,
      phone,
      program: level?.shortName || levelSlug,
      message,
    };

    try {
      const res = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && (data.ok || data.success)) {
        setStatus("success");
        setRefId(data.referenceId || data.id || data.refId || null);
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
    <section className="bg-[var(--school-ivory)] py-24 lg:py-32">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left - context */}
          <div className="lg:col-span-5">
            <SchoolReveal>
              <p className="school-accent text-[11px] font-medium text-[var(--school-gold-deep)]">
                Begin Application
              </p>
              <h2 className="school-display mt-5 text-[clamp(28px,3.6vw,44px)] text-[var(--school-text)]">
                Apply for admission.
              </h2>
              <p className="mt-6 max-w-md text-[15px] leading-[1.7] text-[var(--school-muted)]">
                Complete the form to begin your application. A member of the
                admissions office will respond within two working days to
                schedule the entrance assessment.
              </p>

              <div className="mt-8 space-y-4 text-[14px]">
                <p
                  className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-gold-deep)]"
                  style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
                >
                  Required Documents
                </p>
                <ul className="space-y-2 text-[var(--school-muted)]">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--school-gold-deep)]" strokeWidth={1.5} />
                    <span>Last report card / character certificate</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--school-gold-deep)]" strokeWidth={1.5} />
                    <span>Two recent passport-size photographs</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--school-gold-deep)]" strokeWidth={1.5} />
                    <span>Copy of the student&apos;s B-Form</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--school-gold-deep)]" strokeWidth={1.5} />
                    <span>Parent / guardian CNIC copy</span>
                  </li>
                </ul>
              </div>

              <div className="mt-10 border-t border-[var(--school-border)] pt-6">
                <p
                  className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-gold-deep)]"
                  style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
                >
                  Admissions Office
                </p>
                <ul className="mt-4 space-y-2.5 text-[14px] text-[var(--school-muted)]">
                  <li className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--school-gold-deep)]" strokeWidth={1.5} />
                    <span>{SCHOOL.address}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--school-gold-deep)]" strokeWidth={1.5} />
                    <a href={`tel:${SCHOOL.phoneHref}`} className="hover:text-[var(--school-text)]">{SCHOOL.phone}</a>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[var(--school-gold-deep)]" strokeWidth={1.5} />
                    <a href={`mailto:${SCHOOL.admissionsEmail}`} className="break-all hover:text-[var(--school-text)]">{SCHOOL.admissionsEmail}</a>
                  </li>
                </ul>
              </div>
            </SchoolReveal>
          </div>

          {/* Right - form */}
          <div className="lg:col-span-7">
            <SchoolReveal delay={0.1}>
              <div className="border border-[var(--school-border)] bg-white p-6 sm:p-9">
                {status === "success" ? (
                  <div className="flex flex-col items-center py-10 text-center">
                    <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[var(--school-gold)]/10">
                      <CheckCircle2 className="h-7 w-7 text-[var(--school-gold-deep)]" strokeWidth={1.5} />
                    </span>
                    <h3 className="school-display mt-5 text-[26px] text-[var(--school-text)]">
                      Application received.
                    </h3>
                    <p className="mt-2 max-w-md text-[14px] leading-[1.7] text-[var(--school-muted)]">
                      Thank you. A member of the admissions office will respond
                      within two working days to schedule the entrance
                      assessment.
                    </p>
                    {refId && (
                      <p
                        className="mt-5 text-[11px] uppercase tracking-[0.18em] text-[var(--school-gold-deep)]"
                        style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
                      >
                        Reference: {refId}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setStatus("idle");
                        setRefId(null);
                      }}
                      className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--school-border)] px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.15em] text-[var(--school-text)] transition-colors hover:border-[var(--school-gold)]"
                      style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
                    >
                      Submit Another Application
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="flex items-center gap-2 border-b border-[var(--school-border)] pb-4">
                      <ShieldCheck className="h-4 w-4 text-[var(--school-gold-deep)]" strokeWidth={1.5} />
                      <p
                        className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-gold-deep)]"
                        style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
                      >
                        Application Form
                      </p>
                    </div>

                    {error && (
                      <div className="flex items-start gap-3 border border-red-200 bg-red-50 p-4 text-[13px] text-red-700">
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}

                    {/* Level selector */}
                    <div>
                      <Label
                        htmlFor="level"
                        className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-muted)]"
                        style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
                      >
                        Level Applying For *
                      </Label>
                      <select
                        id="level"
                        name="level"
                        required
                        defaultValue=""
                        className="mt-2 min-h-11 w-full appearance-none border border-[var(--school-border)] bg-white px-3 py-2 text-[14px] text-[var(--school-text)] focus:border-[var(--school-gold)] focus:outline-none"
                      >
                        <option value="" disabled>Select a level</option>
                        {LEVELS.map((l) => (
                          <option key={l.slug} value={l.slug}>{l.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <Label htmlFor="fullName" className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-muted)]" style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}>
                          Student Full Name *
                        </Label>
                        <Input id="fullName" name="fullName" required minLength={2} maxLength={120} placeholder="Student name" className="mt-2 min-h-11 border-[var(--school-border)] bg-white" />
                      </div>
                      <div>
                        <Label htmlFor="parentName" className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-muted)]" style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}>
                          Parent / Guardian *
                        </Label>
                        <Input id="parentName" name="parentName" required minLength={2} maxLength={120} placeholder="Parent name" className="mt-2 min-h-11 border-[var(--school-border)] bg-white" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <Label htmlFor="email" className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-muted)]" style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}>
                          Email *
                        </Label>
                        <Input id="email" name="email" type="email" required maxLength={200} placeholder="you@example.com" className="mt-2 min-h-11 border-[var(--school-border)] bg-white" />
                      </div>
                      <div>
                        <Label htmlFor="phone" className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-muted)]" style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}>
                          Phone *
                        </Label>
                        <Input id="phone" name="phone" type="tel" required minLength={7} maxLength={30} placeholder="03XX-XXXXXXX" className="mt-2 min-h-11 border-[var(--school-border)] bg-white" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                      <div className="sm:col-span-2">
                        <Label htmlFor="lastQualification" className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-muted)]" style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}>
                          Last Qualification *
                        </Label>
                        <Input id="lastQualification" name="lastQualification" required maxLength={120} placeholder="e.g. Class V pass" className="mt-2 min-h-11 border-[var(--school-border)] bg-white" />
                      </div>
                      <div>
                        <Label htmlFor="marks" className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-muted)]" style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}>
                          Marks / Grade
                        </Label>
                        <Input id="marks" name="marks" maxLength={40} placeholder="e.g. 82%" className="mt-2 min-h-11 border-[var(--school-border)] bg-white" />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="city" className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-muted)]" style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}>
                        City
                      </Label>
                      <Input id="city" name="city" maxLength={80} placeholder="e.g. Abbottabad" className="mt-2 min-h-11 border-[var(--school-border)] bg-white" />
                    </div>

                    <div>
                      <Label htmlFor="notes" className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-muted)]" style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}>
                        Notes (optional)
                      </Label>
                      <Textarea id="notes" name="notes" maxLength={2000} placeholder="Anything else we should know?" className="mt-2 min-h-[110px] border-[var(--school-border)] bg-white" />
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
                            Submitting
                          </>
                        ) : (
                          <>
                            Submit Application
                            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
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
              Have a Question?
            </p>
            <h2 className="school-display mt-3 text-[clamp(28px,3.6vw,40px)] text-[var(--school-ivory)]">
              Contact the admissions office.
            </h2>
          </div>
          <Link
            href="/contact"
            className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--school-gold)] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.15em] text-[var(--school-dark)] transition-all duration-300 hover:bg-[var(--school-ivory)]"
            style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
          >
            Contact Us
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function SchoolAdmissionsPage() {
  return (
    <>
      <Hero />
      <Steps />
      <Eligibility />
      <Fees />
      <ApplyForm />
      <Cta />
    </>
  );
}
