"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  Building2,
  CheckCircle2,
  GraduationCap,
  HeartHandshake,
  Loader2,
  Send,
  Target,
  TrendingUp,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { PageHero } from "@/components/site/page-hero";
import { CrestSealBand } from "@/components/site/crest-seal-band";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/site/reveal";
import { SectionHead } from "@/components/site/section-head";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { CAREER_PERKS, CAREER_SUBJECTS, COLLEGE } from "@/lib/content";

const PERK_ICONS = [GraduationCap, HeartHandshake, Building2];

const EASE = [0.22, 1, 0.36, 1] as const;
const TRANSITION = { duration: 0.5, ease: EASE } as const;

const INPUT_CLASS =
  "border-slate-200/80 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:border-amber-500/60 focus-visible:ring-amber-500/25 dark:border-amber-500/20";

const WHY_JOIN = [
  {
    icon: HeartHandshake,
    title: "Purpose-driven work",
    body: "Educate the next generation of healthcare professionals who will serve Abbottabad, KPK, and beyond.",
  },
  {
    icon: TrendingUp,
    title: "Continuous growth",
    body: "Mentorship, faculty development, and CPD programs that invest in your career as eagerly as you invest in your students.",
  },
  {
    icon: Building2,
    title: "Modern facilities",
    body: "Teach in clinical labs, simulation suites, and classrooms built for hands-on, future-ready healthcare education.",
  },
  {
    icon: Target,
    title: "Mission alignment",
    body: "Join an institution committed to integrity, ethics, and measurable healthcare impact across the region.",
  },
];

const careerSchema = z.object({
  fullName: z.string().min(2, "Please enter your full name"),
  email: z.string().email("Please enter a valid email"),
  phone: z.string().min(7, "Please enter a valid phone number"),
  subject: z.string().min(1, "Please select a teaching subject"),
  cnic: z.string().optional(),
  address: z.string().optional(),
  experience: z.string().optional(),
});

type CareerValues = z.infer<typeof careerSchema>;

/* =============================================================
   BACKGROUND 1 — GROWTH TREE (Perks)
   Branching organic lines spreading upward from a rooted
   trunk. A faculty career as living growth.
   ============================================================= */
function GrowthTreeBackground() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [40, -40]);

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div style={{ y: reduce ? 0 : y }} className="absolute inset-0 opacity-[0.15] dark:opacity-[0.07]">
        <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
          <g fill="none" stroke="#f5b301" strokeWidth="1.4" strokeLinecap="round">
            {/* Trunk */}
            <path d="M600,820 C 600,680 590,520 600,360" />
            {/* Primary branches */}
            <path d="M600,560 C 540,510 460,470 380,400 C 340,360 310,310 280,260" />
            <path d="M600,560 C 660,510 740,470 820,400 C 860,360 890,310 920,260" />
            <path d="M600,460 C 540,420 480,380 420,310 C 390,280 365,250 340,210" />
            <path d="M600,460 C 660,420 720,380 780,310 C 810,280 835,250 860,210" />
            <path d="M600,360 C 560,320 520,290 490,240 C 470,210 455,180 440,140" />
            <path d="M600,360 C 640,320 680,290 710,240 C 730,210 745,180 760,140" />
            <path d="M600,300 C 580,260 560,220 540,170 C 525,135 515,100 500,60" />
            <path d="M600,300 C 620,260 640,220 660,170 C 675,135 685,100 700,60" />
            {/* Roots */}
            <path d="M600,820 C 540,840 480,850 420,860" />
            <path d="M600,820 C 660,840 720,850 780,860" />
            <path d="M600,820 C 580,850 560,880 540,910" />
            <path d="M600,820 C 620,850 640,880 660,910" />
          </g>
          {/* Leaf clusters */}
          <g fill="#f5b301" opacity="0.75">
            {[
              [280, 260], [920, 260], [340, 210], [860, 210],
              [440, 140], [760, 140], [500, 60], [700, 60],
            ].map(([cx, cy], i) => (
              <circle key={`leaf-${i}`} cx={cx} cy={cy} r="5" />
            ))}
          </g>
        </svg>
      </motion.div>
    </div>
  );
}

/* =============================================================
   BACKGROUND 2 — DOCUMENT FLOW (Application form)
   Flowing diagonal lines + drifting document parallelograms.
   Represents the application pipeline moving along.
   ============================================================= */
