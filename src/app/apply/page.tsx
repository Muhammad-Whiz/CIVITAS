"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Loader2,
  PartyPopper,
  X,
} from "lucide-react";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useSearchParams } from "next/navigation";
import { z } from "zod";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { COLLEGE, PROGRAMS } from "@/lib/content";

const applySchema = z.object({
  fullName: z.string().min(3, "Please enter your full name"),
  email: z.string().email("Please enter a valid email"),
  phone: z.string().min(10, "Please enter a valid phone number"),
  cnic: z.string().min(13, "Please enter a valid CNIC / B-Form number").max(15, "CNIC looks too long"),
  gender: z.string().min(1, "Please select gender"),
  program: z.string().min(1, "Please choose a program"),
  lastQualification: z.string().min(1, "Please select your last qualification"),
  obtainedMarks: z.string().min(1, "Please enter obtained marks"),
  totalMarks: z.string().min(1, "Please enter total marks"),
  city: z.string().min(2, "Please enter your city"),
  message: z.string().optional(),
});

type ApplyValues = z.infer<typeof applySchema>;

const STEPS = [
  { title: "Personal details", fields: ["fullName", "email", "phone", "cnic", "gender"] as const },
  { title: "Program choice", fields: ["program", "lastQualification"] as const },
  { title: "Academic record", fields: ["obtainedMarks", "totalMarks", "city", "message"] as const },
];

/** Pre-rendered fallback shown while the form hydrates (Suspense). */
function ApplyFormFallback() {
  return (
    <div className="rounded-[22px] border border-border bg-background p-7 shadow-[0_24px_60px_rgba(0,0,0,0.08)] lg:p-9">
      <div className="flex min-h-[480px] flex-col items-center justify-center gap-4 text-center">
        <Loader2 className="h-7 w-7 animate-spin text-gold" />
        <p className="font-mono-label text-[10px] text-muted-foreground">Loading application form…</p>
      </div>
    </div>
  );
}

