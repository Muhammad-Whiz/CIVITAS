import type { Metadata } from "next";
import { BookOpen, GraduationCap, Microscope, Users } from "lucide-react";
import { CtaBand } from "@/components/site/cta-band";
import { PageHero } from "@/components/site/page-hero";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/site/reveal";
import { SectionHead } from "@/components/site/section-head";
import { WHY } from "@/lib/content";

export const metadata: Metadata = {
  title: "Faculty & Instruction",
  description:
    "Teaching at Pine Hills INAHS. Qualified nursing instructors and allied health educators, small-group mentoring, and clinically active faculty across both faculties.",
  alternates: { canonical: "/academics/faculty" },
};

const PILLARS = [
  {
    icon: GraduationCap,
    title: "Qualified & Specialized",
    body: "Programmes are taught by qualified nursing instructors and allied health educators with postgraduate specializations in their disciplines.",
  },
  {
    icon: Microscope,
    title: "Clinically Active",
    body: "Our instructors supervise rotations at Ayub Medical Complex, DHQ and IDC. The same bedside standards they teach in class are demonstrated on the ward.",
  },
  {
    icon: Users,
    title: "Small-Group Mentorship",
    body: "Skill labs and clinical groups are kept small so every student is personally observed, corrected and mentored through each competency.",
  },
  {
    icon: BookOpen,
    title: "Assessment With Integrity",
    body: "Internal assessment follows KMU semester regulations. Honest marking, transparent rubrics, and exam preparation built into every course.",
  },
];

/* ---------- Open book + graduation cap SVG backgrounds ---------- */

function BookCapBg({ opacity = 0.05 }: { opacity?: number }) {
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full text-gold dark:text-gold`}
      style={{ opacity }}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        {/* Open book pattern */}
        <pattern id="fac-book" width="200" height="180" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            {/* Open book pages */}
            <path d="M100 60 L100 140 M50 70 C 70 60, 90 60, 100 70 L100 140 C 90 130, 70 130, 50 140 Z M150 70 C 130 60, 110 60, 100 70 L100 140 C 110 130, 130 130, 150 140 Z" />
            {/* Text lines on pages */}
            <line x1="60" y1="90" x2="92" y2="90" strokeWidth="0.8" />
            <line x1="60" y1="100" x2="92" y2="100" strokeWidth="0.8" />
            <line x1="60" y1="110" x2="92" y2="110" strokeWidth="0.8" />
            <line x1="108" y1="90" x2="140" y2="90" strokeWidth="0.8" />
            <line x1="108" y1="100" x2="140" y2="100" strokeWidth="0.8" />
            <line x1="108" y1="110" x2="140" y2="110" strokeWidth="0.8" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#fac-book)" />
    </svg>
  );
}

function GraduationCapBg({ opacity = 0.05 }: { opacity?: number }) {
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full text-gold`}
      style={{ opacity }}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id="fac-cap" width="220" height="220" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
            {/* Mortarboard (square cap) */}
            <path d="M110 50 L190 80 L110 110 L30 80 Z" />
            {/* Cap base */}
            <path d="M70 95 L70 130 C 70 145, 90 155, 110 155 C 130 155, 150 145, 150 130 L150 95" />
            {/* Tassel */}
            <path d="M190 80 L190 120" />
            <circle cx="190" cy="125" r="4" fill="currentColor" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#fac-cap)" />
    </svg>
  );
}

export default function FacultyPage() {
  const facultyClaim = WHY.find((w) => w.icon === "teachers");

  return (
    <>
      <PageHero
        theme="pine"
        eyebrow="Academics · People"
        title="Taught by people who practice."
        accentWords={["practice."]}
        description="Pine Hills faculty combine academic qualification with active clinical life. This page presents our teaching philosophy; individual faculty profiles are published by the academic office and updated each session."
        image="/real-assets/nursing-college.jpg"
        breadcrumb={[{ label: "Academics", href: "/academics" }, { label: "Faculty", href: "/academics/faculty" }]}
      />

      {/* Teaching philosophy - open book background */}
      <section className="relative overflow-hidden bg-background">
        <BookCapBg opacity={0.05} />
        <div className="container-editorial relative py-20 lg:py-24">
          <SectionHead
            align="center"
            eyebrow="Teaching Philosophy"
            title="Four pillars of instruction."
            accentWords={["instruction."]}
          />
          <StaggerGroup className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((p) => (
              <StaggerItem key={p.title} className="h-full">
                {/* Glass card with gold border */}
                <div className="group h-full rounded-2xl border border-gold/30 bg-background/70 p-6 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-gold hover:bg-gold/[0.04] hover:shadow-[0_18px_50px_rgba(240,165,0,0.18)]">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-gold/12 text-gold transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 group-hover:-rotate-6">
                    <p.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 text-[16px] font-bold text-foreground">{p.title}</h3>
                  <p className="mt-2.5 text-[13px] leading-relaxed text-muted-foreground">{p.body}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>

          <Reveal delay={0.1}>
            <div className="mx-auto mt-14 max-w-3xl rounded-[22px] border border-gold/30 bg-background/70 p-8 text-center backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-gold">
              <p className="text-[14.5px] leading-relaxed text-muted-foreground">
                {facultyClaim?.body ?? "A team of qualified, dedicated professors and instructors provides personalized attention and mentorship to every student."}
              </p>
              <p className="mt-4 border-t border-border pt-4 font-mono-label text-[9px] text-muted-foreground">
                Named faculty profiles are verified and published by the office of the Principal · departmental profiles are available at the admissions office
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Mentor cadence band - graduation cap background */}
      <section className="relative overflow-hidden bg-parchment dark:bg-card">
        <GraduationCapBg opacity={0.05} />
        <div className="container-editorial relative py-16 lg:py-20">
          <SectionHead
            align="center"
            eyebrow="Mentor Cadence"
            title="One student, one mentor, one semester."
            accentWords={["mentor", "semester."]}
          />
          <StaggerGroup className="mt-12 grid gap-4 sm:grid-cols-3">
            {[
              { k: "Skill lab ratio", v: "1 instructor to 6 students" },
              { k: "Clinical group", v: "1 supervisor to 8 students" },
              { k: "Tutorial size", v: "Under 15 per session" },
            ].map((s) => (
              <StaggerItem key={s.k}>
                <div className="h-full rounded-2xl border border-gold/30 bg-background/70 p-6 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-gold hover:shadow-[0_18px_50px_rgba(240,165,0,0.18)] dark:bg-card/70">
                  <p className="font-mono-label text-[10px] text-gold">{s.k}</p>
                  <p className="mt-2 text-[15px] font-bold text-foreground">{s.v}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <CtaBand
        title="Meet the faculty in person."
        body="Book a campus visit, sit in on a skill-lab session, and ask the questions that matter to your future."
        primary={{ label: "Plan a visit", href: "/contact" }}
        secondary={{ label: "Explore programs", href: "/academics" }}
      />
    </>
  );
}