function DocumentFlowBackground() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], [-40, 40]);

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div style={{ x: reduce ? 0 : x }} className="absolute inset-0 opacity-[0.14] dark:opacity-[0.08]">
        <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
          {/* Diagonal flow lines */}
          <g stroke="#f5b301" strokeWidth="1.1" strokeLinecap="round">
            {Array.from({ length: 16 }).map((_, i) => (
              <line
                key={`flow-${i}`}
                x1={-200 + i * 110}
                y1={880 - i * 40}
                x2={200 + i * 110}
                y2={780 - i * 40}
              />
            ))}
          </g>
          {/* Drifting document shapes */}
          <g fill="none" stroke="#f5b301" strokeWidth="1" opacity="0.85">
            {Array.from({ length: 7 }).map((_, i) => {
              const ox = 80 + i * 160;
              const oy = 220 + (i % 2 === 0 ? 0 : 60);
              return (
                <g key={`doc-${i}`} transform={`translate(${ox} ${oy}) rotate(-22)`}>
                  <rect x="0" y="0" width="62" height="78" rx="4" />
                  <line x1="10" y1="20" x2="52" y2="20" />
                  <line x1="10" y1="34" x2="52" y2="34" />
                  <line x1="10" y1="48" x2="38" y2="48" />
                </g>
              );
            })}
          </g>
        </svg>
      </motion.div>
    </div>
  );
}

/* =============================================================
   BACKGROUND 3 — COMPASS NAVIGATION (Why Join)
   Compass rose: cardinal + intercardinal spokes, concentric
   rings, arrow tips. A career direction worth following.
   ============================================================= */
function CompassBackground() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotate = useTransform(scrollYProgress, [0, 1], [-6, 6]);

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        style={{ rotate: reduce ? 0 : rotate }}
        className="absolute right-[3%] top-1/2 h-[130%] w-[58%] -translate-y-1/2 opacity-[0.14] dark:opacity-[0.08]"
      >
        <svg viewBox="0 0 600 600" preserveAspectRatio="xMidYMid meet" className="h-full w-full">
          <g fill="none" stroke="#f5b301" strokeWidth="1.2">
            <circle cx="300" cy="300" r="280" />
            <circle cx="300" cy="300" r="230" />
            <circle cx="300" cy="300" r="150" />
            <circle cx="300" cy="300" r="70" />
          </g>
          {/* Compass spokes */}
          <g stroke="#f5b301">
            {Array.from({ length: 16 }).map((_, i) => {
              const a = (i / 16) * Math.PI * 2;
              const isCardinal = i % 4 === 0;
              const isIntercardinal = i % 2 === 0;
              const r1 = isCardinal ? 70 : 150;
              const r2 = isCardinal ? 280 : 230;
              return (
                <line
                  key={i}
                  x1={300 + Math.cos(a) * r1}
                  y1={300 + Math.sin(a) * r1}
                  x2={300 + Math.cos(a) * r2}
                  y2={300 + Math.sin(a) * r2}
                  strokeWidth={isCardinal ? 1.6 : isIntercardinal ? 1.1 : 0.7}
                />
              );
            })}
          </g>
          {/* Cardinal arrow tips */}
          <g fill="#f5b301" opacity="0.85">
            <polygon points="300,20 290,82 310,82" />
            <polygon points="580,300 518,290 518,310" />
            <polygon points="300,580 290,518 310,518" />
            <polygon points="20,300 82,290 82,310" />
          </g>
          {/* Center node */}
          <circle cx="300" cy="300" r="6" fill="#f5b301" />
          <circle cx="300" cy="300" r="14" fill="none" stroke="#f5b301" strokeWidth="0.8" opacity="0.5" />
        </svg>
      </motion.div>
    </div>
  );
}