function ApplyFormInner() {
  const searchParams = useSearchParams();
  const { toast } = useToast();

  // Read ?program=slug once on mount. Invalid slugs are silently ignored.
  const preSelectedProgram = useMemo(() => {
    const slug = searchParams.get("program");
    if (!slug) return undefined;
    return PROGRAMS.find((p) => p.slug === slug);
  }, [searchParams]);

  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [refCode, setRefCode] = useState("");
  // Banner defaults to open - `showBanner` below gates it on whether a valid
  // ?program= query param was actually supplied. This avoids the
  // useState-initializer-vs-hydration mismatch (useSearchParams returns null
  // during SSR, then the real value on the client, so reading the param
  // synchronously inside useState's initializer would always be false on
  // first render and never update).
  const [bannerOpen, setBannerOpen] = useState(true);

  const {
    register,
    handleSubmit,
    trigger,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ApplyValues>({
    resolver: zodResolver(applySchema),
    // Pre-select the program from the ?program= query param so the form
    // opens with the right course already chosen. Invalid slugs silently
    // fall back to the empty form.
    defaultValues: preSelectedProgram
      ? { program: preSelectedProgram.name }
      : undefined,
  });

  const program = watch("program");
  const gender = watch("gender");
  const lastQualification = watch("lastQualification");

  // Belt-and-suspenders: the Suspense boundary around this component means it
  // mounts client-side, where `useSearchParams()` already returns the real
  // URL. The defaultValues above should therefore already have the program
  // set. But in case the inner component ever renders before the param is
  // available (SSR fallback path, edge cases), this effect re-applies the
  // pre-selected program once it resolves. `setValue` is stable across
  // renders (per RHF contract), so this runs once when the matched program
  // first becomes available and never again - meaning a user's manual change
  // to the dropdown is preserved.
  useEffect(() => {
    if (preSelectedProgram) {
      setValue("program", preSelectedProgram.name, { shouldValidate: false, shouldDirty: false });
    }
  }, [preSelectedProgram, setValue]);

  async function next() {
    const fields = STEPS[step].fields;
    const valid = await trigger(fields);
    if (valid) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  async function onSubmit(values: ApplyValues) {
    setSubmitting(true);
    try {
      const res = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed");
      setRefCode(data.referenceId);
      setDone(true);
      reset();
      setStep(0);
      toast({
        title: "Application submitted",
        description: `Reference: ${data.referenceId}. Keep it safe for follow-up.`,
      });
    } catch {
      toast({
        title: "Submission failed",
        description: "Please try again or call the admission office.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  }

  const showBanner = Boolean(preSelectedProgram) && bannerOpen;

  return (
    <>
      <PageHero
        theme="gold"
        eyebrow="Apply Online · Fall 2026"
        title="Three minutes between you and the ward."
        accentWords={["the", "ward."]}
        description="Complete the online application below. The admission office will contact you within one working day to confirm next steps."
        image="/real-assets/campus-835.jpg"
        breadcrumb={[{ label: "Admissions", href: "/admissions" }, { label: "Apply", href: "/apply" }]}
      />

      <section className="bg-parchment dark:bg-card">
        <div className="container-editorial grid gap-10 py-20 lg:grid-cols-[1.25fr_1fr] lg:gap-16 lg:py-28">
          {/* Form column */}
          <div className="space-y-5">
            {/* Pre-selected program confirmation banner */}
            <AnimatePresence>
              {showBanner && preSelectedProgram && (
                <motion.div
                  key="program-banner"
                  initial={{ opacity: 0, y: -12, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: "auto" }}
                  exit={{ opacity: 0, y: -8, height: 0 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="flex items-center gap-3 rounded-[22px] border border-gold/40 bg-gold/8 px-5 py-4">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold/15 text-gold">
                      <GraduationCap className="h-4.5 w-4.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-mono-label text-[9px] text-gold">You&apos;re applying for</p>
                      <p className="mt-0.5 text-[14px] font-bold leading-snug text-foreground">
                        {preSelectedProgram.name}
                        <span className="ml-2 text-[12px] font-medium text-muted-foreground">
                          · {preSelectedProgram.department}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setBannerOpen(false)}
                      aria-label="Dismiss program pre-selection banner"
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-gold hover:text-gold"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <Reveal>
              <div className="rounded-[22px] border border-border bg-background p-7 shadow-[0_24px_60px_rgba(0,0,0,0.08)] lg:p-9">
                {done ? (
                  <div className="flex min-h-[480px] flex-col items-center justify-center text-center">
                    <motion.div
                      initial={{ scale: 0.4, opacity: 0, rotate: -12 }}
                      animate={{ scale: 1, opacity: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 180, damping: 15 }}
                    >
                      <span className="grid h-20 w-20 place-items-center rounded-full bg-gold/15">
                        <PartyPopper className="h-9 w-9 text-gold" />
                      </span>
                    </motion.div>
                    <h2 className="display-tight mt-7 text-3xl text-foreground">Application received!</h2>
                    <p className="mt-3 max-w-md text-[14.5px] leading-relaxed text-muted-foreground">
                      Your reference ID is below. Our admission office will call you within one working day with next
                      steps: document verification and fee submission details.
                    </p>
                    <div className="mt-7 rounded-2xl border-2 border-dashed border-gold/60 bg-gold/8 px-8 py-4">
                      <p className="font-mono-label text-[9px] text-muted-foreground">Reference ID</p>
                      <p className="display-tight mt-1 text-2xl tracking-wide text-foreground">{refCode}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDone(false)}
                      className="mt-8 min-h-11 rounded-full border border-border px-6 text-[14px] font-semibold transition-colors hover:border-gold"
                    >
                      Submit another application
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Progress */}
                    <div className="mb-8">
                      <div className="flex items-center justify-between">
                        {STEPS.map((s, i) => (
                          <div key={s.title} className="flex items-center gap-3">
                            <span
                              className={`grid h-8 w-8 place-items-center rounded-full text-[12px] font-bold transition-all duration-300 ${
                                i < step
                                  ? "bg-gold text-ink"
                                  : i === step
                                    ? "bg-primary text-primary-foreground ring-4 ring-gold/25"
                                    : "border border-border text-muted-foreground"
                              }`}
                            >
                              {i < step ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
                            </span>
                            <span
                              className={`hidden text-[12.5px] font-semibold sm:block ${
                                i === step ? "text-foreground" : "text-muted-foreground"
                              }`}
                            >
                              {s.title}
                            </span>
                            {i < STEPS.length - 1 && <span className="mx-2 hidden h-px w-10 bg-border sm:block" />}
                          </div>
                        ))}
                      </div>
                      <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-border">
                        <motion.div
                          className="h-full rounded-full bg-gold"
                          initial={false}
                          animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
                          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </div>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                      <AnimatePresence mode="wait">
                        {step === 0 && (
                          <motion.div
                            key="step-0"
                            initial={{ opacity: 0, x: 24 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -24 }}
                            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                            className="space-y-5"
                          >
                            <div>
                              <label htmlFor="fullName" className="font-mono-label mb-2 block text-[10px] text-muted-foreground">
                                Full name
                              </label>
                              <Input id="fullName" placeholder="e.g. Ahmed Khan" {...register("fullName")} />
                              {errors.fullName && (
                                <p className="mt-1.5 text-[12px] text-destructive">{errors.fullName.message}</p>
                              )}
                            </div>
                            <div className="grid gap-5 sm:grid-cols-2">
                              <div>
                                <label htmlFor="email" className="font-mono-label mb-2 block text-[10px] text-muted-foreground">
                                  Email
                                </label>
                                <Input id="email" type="email" placeholder="you@example.com" {...register("email")} />
                                {errors.email && (
                                  <p className="mt-1.5 text-[12px] text-destructive">{errors.email.message}</p>
                                )}
                              </div>
                              <div>
                                <label htmlFor="phone" className="font-mono-label mb-2 block text-[10px] text-muted-foreground">
                                  Phone
                                </label>
                                <Input id="phone" type="tel" placeholder="03xx-xxxxxxx" {...register("phone")} />
                                {errors.phone && (
                                  <p className="mt-1.5 text-[12px] text-destructive">{errors.phone.message}</p>
                                )}
                              </div>
                            </div>
                            <div className="grid gap-5 sm:grid-cols-2">
                              <div>
                                <label htmlFor="cnic" className="font-mono-label mb-2 block text-[10px] text-muted-foreground">
                                  CNIC / Form-B
                                </label>
                                <Input id="cnic" placeholder="13-digit number" {...register("cnic")} />
                                {errors.cnic && (
                                  <p className="mt-1.5 text-[12px] text-destructive">{errors.cnic.message}</p>
                                )}
                              </div>
                              <div>
                                <label className="font-mono-label mb-2 block text-[10px] text-muted-foreground">
                                  Gender
                                </label>
                                <Select value={gender} onValueChange={(v) => setValue("gender", v)}>
                                  <SelectTrigger className="w-full" aria-label="Select gender">
                                    <SelectValue placeholder="Select" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="male">Male</SelectItem>
                                    <SelectItem value="female">Female</SelectItem>
                                  </SelectContent>
                                </Select>
                                {errors.gender && (
                                  <p className="mt-1.5 text-[12px] text-destructive">{errors.gender.message}</p>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )}

                        {step === 1 && (
                          <motion.div
                            key="step-1"
                            initial={{ opacity: 0, x: 24 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -24 }}
                            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                            className="space-y-5"
                          >
                            <div>
                              <label className="font-mono-label mb-2 block text-[10px] text-muted-foreground">
                                Program applying for
                              </label>
                              <Select value={program} onValueChange={(v) => setValue("program", v)}>
                                <SelectTrigger className="h-auto min-h-11 w-full py-2" aria-label="Select program">
                                  <SelectValue placeholder="Choose a program" />
                                </SelectTrigger>
                                <SelectContent>
                                  {Object.entries(
                                    PROGRAMS.reduce<Record<string, typeof PROGRAMS>>((acc, p) => {
                                      (acc[p.department] ||= []).push(p);
                                      return acc;
                                    }, {})
                                  ).map(([dept, progs]) => (
                                    <div key={dept}>
                                      <p className="px-2 pt-2 font-mono-label text-[9px] text-gold">{dept}</p>
                                      {progs.map((p) => (
                                        <SelectItem key={p.slug} value={p.name}>
                                          {p.name}
                                        </SelectItem>
                                      ))}
                                    </div>
                                  ))}
                                </SelectContent>
                              </Select>
                              {errors.program && (
                                <p className="mt-1.5 text-[12px] text-destructive">{errors.program.message}</p>
                              )}
                              {program && (
                                <p className="mt-2 flex items-center gap-2 rounded-xl bg-gold/8 px-3.5 py-2.5 text-[12px] text-muted-foreground">
                                  <GraduationCap className="h-4 w-4 shrink-0 text-gold" />
                                  {PROGRAMS.find((p) => p.name === program)?.eligibility}
                                </p>
                              )}
                            </div>
                            <div>
                              <label className="font-mono-label mb-2 block text-[10px] text-muted-foreground">
                                Last qualification
                              </label>
                              <Select
                                value={lastQualification}
                                onValueChange={(v) => setValue("lastQualification", v)}
                              >
                                <SelectTrigger className="w-full" aria-label="Select last qualification">
                                  <SelectValue placeholder="Select qualification" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="F.Sc Pre-Medical">F.Sc (Pre-Medical)</SelectItem>
                                  <SelectItem value="F.Sc Pre-Engineering">F.Sc (Pre-Engineering)</SelectItem>
                                  <SelectItem value="Matric Science">Matric (Science)</SelectItem>
                                  <SelectItem value="Diploma in General Nursing">
                                    Diploma in General Nursing
                                  </SelectItem>
                                  <SelectItem value="Other">Other</SelectItem>
                                </SelectContent>
                              </Select>
                              {errors.lastQualification && (
                                <p className="mt-1.5 text-[12px] text-destructive">
                                  {errors.lastQualification.message}
                                </p>
                              )}
                            </div>
                          </motion.div>
                        )}

                        {step === 2 && (
                          <motion.div
                            key="step-2"
                            initial={{ opacity: 0, x: 24 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -24 }}
                            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                            className="space-y-5"
                          >
                            <div className="grid gap-5 sm:grid-cols-2">
                              <div>
                                <label
                                  htmlFor="obtainedMarks"
                                  className="font-mono-label mb-2 block text-[10px] text-muted-foreground"
                                >
                                  Obtained marks
                                </label>
                                <Input
                                  id="obtainedMarks"
                                  inputMode="numeric"
                                  placeholder="e.g. 890"
                                  {...register("obtainedMarks")}
                                />
                                {errors.obtainedMarks && (
                                  <p className="mt-1.5 text-[12px] text-destructive">
                                    {errors.obtainedMarks.message}
                                  </p>
                                )}
                              </div>
                              <div>
                                <label
                                  htmlFor="totalMarks"
                                  className="font-mono-label mb-2 block text-[10px] text-muted-foreground"
                                >
                                  Total marks
                                </label>
                                <Input
                                  id="totalMarks"
                                  inputMode="numeric"
                                  placeholder="e.g. 1100"
                                  {...register("totalMarks")}
                                />
                                {errors.totalMarks && (
                                  <p className="mt-1.5 text-[12px] text-destructive">
                                    {errors.totalMarks.message}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div>
                              <label htmlFor="city" className="font-mono-label mb-2 block text-[10px] text-muted-foreground">
                                City / District
                              </label>
                              <Input id="city" placeholder="e.g. Abbottabad" {...register("city")} />
                              {errors.city && (
                                <p className="mt-1.5 text-[12px] text-destructive">{errors.city.message}</p>
                              )}
                            </div>
                            <div>
                              <label
                                htmlFor="message"
                                className="font-mono-label mb-2 block text-[10px] text-muted-foreground"
                              >
                                Anything else? (optional)
                              </label>
                              <textarea
                                id="message"
                                rows={3}
                                placeholder="Questions, scholarship needs, hostel requirement…"
                                className="flex w-full rounded-xl border border-input bg-background px-4 py-3 text-[14px] transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                                {...register("message")}
                              />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Nav buttons */}
                      <div className="flex items-center justify-between border-t border-border pt-6">
                        <button
                          type="button"
                          onClick={() => setStep((s) => Math.max(0, s - 1))}
                          disabled={step === 0}
                          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-5 text-[13.5px] font-semibold transition-colors hover:border-gold disabled:invisible"
                        >
                          <ArrowLeft className="h-4 w-4" /> Back
                        </button>
                        {step < STEPS.length - 1 ? (
                          <button
                            type="button"
                            onClick={next}
                            className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 text-[13.5px] font-semibold text-primary-foreground transition-colors hover:bg-gold hover:text-ink"
                          >
                            Continue{" "}
                            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                          </button>
                        ) : (
                          <button
                            type="submit"
                            disabled={submitting}
                            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-7 text-[13.5px] font-bold text-ink transition-transform duration-300 hover:scale-[1.03] disabled:opacity-60"
                          >
                            {submitting ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin" /> Submitting…
                              </>
                            ) : (
                              "Submit application"
                            )}
                          </button>
                        )}
                      </div>
                    </form>
                  </>
                )}
              </div>
            </Reveal>
          </div>

          {/* Side info */}
          <div className="space-y-4">
            <Reveal delay={0.1}>
              <div className="rounded-[22px] bg-pine p-7 text-white">
                <p className="font-mono-label text-[10px] text-gold">What happens next</p>
                <ol className="mt-5 space-y-4">
                  {[
                    "Admission office reviews your application within 1 working day",
                    "We call you to verify details & answer questions",
                    "Visit campus with attested documents for verification",
                    "Pay admission fee to lock your seat",
                  ].map((s, i) => (
                    <li key={s} className="flex gap-4">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gold/15 font-mono-label text-[10px] text-gold">
                        {i + 1}
                      </span>
                      <span className="text-[13.5px] leading-relaxed text-white/75">{s}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </Reveal>
            <Reveal delay={0.15}>
              <div className="rounded-[22px] border border-border bg-background p-7">
                <p className="font-mono-label text-[10px] text-gold">Need help?</p>
                <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
                  Our team answers every call during working hours ({COLLEGE.hours.split("·")[0]}).
                </p>
                <div className="mt-5 space-y-3">
                  <a
                    href={`tel:${COLLEGE.phoneHref}`}
                    className="flex items-center gap-3 rounded-xl border border-border px-4 py-3 text-[14px] font-semibold transition-colors hover:border-gold"
                  >
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-gold/12 text-gold">
                      <GraduationCap className="h-4 w-4" />
                    </span>
                    {COLLEGE.phoneIntl}
                  </a>
                  <a
                    href={`mailto:${COLLEGE.email}`}
                    className="flex items-center gap-3 rounded-xl border border-border px-4 py-3 text-[13px] font-semibold transition-colors hover:border-gold"
                  >
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-gold/12 text-gold">
                      <CheckCircle2 className="h-4 w-4" />
                    </span>
                    {COLLEGE.email}
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}

export default function ApplyPage() {
  return (
    <Suspense fallback={<ApplyFormFallback />}>
      <ApplyFormInner />
    </Suspense>
  );
}
