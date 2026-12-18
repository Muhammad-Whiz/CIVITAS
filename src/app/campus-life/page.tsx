"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { BedDouble, BookOpen, CheckCircle2, Dumbbell, Leaf, Microscope, ShieldCheck, Shirt } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { CtaBand } from "@/components/site/cta-band";
import { CrestSeal } from "@/components/site/crest-seal";
import { SectionCanvas } from "@/components/site/canvas/section-canvas";
import { PageHero } from "@/components/site/page-hero";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/site/reveal";
import { SectionHead } from "@/components/site/section-head";
import { TiltCard } from "@/components/site/tilt-card";
import { CAMPUS, VIDEOS } from "@/lib/content";

const CAMPUS_ICONS = [BedDouble, BookOpen, Microscope, Leaf];

const DRESS_CODE = [
  "Prescribed uniform during academic hours",
  "Lab coats mandatory in labs & clinicals",
  "Formal attire for events & presentations",
];

/* ---------- Campus map SVG background ---------- */

function CampusMapBg({ opacity = 0.06 }: { opacity?: number }) {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full text-gold"
      style={{ opacity }}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id="campus-map" width="320" height="240" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            {/* Building outlines */}
            <rect x="20" y="20" width="80" height="50" rx="3" />
            <rect x="120" y="30" width="100" height="60" rx="3" />
            <rect x="240" y="20" width="60" height="80" rx="3" />
            <rect x="30" y="120" width="120" height="80" rx="3" />
            <rect x="180" y="140" width="90" height="70" rx="3" />
            <rect x="280" y="130" width="30" height="50" rx="3" />
            {/* Windows on buildings */}
            <line x1="40" y1="35" x2="80" y2="35" strokeWidth="0.6" />
            <line x1="40" y1="50" x2="80" y2="50" strokeWidth="0.6" />
            <line x1="135" y1="50" x2="205" y2="50" strokeWidth="0.6" />
            <line x1="135" y1="65" x2="205" y2="65" strokeWidth="0.6" />
            <line x1="245" y1="35" x2="295" y2="35" strokeWidth="0.6" />
            <line x1="245" y1="55" x2="295" y2="55" strokeWidth="0.6" />
            <line x1="245" y1="75" x2="295" y2="75" strokeWidth="0.6" />
            {/* Path lines connecting buildings */}
            <path d="M100 45 L120 60 L180 60 L240 60 M60 120 L120 80 L180 130 L180 140 M210 200 L240 220 L280 155" />
            {/* Trees */}
            <circle cx="200" cy="110" r="6" fill="currentColor" opacity="0.5" />
            <circle cx="260" cy="210" r="5" fill="currentColor" opacity="0.5" />
            <circle cx="90" cy="210" r="6" fill="currentColor" opacity="0.5" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#campus-map)" />
    </svg>
  );
}