export default function CareersPage() {
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [cvFile, setCvFile] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CareerValues>({ resolver: zodResolver(careerSchema) });

  async function onSubmit(values: CareerValues) {
    setSubmitting(true);
    try {
      const res = await fetch("/api/careers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, cvFileName: cvFile?.name || null }),
      });
      if (!res.ok) throw new Error();
      setSent(true);
      reset();
      setCvFile(null);
      toast({ title: "Application sent", description: "Our HR team will be in touch soon." });
    } catch {
      toast({
        title: "Could not submit application",
        description: "Please try again, or email us directly.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHero
        theme="steel"
        eyebrow="Careers"
        title="Teach the ones who will heal."
        accentWords={["heal."]}
        description="Join the Pine Hills faculty. We're always looking for dedicated educators and healthcare professionals committed to excellence."
        image="/real-assets/campus-1.webp"
        breadcrumb={[{ label: "Careers", href: "/careers" }]}
      />

      {/* =========================================================
          SECTION 2 — PERKS (Growth tree)
          ========================================================= */}
      <section className="relative overflow-hidden bg-background">
        <GrowthTreeBackground />
        <div className="container-editorial relative py-20 lg:py-28">
          <SectionHead
            eyebrow="Why Pine Hills"
            title="Build a career that cares."
            accentWords={["cares."]}
            body="We invest in our faculty the way we ask them to invest in students — through structured growth, real facilities, and a community that takes healthcare education seriously."
          />
          <StaggerGroup className="mt-12 grid gap-5 md:grid-cols-3">
            {CAREER_PERKS.map((perk, i) => {
              const Icon = PERK_ICONS[i % PERK_ICONS.length];
              return (
                <StaggerItem key={perk.title}>
                  <motion.div
                    whileHover={{ y: -6 }}
                    transition={TRANSITION}
                    className="group h-full rounded-2xl border border-slate-200/80 bg-white/90 p-8 backdrop-blur-md shadow-[0_2px_12px_rgba(0,0,0,0.03)] transition-shadow duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-[0_24px_60px_rgba(245,158,11,0.14)] dark:border-amber-500/20 dark:bg-slate-900/80"
                  >
                    <span className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-white drop-shadow-[0_0_8px_rgba(245,158,11,0.3)]">
                      <Icon className="h-5 w-5" strokeWidth={1.6} />
                    </span>
                    <h3 className="display-tight mt-6 text-xl text-foreground">{perk.title}</h3>
                    <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">{perk.desc}</p>
                  </motion.div>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </section>

      {/* =========================================================
          SECTION 3 — APPLICATION FORM (Document flow)
          ========================================================= */}
      <section id="apply" className="relative overflow-hidden bg-parchment dark:bg-card">
        <DocumentFlowBackground />
        <div className="container-editorial relative grid gap-12 py-20 lg:grid-cols-[1fr_1.35fr] lg:gap-16 lg:py-28">
          <div>
            <SectionHead
              eyebrow="Current Openings"
              title="Apply now."
              accentWords={["now."]}
              body="We invite applications for teaching positions across our academic departments. Submit your details and CV. Our team reviews every application personally."
            />
            <Reveal delay={0.25}>
              <div className="mt-8 space-y-3">
                <p className="font-mono-label text-[10px] text-muted-foreground">Teaching Subjects</p>
                <div className="flex flex-wrap gap-2">
                  {CAREER_SUBJECTS.map((s) => (
                    <span
                      key={s}
                      className="rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-[12px] font-semibold text-amber-600 transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] dark:text-amber-400"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.35}>
              <div className="mt-8 rounded-2xl border border-slate-200/80 bg-white/90 p-6 backdrop-blur-md dark:border-amber-500/20 dark:bg-slate-900/80">
                <p className="font-mono-label text-[10px] text-gold">HR Contact</p>
                <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">
                  {COLLEGE.email}
                  <br />
                  {COLLEGE.phone}
                  <br />
                  {COLLEGE.address}
                </p>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.15}>
            {sent ? (
              <div className="flex h-full min-h-[400px] flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white/90 p-10 text-center backdrop-blur-md shadow-[0_24px_60px_rgba(0,0,0,0.08)] dark:border-amber-500/20 dark:bg-slate-900/80">
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 16 }}
                >
                  <CheckCircle2 className="h-16 w-16 text-gold drop-shadow-[0_0_12px_rgba(245,158,11,0.4)]" />
                </motion.div>
                <h3 className="display-tight mt-6 text-2xl text-foreground">Application sent.</h3>
                <p className="mt-3 max-w-xs text-[14px] leading-relaxed text-muted-foreground">
                  Thank you for your interest in joining Pine Hills. Our HR team will review your application and reach out.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-8 min-h-11 rounded-full border border-amber-500/30 bg-amber-500/10 px-6 text-[14px] font-semibold text-amber-600 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-amber-500/20 dark:text-amber-400"
                >
                  Submit another application
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="rounded-2xl border border-slate-200/80 bg-white/90 p-8 backdrop-blur-md shadow-[0_24px_60px_rgba(0,0,0,0.08)] transition-shadow duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-[0_28px_72px_rgba(245,158,11,0.14)] dark:border-amber-500/20 dark:bg-slate-900/80 lg:p-9"
                noValidate
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="fullName" className="font-mono-label mb-2 block text-[10px] text-muted-foreground">
                      Full name
                    </label>
                    <Input id="fullName" placeholder="Your full name" className={INPUT_CLASS} {...register("fullName")} />
                    {errors.fullName && <p className="mt-1.5 text-[12px] text-destructive">{errors.fullName.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="email" className="font-mono-label mb-2 block text-[10px] text-muted-foreground">
                      Email address
                    </label>
                    <Input id="email" type="email" placeholder="you@example.com" className={INPUT_CLASS} {...register("email")} />
                    {errors.email && <p className="mt-1.5 text-[12px] text-destructive">{errors.email.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="phone" className="font-mono-label mb-2 block text-[10px] text-muted-foreground">
                      Phone
                    </label>
                    <Input id="phone" type="tel" placeholder="03xx-xxxxxxx" className={INPUT_CLASS} {...register("phone")} />
                    {errors.phone && <p className="mt-1.5 text-[12px] text-destructive">{errors.phone.message}</p>}
                  </div>
                  <div>
                    <label className="font-mono-label mb-2 block text-[10px] text-muted-foreground">Teaching subject</label>
                    <Select value={watch("subject")} onValueChange={(v) => setValue("subject", v, { shouldValidate: true })}>
                      <SelectTrigger className={INPUT_CLASS}>
                        <SelectValue placeholder="Select subject" />
                      </SelectTrigger>
                      <SelectContent>
                        {CAREER_SUBJECTS.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.subject && <p className="mt-1.5 text-[12px] text-destructive">{errors.subject.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="cnic" className="font-mono-label mb-2 block text-[10px] text-muted-foreground">
                      CNIC
                    </label>
                    <Input id="cnic" placeholder="XXXXX-XXXXXXX-X" className={INPUT_CLASS} {...register("cnic")} />
                  </div>
                  <div>
                    <label htmlFor="address" className="font-mono-label mb-2 block text-[10px] text-muted-foreground">
                      Address
                    </label>
                    <Input id="address" placeholder="City, area" className={INPUT_CLASS} {...register("address")} />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="experience" className="font-mono-label mb-2 block text-[10px] text-muted-foreground">
                      Job experience
                    </label>
                    <Textarea id="experience" rows={4} placeholder="Please explain your job experience…" className={INPUT_CLASS} {...register("experience")} />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="cv" className="font-mono-label mb-2 block text-[10px] text-muted-foreground">
                      Upload CV (optional)
                    </label>
                    <label
                      htmlFor="cv"
                      className="flex min-h-24 cursor-pointer items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-200/80 bg-white/60 px-6 py-8 text-[13.5px] text-muted-foreground backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-amber-500/60 hover:text-gold dark:border-amber-500/20 dark:bg-slate-900/40"
                    >
                      <Upload className="h-5 w-5" />
                      {cvFile ? cvFile.name : "Click to upload your CV (PDF, DOC)"}
                    </label>
                    <input
                      id="cv"
                      type="file"
                      accept=".pdf,.doc,.docx"
                      className="sr-only"
                      onChange={(e) => setCvFile(e.target.files?.[0] || null)}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="group relative mt-8 flex min-h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-[15px] font-semibold text-[#241a0c] shadow-[0_0_20px_rgba(242,183,5,0.18)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-[0_0_30px_rgba(242,183,5,0.32)] disabled:opacity-60"
                >
                  {/* Shimmer sweep */}
                  <span
                    aria-hidden
                    className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
                  />
                  <span className="relative flex items-center gap-2">
                    {submitting ? (
                      <>
                        <Loader2 className="h-4.5 w-4.5 animate-spin" /> Sending…
                      </>
                    ) : (
                      <>
                        Submit application
                        <Send className="h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1" />
                      </>
                    )}
                  </span>
                </button>
              </form>
            )}
          </Reveal>
        </div>
      </section>

      {/* =========================================================
          SECTION 4 — WHY JOIN (Compass navigation)
          ========================================================= */}
      <section className="relative overflow-hidden bg-background">
        <CompassBackground />
        <div className="container-editorial relative py-20 lg:py-28">
          <SectionHead
            eyebrow="Why Join"
            title="A faculty worth joining."
            accentWords={["joining."]}
            body="Pine Hills faculty join a mission, not just a workplace. Here is what to expect when you sign on."
          />
          <StaggerGroup className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {WHY_JOIN.map((item) => (
              <StaggerItem key={item.title}>
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={TRANSITION}
                  className="group h-full rounded-2xl border border-slate-200/80 bg-white/90 p-6 backdrop-blur-md shadow-[0_2px_12px_rgba(0,0,0,0.03)] transition-shadow duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-[0_18px_44px_rgba(245,158,11,0.14)] dark:border-amber-500/20 dark:bg-slate-900/80"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-white drop-shadow-[0_0_8px_rgba(245,158,11,0.3)]">
                    <item.icon className="h-5 w-5" strokeWidth={1.6} />
                  </span>
                  <h3 className="display-tight mt-5 text-[17px] text-foreground">{item.title}</h3>
                  <p className="mt-2.5 text-[13px] leading-relaxed text-muted-foreground">{item.body}</p>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>
      {/* Signature seal band — the careers crest identity (logo 3: ivory) */}
      <CrestSealBand
        crest="ivory"
        silk="steel"
        kicker="GROW · TEACH · LEAD"
        title={<>Build your career{" "}<span>where it matters.</span></>}
        body="Faculty, clinical instructors and administrative roles at a growing KMU-affiliated institute. Send your credentials and the office of the Principal will respond personally."
        sealText="JOIN US · TEACH WITH US · PINE HILLS INAHS · "
        cta={{ label: "Meet the faculty", href: "/academics#faculty" }}
      />
    </>
  );
}
