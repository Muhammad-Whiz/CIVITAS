"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";
import { SCHOOL } from "@/lib/school-content";
import { SchoolWordsReveal } from "./reveal";

/**
 * Inner-page hero - Harvard-like band for school sub-pages.
 * Full-width campus image with serif headline + eyebrow + sub.
 */
export function SchoolPageHero({
  eyebrow,
  title,
  titleAccent = [],
  subtitle,
  image = "/real-assets/campus-wide.jpg",
}: {
  eyebrow: string;
  title: string;
  titleAccent?: string[];
  subtitle?: string;
  image?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, 1.1]);
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "10%"]);

  return (
    <section
      ref={ref}
      className="relative flex h-[78vh] min-h-[520px] items-end overflow-hidden bg-[var(--school-pine-deep)] text-white"
    >
      <motion.div
        style={reduce ? undefined : { scale: imgScale, y: imgY }}
        className="absolute inset-0"
      >
        <Image
          src={image}
          alt={`${SCHOOL.name} - ${eyebrow}`}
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
            "linear-gradient(110deg, rgba(5,26,18,0.92) 0%, rgba(10,46,31,0.78) 42%, rgba(10,46,31,0.35) 100%)",
        }}
      />
      <div
        className="absolute inset-0"
        aria-hidden
        style={{
          background:
            "linear-gradient(180deg, rgba(5,26,18,0.45) 0%, transparent 25%, transparent 55%, rgba(5,26,18,0.88) 100%)",
        }}
      />

      <div className="relative mx-auto w-full max-w-[1280px] px-5 pb-16 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="school-eyebrow text-[var(--school-gold)]">{eyebrow}</p>
        </motion.div>
        <h1 className="school-display mt-6 max-w-4xl text-[clamp(38px,6vw,72px)] leading-[1.06] text-white">
          <SchoolWordsReveal text={title} accentWords={titleAccent} delay={0.25} />
        </h1>
        {subtitle && (
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-2xl text-[17px] leading-[1.7] text-white/70"
          >
            {subtitle}
          </motion.p>
        )}
      </div>

      {/* Scroll cue */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 1 }}
        className="absolute bottom-6 right-6 hidden lg:flex lg:flex-col lg:items-center lg:gap-2"
        aria-hidden
      >
        <motion.span
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <ArrowDown className="h-4 w-4 text-[var(--school-gold)]" />
        </motion.span>
      </motion.div>
    </section>
  );
}