export default function CampusLifePage() {
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: videoRef, offset: ["start end", "end start"] });
  const vidY = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"]);

  return (
    <>
      <PageHero
        theme="rose"
        eyebrow="Campus Life"
        title="Live well. Learn harder."
        accentWords={["Learn", "harder."]}
        description="A balanced environment where students focus on academics while enjoying a vibrant, supportive campus, from hostels and libraries to labs and green spaces."
        image="/real-assets/campus-1.webp"
        breadcrumb={[{ label: "Campus Life", href: "/campus-life" }]}
        cta={{ label: "Book a campus visit", href: "/contact" }}
      />

      {/* Facilities - alternating media rows with campus map background */}
      <section className="relative overflow-hidden bg-background">
        <CampusMapBg opacity={0.06} />
        <div className="container-editorial relative space-y-20 py-20 lg:space-y-28 lg:py-28">
          <SectionHead
            eyebrow="Facilities"
            title="Everything you need to learn, grow & succeed."
            accentWords={["grow", "&", "succeed."]}
          />
          {CAMPUS.map((c, i) => {
            const Icon = CAMPUS_ICONS[i];
            const reversed = i % 2 === 1;
            return (
              <article key={c.title} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
                <Reveal className={reversed ? "lg:order-2" : ""}>
                  {/* 3D hover lift + gold glow on photo gallery tiles */}
                  <div className="card-media group relative aspect-[4/3] border border-border shadow-[0_30px_70px_rgba(0,0,0,0.16)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2 hover:border-gold hover:shadow-[0_40px_90px_rgba(240,165,0,0.28)]">
                    <div className="absolute inset-0 overflow-hidden">
                      <Image
                        src={c.image}
                        alt={c.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-107"
                      />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-void/35 to-transparent" />
                    <span className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 font-mono-label text-[9px] text-white backdrop-blur-md">
                      <Icon className="h-3.5 w-3.5 text-gold" />
                      {c.title}
                    </span>
                  </div>
                </Reveal>
                <div className={reversed ? "lg:order-1" : ""}>
                  <Reveal delay={0.1}>
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gold/12 text-gold">
                      <Icon className="h-5.5 w-5.5" />
                    </span>
                    <h3 className="display-tight mt-5 text-[clamp(24px,3vw,36px)] text-foreground">{c.title}</h3>
                    <p className="mt-3 text-[15.5px] leading-relaxed text-muted-foreground">{c.body}</p>
                  </Reveal>
                  <StaggerGroup className="mt-6 space-y-2.5">
                    {c.points.map((point) => (
                      <StaggerItem key={point}>
                        <p className="flex items-start gap-3 text-[14px] text-foreground">
                          <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gold" />
                          {point}
                        </p>
                      </StaggerItem>
                    ))}
                  </StaggerGroup>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Video band - campus film over the rose dawn silk, royal seal watching */}
      <section ref={videoRef} className="relative overflow-hidden bg-[#1c0d0d] text-white">
        <SectionCanvas variant="rose" speed={0.62} />
        <div className="container-editorial relative z-10 py-20 lg:py-28">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <SectionHead
              dark
              eyebrow="Campus Life"
              title="Care in motion, every single day."
              accentWords={["motion"]}
              body="From morning lectures to evening ward rounds, life at Pine Hills moves with purpose."
            />
            <Reveal delay={0.2} className="hidden lg:block">
              <CrestSeal
                crest="royal"
                size={150}
                text="CAMPUS LIFE · PINE HILLS INAHS · ABBOTTABAD · "
              />
            </Reveal>
          </div>
          <Reveal delay={0.15}>
            <div className="card-media group relative mt-14 aspect-video border border-white/10 shadow-[0_40px_100px_rgba(0,0,0,0.5)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-gold/40 hover:shadow-[0_50px_120px_rgba(240,165,0,0.22)]">
              <motion.img
                src="/real-assets/event-1.webp"
                alt="Pine Hills students at Ayub Teaching Hospital"
                style={reduce ? undefined : { y: vidY }}
                className="absolute inset-[-8%] h-[116%] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between">
                <span className="rounded-full bg-white/15 px-4 py-2 font-mono-label text-[9px] text-white backdrop-blur-md">
                  Pine Hills · Student Life
                </span>
                <span className="flex items-center gap-2 rounded-full bg-gold px-4 py-2 font-mono-label text-[9px] text-ink">
                  <ShieldCheck className="h-3.5 w-3.5" /> Safe campus
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Dress code + environment - glass + gold icons */}
      <section className="relative overflow-hidden bg-background">
        <CampusMapBg opacity={0.04} />
        <div className="container-editorial relative grid gap-5 py-20 lg:grid-cols-3 lg:py-28">
          <Reveal className="lg:col-span-1">
            <TiltCard intensity={6}>
              <div className="h-full rounded-[22px] bg-gold p-8 text-ink shadow-[0_30px_70px_rgba(240,165,0,0.22)]">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-ink/10">
                  <Shirt className="h-5.5 w-5.5" />
                </span>
                <h3 className="display-tight mt-6 text-2xl">Dress Code</h3>
                <p className="mt-3 text-[14px] font-medium text-ink/75">
                  Professionalism and equality, woven into what you wear every day.
                </p>
                <ul className="mt-6 space-y-3">
                  {DRESS_CODE.map((d) => (
                    <li key={d} className="flex items-start gap-3 text-[13.5px] font-medium">
                      <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0" />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            </TiltCard>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-2">
            <div className="grid h-full gap-5 sm:grid-cols-2">
              {[
                {
                  icon: Dumbbell,
                  title: "Sports & Societies",
                  body: "Cricket, football, badminton, literary and health-awareness societies keep campus energy high all year.",
                },
                {
                  icon: Leaf,
                  title: "Green & Peaceful",
                  body: "Kalapul's calm surroundings give students a healthy atmosphere to think, read, and breathe.",
                },
                {
                  icon: ShieldCheck,
                  title: "Support Services",
                  body: "Counseling, academic guidance, and mentoring are available to every student. No one navigates alone.",
                },
                {
                  icon: Microscope,
                  title: "Events & Seminars",
                  body: "Workshops, guest lectures, and health camps connect classroom theory to the community it serves.",
                },
              ].map((f) => (
                <div
                  key={f.title}
                  className="group rounded-[22px] border border-gold/30 bg-background/70 p-6 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-gold hover:bg-gold/[0.04] hover:shadow-[0_18px_50px_rgba(240,165,0,0.18)] dark:bg-card/70"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-gold/12 text-gold transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 group-hover:rotate-6">
                    <f.icon className="h-5 w-5" />
                  </span>
                  <h4 className="mt-5 text-[16px] font-bold text-foreground">{f.title}</h4>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{f.body}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBand
        title="Come see the campus yourself."
        body="Book a visit, meet faculty, and walk the wards where your training begins."
        primary={{ label: "Plan a visit", href: "/contact" }}
        secondary={{ label: "Explore programs", href: "/academics" }}
      />
    </>
  );
}
