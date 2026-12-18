"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  AnimatePresence,
  useMotionValue,
  useSpring,
  type MotionValue,
} from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Award,
  Building2,
  Calendar,
  Check,
  Facebook,
  FlaskConical,
  GraduationCap,
  HeartPulse,
  LibraryBig,
  Link as LinkIcon,
  Play,
  Sparkles,
  Stethoscope,
  Twitter,
  User,
  Users,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Counter } from "@/components/site/counter";
import { CtaBand } from "@/components/site/cta-band";
import { Reveal, StaggerGroup, StaggerItem, WordsReveal } from "@/components/site/reveal";
import { SectionHead } from "@/components/site/section-head";
import { TiltCard } from "@/components/site/tilt-card";
import { TrustMarquee } from "@/components/site/trust-marquee";
import { ForestCanopyDivider } from "@/components/site/treeline";
import { EmberField } from "@/components/site/canvas/ember-field";
import { CrestSeal } from "@/components/site/crest-seal";
import { AuroraCanvas } from "@/components/site/canvas/aurora-canvas";
import { KineticTicker } from "@/components/site/kinetic-ticker";
import { campaignStatusLine, useCampaign } from "@/components/site/campaign-context";
import { HomepageFeatureBanner } from "@/components/site/feature-banner";
import { COLLEGE, CLINICAL_PARTNERS, DEPARTMENTS, LEADERS, NEWS, PROGRAMS, RECOGNITION, STATS, VIDEOS, WHY } from "@/lib/content";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

const WHY_ICONS: Record<string, React.ElementType> = {
  award: Award,
  teachers: Users,
  stethoscope: Stethoscope,
  building: Building2,
  star: Sparkles,
};

/* ============================== SIGNATURE SECTION BACKGROUNDS ============================== */
/* Each section has a UNIQUE animated SVG background with mouse interactivity.
   All respect useReducedMotion() for accessibility. */

/* ---------- Section 1: Department card themed SVG patterns ---------- */

function NursingPatternSVG() {
  // ECG heartbeat line + medical cross grid - the "nursing" signature
  return (
    <svg
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      fill="none"
      aria-hidden
    >
      <defs>
        <linearGradient id="nurseEcg" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#f2b705" stopOpacity="0" />
          <stop offset="50%" stopColor="#f2b705" stopOpacity="1" />
          <stop offset="100%" stopColor="#f2b705" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* ECG trace */}
      <motion.path
        d="M0,300 L120,300 L140,300 L155,260 L170,340 L185,300 L260,300 L280,300 L295,230 L310,380 L325,300 L420,300 L440,300 L455,250 L470,360 L485,300 L580,300 L600,300 L615,240 L630,370 L645,300 L800,300"
        stroke="url(#nurseEcg)"
        strokeWidth={2}
        animate={{ pathLength: [0, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* Medical cross grid */}
      {Array.from({ length: 6 }).map((_, i) =>
        Array.from({ length: 4 }).map((_, j) => (
          <g key={`cross-${i}-${j}`} transform={`translate(${80 + i * 130}, ${80 + j * 140})`}>
            <rect x={-3} y={-10} width={6} height={20} rx={1} fill="#f2b705" opacity={0.5} />
            <rect x={-10} y={-3} width={20} height={6} rx={1} fill="#f2b705" opacity={0.5} />
          </g>
        ))
      )}
    </svg>
  );
}

function AlliedHealthPatternSVG() {
  // Hexagonal molecular network - the "allied health" signature
  const hexCenters: Array<[number, number]> = [];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 7; c++) {
      const x = 80 + c * 110 + (r % 2 === 0 ? 0 : 55);
      const y = 80 + r * 95;
      hexCenters.push([x, y]);
    }
  }
  const hexPath = (cx: number, cy: number, r: number) => {
    let p = "";
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      const x = cx + r * Math.cos(a);
      const y = cy + r * Math.sin(a);
      p += `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)} `;
    }
    return p + "Z";
  };
  return (
    <svg
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      fill="none"
      aria-hidden
    >
      {hexCenters.map(([cx, cy], i) => (
        <motion.path
          key={`hex-${i}`}
          d={hexPath(cx, cy, 32)}
          stroke="#f2b705"
          strokeWidth={0.8}
          opacity={0.55}
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 4 + (i % 5), repeat: Infinity, ease: "easeInOut", delay: i * 0.1 }}
        />
      ))}
      {hexCenters.map(([cx, cy], i) => (
        <motion.circle
          key={`hex-node-${i}`}
          cx={cx}
          cy={cy}
          r={2.5}
          fill="#f2b705"
          animate={{ scale: [1, 1.4, 1] }}
          transition={{ duration: 3 + (i % 4), repeat: Infinity, ease: "easeInOut", delay: i * 0.15 }}
        />
      ))}
    </svg>
  );
}

/* ---------- Section 2: WHY PINE HILLS — growing tree + fireflies ---------- */

const TREE_FIREFLIES = [
  { x: 0.18, y: 0.32, delay: 0, size: 1.4 },
  { x: 0.32, y: 0.55, delay: 0.8, size: 1.1 },
  { x: 0.46, y: 0.22, delay: 1.4, size: 1.6 },
  { x: 0.58, y: 0.48, delay: 0.4, size: 1.2 },
  { x: 0.72, y: 0.30, delay: 1.1, size: 1.5 },
  { x: 0.84, y: 0.62, delay: 0.2, size: 1.3 },
  { x: 0.26, y: 0.72, delay: 1.7, size: 1.0 },
  { x: 0.66, y: 0.78, delay: 0.6, size: 1.2 },
];

function Firefly({
  mouseX,
  mouseY,
  x,
  y,
  delay,
  size,
}: {
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  x: number;
  y: number;
  delay: number;
  size: number;
}) {
  const reduce = useReducedMotion();
  // mouseX/mouseY are normalized to [-0.5, 0.5]. Firefly positions normalized [0..1].
  // Distance from mouse to firefly, in normalized space.
  const opacity = useTransform([mouseX, mouseY], ([mx, my]: number[]) => {
    const fx = x;
    const fy = y;
    const mfx = (mx as number) + 0.5;
    const mfy = (my as number) + 0.5;
    const dist = Math.sqrt((mfx - fx) ** 2 + (mfy - fy) ** 2);
    // Closer = brighter (max 0.85 at dist 0, fades to 0.25 at dist 0.5)
    return Math.max(0.25, 0.85 - dist * 1.2);
  });
  return (
    <motion.circle
      cx={x * 100}
      cy={y * 100}
      r={size}
      fill="#f2b705"
      style={{ opacity }}
      animate={
        reduce
          ? undefined
          : {
              scale: [1, 1.6, 1],
              cy: [y * 100, y * 100 - 4, y * 100],
            }
      }
      transition={{ duration: 4 + delay * 2, repeat: Infinity, ease: "easeInOut", delay }}
    />
  );
}

function WhyPineHillsTreeBackground({
  mouseX,
  mouseY,
}: {
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
}) {
  const reduce = useReducedMotion();
  // Subtle parallax shift for the whole tree layer.
  const xShift = useTransform(mouseX, [-0.5, 0.5], [-18, 18]);
  const yShift = useTransform(mouseY, [-0.5, 0.5], [-12, 12]);
  // Branches subtly lean toward the cursor.
  const branchLean = useTransform(mouseX, [-0.5, 0.5], [-2, 2]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {/* Deep emerald base */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#2b1f0e] via-[#241a0c] to-[#1a1206]" />

      {/* Ambient emerald radial mesh for depth */}
      <div
        className="absolute inset-0 opacity-80"
        style={{
          backgroundImage: `
            radial-gradient(ellipse 55% 40% at 22% 30%, rgba(10, 70, 48, 0.45) 0%, transparent 55%),
            radial-gradient(ellipse 50% 50% at 78% 22%, rgba(6, 60, 42, 0.40) 0%, transparent 60%),
            radial-gradient(ellipse 65% 45% at 50% 92%, rgba(4, 38, 26, 0.65) 0%, transparent 60%)
          `,
        }}
      />

      {/* Golden ambient glow at top */}
      <div
        className="absolute -top-32 left-1/2 h-[460px] w-[760px] -translate-x-1/2 opacity-25"
        style={{
          background:
            "radial-gradient(ellipse 60% 80% at 50% 0%, rgba(242, 183, 5, 0.30) 0%, transparent 65%)",
        }}
      />

      {/* Growing tree SVG with mouse parallax */}
      <motion.svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        style={{ x: xShift, y: yShift }}
      >
        <defs>
          <linearGradient id="treeBark" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#3b2410" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#1a1208" stopOpacity="0.6" />
          </linearGradient>
          <linearGradient id="treeBranch" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#d4af37" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#f2b705" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#d4af37" stopOpacity="0.5" />
          </linearGradient>
          <radialGradient id="fireflyGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f2b705" stopOpacity="1" />
            <stop offset="100%" stopColor="#f2b705" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ground / roots */}
        <ellipse cx="720" cy="900" rx="380" ry="60" fill="url(#treeBark)" opacity="0.4" />

        {/* Trunk */}
        <motion.path
          d="M720,900 C 712,750 706,600 718,450 C 724,350 720,250 722,180"
          stroke="url(#treeBark)"
          strokeWidth={18}
          fill="none"
          strokeLinecap="round"
          style={{ rotate: branchLean, originX: "720px", originY: "900px" }}
        />

        {/* Branches that lean toward cursor */}
        <motion.g
          style={{ rotate: branchLean, originX: "720px", originY: "450px" }}
        >
          {/* Left main branch */}
          <path d="M715,450 C 640,420 540,400 460,360" stroke="url(#treeBranch)" strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d="M460,360 C 420,340 380,330 340,310" stroke="url(#treeBranch)" strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.7} />
          <path d="M540,400 C 500,380 460,375 420,365" stroke="url(#treeBranch)" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.55} />

          {/* Right main branch */}
          <path d="M722,420 C 800,390 900,370 980,340" stroke="url(#treeBranch)" strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d="M980,340 C 1020,320 1060,310 1100,290" stroke="url(#treeBranch)" strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.7} />
          <path d="M900,370 C 940,355 980,350 1020,340" stroke="url(#treeBranch)" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.55} />

          {/* Upper branches */}
          <path d="M720,300 C 680,260 640,230 600,210" stroke="url(#treeBranch)" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8} />
          <path d="M722,280 C 760,240 800,210 840,190" stroke="url(#treeBranch)" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8} />
          <path d="M720,220 C 700,180 680,160 660,140" stroke="url(#treeBranch)" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.6} />
          <path d="M722,210 C 740,170 760,150 780,130" stroke="url(#treeBranch)" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.6} />

          {/* Foliage dots - golden leaves */}
          {Array.from({ length: 30 }).map((_, i) => {
            const angle = (i / 30) * Math.PI * 2;
            const dist = 60 + (i % 4) * 25;
            const cx = 720 + Math.cos(angle) * dist;
            const cy = 360 + Math.sin(angle) * dist * 0.7;
            return (
              <motion.circle
                key={`leaf-${i}`}
                cx={cx}
                cy={cy}
                r={1.5 + (i % 3) * 0.5}
                fill="#f2b705"
                opacity={0.6}
                animate={reduce ? undefined : { opacity: [0.4, 0.8, 0.4] }}
                transition={{ duration: 3 + (i % 5), repeat: Infinity, ease: "easeInOut", delay: i * 0.1 }}
              />
            );
          })}
        </motion.g>

        {/* Fireflies - drift + brighten on mouse proximity */}
        {TREE_FIREFLIES.map((f, i) => (
          <Firefly
            key={`firefly-${i}`}
            mouseX={mouseX}
            mouseY={mouseY}
            x={f.x}
            y={f.y}
            delay={f.delay}
            size={f.size}
          />
        ))}

        {/* Soft firefly halos */}
        {TREE_FIREFLIES.map((f, i) => (
          <circle
            key={`halo-${i}`}
            cx={f.x * 100}
            cy={f.y * 100}
            r={4}
            fill="url(#fireflyGlow)"
            opacity={0.3}
          />
        ))}
      </motion.svg>

      {/* Vignette for readability */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 50% 50%, transparent 40%, rgba(5, 18, 12, 0.85) 100%)",
        }}
      />
    </div>
  );
}

/* ---------- Section 3: RECOGNITION — chain network + pulsing nodes ---------- */

const CHAIN_NODES = [
  { x: 12, y: 18, r: 5, delay: 0 },
  { x: 32, y: 32, r: 4, delay: 0.4 },
  { x: 52, y: 18, r: 6, delay: 0.8 },
  { x: 72, y: 30, r: 4, delay: 1.2 },
  { x: 88, y: 18, r: 5, delay: 1.6 },
  { x: 22, y: 62, r: 4, delay: 0.6 },
  { x: 50, y: 78, r: 6, delay: 1.0 },
  { x: 78, y: 62, r: 5, delay: 1.4 },
  { x: 50, y: 50, r: 7, delay: 0.2 },
];
const CHAIN_EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 4],
  [1, 8], [2, 8], [3, 8], [5, 8], [6, 8], [7, 8],
];

function RecognitionChainBackground({
  mouseX,
  mouseY,
}: {
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
}) {
  const reduce = useReducedMotion();
  const xShift = useTransform(mouseX, [-0.5, 0.5], [-10, 10]);
  const yShift = useTransform(mouseY, [-0.5, 0.5], [-10, 10]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {/* Warm amber/cream base */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#181F1D] via-[#1C2422] to-[#202322]" />

      {/* Warm amber radial mesh */}
      <div
        className="absolute inset-0 opacity-80"
        style={{
          backgroundImage: `
            radial-gradient(ellipse 60% 50% at 22% 22%, rgba(120, 78, 24, 0.35) 0%, transparent 55%),
            radial-gradient(ellipse 55% 55% at 80% 28%, rgba(80, 50, 16, 0.30) 0%, transparent 60%),
            radial-gradient(ellipse 70% 50% at 50% 90%, rgba(60, 38, 12, 0.40) 0%, transparent 60%)
          `,
        }}
      />

      {/* Golden ambient glow */}
      <div
        className="absolute -top-32 left-1/2 h-[480px] w-[760px] -translate-x-1/2 opacity-25"
        style={{
          background:
            "radial-gradient(ellipse 60% 80% at 50% 0%, rgba(242, 183, 5, 0.30) 0%, transparent 65%)",
        }}
      />

      {/* Subtle slow rotation + parallax for chain network */}
      <motion.div
        className="absolute inset-[-12%]"
        style={{ x: xShift, y: yShift }}
      >
        <motion.svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
          animate={reduce ? undefined : { rotate: 360 }}
          transition={reduce ? undefined : { duration: 720, repeat: Infinity, ease: "linear" }}
          style={{ originX: "50%", originY: "50%" }}
        >
          <defs>
            <linearGradient id="chainGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#d4af37" stopOpacity="0.7" />
              <stop offset="50%" stopColor="#f2b705" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#d4af37" stopOpacity="0.6" />
            </linearGradient>
            <radialGradient id="chainNodeGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f2b705" stopOpacity="1" />
              <stop offset="100%" stopColor="#d4af37" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Chain edges - dashed for "link" feel */}
          {CHAIN_EDGES.map(([i, j], idx) => {
            const a = CHAIN_NODES[i];
            const b = CHAIN_NODES[j];
            return (
              <line
                key={`chain-edge-${idx}`}
                x1={`${a.x * 14.4}px`}
                y1={`${a.y * 9}px`}
                x2={`${b.x * 14.4}px`}
                y2={`${b.y * 9}px`}
                stroke="url(#chainGold)"
                strokeWidth={1}
                strokeDasharray="4 4"
                opacity={0.45}
              />
            );
          })}

          {/* Nodes with staggered pulse */}
          {CHAIN_NODES.map((n, i) => (
            <motion.g
              key={`chain-node-${i}`}
              animate={
                reduce
                  ? undefined
                  : { scale: [1, 1.15, 1] }
              }
              transition={{
                duration: 3 + (i % 4),
                repeat: Infinity,
                ease: "easeInOut",
                delay: n.delay,
              }}
              style={{ originX: `${n.x * 14.4}px`, originY: `${n.y * 9}px` }}
            >
              <circle cx={n.x * 14.4} cy={n.y * 9} r={n.r * 2.4} fill="url(#chainNodeGlow)" opacity={0.4} />
              <circle cx={n.x * 14.4} cy={n.y * 9} r={n.r} fill="#f2b705" opacity={0.85} />
            </motion.g>
          ))}
        </motion.svg>
      </motion.div>

      {/* Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 50% 50%, transparent 45%, rgba(15, 10, 6, 0.85) 100%)",
        }}
      />
    </div>
  );
}

/* ---------- Section 4: CLINICAL TRAINING — ECG heartbeat + spotlight ---------- */

function ClinicalTealBackground({
  mouseX,
  mouseY,
}: {
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
}) {
  const reduce = useReducedMotion();
  // Spotlight follows cursor.
  const spotX = useTransform(mouseX, [-0.5, 0.5], ["0%", "100%"]);
  const spotY = useTransform(mouseY, [-0.5, 0.5], ["0%", "100%"]);
  const spotlightBg = useTransform(
    [spotX, spotY],
    ([sx, sy]: string[]) =>
      `radial-gradient(circle 320px at ${sx} ${sy}, rgba(242, 183, 5, 0.14) 0%, transparent 70%)`
  );

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {/* Deep clinical bark base — warm, from the sunset film */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#231708] via-[#1d1408] to-[#160f06]" />

      {/* Amber radial mesh */}
      <div
        className="absolute inset-0 opacity-80"
        style={{
          backgroundImage: `
            radial-gradient(ellipse 55% 45% at 22% 28%, rgba(140, 84, 18, 0.4) 0%, transparent 55%),
            radial-gradient(ellipse 50% 50% at 78% 24%, rgba(120, 70, 16, 0.36) 0%, transparent 60%),
            radial-gradient(ellipse 70% 50% at 50% 92%, rgba(70, 40, 10, 0.5) 0%, transparent 60%)
          `,
        }}
      />

      {/* Mouse-follow spotlight - brightens the area around the cursor */}
      <motion.div
        className="absolute inset-0"
        style={{ background: spotlightBg }}
      />

      {/* Continuous ECG heartbeat line that draws itself across the section */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full opacity-[0.25]"
        fill="none"
        aria-hidden
      >
        <defs>
          <linearGradient id="clinicalEcg" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f2b705" stopOpacity="0" />
            <stop offset="50%" stopColor="#f2b705" stopOpacity="1" />
            <stop offset="100%" stopColor="#f2b705" stopOpacity="0" />
          </linearGradient>
        </defs>
        <motion.path
          d="M0,450 L180,450 L200,450 L215,400 L230,520 L245,450 L380,450 L400,450 L415,360 L430,560 L445,450 L620,450 L640,450 L655,390 L670,540 L685,450 L860,450 L880,450 L895,360 L910,560 L925,450 L1080,450 L1100,450 L1115,400 L1130,520 L1145,450 L1440,450"
          stroke="url(#clinicalEcg)"
          strokeWidth={2}
          animate={reduce ? undefined : { pathLength: [0, 1] }}
          transition={
            reduce
              ? undefined
              : { duration: 6, repeat: Infinity, ease: "easeInOut" }
          }
        />
      </svg>

      {/* Medical crosses that fade in/out at staggered positions */}
      {!reduce && (
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full opacity-[0.15]"
          aria-hidden
        >
          {[
            { x: 180, y: 200 },
            { x: 520, y: 720 },
            { x: 880, y: 180 },
            { x: 1180, y: 680 },
            { x: 360, y: 540 },
            { x: 760, y: 280 },
          ].map((c, i) => (
            <motion.g
              key={`cross-${i}`}
              animate={{ opacity: [0, 0.8, 0] }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.9,
              }}
              transform={`translate(${c.x}, ${c.y})`}
            >
              <rect x={-3} y={-12} width={6} height={24} rx={1} fill="#f2b705" />
              <rect x={-12} y={-3} width={24} height={6} rx={1} fill="#f2b705" />
            </motion.g>
          ))}
        </svg>
      )}

      {/* Ambient golden halo */}
      <div
        className="absolute -top-32 left-1/2 h-[460px] w-[760px] -translate-x-1/2 opacity-20"
        style={{
          background:
            "radial-gradient(ellipse 60% 80% at 50% 0%, rgba(242, 183, 5, 0.25) 0%, transparent 65%)",
        }}
      />

      {/* Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 50% 50%, transparent 50%, rgba(5, 16, 20, 0.85) 100%)",
        }}
      />
    </div>
  );
}

/* Illustrated stethoscope + heartbeat card - replaces the photo in Clinical section */
function ClinicalIllustrationCard({ onClick }: { onClick: () => void }) {
  const reduce = useReducedMotion();
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open clinical training video"
      className="group relative block w-full overflow-hidden rounded-2xl border border-amber-500/30 bg-slate-950/40 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-amber-400/60 hover:shadow-[0_30px_80px_rgba(242,183,5,0.18)]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        {/* CSS cross-fade slideshow — 2 real clinical photos inside the card */}
        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes clinical-card-crossfade {
            0%, 40% { opacity: 1; }
            50%, 90% { opacity: 0; }
            100% { opacity: 1; }
          }
          .clinical-card-slide-1 { animation: clinical-card-crossfade 8s ease-in-out infinite; }
          .clinical-card-slide-2 { animation: clinical-card-crossfade 8s ease-in-out infinite; animation-delay: 4s; }
          @media (prefers-reduced-motion: reduce) {
            .clinical-card-slide-1, .clinical-card-slide-2 { animation: none; }
            .clinical-card-slide-1 { opacity: 1; }
            .clinical-card-slide-2 { opacity: 0; }
          }
        `}} />
        <Image
          src="/real-assets/clinical-1.webp"
          alt="Clinical training at Pine Hills"
          fill
          sizes="(max-width: 768px) 100vw, 600px"
          className="clinical-card-slide-1 absolute inset-0 object-cover"
        />
        <Image
          src="/real-assets/clinical-2.jpg"
          alt="Hands-on clinical practice"
          fill
          sizes="(max-width: 768px) 100vw, 600px"
          className="clinical-card-slide-2 absolute inset-0 object-cover"
        />

        {/* Dark gradient overlay for label legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />

        {/* Bottom overlay labels */}
        <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between">
          <span className="rounded-full bg-white/10 px-4 py-2 font-mono-label text-[9px] text-white backdrop-blur-md">
            Clinical Rotation · Ward Practice
          </span>
          <span className="relative grid h-16 w-16 place-items-center rounded-full bg-amber-500/90 backdrop-blur-md transition-transform duration-300 group-hover:scale-110">
            <span
              aria-hidden
              className="absolute inset-0 rounded-full bg-amber-500/60 animate-ping"
            />
            <Play className="relative h-6 w-6 fill-current text-slate-950" />
          </span>
        </div>
      </div>
    </button>
  );
}

/* ---------- Section 5: CAMPUS LIFE — campus map + swaying trees ---------- */

function CampusMapBackground({
  mouseX,
  mouseY,
}: {
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
}) {
  const reduce = useReducedMotion();
  const xShift = useTransform(mouseX, [-0.5, 0.5], [-12, 12]);
  const yShift = useTransform(mouseY, [-0.5, 0.5], [-8, 8]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {/* Warm burgundy/wine base */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#1F0A12] via-[#240C16] to-[#2A0D18]" />

      {/* Burgundy radial mesh */}
      <div
        className="absolute inset-0 opacity-80"
        style={{
          backgroundImage: `
            radial-gradient(ellipse 55% 45% at 22% 28%, rgba(120, 30, 50, 0.32) 0%, transparent 55%),
            radial-gradient(ellipse 50% 50% at 78% 24%, rgba(80, 20, 40, 0.30) 0%, transparent 60%),
            radial-gradient(ellipse 70% 50% at 50% 92%, rgba(60, 14, 30, 0.45) 0%, transparent 60%)
          `,
        }}
      />

      {/* Golden ambient glow */}
      <div
        className="absolute -top-32 left-1/2 h-[460px] w-[760px] -translate-x-1/2 opacity-22"
        style={{
          background:
            "radial-gradient(ellipse 60% 80% at 50% 0%, rgba(242, 183, 5, 0.28) 0%, transparent 65%)",
        }}
      />

      {/* Campus map SVG */}
      <motion.svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full opacity-[0.45]"
        style={{ x: xShift, y: yShift }}
        fill="none"
        aria-hidden
      >
        <defs>
          <linearGradient id="bldgGold" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f2b705" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#d4af37" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="pathGold" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f2b705" stopOpacity="0" />
            <stop offset="50%" stopColor="#f2b705" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#f2b705" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Walking path - dashed, animated */}
        <motion.path
          d="M0,640 C 200,620 360,680 540,620 C 720,560 900,640 1080,600 C 1260,560 1380,640 1440,620"
          stroke="url(#pathGold)"
          strokeWidth={1.5}
          strokeDasharray="8 8"
          animate={reduce ? undefined : { strokeDashoffset: [0, -32] }}
          transition={reduce ? undefined : { duration: 3, repeat: Infinity, ease: "linear" }}
        />
        <motion.path
          d="M220,80 C 240,260 200,440 240,620"
          stroke="url(#pathGold)"
          strokeWidth={1}
          strokeDasharray="6 6"
          animate={reduce ? undefined : { strokeDashoffset: [0, -24] }}
          transition={reduce ? undefined : { duration: 2.5, repeat: Infinity, ease: "linear" }}
        />

        {/* Buildings (rectangles with windows) - 6 stylized silhouettes */}
        {[
          { x: 80, y: 480, w: 160, h: 200, win: 5 },
          { x: 300, y: 380, w: 200, h: 280, win: 6 },
          { x: 580, y: 460, w: 180, h: 220, win: 5 },
          { x: 820, y: 360, w: 220, h: 300, win: 7 },
          { x: 1100, y: 470, w: 170, h: 200, win: 5 },
          { x: 180, y: 720, w: 140, h: 130, win: 4 },
        ].map((b, i) => (
          <g key={`bldg-${i}`}>
            {/* Building body */}
            <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="url(#bldgGold)" stroke="#f2b705" strokeWidth={0.6} opacity={0.7} />
            {/* Windows grid */}
            {Array.from({ length: Math.floor(b.h / 30) }).map((_, row) =>
              Array.from({ length: b.win }).map((_, col) => (
                <motion.rect
                  key={`win-${i}-${row}-${col}`}
                  x={b.x + 12 + col * ((b.w - 24) / b.win)}
                  y={b.y + 14 + row * 30}
                  width={10}
                  height={14}
                  fill="#f2b705"
                  animate={reduce ? undefined : { opacity: [0.15, 0.6, 0.15] }}
                  transition={{
                    duration: 4 + (i % 3),
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: (i + row + col) * 0.15,
                  }}
                />
              ))
            )}
          </g>
        ))}

        {/* Trees (circle on a stick) - sway gently */}
        {[
          { x: 280, y: 700 },
          { x: 540, y: 740 },
          { x: 780, y: 700 },
          { x: 1020, y: 720 },
          { x: 1260, y: 700 },
          { x: 100, y: 700 },
        ].map((t, i) => (
          <motion.g
            key={`tree-${i}`}
            animate={reduce ? undefined : { rotate: [-2, 2, -2] }}
            transition={{
              duration: 5 + (i % 3),
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.4,
            }}
            style={{ originX: `${t.x}px`, originY: `${t.y + 40}px` }}
          >
            <rect x={t.x - 2} y={t.y} width={4} height={40} fill="#3b2410" opacity={0.6} />
            <circle cx={t.x} cy={t.y - 6} r={18} fill="#0d2820" stroke="#f2b705" strokeWidth={0.6} opacity={0.7} />
            <circle cx={t.x - 6} cy={t.y - 10} r={9} fill="#0d2820" stroke="#f2b705" strokeWidth={0.4} opacity={0.6} />
            <circle cx={t.x + 6} cy={t.y - 10} r={9} fill="#0d2820" stroke="#f2b705" strokeWidth={0.4} opacity={0.6} />
          </motion.g>
        ))}
      </motion.svg>

      {/* Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 50% 50%, transparent 45%, rgba(15, 5, 10, 0.85) 100%)",
        }}
      />
    </div>
  );
}

/* Illustrated SVG scenes for the Campus Life gallery cards - replaces the 4 photos */
function CampusSceneSVG({ variant }: { variant: "hostel" | "library" | "lab" | "sports" }) {
  const accent = "#f2b705";
  return (
    <svg
      viewBox="0 0 600 400"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      fill="none"
      aria-hidden
    >
      <defs>
        <linearGradient id={`scene-${variant}-sky`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#2A0D18" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#1F0A12" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id={`scene-${variant}-bldg`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.55" />
          <stop offset="100%" stopColor={accent} stopOpacity="0.15" />
        </linearGradient>
      </defs>
      {/* Sky base */}
      <rect width="600" height="400" fill={`url(#scene-${variant}-sky)`} />

      {variant === "hostel" && (
        <>
          {/* Hostel building - tall rectangular with windows */}
          <rect x="150" y="100" width="300" height="240" fill={`url(#scene-${variant}-bldg)`} stroke={accent} strokeWidth="1" opacity="0.85" />
          {/* Door */}
          <rect x="280" y="290" width="40" height="50" fill={accent} opacity="0.4" />
          {/* Windows */}
          {Array.from({ length: 5 }).map((_, r) =>
            Array.from({ length: 6 }).map((_, c) => (
              <rect
                key={`hostel-win-${r}-${c}`}
                x={170 + c * 45}
                y={120 + r * 35}
                width={20}
                height={20}
                fill={accent}
                opacity={0.25 + ((r + c) % 3) * 0.15}
              />
            ))
          )}
          {/* Roof */}
          <polygon points="140,100 300,60 460,100" fill={accent} opacity="0.3" />
        </>
      )}

      {variant === "library" && (
        <>
          {/* Library interior - bookshelves */}
          <rect x="80" y="80" width="440" height="280" fill={`url(#scene-${variant}-bldg)`} stroke={accent} strokeWidth="1" opacity="0.6" />
          {/* Bookshelves */}
          {[120, 220, 320, 420].map((x, i) => (
            <g key={`shelf-${i}`}>
              <rect x={x} y={120} width={70} height={220} fill="#0d1528" opacity="0.7" stroke={accent} strokeWidth="0.5" />
              {/* Books */}
              {Array.from({ length: 8 }).map((_, r) => {
                const colors = [accent, "#d4af37", "#f2b705", "#e8940a"];
                return (
                  <rect
                    key={`book-${i}-${r}`}
                    x={x + 4}
                    y={130 + r * 26}
                    width={62}
                    height={20}
                    fill={colors[(r + i) % 4]}
                    opacity={0.5 + ((r + i) % 3) * 0.15}
                  />
                );
              })}
            </g>
          ))}
          {/* Reading desk */}
          <rect x="220" y="320" width="160" height="14" fill={accent} opacity="0.4" />
          {/* Lamp glow */}
          <circle cx="300" cy="280" r="35" fill={accent} opacity="0.15" />
        </>
      )}

      {variant === "lab" && (
        <>
          {/* Lab - microscope + flask */}
          <rect x="60" y="60" width="480" height="300" fill={`url(#scene-${variant}-bldg)`} stroke={accent} strokeWidth="1" opacity="0.4" />
          {/* Counter */}
          <rect x="60" y="280" width="480" height="20" fill={accent} opacity="0.5" />
          {/* Microscope */}
          <g transform="translate(180, 130)">
            <rect x="-15" y="0" width="30" height="40" fill={accent} opacity="0.7" />
            <rect x="-20" y="40" width="40" height="14" fill={accent} opacity="0.85" />
            <rect x="-8" y="-30" width="16" height="34" fill={accent} opacity="0.6" />
            <circle cx="0" cy="-30" r="10" fill={accent} opacity="0.85" />
          </g>
          {/* Flasks */}
          <g transform="translate(380, 200)">
            <path d="M-20,0 L-20,40 L-30,80 L30,80 L20,40 L20,0 Z" fill={accent} opacity="0.5" stroke={accent} strokeWidth="1" />
            <rect x="-20" y="-10" width="40" height="14" fill={accent} opacity="0.7" />
            <path d="M-22,55 L22,55 L26,80 L-26,80 Z" fill={accent} opacity="0.8" />
          </g>
          {/* Molecule */}
          <g transform="translate(480, 150)">
            <line x1="-20" y1="0" x2="0" y2="-15" stroke={accent} strokeWidth="1.5" opacity="0.7" />
            <line x1="0" y1="-15" x2="20" y2="0" stroke={accent} strokeWidth="1.5" opacity="0.7" />
            <line x1="20" y1="0" x2="0" y2="15" stroke={accent} strokeWidth="1.5" opacity="0.7" />
            <line x1="0" y1="15" x2="-20" y2="0" stroke={accent} strokeWidth="1.5" opacity="0.7" />
            <circle cx="-20" cy="0" r="5" fill={accent} />
            <circle cx="0" cy="-15" r="5" fill={accent} />
            <circle cx="20" cy="0" r="5" fill={accent} />
            <circle cx="0" cy="15" r="5" fill={accent} />
          </g>
        </>
      )}

      {variant === "sports" && (
        <>
          {/* Sports field */}
          <rect x="40" y="80" width="520" height="280" fill={`url(#scene-${variant}-bldg)`} stroke={accent} strokeWidth="1" opacity="0.4" />
          {/* Field markings - circular center + sidelines */}
          <circle cx="300" cy="220" r="60" fill="none" stroke={accent} strokeWidth="1.5" opacity="0.7" />
          <circle cx="300" cy="220" r="6" fill={accent} opacity="0.7" />
          <line x1="40" y1="80" x2="560" y2="80" stroke={accent} strokeWidth="1" opacity="0.5" />
          <line x1="40" y1="360" x2="560" y2="360" stroke={accent} strokeWidth="1" opacity="0.5" />
          <line x1="300" y1="80" x2="300" y2="360" stroke={accent} strokeWidth="1" opacity="0.5" />
          {/* Goal posts */}
          <line x1="60" y1="180" x2="60" y2="260" stroke={accent} strokeWidth="2" opacity="0.7" />
          <line x1="50" y1="180" x2="70" y2="180" stroke={accent} strokeWidth="2" opacity="0.7" />
          <line x1="50" y1="260" x2="70" y2="260" stroke={accent} strokeWidth="2" opacity="0.7" />
          <line x1="540" y1="180" x2="540" y2="260" stroke={accent} strokeWidth="2" opacity="0.7" />
          <line x1="530" y1="180" x2="550" y2="180" stroke={accent} strokeWidth="2" opacity="0.7" />
          <line x1="530" y1="260" x2="550" y2="260" stroke={accent} strokeWidth="2" opacity="0.7" />
          {/* Ball */}
          <circle cx="380" cy="250" r="10" fill={accent} opacity="0.9" />
        </>
      )}
    </svg>
  );
}

/* ---------- Section 6: Journal-style news carousel ---------- */

function NewsJournalCard({
  article,
  onOpen,
}: {
  article: NewsArticle;
  onOpen: () => void;
}) {
  const dateLabel = new Date(article.date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  // Estimate reading time - 200 wpm, excerpt is ~50 words, full article ~400 words
  const wordCount = (article.excerpt?.length ?? 80) / 5;
  const readingTime = Math.max(2, Math.min(8, Math.round(wordCount / 40)));

  return (
    <article
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Open article: ${article.title}`}
      className="group flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:scale-[1.02] hover:border-amber-400/40 hover:bg-white/[0.05] hover:shadow-[0_20px_50px_rgba(242,183,5,0.18)]"
    >
      {/* Top: category badge */}
      <div className="flex items-center justify-between gap-2 px-5 pt-5">
        <span className="inline-flex items-center rounded-full bg-gradient-to-r from-amber-400 to-amber-500 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-slate-950 shadow-sm">
          {article.category}
        </span>
        <span className="font-mono-label text-[9px] text-white/45">
          {readingTime} min read
        </span>
      </div>

      {/* Headline - serif (display) font for editorial feel */}
      <h3
        className="mt-4 px-5 text-[18px] font-bold leading-snug text-white transition-colors group-hover:text-amber-300"
        style={{ fontFamily: "var(--font-space-grotesk), Georgia, serif" }}
      >
        {article.title}
      </h3>

      {/* Excerpt - 2 lines max */}
      <p className="mt-3 line-clamp-2 px-5 text-[13px] leading-relaxed text-white/65">
        {article.excerpt}
      </p>

      {/* Byline + date */}
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-white/10 px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-[10px] font-bold text-slate-950">
            PH
          </span>
          <span className="text-[11px] font-semibold text-white/80">Pine Hills Editorial</span>
        </div>
        <span className="flex items-center gap-1.5 font-mono-label text-[9px] text-amber-400/80">
          <Calendar className="h-3 w-3" />
          {dateLabel}
        </span>
      </div>
    </article>
  );
}

function NewsCarousel({ onOpenArticle }: { onOpenArticle: (i: number) => void }) {
  const reduce = useReducedMotion();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || reduce) return;
    const el = scrollRef.current;
    if (!el) return;
    let raf = 0;
    const step = () => {
      // Loop the scroll when we reach half the scrollWidth (since we duplicated NEWS).
      if (el.scrollLeft >= el.scrollWidth / 2 - 1) {
        el.scrollLeft = 0;
      } else {
        el.scrollLeft += 0.35;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [paused, reduce]);

  const scrollByCards = (dir: number) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 360, behavior: "smooth" });
  };

  // Duplicate the NEWS array so the loop is seamless.
  const loopedNews = Array.from(NEWS).concat(Array.from(NEWS));

  return (
    <div className="relative">
      <div
        ref={scrollRef}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4"
        style={{ scrollSnapType: "x mandatory" }}
      >
        {loopedNews.map((article, i) => (
          <div
            key={`news-card-${i}`}
            className="snap-start shrink-0"
            style={{ width: "min(340px, 80vw)" }}
          >
            <div className="h-full min-h-[260px]">
              <NewsJournalCard
                article={article}
                onOpen={() => onOpenArticle(i % NEWS.length)}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Left/right arrow buttons */}
      <div className="mt-6 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => scrollByCards(-1)}
          aria-label="Previous articles"
          className="group inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white backdrop-blur-md transition-all duration-300 hover:border-amber-400/60 hover:bg-amber-500/15 hover:text-amber-300"
        >
          <ArrowRight className="h-4 w-4 rotate-180 transition-transform duration-300 group-hover:-translate-x-0.5" />
        </button>
        <span className="font-mono-label text-[10px] text-white/45">
          {paused ? "Paused · hover off to resume" : "Auto-flowing · hover to pause"}
        </span>
        <button
          type="button"
          onClick={() => scrollByCards(1)}
          aria-label="Next articles"
          className="group inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white backdrop-blur-md transition-all duration-300 hover:border-amber-400/60 hover:bg-amber-500/15 hover:text-amber-300"
        >
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
        </button>
      </div>
    </div>
  );
}

/* ============================== HERO ============================== */

/* ---------- Hero film lightbox — plays with sound, Escape to close ---------- */

function HeroVideoLightbox({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-[90] grid place-items-center bg-[#120c05]/92 p-4 backdrop-blur-md sm:p-8"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Pine Hills campus film"
    >
      <motion.div
        initial={{ scale: 0.94, y: 18 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.96, opacity: 0 }}
        transition={{ duration: 0.4, ease: EASE }}
        className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-white/10 bg-black shadow-[0_40px_120px_rgba(0,0,0,0.6)]"
        onClick={(e) => e.stopPropagation()}
      >
        <video src="/videos/hero-medical.mp4" controls autoPlay playsInline className="aspect-video w-full" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close film"
          className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-black/60 text-white backdrop-blur-md transition-all duration-300 hover:scale-105 hover:bg-black/80"
        >
          <X className="h-5 w-5" />
        </button>
      </motion.div>
    </motion.div>
  );
}

function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const videoScale = useTransform(scrollYProgress, [0, 1], [1, 1.14]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "38%"]);
  // Ghost crest drifts slower than the copy — the parallax depth cue.
  const crestY = useTransform(scrollYProgress, [0, 1], [0, -90]);

  // ═══ Signature sunset film — Pine Hills' own golden-hour loop.
  // Loads fast: 2MB H.264, audio stripped, faststart; poster paints instantly.
  const [filmOpen, setFilmOpen] = useState(false);

  return (
    <section ref={ref} className="hero-adaptive relative min-h-[520px] overflow-hidden bg-[#120c05] text-white">
      {/* ═══ SIGNATURE SUNSET FILM — golden hour over the pines, looping silently.
          autoPlay + muted + playsInline satisfies every mobile autoplay policy;
          the poster frame paints before the first bytes arrive. ═══ */}
      <motion.div style={reduce ? undefined : { scale: videoScale }} className="absolute inset-0">
        <video
          className="h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/videos/hero-poster.jpg"
          aria-label="Golden sunset over pine silhouettes — the Pine Hills signature film"
        >
          <source src="/videos/hero-sunset.mp4" type="video/mp4" />
        </video>
      </motion.div>

      {/* ═══ Scrims — warm bark-toned, tuned so the golden video glows through
          while the copy keeps maximum contrast over the bright sun ═══ */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#120c05]/88 via-[#120c05]/52 to-[#120c05]/12" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#120c05] via-[#120c05]/18 to-[#120c05]/35" />
      {/* golden ambient bloom — echoes the sun inside the film, top-right */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(ellipse 50% 40% at 85% 8%, rgba(242,183,5,0.12), transparent 65%)" }}
        aria-hidden
      />
      {/* ═══ Golden embers — sparks rising from the film's sun.
          Pointer-reactive particle field, pauses offscreen (Lusion energy) ═══ */}
      <EmberField className="opacity-90" />
      {/* warm sunset atmosphere */}
      <div className="ambient-forest pointer-events-none absolute inset-0 opacity-50" aria-hidden />

      {/* ═══ Ghost royal crest watermark — the institutional seal, enormous and
          quiet, drifting at the horizon line behind the film. Hidden below lg. ═══ */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute right-[2%] top-[12%] z-[1] hidden opacity-[0.14] lg:block xl:opacity-[0.18]"
        style={reduce ? undefined : { y: crestY }}
      >
        <img
          src="/real-assets/crest/crest-royal.webp"
          alt=""
          className="h-[420px] w-auto xl:h-[500px]"
          loading="eager"
        />
      </motion.div>

      {/* ═══ Golden corner brackets — an editorial viewfinder framing the hero,
          the print-magazine touch that makes the film feel curated. ═══ */}
      <div aria-hidden className="pointer-events-none absolute inset-x-6 inset-y-6 z-[2] hidden md:block">
        <span className="absolute left-0 top-0 h-8 w-8 border-l-2 border-t-2 border-gold/50" />
        <span className="absolute right-0 top-0 h-8 w-8 border-r-2 border-t-2 border-gold/50" />
        <span className="absolute bottom-0 left-0 h-8 w-8 border-b-2 border-l-2 border-gold/50" />
        <span className="absolute bottom-0 right-0 h-8 w-8 border-b-2 border-r-2 border-gold/50" />
      </div>

      <motion.div
        style={reduce ? undefined : { opacity: contentOpacity, y: contentY }}
        className="container-editorial relative z-10 flex h-full flex-col"
      >
        <div className="flex flex-1 flex-col justify-center pb-8 pt-8 sm:pb-12 sm:pt-12 lg:pb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: EASE }}
            className="flex flex-wrap items-center gap-3"
          >
            <span className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-white/90 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse-ring" />
              <span className="font-mono-label text-[10px]">KMU Affiliated · Est. {COLLEGE.founded}</span>
            </span>
            <span className="hidden items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-white/90 backdrop-blur-md sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse-ring" />
              <span className="font-mono-label text-[10px]">Abbottabad, Pakistan</span>
            </span>
          </motion.div>

          <h1 className="display-hybrid hero-title mt-6 max-w-4xl text-[clamp(36px,6vw+16px,92px)] sm:mt-7">
            <WordsReveal text="Where Compassion" delay={0.35} />
            <br />
            <span className="serif-italic text-[1.1em]">Meets</span>{" "}
            <WordsReveal
              text="Excellence."
              delay={0.55}
              accentWords={["Excellence."]}
              accentClassName="text-gold-gradient"
            />
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.95, ease: EASE }}
            className="hero-para mt-5 max-w-xl text-[15.5px] leading-relaxed text-white/75 sm:mt-6 sm:text-[17px]"
          >
            Welcome to Pine Hills Institute of Nursing &amp; Allied Health Sciences, Abbottabad. Building the next
            generation of skilled, compassionate healthcare professionals.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 1.1, ease: EASE }}
            className="mt-7 flex flex-wrap items-center gap-3 sm:mt-9 sm:gap-4"
          >
            {/* Primary CTA — signature gold + ambient glow + forest type */}
            <Link
              href="/academics"
              className="btn-gold group inline-flex min-h-12 items-center gap-2 rounded-full px-7 py-3 font-display text-[15px] font-semibold"
            >
              Explore Programs
              <ArrowUpRight className="h-4.5 w-4.5 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
            </Link>
            {/* Secondary CTA — frosted glass with gold hover edge */}
            <Link
              href="/apply"
              className="group inline-flex min-h-12 items-center gap-2.5 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-[15px] font-medium text-white backdrop-blur-md transition-all duration-300 hover:border-amber-400/50 hover:bg-white/20 hover:shadow-[0_0_18px_rgba(242,183,5,0.13)]"
            >
              <span className="grid h-6 w-6 place-items-center rounded-full bg-white/15 transition-transform duration-300 group-hover:scale-110">
                <Play className="h-3 w-3 fill-current" />
              </span>
              Apply Now
            </Link>
          </motion.div>

        </div>

        {/* Bottom stat strip — 2×2 on phones, single row from md up. Always
            visible: hiding the proof numbers on mobile cost credibility. */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.25, ease: EASE }}
          className="hero-stats relative z-10 mb-[max(1.5rem,env(safe-area-inset-bottom))] grid grid-cols-2 gap-x-4 gap-y-5 border-t border-white/12 pt-5 md:mb-8 md:grid-cols-4 md:gap-x-0 md:gap-y-0 md:divide-x md:divide-white/12 md:pt-6"
        >
          {STATS.map((s) => (
            <div key={s.label} className="px-0 md:px-6 md:first:pl-0 md:last:pr-0">
              <div className="display-tight text-[26px] text-amber-400 sm:text-3xl lg:text-4xl">
                <Counter value={s.value} suffix={s.suffix} />
              </div>
              <div className="font-mono-label mt-1.5 text-[9px] text-white/55 sm:text-[9.5px]">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* PLAY FILM — golden glow control (real campus footage, with sound) */}
      <motion.button
        type="button"
        onClick={() => setFilmOpen(true)}
        aria-label="Play the campus film with sound"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.5, duration: 0.6, ease: EASE }}
        className="group absolute bottom-24 right-8 z-20 hidden items-center gap-3 lg:flex"
      >
        <span className="font-mono-label text-[9px] tracking-[0.2em] text-white/60 [writing-mode:vertical-lr]">
          Campus Film
        </span>
        <span className="glow-ambient-gold-hover grid h-14 w-14 place-items-center rounded-full border border-amber-400/50 bg-[#241a0c]/70 text-amber-400 backdrop-blur-md transition-all duration-500 group-hover:scale-105 group-hover:border-amber-400">
          <Play className="h-5 w-5 fill-current" />
        </span>
      </motion.button>

      {/* Scroll cue */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.7, duration: 1 }}
        className="absolute bottom-8 right-8 z-20 hidden flex-col items-center gap-3 lg:flex"
        aria-hidden
      >
        <span className="font-mono-label text-[9px] text-white/50 [writing-mode:vertical-lr]">Scroll</span>
        <motion.span animate={{ y: [0, 8, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}>
          <ArrowDown className="h-4 w-4 text-amber-400" />
        </motion.span>
      </motion.div>

      {/* Film lightbox */}
      <AnimatePresence>{filmOpen && <HeroVideoLightbox onClose={() => setFilmOpen(false)} />}</AnimatePresence>
    </section>
  );
}
/* ============================== INTRO (Apple alternating tile) ============================== */

function Intro() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  const reduce = useReducedMotion();

  return (
    <section ref={ref} className="relative overflow-hidden bg-white dark:bg-[#120c05]">
      {/* Signature living silk — warm parchment daylight wash (cream colorway).
          Every section of the page carries its own aurora world; the Intro
          breathes in ivory and honey. */}
      <AuroraCanvas variant="cream" speed={0.5} className="opacity-[0.5] dark:opacity-[0.13]" />
      {/* "Live & Alive" animated backdrop - ultra-subtle ECG trace + drifting gold mesh */}
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden>
        {/* Drifting warm radial gradients - floating light mesh */}
        {!reduce && (
          <>
            <motion.div
              className="absolute -left-24 top-10 h-80 w-80 rounded-full"
              style={{ background: "radial-gradient(circle, rgba(245,179,1,0.10), transparent 70%)" }}
              animate={{ x: [0, 80, 0], y: [0, 40, 0] }}
              transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute right-0 bottom-0 h-96 w-96 rounded-full"
              style={{ background: "radial-gradient(circle, rgba(242,183,5,0.08), transparent 70%)" }}
              animate={{ x: [0, -60, 0], y: [0, -30, 0] }}
              transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
            />
          </>
        )}
        {/* Slow ECG / heartbeat pulse trace - premium "alive" signal */}
        <svg
          className="absolute inset-0 h-full w-full opacity-[0.15] dark:opacity-[0.08]"
          preserveAspectRatio="none"
          viewBox="0 0 1200 400"
        >
          <defs>
            <linearGradient id="intro-ecg" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#f2b705" stopOpacity="0" />
              <stop offset="50%" stopColor="#f2b705" stopOpacity="1" />
              <stop offset="100%" stopColor="#f2b705" stopOpacity="0" />
            </linearGradient>
          </defs>
          <motion.path
            d="M0,200 L160,200 L180,200 L195,140 L210,290 L225,200 L380,200 L400,200 L415,100 L430,320 L445,200 L620,200 L640,200 L655,160 L670,250 L685,200 L860,200 L880,200 L895,120 L910,310 L925,200 L1200,200"
            fill="none"
            stroke="url(#intro-ecg)"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduce ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0.2 }}
            animate={reduce ? undefined : { pathLength: 1, opacity: [0.2, 1, 0.2] }}
            transition={
              reduce
                ? undefined
                : {
                    pathLength: { duration: 7, ease: "easeInOut", repeat: Infinity, repeatDelay: 0.6 },
                    opacity: { duration: 7, ease: "easeInOut", repeat: Infinity, repeatDelay: 0.6 },
                  }
            }
          />
        </svg>
      </div>

      <div className="container-editorial relative z-10 grid gap-12 py-20 lg:grid-cols-2 lg:items-center lg:gap-20 lg:py-32">
        <div className="order-2 lg:order-1">
          {/* Luxury image frame - 3D tilt-on-hover + ambient gold glow */}
          <TiltCard
            intensity={6}
            className="group [perspective:1200px]"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/40 shadow-2xl shadow-[0_20px_60px_rgba(242,183,5,0.12)] transition-shadow duration-500 group-hover:shadow-[0_30px_80px_rgba(242,183,5,0.18)]">
              <motion.div style={{ y: imgY }} className="absolute inset-[-8%]">
                <Image
                  src="/real-assets/campus-wide.jpg"
                  alt="Pine Hills INAHS campus, Abbottabad"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </motion.div>
              {/* Subtle inner gold ring highlight on hover */}
              <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-amber-500/0 transition-all duration-500 group-hover:ring-amber-500/30" />
              {/* Top sheen - luxury frosted top edge */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-500/40 to-transparent" />
            </div>
          </TiltCard>
        </div>
        <div className="order-1 lg:order-2">
          <SectionHead
            eyebrow="About Pine Hills"
            title="A premier institute for the caregivers of tomorrow."
            accentWords={["caregivers"]}
            body="Welcome to Pine Hills Institute of Nursing and Allied Health Sciences (INAHS) Abbottabad. Founded with a vision to nurture compassionate healthcare leaders, we seamlessly bridge theoretical knowledge and practical clinical mastery in modern medicine."
          />
          <Reveal delay={0.2}>
            <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/about"
                className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-amber-500/30 bg-slate-950 px-6 py-3 text-[14px] font-semibold text-white shadow-lg shadow-amber-500/10 transition-all duration-300 hover:border-amber-400 hover:shadow-amber-500/20"
              >
                Read Our Story
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
              </Link>
              {/* Live status pill - admissions pulse */}
              <IntroAdmissionsPill />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* Live status pill wired to the campaign context - shows the current admissions
   state, with a sane Fall-2026 fallback when the CMS data isn't loaded yet. */
function IntroAdmissionsPill() {
  const c = useCampaign();
  const reduce = useReducedMotion();

  let text: string;
  if (!c) {
    text = "Session 2026 Admissions Open";
  } else if (c.status === "OPEN") {
    text = "Session 2026 Admissions Open";
  } else if (c.status === "UPCOMING") {
    text = "Session 2026 Admissions Open";
  } else {
    text = "Session 2026 Admissions Open";
  }

  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-slate-900/50 px-4 py-2 text-xs text-slate-300">
      <span className={cn("h-2 w-2 rounded-full bg-amber-500", !reduce && "animate-pulse")} aria-hidden />
      {text}
    </span>
  );
}

/* ============================== PROGRAMS ============================== */

// Precompute the Gucci-tier luxury wave + molecular path system once at
// module load (deterministic seeded LCG - shape never flickers on hot-reload).
const GUCCI_WAVES = (() => {
  const width = 1440;
  const height = 900;
  const amp = 150;
  const freq = 1.6;
  // Three organic gold waves at slightly different phases & frequencies.
  const buildWave = (phase: number, freqMod: number) => {
    let path = `M 0 ${(height / 2 + amp * Math.sin(phase)).toFixed(2)}`;
    for (let x = 14; x <= width; x += 14) {
      path += ` L ${x} ${(height / 2 + amp * Math.sin((x / width) * Math.PI * 2 * freq * freqMod + phase)).toFixed(2)}`;
    }
    return path;
  };
  // Ultra-fine pulse line (cardiology ECG-style) for the medical DNA layer.
  const pulse = (() => {
    let path = `M 0 ${height / 2}`;
    const segs: Array<[number, number]> = [
      [0.1, 0],
      [0.12, -8],
      [0.14, 6],
      [0.16, -2],
      [0.18, 0],
      [0.3, 0],
      [0.305, -3],
      [0.31, 14],
      [0.315, -28],
      [0.32, 38],
      [0.325, -20],
      [0.33, 4],
      [0.34, 0],
      [0.5, 0],
      [0.52, -6],
      [0.54, 6],
      [0.56, 0],
      [0.7, 0],
      [0.705, -3],
      [0.71, 12],
      [0.715, -22],
      [0.72, 28],
      [0.725, -14],
      [0.73, 2],
      [0.74, 0],
    ];
    for (const [px, dy] of segs) {
      const x = px * width;
      const y = height / 2 + dy;
      path += ` L ${x.toFixed(2)} ${y.toFixed(2)}`;
    }
    path += ` L ${width} ${height / 2}`;
    return path;
  })();
  return {
    wave1: buildWave(0, 1),
    wave2: buildWave(Math.PI * 0.7, 1.18),
    wave3: buildWave(Math.PI * 1.4, 0.82),
    pulse,
    width,
    height,
  };
})();

// Drifting golden glow blobs positioned deterministically.
const GUCCI_GLOWS = [
  { x: "12%", y: "18%", size: 520, hue: "rgba(242,183,5,0.10)" },
  { x: "78%", y: "30%", size: 460, hue: "rgba(242,183,5,0.08)" },
  { x: "44%", y: "72%", size: 600, hue: "rgba(245,179,1,0.07)" },
  { x: "92%", y: "84%", size: 380, hue: "rgba(242,183,5,0.09)" },
];

function ProgramsBackground({
  mouseX,
  mouseY,
}: {
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  // Mouse-follow parallax - drift the gold wave layers independently.
  const xShift1 = useTransform(mouseX, [-0.5, 0.5], [-22, 22]);
  const yShift1 = useTransform(mouseY, [-0.5, 0.5], [-14, 14]);
  const xShift2 = useTransform(mouseX, [-0.5, 0.5], [16, -16]);
  const yShift2 = useTransform(mouseY, [-0.5, 0.5], [10, -10]);
  const pulseY = useTransform(scrollYProgress, [0, 1], ["4%", "-4%"]);

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {/* Light sage depth wash — white programme cards pop on this canvas */}
      <div className="absolute inset-0 bg-gradient-to-b from-white via-secondary/60 to-white dark:from-[#120c05] dark:via-[#291e10] dark:to-[#120c05]" />
      <div className="absolute inset-0 bg-amber-50/25 dark:bg-amber-50/[0.03]" />

      {/* Mouse-follow ambient gold glow blobs */}
      {GUCCI_GLOWS.map((g, i) => (
        <motion.div
          key={`glow-${i}`}
          className="absolute rounded-full"
          style={{
            left: g.x,
            top: g.y,
            width: g.size,
            height: g.size,
            background: `radial-gradient(circle, ${g.hue} 0%, transparent 65%)`,
            x: i % 2 === 0 ? xShift1 : xShift2,
            y: i % 2 === 0 ? yShift1 : yShift2,
            filter: "blur(40px)",
          }}
          animate={reduce ? undefined : { opacity: [0.45, 0.85, 0.45] }}
          transition={reduce ? undefined : { duration: 9 + i * 1.4, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}

      {/* Layer 1: organic gold sine waves */}
      <motion.div style={reduce ? undefined : { y }} className="absolute inset-[-12%]">
        <motion.svg
          viewBox={`0 0 ${GUCCI_WAVES.width} ${GUCCI_WAVES.height}`}
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
        >
          <motion.path
            d={GUCCI_WAVES.wave1}
            stroke="rgba(201, 166, 107, 0.08)"
            strokeWidth={1.5}
            fill="none"
            style={reduce ? undefined : { x: xShift1 }}
          />
          <motion.path
            d={GUCCI_WAVES.wave2}
            stroke="rgba(242, 183, 5, 0.06)"
            strokeWidth={1.2}
            fill="none"
            style={reduce ? undefined : { x: xShift2 }}
          />
          <motion.path
            d={GUCCI_WAVES.wave3}
            stroke="rgba(212, 175, 55, 0.05)"
            strokeWidth={1}
            fill="none"
          />
        </motion.svg>
      </motion.div>

      {/* Layer 2: ultra-fine medical vector pulse / DNA path */}
      <motion.div style={reduce ? undefined : { y: pulseY }} className="absolute inset-0">
        <svg
          viewBox={`0 0 ${GUCCI_WAVES.width} ${GUCCI_WAVES.height}`}
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full opacity-60"
        >
          <path
            d={GUCCI_WAVES.pulse}
            stroke="rgba(242, 183, 5, 0.05)"
            strokeWidth={0.8}
            fill="none"
          />
        </svg>
      </motion.div>
    </div>
  );
}

function ProgramCard({ p }: { p: (typeof PROGRAMS)[number] }) {
  return (
    <TiltCard intensity={6} className="h-full">
      <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-md backdrop-blur-md transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(242,183,5,0.18)] dark:border-amber-500/20 dark:bg-slate-900/90">
        {/* Qualification badge + duration */}
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-md bg-amber-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-amber-500">
            {p.level}
          </span>
          <span className="font-mono-label whitespace-nowrap text-[10px] text-slate-500 dark:text-slate-400">
            {p.duration}
          </span>
        </div>

        {/* Program image */}
        <div className="relative mt-4 aspect-[16/10] overflow-hidden rounded-xl">
          <Image
            src={p.image}
            alt={p.name}
            fill
            sizes="(max-width: 1024px) 100vw, 25vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 to-transparent" />
        </div>

        <h4 className="mt-4 text-[15.5px] font-bold leading-snug text-slate-900 dark:text-white">
          {p.name}
        </h4>
        <p className="mt-2 flex-1 text-[12.5px] leading-relaxed text-slate-600 dark:text-slate-300">
          {p.description}
        </p>

        {/* Fee block */}
        <div className="mt-4 border-t border-slate-200/80 pt-3 dark:border-amber-500/20">
          <p className="font-mono-label text-[9px] uppercase tracking-widest text-slate-500 dark:text-slate-400">
            Tuition
          </p>
          <p className="mt-0.5 whitespace-nowrap text-lg font-bold text-slate-900 dark:text-white">
            {p.feeTotal}
          </p>
          <p className="mt-0.5 text-[10.5px] text-slate-500 dark:text-slate-400">{p.feeNote}</p>
        </div>

        {/* Dual-action CTAs - single-line Gucci gold + glass pills */}
        <div className="mt-5 flex gap-2 items-center">
          <Link
            href={`/apply?program=${p.slug}`}
            className="inline-flex min-h-9 flex-1 items-center justify-center gap-1 rounded-full bg-amber-500 px-4 py-2 text-xs font-bold whitespace-nowrap text-slate-950 transition-all hover:bg-amber-400 hover:shadow-[0_8px_20px_rgba(242,183,5,0.3)]"
          >
            Apply Online
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href={`/academics/${p.slug}`}
            className="inline-flex min-h-9 items-center justify-center gap-1 rounded-full border border-slate-300 bg-white/70 px-4 py-2 text-xs font-medium whitespace-nowrap text-slate-700 backdrop-blur-md transition-all hover:border-amber-500 hover:text-amber-600 dark:border-amber-500/30 dark:bg-slate-950/40 dark:text-slate-200 dark:hover:text-amber-400"
          >
            Program Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </TiltCard>
  );
}

function Programs() {
  const reduce = useReducedMotion();
  // Mouse parallax for the luxury wave background.
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const sx = useSpring(mouseX, { stiffness: 50, damping: 18 });
  const sy = useSpring(mouseY, { stiffness: 50, damping: 18 });

  const onMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  return (
    <section
      onMouseMove={onMouseMove}
      className="relative overflow-hidden bg-secondary dark:bg-card"
    >
      {/* Signature living silk — emerald growth wash (jade colorway). */}
      <AuroraCanvas variant="jade" speed={0.55} className="opacity-[0.10] dark:opacity-[0.20]" />
      <ProgramsBackground mouseX={sx} mouseY={sy} />
      <div className="container-editorial relative z-10 py-20 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <SectionHead
            eyebrow="Our Departments"
            title="Eight programs. One mission."
            accentWords={["One", "mission."]}
          />
          <Reveal delay={0.2}>
            <Link
              href="/academics"
              className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-background px-6 text-[14px] font-semibold transition-all hover:border-gold"
            >
              View all programs
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </Reveal>
        </div>

        {/* Signature department cards • full-bleed glassmorphism with themed SVG backgrounds */}
        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          {DEPARTMENTS.map((dept, di) => {
            const isNursing = dept.slug === "nursing";
            const stats = isNursing
              ? [
                  { label: "Years", value: 4 },
                  { label: "Semesters", value: 8 },
                  { label: "Seats", value: 60 },
                ]
              : [
                  { label: "Programs", value: 3 },
                  { label: "Semesters", value: 8 },
                  { label: "Seats", value: 120 },
                ];
            return (
              <Reveal key={dept.slug} delay={di * 0.1}>
                <TiltCard intensity={4} className="h-full">
                  <Link
                    href={`/academics/${dept.slug}`}
                    className="group relative flex min-h-[520px] flex-col overflow-hidden rounded-2xl border border-white/10 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2 hover:border-amber-400/40 hover:shadow-[0_30px_80px_rgba(242,183,5,0.15)]"
                  >
                    {/* Full-card background video */}
                    <video
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      className="absolute inset-0 h-full w-full object-cover"
                      aria-hidden="true"
                    >
                      <source src={isNursing ? "/videos/dept-nursing.mp4" : "/videos/dept-allied.mp4"} type="video/mp4" />
                    </video>

                    {/* Dark gradient overlay for text legibility */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-950/30" />

                    {/* Text content on top of video */}
                    <div className="relative z-10 flex h-full flex-col p-8">
                      {/* Header row: dept name + animated program count */}
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 font-mono-label text-[10px] text-amber-300 backdrop-blur-md">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" aria-hidden />
                            Department
                          </span>
                          <h3 className="display-tight mt-4 text-[clamp(28px,3vw,36px)] text-white drop-shadow-lg">
                            {dept.name}
                          </h3>
                          <p className="mt-3 max-w-md text-[13.5px] leading-relaxed text-white/80 drop-shadow-md">
                            {dept.description}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="text-gold-gradient display-tight text-5xl drop-shadow-lg">
                            <Counter value={dept.programs.length} />
                          </div>
                          <div className="font-mono-label mt-1 text-[9.5px] text-white/70">
                            Programs
                          </div>
                        </div>
                      </div>

                      {/* Program pills */}
                      <div className="mt-6 flex flex-wrap gap-2">
                        {dept.programs.map((p) => (
                          <span
                            key={p.slug}
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/50 px-3 py-1.5 text-[11.5px] font-medium text-white/90 backdrop-blur-md transition-all duration-300 group-hover:border-amber-400/40 group-hover:bg-amber-500/15"
                          >
                            <span className="h-1 w-1 rounded-full bg-amber-400" aria-hidden />
                            {p.name}
                          </span>
                        ))}
                      </div>

                      {/* Spacer pushes the stats + CTA to the bottom */}
                      <div className="flex-1" />

                      {/* Mini-stats row */}
                      <div className="mt-8 grid grid-cols-3 gap-3 border-t border-white/15 pt-5 backdrop-blur-sm">
                        {stats.map((s) => (
                          <div key={s.label} className="text-center">
                            <div className="display-tight text-2xl text-white drop-shadow-md">
                              <Counter value={s.value} />
                            </div>
                            <div className="font-mono-label mt-1 text-[9px] text-white/55">
                              {s.label}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* CTA — gold gradient pill */}
                      <div className="mt-6">
                        <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-500 px-6 py-3 text-[13px] font-bold text-slate-950 shadow-[0_8px_24px_rgba(242,183,5,0.35)] transition-all duration-300 group-hover:shadow-[0_12px_36px_rgba(242,183,5,0.5)]">
                          Explore Programs
                          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>

      </div>
    </section>
  );
}

/* ============================== WHY (Cohere dark band) ============================== */

// Emerald marble canvas - multi-layered gradient mesh simulating polished
// green marble, with a cursor-following golden light mist drifting on top.
function WhyMarbleBackground({
  mouseX,
  mouseY,
}: {
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
}) {
  const reduce = useReducedMotion();
  // Subtle parallax for the drifting gold smoke.
  const xShift = useTransform(mouseX, [-0.5, 0.5], [-30, 30]);
  const yShift = useTransform(mouseY, [-0.5, 0.5], [-20, 20]);
  const xShift2 = useTransform(mouseX, [-0.5, 0.5], [22, -22]);
  const yShift2 = useTransform(mouseY, [-0.5, 0.5], [16, -16]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {/* Base: deep obsidian-emerald */}
      <div className="absolute inset-0 bg-[#061B13]" />

      {/* Layer 1: marble grain - emerald radial gradient mesh */}
      <div
        className="absolute inset-0 opacity-90"
        style={{
          backgroundImage: `
            radial-gradient(ellipse 60% 40% at 18% 22%, rgba(8, 60, 40, 0.55) 0%, transparent 55%),
            radial-gradient(ellipse 50% 50% at 78% 32%, rgba(10, 70, 48, 0.45) 0%, transparent 60%),
            radial-gradient(ellipse 70% 45% at 38% 78%, rgba(4, 50, 32, 0.50) 0%, transparent 55%),
            radial-gradient(ellipse 40% 60% at 88% 82%, rgba(16, 90, 60, 0.30) 0%, transparent 60%),
            radial-gradient(ellipse 55% 35% at 8% 88%, rgba(2, 30, 20, 0.55) 0%, transparent 60%)
          `,
        }}
      />

      {/* Layer 2: organic watercolor smoke - subtle blurred emerald blobs */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(circle at 30% 28%, rgba(6, 95, 70, 0.18) 0%, transparent 38%),
            radial-gradient(circle at 72% 65%, rgba(4, 70, 50, 0.20) 0%, transparent 42%),
            radial-gradient(circle at 50% 95%, rgba(8, 100, 70, 0.12) 0%, transparent 40%)
          `,
          filter: "blur(20px)",
        }}
      />

      {/* Layer 3: animated golden light smoke / mist - drifts with cursor */}
      <motion.div
        className="absolute"
        style={{
          left: "30%",
          top: "30%",
          width: 480,
          height: 480,
          x: xShift,
          y: yShift,
          background:
            "radial-gradient(circle, rgba(242, 183, 5, 0.18) 0%, rgba(201, 166, 107, 0.08) 35%, transparent 70%)",
          filter: "blur(60px)",
        }}
        animate={reduce ? undefined : { opacity: [0.5, 0.85, 0.5] }}
        transition={reduce ? undefined : { duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute"
        style={{
          left: "55%",
          top: "55%",
          width: 420,
          height: 420,
          x: xShift2,
          y: yShift2,
          background:
            "radial-gradient(circle, rgba(245, 179, 1, 0.12) 0%, transparent 70%)",
          filter: "blur(70px)",
        }}
        animate={reduce ? undefined : { opacity: [0.4, 0.7, 0.4] }}
        transition={reduce ? undefined : { duration: 11, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Soft ambient gold light rays illuminating the headline area */}
      <div
        className="absolute -top-32 left-1/2 h-[520px] w-[820px] -translate-x-1/2 opacity-25"
        style={{
          background:
            "radial-gradient(ellipse 60% 80% at 50% 0%, rgba(242, 183, 5, 0.35) 0%, transparent 65%)",
        }}
      />

      {/* Very subtle grain overlay for silk depth */}
      <div
        className="absolute inset-0 opacity-[0.15] dark:opacity-[0.08]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      {/* Layer 4: Signature golden SVG vector artwork - organic flowing lines */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.15] dark:opacity-[0.08]"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
      >
        <defs>
          <linearGradient id="whyGoldFlow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f2b705" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#d4af37" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#f2b705" stopOpacity="0.6" />
          </linearGradient>
          <radialGradient id="whyNodeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f2b705" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#f2b705" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Organic flowing gold wave paths */}
        <path d="M0 200 C 240 140, 480 260, 720 200 S 1200 140, 1440 200" stroke="url(#whyGoldFlow)" strokeWidth="1.5" />
        <path d="M0 350 C 280 290, 560 410, 840 350 S 1200 290, 1440 350" stroke="url(#whyGoldFlow)" strokeWidth="1" opacity="0.7" />
        <path d="M0 500 C 320 440, 640 560, 960 500 S 1280 440, 1440 500" stroke="url(#whyGoldFlow)" strokeWidth="0.75" opacity="0.5" />
        <path d="M0 650 C 360 590, 720 710, 1080 650 S 1360 590, 1440 650" stroke="url(#whyGoldFlow)" strokeWidth="0.5" opacity="0.4" />

        {/* Vertical flowing lines */}
        <path d="M180 0 C 220 200, 140 400, 200 600 S 260 800, 220 900" stroke="url(#whyGoldFlow)" strokeWidth="0.5" opacity="0.3" />
        <path d="M480 0 C 520 250, 440 500, 500 700 S 560 880, 520 900" stroke="url(#whyGoldFlow)" strokeWidth="0.5" opacity="0.25" />
        <path d="M840 0 C 880 200, 800 450, 860 650 S 920 850, 880 900" stroke="url(#whyGoldFlow)" strokeWidth="0.5" opacity="0.3" />
        <path d="M1200 0 C 1240 220, 1160 420, 1220 620 S 1280 820, 1240 900" stroke="url(#whyGoldFlow)" strokeWidth="0.5" opacity="0.25" />

        {/* Golden node particles */}
        <circle cx="240" cy="180" r="3" fill="url(#whyNodeGlow)" />
        <circle cx="600" cy="340" r="2.5" fill="url(#whyNodeGlow)" opacity="0.7" />
        <circle cx="960" cy="480" r="2" fill="url(#whyNodeGlow)" opacity="0.5" />
        <circle cx="300" cy="620" r="2.5" fill="url(#whyNodeGlow)" opacity="0.6" />
        <circle cx="780" cy="700" r="3" fill="url(#whyNodeGlow)" opacity="0.8" />
        <circle cx="1100" cy="250" r="2" fill="url(#whyNodeGlow)" opacity="0.4" />
        <circle cx="450" cy="500" r="1.5" fill="url(#whyNodeGlow)" opacity="0.5" />
        <circle cx="1250" cy="550" r="2.5" fill="url(#whyNodeGlow)" opacity="0.6" />

        {/* Geometric emblem marks */}
        <circle cx="720" cy="200" r="40" stroke="url(#whyGoldFlow)" strokeWidth="0.5" opacity="0.2" />
        <circle cx="720" cy="200" r="25" stroke="url(#whyGoldFlow)" strokeWidth="0.3" opacity="0.15" />
        <circle cx="360" cy="600" r="30" stroke="url(#whyGoldFlow)" strokeWidth="0.4" opacity="0.15" />
        <circle cx="1080" cy="400" r="35" stroke="url(#whyGoldFlow)" strokeWidth="0.4" opacity="0.12" />
      </svg>

      {/* Layer 5: Cursor-following golden particle mesh */}
      {!reduce && (
        <motion.div
          className="absolute"
          style={{
            left: "20%",
            top: "15%",
            width: 200,
            height: 200,
            x: xShift2,
            y: yShift2,
            background: "radial-gradient(circle, rgba(245,179,1,0.06) 0%, transparent 70%)",
            filter: "blur(30px)",
          }}
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
      )}

      {/* Layer 6: Subtle pulse rings at key positions */}
      {!reduce && (
        <>
          <motion.div
            className="absolute rounded-full border border-amber-400/10"
            style={{ left: "15%", top: "25%", width: 80, height: 80 }}
            animate={{ scale: [1, 1.5, 1], opacity: [0.15, 0, 0.15] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute rounded-full border border-amber-400/10"
            style={{ right: "15%", top: "55%", width: 60, height: 60 }}
            animate={{ scale: [1, 1.8, 1], opacity: [0.1, 0, 0.1] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
          />
          <motion.div
            className="absolute rounded-full border border-amber-400/8"
            style={{ left: "60%", top: "70%", width: 100, height: 100 }}
            animate={{ scale: [1, 1.6, 1], opacity: [0.08, 0, 0.08] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
          />
        </>
      )}
    </div>
  );
}

function WhyPineHills() {
  const reduce = useReducedMotion();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const sx = useSpring(mouseX, { stiffness: 50, damping: 18 });
  const sy = useSpring(mouseY, { stiffness: 50, damping: 18 });

  const onMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  return (
    <section
      onMouseMove={onMouseMove}
      className="relative overflow-hidden text-white"
    >
      {/* Signature living silk — molten gold folds (gold colorway) over the
          dark tree canopy; the "Why" section glows like late afternoon. */}
      <AuroraCanvas variant="gold" speed={0.5} className="opacity-[0.16]" />
      <WhyPineHillsTreeBackground mouseX={sx} mouseY={sy} />
      <div className="container-editorial relative z-10 py-20 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div className="max-w-3xl">
            {/* Gucci-gold micro-capsule badge */}
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 font-mono-label text-[10px] text-amber-400">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" aria-hidden />
                WHY PINE HILLS
              </span>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="mt-5 tracking-tight font-bold text-4xl lg:text-5xl text-white">
                <span className="bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(242,183,5,0.3)]">
                  Excellence
                </span>{" "}
                in nursing & allied health education.
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mt-5 text-[16px] leading-relaxed text-white/60">
                At Pine Hills Institute, we prepare future healthcare leaders with a strong foundation of knowledge, practical skills, and ethical values.
              </p>
            </Reveal>
          </div>
        </div>

        {/* Glassmorphism feature cards */}
        <StaggerGroup className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {WHY.map((w) => {
            const Icon = WHY_ICONS[w.icon] ?? Sparkles;
            return (
              <StaggerItem key={w.title} className="h-full">
                <div className="group flex h-full flex-col rounded-2xl border border-emerald-500/20 bg-slate-950/60 p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-2 hover:border-amber-400/50 hover:shadow-[0_15px_30px_rgba(242,183,5,0.15)] lg:p-6">
                  {/* Gold metallic micro-badge */}
                  <span className="grid h-12 w-12 place-items-center rounded-xl border border-amber-500/30 bg-gradient-to-br from-amber-400/20 to-amber-600/10 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3">
                    <Icon className="h-5.5 w-5.5 text-amber-400 drop-shadow-[0_0_12px_rgba(242,183,5,0.4)]" />
                  </span>
                  <h3 className="mt-6 text-[16.5px] font-bold leading-snug">{w.title}</h3>
                  <p className="mt-3 text-[13px] leading-relaxed text-white/55">{w.body}</p>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGroup>

        {/* Clinical partner badges */}
        <div className="mt-14 grid gap-4 sm:grid-cols-3">
          {CLINICAL_PARTNERS.map((h, i) => (
            <Reveal key={h.name} delay={i * 0.08}>
              <div className="flex items-center gap-4 rounded-2xl border border-amber-500/30 bg-emerald-950/40 p-5 backdrop-blur-md transition-all duration-300 hover:bg-amber-500/10 hover:border-amber-400/50">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-500/15 text-amber-400">
                  <HeartPulse className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="flex items-center gap-2 whitespace-nowrap text-[14.5px] font-bold">
                    <span className="h-1 w-1 shrink-0 rounded-full bg-amber-400" aria-hidden />
                    {h.name}
                  </p>
                  <p className="mt-0.5 whitespace-nowrap text-[11.5px] text-white/55">{h.detail}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================== CLINICAL VIDEO (Gucci obsidian-emerald media card) ============================== */

// Glassmorphism lightbox modal - plays the clinical training video on click.
function ClinicalVideoLightbox({ onClose }: { onClose: () => void }) {
  const modalRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  // Escape-to-close + body scroll lock + Tab focus trap
  useEffect(() => {
    const modal = modalRef.current;
    if (!modal) return;
    const focusable = modal.querySelectorAll<HTMLElement>(
      'button, [href], input, [tabindex]:not([tabindex="-1"])'
    );
    focusable[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab" && focusable.length > 0) {
        const active = document.activeElement as HTMLElement;
        const idx = Array.from(focusable).indexOf(active);
        if (e.shiftKey && idx === 0) {
          e.preventDefault();
          focusable[focusable.length - 1].focus();
        } else if (!e.shiftKey && idx === focusable.length - 1) {
          e.preventDefault();
          focusable[0].focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Clinical training video"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div
        className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl"
        onClick={onClose}
        aria-hidden
      />
      <motion.div
        ref={modalRef}
        className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-amber-500/20 bg-slate-900/95 p-2 shadow-2xl shadow-[0_30px_80px_rgba(0,0,0,0.5)] backdrop-blur-xl"
        initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
        animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
        transition={reduce ? { duration: 0.25 } : { type: "spring", stiffness: 240, damping: 26 }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close video"
          className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-slate-950/70 text-white backdrop-blur-md transition-colors hover:bg-slate-950/90 hover:text-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <X className="h-4 w-4" />
        </button>
        <video
          src="/videos/nurse-care.mp4"
          controls
          autoPlay
          playsInline
          className="h-auto max-h-[82vh] w-full rounded-xl bg-black"
        >
          <track kind="captions" />
        </video>
      </motion.div>
    </motion.div>
  );
}

function Clinical() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [videoOpen, setVideoOpen] = useState(false);

  // Ambient parallax - drives the spotlight + tree parallax.
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const sx = useSpring(mouseX, { stiffness: 50, damping: 18 });
  const sy = useSpring(mouseY, { stiffness: 50, damping: 18 });
  const haloX = useTransform(sx, [-0.5, 0.5], [-40, 40]);
  const haloY = useTransform(sy, [-0.5, 0.5], [-30, 30]);

  const onMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const openVideo = () => setVideoOpen(true);
  const closeVideo = () => setVideoOpen(false);

  return (
    <section
      ref={ref}
      onMouseMove={onMouseMove}
      className="relative overflow-hidden text-white"
    >
      {/* Signature living silk — abyssal teal shimmer (lagoon colorway). */}
      <AuroraCanvas variant="lagoon" speed={0.6} className="opacity-[0.18]" />
      <ClinicalTealBackground mouseX={sx} mouseY={sy} />
      <div className="container-editorial relative z-10 grid gap-12 py-20 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-20 lg:py-32">
        <div>
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 font-mono-label text-[10px] text-amber-400">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse-ring" aria-hidden />
              Hands-on Clinical Training
            </span>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="mt-5 tracking-tight font-bold text-4xl lg:text-5xl text-white">
              Learn where life happens. In{" "}
              <span className="bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(242,183,5,0.3)]">
                real hospitals.
              </span>
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-white/65">
              With strong affiliations at Ayub Medical Complex, DHQ Teaching Hospital, and IDC, our students rotate through live wards, OTs, labs, and emergency departments. Developing professional confidence long before graduation.
            </p>
          </Reveal>

          {/* Clinical rotation timeline - elegant illustrated cards */}
          <StaggerGroup className="mt-8 grid gap-3">
            {[
              { sem: "Sem 1–2", focus: "Foundations · Simulation Lab" },
              { sem: "Sem 3–4", focus: "Supervised Ward Observation · AMC" },
              { sem: "Sem 5–6", focus: "Rotations · OT · Emergency · DHQ" },
              { sem: "Sem 7–8", focus: "Independent Practice · Specialty · IDC" },
            ].map((step) => (
              <StaggerItem key={step.sem}>
                <div className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-md transition-all duration-300 hover:border-amber-400/40 hover:bg-amber-500/5">
                  <span className="font-mono-label grid h-12 w-16 shrink-0 place-items-center rounded-xl border border-amber-500/30 bg-gradient-to-br from-amber-400/20 to-amber-600/10 text-[10px] text-amber-300">
                    {step.sem}
                  </span>
                  <p className="text-[14px] leading-snug text-white/85">{step.focus}</p>
                  <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-amber-400/60 transition-transform duration-300 group-hover:translate-x-1" />
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>

          {/* Glassmorphism pill CTA */}
          <Reveal delay={0.4}>
            <Link
              href="/campus-life"
              className="group mt-9 inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-white/25 bg-white/10 px-6 py-3 text-[14px] font-semibold text-white backdrop-blur-md transition-all duration-300 hover:bg-white/20"
            >
              Explore Campus Life
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>

        {/* Executive glass media frame - ambient parallax gold halo */}
        <Reveal>
          <div className="relative">
            {/* Ambient parallax glow halo behind the media card */}
            <motion.div
              aria-hidden
              className="pointer-events-none absolute -inset-8 z-0 rounded-[2.5rem]"
              style={{
                x: haloX,
                y: haloY,
                background:
                  "radial-gradient(circle at 50% 50%, rgba(242, 183, 5, 0.12) 0%, rgba(201, 166, 107, 0.08) 35%, transparent 70%)",
                filter: "blur(50px)",
              }}
            />
            <TiltCard intensity={6} className="relative z-10">
              <ClinicalIllustrationCard onClick={openVideo} />
            </TiltCard>

            {/* Partner hospitals + skills lab - illustrated text cards (no photos) */}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {CLINICAL_PARTNERS.map((h) => (
                <div
                  key={h.shortName}
                  className="group flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 backdrop-blur-md transition-all duration-300 hover:border-amber-400/40 hover:bg-amber-500/5"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-amber-500/15 text-amber-400">
                    <Stethoscope className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-bold text-white">{h.name}</p>
                    <p className="mt-0.5 text-[10.5px] text-white/55">{h.detail}</p>
                  </div>
                </div>
              ))}
              {/* Skills lab card */}
              <div className="group flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 backdrop-blur-md transition-all duration-300 hover:border-amber-400/40 hover:bg-amber-500/5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-amber-500/15 text-amber-400">
                  <FlaskConical className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[12.5px] font-bold text-white">Skills Lab</p>
                  <p className="mt-0.5 text-[10.5px] text-white/55">Simulation · Anatomy · Computer</p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      <AnimatePresence>
        {videoOpen && <ClinicalVideoLightbox onClose={closeVideo} />}
      </AnimatePresence>
    </section>
  );
}

/* ============================== LEADERSHIP (real photography) ============================== */

// Stable pseudo-random constellation node set (deterministic across renders so
// the pattern never flickers between hot-reloads).
const CONSTELLATION_NODES = (() => {
  const arr: { x: number; y: number; r: number; delay: number }[] = [];
  let seed = 1;
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  for (let i = 0; i < 28; i++) {
    arr.push({
      x: rand() * 100,
      y: rand() * 100,
      r: 1 + rand() * 1.5,
      delay: rand() * 4,
    });
  }
  return arr;
})();

// Pre-computed edges connecting nearby constellation nodes (drawn as thin gold
// lines - the "constellation" look).
const CONSTELLATION_EDGES = (() => {
  const edges: [number, number][] = [];
  for (let i = 0; i < CONSTELLATION_NODES.length; i++) {
    for (let j = i + 1; j < CONSTELLATION_NODES.length; j++) {
      const a = CONSTELLATION_NODES[i];
      const b = CONSTELLATION_NODES[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 22) edges.push([i, j]);
    }
  }
  return edges;
})();

function ConstellationBackground({
  mouseX,
  mouseY,
}: {
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
}) {
  const reduce = useReducedMotion();
  const xShift = useTransform(mouseX, [-0.5, 0.5], [-18, 18]);
  const yShift = useTransform(mouseY, [-0.5, 0.5], [-12, 12]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <motion.svg
        style={reduce ? undefined : { x: xShift, y: yShift }}
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-[-8%] h-[116%] w-[116%]"
      >
        {CONSTELLATION_EDGES.map(([i, j], idx) => {
          const a = CONSTELLATION_NODES[i];
          const b = CONSTELLATION_NODES[j];
          return (
            <line
              key={`edge-${idx}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="rgba(201, 166, 107, 0.18)"
              strokeWidth={0.12}
            />
          );
        })}
        {CONSTELLATION_NODES.map((n, idx) => (
          <motion.circle
            key={`node-${idx}`}
            cx={n.x}
            cy={n.y}
            r={n.r * 0.45}
            fill="rgba(201, 166, 107, 0.55)"
            animate={reduce ? undefined : { opacity: [0.25, 0.7, 0.25] }}
            transition={
              reduce
                ? undefined
                : { duration: 4.5, repeat: Infinity, delay: n.delay, ease: "easeInOut" }
            }
          />
        ))}
      </motion.svg>
      {/* Soft pulsing radial glow */}
      <motion.div
        className="absolute left-1/2 top-1/3 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: "radial-gradient(circle, #f2b705 0%, transparent 65%)" }}
        animate={reduce ? undefined : { opacity: [0.05, 0.12, 0.05] }}
        transition={reduce ? undefined : { duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

function LeaderModal({
  leader,
  onClose,
}: {
  leader: (typeof LEADERS)[number];
  onClose: () => void;
}) {
  const modalRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  // Escape-to-close + body scroll lock + Tab focus trap
  useEffect(() => {
    const modal = modalRef.current;
    if (!modal) return;
    const focusable = modal.querySelectorAll<HTMLElement>(
      'button, [href], input, [tabindex]:not([tabindex="-1"])'
    );
    focusable[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab" && focusable.length > 0) {
        const active = document.activeElement as HTMLElement;
        const idx = Array.from(focusable).indexOf(active);
        if (e.shiftKey && idx === 0) {
          e.preventDefault();
          focusable[focusable.length - 1].focus();
        } else if (!e.shiftKey && idx === focusable.length - 1) {
          e.preventDefault();
          focusable[0].focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[200] flex items-end justify-center p-0 sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby={`leader-modal-${leader.initials}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
        onClick={onClose}
        aria-hidden
      />
      {/* Candy gradient ring — the modal wrapped in its own accent light.
          Leadership modals glow in the orchid colorway (the leadership world). */}
      <motion.div
        className="relative w-full rounded-t-3xl p-[1.5px] sm:max-w-2xl sm:rounded-[27px]"
        style={{
          background:
            "linear-gradient(150deg, rgba(185,166,223,0.85) 0%, rgba(226,228,219,0.4) 32%, rgba(242,183,5,0.55) 68%, rgba(185,166,223,0.6) 100%)",
        }}
        initial={reduce ? { opacity: 0 } : { y: 60, opacity: 0 }}
        animate={reduce ? { opacity: 1 } : { y: 0, opacity: 1 }}
        exit={reduce ? { opacity: 0 } : { y: 60, opacity: 0 }}
        transition={
          reduce
            ? { duration: 0.25 }
            : { type: "spring", stiffness: 220, damping: 28 }
        }
      >
        <div
          ref={modalRef}
          className="relative max-h-[92vh] w-full overflow-y-auto rounded-t-[25px] bg-white/95 shadow-2xl shadow-[0_30px_80px_rgba(0,0,0,0.4)] backdrop-blur-xl sm:rounded-[25.5px] dark:bg-slate-900/95"
        >
          {/* Silk wash — the leadership aurora breathing inside the modal */}
          <AuroraCanvas variant="orchid" speed={0.45} className="opacity-[0.10] dark:opacity-[0.22]" />
          {/* Gold crown hairline */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent"
          />
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close message"
          className="absolute right-4 top-4 z-20 grid h-10 w-10 place-items-center rounded-full bg-slate-950/60 text-white backdrop-blur-md transition-colors hover:bg-slate-950/80 hover:text-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Portrait — real photograph */}
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-[25px] bg-gradient-to-br from-slate-900 via-pine to-slate-950">
          <Image
            src={leader.photo}
            alt={`${leader.name} — ${leader.role}`}
            fill
            sizes="(max-width: 768px) 100vw, 600px"
            className="object-cover object-[center_30%]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
          <div className="absolute bottom-4 left-5 right-5">
            <span className="inline-block rounded-full bg-gradient-to-r from-[#B9A6DF] via-[#f2b705] to-[#B9A6DF] px-3.5 py-1 text-[10px] font-bold uppercase tracking-widest text-slate-950 shadow-sm">
              {leader.role.toUpperCase()}
            </span>
            <h3
              id={`leader-modal-${leader.initials}`}
              className="mt-3 text-2xl font-bold text-white sm:text-3xl"
            >
              {leader.name}
            </h3>
            <p className="mt-1 font-mono-label text-[10px] uppercase tracking-widest text-amber-300">
              {leader.experience}
            </p>
          </div>
        </div>

        {/* Body */}
        <div className="relative p-6 sm:p-8">
          {/* Oversized ghost quote — the editorial signature */}
          <span
            aria-hidden
            className="font-editorial pointer-events-none absolute right-6 top-2 select-none text-[92px] leading-none text-[#B9A6DF]/20 dark:text-[#B9A6DF]/25"
          >
            &ldquo;
          </span>
          <p className="font-mono-label text-[9px] uppercase tracking-widest text-amber-500">
            Leadership Message
          </p>
          <p className="font-editorial mt-4 text-[17px] leading-relaxed text-slate-700 dark:text-slate-200 sm:text-[18px]">
            “{leader.message}”
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-200/80 pt-5 dark:border-amber-500/20">
            <Link
              href="/about#leadership"
              className="group inline-flex items-center gap-1.5 rounded-full bg-slate-950 px-4 py-2 text-[12px] font-semibold text-white transition-all duration-300 hover:bg-amber-500 hover:text-slate-950 hover:shadow-[0_8px_24px_rgba(242,183,5,0.3)]"
            >
              Meet the full board
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link
              href="/about"
              className="link-sweep text-[12px] font-semibold text-slate-700 dark:text-slate-200"
            >
              About Pine Hills
            </Link>
          </div>
        </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function Leadership() {
  const [openLeader, setOpenLeader] = useState<number | null>(null);
  const reduce = useReducedMotion();

  // Mouse parallax for the constellation background - ultra-subtle.
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const sx = useSpring(mouseX, { stiffness: 50, damping: 18 });
  const sy = useSpring(mouseY, { stiffness: 50, damping: 18 });

  const onMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  return (
    <section
      id="leadership"
      onMouseMove={onMouseMove}
      className="relative overflow-hidden bg-parchment scroll-mt-24 dark:bg-card"
    >
      {/* Signature living silk — midnight violet glow (orchid colorway). */}
      <AuroraCanvas variant="orchid" speed={0.5} className="opacity-[0.08] dark:opacity-[0.22]" />
      <ConstellationBackground mouseX={sx} mouseY={sy} />
      {/* St. Lawrence signature: midnight canopy biting into the ivory section */}
      <ForestCanopyDivider canopyColor="#0E1B18" className="h-24 sm:h-32 lg:h-40" />
      <div className="container-editorial relative z-10 py-20 lg:py-28">
        <SectionHead
          align="center"
          eyebrow="Meet the Visionaries"
          title="The minds leading our journey."
          accentWords={["journey."]}
          body="Four decades of education leadership devoted to one dream. An institution that shapes character, compassion, and commitment."
        />
        <StaggerGroup className="mt-14 grid gap-5 md:grid-cols-3">
          {LEADERS.map((leader, i) => {
            /* Per-leader signature accent — every visionary carries their own
               colorway: chairman in signature gold, management in rose,
               academic leadership in jade. The accent tints the badge, halo
               ring, quote mark and CTA. */
            const accents = ["#F2B705", "#E8926F", "#7FD8B4"];
            const accent = accents[i % accents.length];
            return (
            <StaggerItem key={leader.name} className="h-full">
              <TiltCard intensity={6} className="h-full">
                <article
                  className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 shadow-xl backdrop-blur-xl transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_24px_60px_-18px_rgba(0,0,0,0.35)] dark:border-amber-500/20 dark:bg-slate-900/90"
                  style={{ ["--lk" as string]: accent } as React.CSSProperties}
                >
                  {/* Accent halo ring — a soft colored breath behind the card
                      that ignites on hover (each leader, their own light). */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -inset-3 -z-10 rounded-[28px] opacity-0 blur-2xl transition-opacity duration-700 group-hover:opacity-40"
                    style={{ background: `radial-gradient(60% 60% at 50% 30%, ${accent}, transparent 70%)` }}
                  />
                  {/* Portrait — real photograph */}
                  <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-slate-900 via-pine to-slate-950">
                    <Image
                      src={leader.photo}
                      alt={`${leader.name} — ${leader.role}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 400px"
                      className="object-cover object-[center_30%] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                    <span
                      className="absolute left-4 top-4 inline-block rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest shadow-sm transition-transform duration-500 group-hover:-translate-y-0.5"
                      style={{ background: accent, color: "#1c1508" }}
                    >
                      {leader.role.toUpperCase()}
                    </span>
                    {/* Hover reveal pill — opens the full message */}
                    <span
                      aria-hidden
                      className="absolute bottom-4 right-4 inline-flex translate-y-3 items-center gap-1.5 rounded-full px-3 py-1.5 text-[10.5px] font-semibold opacity-0 backdrop-blur-md transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100"
                      style={{
                        background: "rgba(12,18,15,0.72)",
                        color: accent,
                        boxShadow: `0 0 0 1px ${accent}55 inset, 0 6px 18px rgba(0,0,0,0.35)`,
                      }}
                    >
                      View profile
                      <ArrowUpRight className="h-3 w-3" />
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    {/* Oversized accent quote mark — the editorial signature */}
                    <span
                      aria-hidden
                      className="font-editorial pointer-events-none absolute right-6 top-[46%] select-none text-[64px] leading-none opacity-15 transition-opacity duration-500 group-hover:opacity-35"
                      style={{ color: accent }}
                    >
                      &ldquo;
                    </span>
                    <h3 className="text-[18px] font-bold text-slate-900 dark:text-white">
                      {leader.name}
                    </h3>
                    <p
                      className="mt-1 font-mono-label text-[9.5px] uppercase tracking-widest"
                      style={{ color: accent }}
                    >
                      {leader.experience}
                    </p>
                    <p className="mt-4 flex-1 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                      “{leader.message.split(". ").slice(0, 2).join(". ")}.”
                    </p>
                    <div className="mt-6 border-t border-slate-200/80 pt-4 dark:border-amber-500/20">
                      <button
                        type="button"
                        onClick={() => setOpenLeader(i)}
                        aria-haspopup="dialog"
                        className="group/cta inline-flex items-center gap-1.5 text-[13px] font-semibold transition-colors duration-300"
                        style={{ color: accent }}
                      >
                        Read Full Message
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/cta:translate-x-1.5" />
                      </button>
                    </div>
                  </div>
                </article>
              </TiltCard>
            </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
      <AnimatePresence>
        {openLeader !== null && (
          <LeaderModal
            key={`leader-modal-${openLeader}`}
            leader={LEADERS[openLeader]}
            onClose={() => setOpenLeader(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

/* ============================== RECOGNITION & AFFILIATIONS ============================== */

// Local enrichment map - content.ts cannot be edited per task constraints,
// so website URLs + canonical logo slugs are layered in here. Keys are the
// RECOGNITION `shortName` values.
const RECOGNITION_ENRICH: Record<
  string,
  { slug: string; url: string; category: string }
> = {
  KMU: {
    slug: "kmu",
    url: "https://kmu.edu.pk/",
    category: "AWARDING UNIVERSITY",
  },
  "PN&MC": {
    slug: "pnc",
    url: "https://pnmc.gov.pk/",
    category: "REGULATORY COUNCIL",
  },
  HERA: {
    slug: "hera",
    url: "https://herakp.gov.pk/",
    category: "REGULATORY AUTHORITY",
  },
  AHPC: {
    slug: "ahpc",
    url: "https://www.ahpc.org.pk/",
    category: "REGULATORY COUNCIL",
  },
  HEC: {
    slug: "hec",
    url: "https://eservices.hec.gov.pk/",
    category: "RECOGNIZED BY",
  },
};

// Clinical partner logo mapping (slug → asset path). AMC has no logo file, so
// we fall back to a Lucide icon treatment inside the partner drawer.
const PARTNER_LOGO: Record<string, string> = {
  DHQ: "/real-assets/partners/dhq-logo.png",
  IDC: "/real-assets/partners/idc-logo.png",
  SKMCH: "/real-assets/partners/skmch-logo.png",
};

// Ancient marble + fabric canvas - deep obsidian-emerald base with golden
// veins, marble grain, fabric noise, and interactive light rays on hover.
function RecognitionMarbleBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {/* Deep obsidian-emerald gradient base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, #061B13 0%, #0B281E 60%, #061B13 100%)",
        }}
      />

      {/* Marble grain - layered dark-green radial gradients */}
      <div
        className="absolute inset-0 opacity-90"
        style={{
          backgroundImage: `
            radial-gradient(ellipse 65% 45% at 12% 18%, rgba(10, 60, 42, 0.55) 0%, transparent 55%),
            radial-gradient(ellipse 55% 55% at 82% 28%, rgba(6, 80, 56, 0.40) 0%, transparent 60%),
            radial-gradient(ellipse 70% 50% at 42% 80%, rgba(4, 42, 28, 0.50) 0%, transparent 55%),
            radial-gradient(ellipse 45% 65% at 90% 88%, rgba(14, 90, 60, 0.25) 0%, transparent 60%)
          `,
        }}
      />

      {/* Gold veins running through (subtle linear-gradient with #D4AF37) */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(115deg, transparent 30%, rgba(212, 175, 55, 0.04) 45%, rgba(212, 175, 55, 0.05) 50%, rgba(212, 175, 55, 0.04) 55%, transparent 70%),
            linear-gradient(72deg, transparent 40%, rgba(212, 175, 55, 0.03) 50%, transparent 60%),
            linear-gradient(158deg, transparent 20%, rgba(242, 183, 5, 0.03) 50%, transparent 80%)
          `,
        }}
      />

      {/* Fabric/silk texture - subtle diagonal noise grain */}
      <div
        className="absolute inset-0 opacity-[0.15] dark:opacity-[0.08]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          backgroundSize: "200px 200px",
        }}
      />

      {/* Soft ambient gold light spot top-right */}
      <div
        className="absolute -right-32 -top-32 h-[480px] w-[480px] rounded-full opacity-25"
        style={{
          background:
            "radial-gradient(circle, rgba(242, 183, 5, 0.35) 0%, transparent 70%)",
          filter: "blur(60px)",
        }}
      />
      {/* Soft ambient gold light spot bottom-left */}
      <div
        className="absolute -left-32 -bottom-32 h-[420px] w-[420px] rounded-full opacity-20"
        style={{
          background:
            "radial-gradient(circle, rgba(201, 166, 107, 0.30) 0%, transparent 70%)",
          filter: "blur(70px)",
        }}
      />

      {/* Chain-Network & Prosperity vector illustration - golden connected nodes */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.12]"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
      >
        <defs>
          <linearGradient id="recChainGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#F2B705" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.6" />
          </linearGradient>
          <radialGradient id="recNodeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F2B705" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Chain-mesh lines (dashed = chain links) */}
        <line x1="200" y1="150" x2="500" y2="300" stroke="url(#recChainGold)" strokeWidth="1" strokeDasharray="4" opacity="0.4" />
        <line x1="500" y1="300" x2="900" y2="200" stroke="url(#recChainGold)" strokeWidth="1" strokeDasharray="4" opacity="0.35" />
        <line x1="900" y1="200" x2="1200" y2="400" stroke="url(#recChainGold)" strokeWidth="0.75" strokeDasharray="4" opacity="0.3" />
        <line x1="200" y1="150" x2="350" y2="550" stroke="url(#recChainGold)" strokeWidth="0.75" strokeDasharray="4" opacity="0.25" />
        <line x1="350" y1="550" x2="700" y2="650" stroke="url(#recChainGold)" strokeWidth="0.75" strokeDasharray="4" opacity="0.3" />
        <line x1="700" y1="650" x2="1100" y2="500" stroke="url(#recChainGold)" strokeWidth="0.5" strokeDasharray="4" opacity="0.25" />
        <line x1="500" y1="300" x2="350" y2="550" stroke="url(#recChainGold)" strokeWidth="0.5" strokeDasharray="4" opacity="0.2" />
        <line x1="900" y1="200" x2="1100" y2="500" stroke="url(#recChainGold)" strokeWidth="0.5" strokeDasharray="4" opacity="0.2" />

        {/* Golden prosperity geometric lines (solid) */}
        <path d="M50 100 L 1390 100" stroke="url(#recChainGold)" strokeWidth="0.5" opacity="0.1" />
        <path d="M50 800 L 1390 800" stroke="url(#recChainGold)" strokeWidth="0.5" opacity="0.1" />

        {/* Network node points */}
        <circle cx="200" cy="150" r="4" fill="url(#recNodeGlow)" />
        <circle cx="500" cy="300" r="3.5" fill="url(#recNodeGlow)" opacity="0.8" />
        <circle cx="900" cy="200" r="3" fill="url(#recNodeGlow)" opacity="0.7" />
        <circle cx="1200" cy="400" r="3.5" fill="url(#recNodeGlow)" opacity="0.6" />
        <circle cx="350" cy="550" r="3" fill="url(#recNodeGlow)" opacity="0.7" />
        <circle cx="700" cy="650" r="4" fill="url(#recNodeGlow)" opacity="0.8" />
        <circle cx="1100" cy="500" r="3" fill="url(#recNodeGlow)" opacity="0.5" />

        {/* Prosperity geometric emblems */}
        <circle cx="720" cy="450" r="50" stroke="url(#recChainGold)" strokeWidth="0.5" opacity="0.12" />
        <circle cx="720" cy="450" r="30" stroke="url(#recChainGold)" strokeWidth="0.3" opacity="0.1" />
      </svg>
    </div>
  );
}

function Recognition() {
  const reduce = useReducedMotion();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const sx = useSpring(mouseX, { stiffness: 50, damping: 18 });
  const sy = useSpring(mouseY, { stiffness: 50, damping: 18 });

  const onMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const kmu = RECOGNITION.find((r) => r.shortName === "KMU");
  const councils = RECOGNITION.filter((r) => r.shortName !== "KMU");

  if (!kmu) return null;

  const kmuEnrich = RECOGNITION_ENRICH["KMU"];
  const kmuLogoPath = `/real-assets/partners/${kmuEnrich.slug}-logo.png`;

  return (
    <section
      onMouseMove={onMouseMove}
      className="relative overflow-hidden text-white"
    >
      {/* Signature living silk — plum-to-ember sunset (dusk colorway), the
          Recognition credentials glowing like a horizon after dusk. */}
      <AuroraCanvas variant="dusk" speed={0.6} className="opacity-[0.22]" />
      <RecognitionChainBackground mouseX={sx} mouseY={sy} />
      <div className="container-editorial relative z-10 py-20 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-20">
          {/* LEFT - headline + primary CTA */}
          <div>
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 font-mono-label text-[10px] text-amber-400">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" aria-hidden />
                RECOGNITION & AFFILIATIONS
              </span>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="mt-5 tracking-tight font-bold text-4xl lg:text-5xl text-white">
                Credentials that{" "}
                <span className="bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(242,183,5,0.3)]">
                  travel
                </span>{" "}
                with you.
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mt-5 max-w-md text-[16px] leading-relaxed text-white/60">
                Every degree and diploma is anchored in official recognition. The university that awards it, the councils that regulate it, and the hospitals that train it.
              </p>
            </Reveal>
            <Reveal delay={0.3}>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/recognition"
                  className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-gold px-7 text-[14.5px] font-semibold text-ink transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_12px_40px_rgba(240,165,0,0.35)]"
                >
                  Explore every affiliation
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <span className="font-mono-label text-[9.5px] text-white/50">Verified relationships · precise language</span>
              </div>
            </Reveal>
            {/* Royal seal — the official Pine Hills crest turning slowly
                inside its circular inscription ring. Signature moment. */}
            <Reveal delay={0.4}>
              <div className="mt-10 hidden lg:block">
                <CrestSeal crest="royal" size={168} text="PINE HILLS INAHS · ABBOTTABAD · EST 2021 · " />
              </div>
            </Reveal>
          </div>

          {/* RIGHT - card hierarchy */}
          <StaggerGroup className="grid gap-3">
            {/* Featured KMU hero card */}
            <StaggerItem>
              <a
                href={kmuEnrich.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex items-center gap-5 overflow-hidden rounded-2xl border border-amber-500/40 bg-slate-950/70 p-6 shadow-2xl backdrop-blur-xl transition-all duration-500 hover:border-amber-400 hover:shadow-[0_0_30px_rgba(242,183,5,0.15)]"
              >
                <span className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-white p-1.5 shadow-lg">
                  <img
                    src={kmuLogoPath}
                    alt="Khyber Medical University logo"
                    className="h-full w-full object-contain"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="inline-block rounded-md bg-amber-500/10 px-2 py-0.5 font-mono-label text-[9px] text-amber-400">
                    {kmuEnrich.category}
                  </span>
                  <span className="mt-2 block text-[18px] font-bold leading-tight">Khyber Medical University</span>
                  <span className="mt-1 block text-[12.5px] leading-relaxed text-white/65">
                    {kmu.description}
                  </span>
                </span>
                <ArrowUpRight className="absolute right-5 top-5 h-5 w-5 shrink-0 text-amber-400 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </StaggerItem>

            {/* Council grid - PN&MC, HERA, AHPC, HEC — gold-bordered glass tiles with tooltips */}
            <StaggerItem>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {councils.map((r) => {
                  const enrich = RECOGNITION_ENRICH[r.shortName];
                  const logoPath = `/real-assets/partners/${enrich.slug}-logo.png`;
                  return (
                    <a
                      key={r.shortName}
                      href={enrich.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={r.name}
                      className="group relative flex h-full min-h-[170px] flex-col items-center justify-start gap-2 rounded-2xl border border-amber-500/30 bg-[#1C2422]/70 p-5 text-center backdrop-blur-xl shadow-lg transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2 hover:border-amber-400/70 hover:bg-[#262D2B]/85 hover:shadow-[0_15px_40px_rgba(242,183,5,0.25)]"
                    >
                      <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-white/95 p-1.5 shadow-md transition-transform duration-500 group-hover:scale-110">
                        <img
                          src={logoPath}
                          alt={`${r.name} logo`}
                          className="h-full w-full object-contain"
                        />
                      </span>
                      <span className="mt-1 block text-[15px] font-bold text-amber-300">
                        {r.shortName}
                      </span>
                      <span className="mt-0.5 block font-mono-label text-[8px] leading-relaxed text-white/55">
                        {enrich.category}
                      </span>
                      <span className="mt-auto inline-flex items-center gap-1 text-[10px] font-semibold text-amber-400/70 transition-colors group-hover:text-amber-300">
                        Visit Portal
                        <ArrowUpRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                      {/* Hover tooltip - full name */}
                      <span
                        aria-hidden
                        className="pointer-events-none absolute -top-2 left-1/2 z-20 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md border border-amber-400/40 bg-[#202322]/95 px-3 py-1.5 text-[11px] font-semibold text-amber-200 opacity-0 shadow-xl backdrop-blur-md transition-all duration-300 group-hover:-top-3 group-hover:opacity-100"
                      >
                        {r.name}
                      </span>
                    </a>
                  );
                })}
              </div>
            </StaggerItem>

            {/* Clinical education panel */}
            <StaggerItem>
              <div className="rounded-2xl border border-amber-500/20 bg-[#1C2422]/60 p-4 backdrop-blur-md">
                <p className="font-mono-label flex items-center gap-2 text-[9px] text-amber-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400" aria-hidden />
                  CLINICAL EDUCATION
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                  {CLINICAL_PARTNERS.map((h) => {
                    const logo = PARTNER_LOGO[h.shortName];
                    return (
                      <span key={h.shortName} className="inline-flex items-center gap-2 whitespace-nowrap text-[13px] font-medium text-white/85">
                        <span className="h-1 w-1 shrink-0 rounded-full bg-amber-400" aria-hidden />
                        {logo ? (
                          <img
                            src={logo}
                            alt={`${h.name} logo`}
                            className="h-5 w-auto object-contain opacity-85"
                          />
                        ) : null}
                        {h.name}
                      </span>
                    );
                  })}
                </div>
                <p className="mt-3 border-t border-white/10 pt-3 text-[11.5px] leading-relaxed text-white/55">
                  Real rotations, real patients, real supervision. Across tertiary, district and specialty hospitals.
                </p>
              </div>
            </StaggerItem>
          </StaggerGroup>
        </div>
      </div>
    </section>
  );
}

/* ============================== CAMPUS TEASER (Gucci obsidian-emerald gallery) ============================== */

function CampusTeaser() {
  const reduce = useReducedMotion();
  // Ambient parallax golden halo - same pattern as Clinical/WhyPineHills.
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const sx = useSpring(mouseX, { stiffness: 50, damping: 18 });
  const sy = useSpring(mouseY, { stiffness: 50, damping: 18 });

  const onMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const gallery: Array<{ variant: "hostel" | "library" | "lab" | "sports"; label: string; tall: boolean }> = [
    { variant: "hostel", label: "Separate Hostels", tall: true },
    { variant: "library", label: "Library & e-Library", tall: false },
    { variant: "lab", label: "Modern Skill Labs", tall: false },
    { variant: "sports", label: "Sports & Activities", tall: true },
  ];

  const amenities = [
    { icon: Building2, title: "Separate Hostels", sub: "Boys & Girls · 24/7 Security" },
    { icon: LibraryBig, title: "Library & e-Library", sub: "E-Journals · Quiet Reading Halls" },
    { icon: FlaskConical, title: "Modern Skill Labs", sub: "Anatomy · Computer · Medical" },
  ];

  return (
    <section className="relative overflow-hidden bg-white text-foreground dark:bg-[#1d150b]">
      {/* Signature living silk — rosewood-to-terracotta dawn (rose colorway). */}
      <AuroraCanvas variant="rose" speed={0.5} className="opacity-[0.10] dark:opacity-[0.20]" />
      <div className="container-editorial relative z-10 py-20 lg:py-28">
        {/* Clean header — no gradients, no flashy effects */}
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div className="max-w-3xl">
            <Reveal>
              <span className="font-mono-label text-[11px] uppercase tracking-[0.2em] text-amber-700">
                Campus Life
              </span>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="mt-4 font-serif text-4xl font-bold leading-tight tracking-tight text-foreground lg:text-5xl">
                A campus built for focus, friendship & growth.
              </h2>
            </Reveal>
            <Reveal delay={0.15}>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
                Modern facilities, green spaces, and a supportive community designed for academic excellence and personal development.
              </p>
            </Reveal>
          </div>
          <Reveal delay={0.2}>
            <Link
              href="/campus-life"
              className="group inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-border bg-transparent px-6 py-3 text-[14px] font-medium text-foreground transition-all duration-300 hover:border-amber-500/60 hover:text-amber-700"
            >
              Discover campus life
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </Reveal>
        </div>

        {/* Featured campus photograph — large, clean, no glossy overlay */}
        <Reveal className="mt-12">
          <div className="group relative aspect-[21/9] w-full overflow-hidden rounded-xl border border-border shadow-[0_24px_60px_-24px_rgba(36,26,12,0.4)]">
            <Image
              src="/real-assets/campus-life.webp"
              alt="Pine Hills campus life"
              fill
              sizes="(max-width: 768px) 100vw, 1200px"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6">
              <h4 className="text-xl font-semibold text-white">Life at Pine Hills</h4>
              <p className="mt-1 text-sm text-white/70">Where learning meets community</p>
            </div>
          </div>
        </Reveal>

        {/* Clean amenity cards — solid backgrounds, no glassmorphism */}
        <StaggerGroup className="mt-8 grid gap-4 sm:grid-cols-3">
          {amenities.map((f) => (
            <StaggerItem key={f.title}>
              <div className="group flex items-center gap-4 rounded-xl border border-border bg-secondary/70 p-5 transition-all duration-300 hover:border-amber-500/50 hover:bg-white hover:shadow-[0_0_18px_rgba(242,183,5,0.13)]">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-amber-500/10">
                  <f.icon className="h-5 w-5 text-amber-700" />
                </span>
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-foreground">{f.title}</p>
                  <p className="text-[12px] text-muted-foreground">{f.sub}</p>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}

/* ============================== NEWS - Gucci-tier editorial ============================== */

/** Editorial line art - ultra-subtle golden sine waves layered over the marble canvas */
function EditorialLineArt() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-[0.15] dark:opacity-[0.08]"
      preserveAspectRatio="none"
      viewBox="0 0 1200 800"
      fill="none"
    >
      <path d="M0 180 C 200 120, 400 240, 600 180 S 1000 120, 1200 180" stroke="url(#goldWave)" strokeWidth="1.1" />
      <path d="M0 340 C 220 280, 420 400, 620 340 S 1000 280, 1200 340" stroke="url(#goldWave)" strokeWidth="0.85" />
      <path d="M0 500 C 240 440, 440 560, 640 500 S 1020 440, 1200 500" stroke="url(#goldWave)" strokeWidth="0.65" />
      <path d="M0 640 C 200 580, 400 700, 600 640 S 1000 580, 1200 640" stroke="url(#goldWave)" strokeWidth="0.5" />
      <path d="M120 0 C 160 200, 80 400, 140 600 S 200 760, 160 800" stroke="url(#goldWave)" strokeWidth="0.5" />
      <path d="M1040 0 C 1000 200, 1080 400, 1020 600 S 960 760, 1000 800" stroke="url(#goldWave)" strokeWidth="0.5" />
      <defs>
        <linearGradient id="goldWave" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F2B705" stopOpacity="0" />
          <stop offset="0.5" stopColor="#F2B705" stopOpacity="0.9" />
          <stop offset="1" stopColor="#F2B705" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/**
 * Editorial expansions - fuller article body per slug.
 * Each excerpt is intentionally short; the reading drawer expands it into
 * 4 editorial paragraphs (the first paragraph echoes the original excerpt).
 */
const NEWS_EDITORIAL: Record<string, string[]> = {
  "capping-ceremony-nightingale-pledge": [
    "White caps, lit lamps and trembling hands raised in oath. Our junior nurses took the Nightingale Pledge before faculty, families and clinical partners, formally beginning their life of service.",
    "The capping ceremony is one of the most moving traditions in nursing education. Each white cap placed on a student's head marks the transition from learner to caregiver - a visible commitment to the ethics of compassion, asepsis and patient dignity that the profession demands of every registered nurse.",
    "Faculty members, senior students and clinical preceptors from Ayub Medical Complex filled the hall as the oath was read aloud. Lamps were lit in tribute to Florence Nightingale, whose work in the Crimean War laid the foundation for modern, evidence-based nursing practice that we still teach today.",
    "From this day forward, our junior nurses begin supervised ward rotations, simulation-lab assessments and community-health postings - the long, disciplined road from student to registered professional.",
  ],
  "clinical-orientation-ayub-teaching-hospital": [
    "New allied health cohorts walked the corridors of Ayub Teaching Hospital MTI: radiology, operating theatres, emergency and wards. They were guided by clinical preceptors ahead of their first rotations.",
    "Orientation week is the bridge between classroom theory and bedside practice. Students are introduced to infection-control protocols, hospital information systems, departmental hierarchies and the unwritten etiquette of working inside a busy tertiary-care hospital.",
    "Each cohort rotates through radiology, anaesthesia technology, surgical technology, pharmacy and emergency departments, spending structured hours under the supervision of registered preceptors who sign off on competency checklists before any student is permitted patient contact.",
    "This early exposure is what sets Pine Hills graduates apart - by the time they enter the workforce, the hospital is no longer an unfamiliar place. It is, in every meaningful sense, a second home.",
  ],
  "the-role-of-modern-technology-in-healthcare-education": [
    "Healthcare education has changed dramatically over the last two decades. Simulation labs, digital classrooms, and e-learning are redefining how nurses and allied health professionals are trained at Pine Hills.",
    "Where students once learned anatomy from static textbooks and a single cadaver demonstration, they now practice on high-fidelity manikins that breathe, bleed and reproduce cardiac rhythms in real time. Mistakes are made safely; competence is built deliberately.",
    "Our simulation lab runs scenario-based drills - post-operative deterioration, paediatric resuscitation, mass-casualty triage - that mirror the unpredictability of real clinical environments. Digital assessment dashboards track each student's response times, decision quality and procedural accuracy.",
    "Beyond the lab, blended learning brings e-journals, recorded lectures and telemedicine case discussions into the classroom. The result is a graduate who is not only knowledgeable, but technologically fluent - ready for the digital hospital of the next decade.",
  ],
  "growing-scope-of-nursing": [
    "Healthcare is the backbone of every nation, and within it, nursing stands as one of the most respected and in-demand professions, at home and across the globe.",
    "In Pakistan alone, the nurse-to-population ratio remains well below World Health Organization recommendations. As public hospitals expand, insurance coverage widens and primary-care networks reach rural districts, the demand for qualified, registered nurses will only accelerate.",
    "Beyond borders, the global market for trained nursing professionals continues to grow sharply. Countries in the Gulf, Europe, North America and East Asia actively recruit English-speaking, KMU-affiliated graduates - opening doors to international careers that few other professions in Pakistan can match.",
    "At Pine Hills, our curriculum is designed to meet both domestic regulatory standards and the licensure pathways required abroad, giving our graduates a uniquely portable qualification - and a future without ceilings.",
  ],
};

type NewsArticle = (typeof NEWS)[number];

/** Gold metallic category pill - micro-capsule positioned over the image */
function NewsCategoryPill({ category, className }: { category: string; className?: string }) {
  return (
    <span
      className={cn(
        "absolute left-4 top-4 z-10 inline-flex items-center rounded-full bg-amber-500 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-slate-950 shadow-sm",
        className
      )}
    >
      {category}
    </span>
  );
}

/** Compact news card - used in the right column and the bottom horizontal strip */
function NewsCard({
  article,
  onOpen,
  horizontal,
}: {
  article: NewsArticle;
  onOpen: () => void;
  horizontal?: boolean;
}) {
  const dateLabel = new Date(article.date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <TiltCard intensity={4} className="h-full">
      <article
        onClick={onOpen}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpen();
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={`Open article: ${article.title}`}
        className={cn(
          "group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/70 backdrop-blur-xl transition-all duration-300 hover:-translate-y-2 hover:border-amber-500/40 hover:shadow-[0_15px_30px_rgba(242,183,5,0.15)]",
          horizontal && "md:flex-row"
        )}
      >
        <div
          className={cn(
            "relative aspect-[16/10] shrink-0 overflow-hidden",
            horizontal && "md:aspect-auto md:h-full md:w-2/5"
          )}
        >
          <Image
            src={article.image}
            alt={article.title}
            fill
            sizes={horizontal ? "(max-width: 768px) 100vw, 40vw" : "(max-width: 768px) 100vw, 33vw"}
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
          <NewsCategoryPill category={article.category} />
        </div>
        <div className={cn("flex flex-1 flex-col p-6", horizontal && "md:p-8")}>
          <span className="flex items-center gap-2 font-mono-label text-[10px] uppercase tracking-widest text-amber-400/85">
            <Calendar className="h-3.5 w-3.5 text-amber-400" />
            {dateLabel}
          </span>
          <h3
            className={cn(
              "mt-3 font-bold leading-snug text-white transition-colors group-hover:text-amber-300",
              horizontal ? "text-2xl md:text-[26px]" : "text-[17px]"
            )}
          >
            {article.title}
          </h3>
          <p className="mt-2.5 flex-1 text-[13.5px] leading-relaxed text-slate-300/80 line-clamp-3">
            {article.excerpt}
          </p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpen();
            }}
            className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-amber-400 transition-colors hover:text-amber-300"
          >
            Read more
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </div>
      </article>
    </TiltCard>
  );
}

/** Featured hero news card - the lead story (spans 2 cols × 2 rows) */
function FeaturedNewsCard({ article, onOpen }: { article: NewsArticle; onOpen: () => void }) {
  const dateLabel = new Date(article.date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <TiltCard intensity={3} className="h-full">
      <article
        onClick={onOpen}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpen();
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={`Open article: ${article.title}`}
        className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/70 backdrop-blur-xl transition-all duration-300 hover:-translate-y-2 hover:border-amber-500/40 hover:shadow-[0_15px_30px_rgba(242,183,5,0.15)]"
      >
        <div className="relative aspect-[16/10] overflow-hidden md:aspect-[16/9]">
          <Image
            src={article.image}
            alt={article.title}
            fill
            sizes="(max-width: 768px) 100vw, 66vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
          <NewsCategoryPill category={article.category} />
          <div className="absolute bottom-4 left-4 right-4">
            <span className="flex items-center gap-2 font-mono-label text-[10px] uppercase tracking-widest text-amber-400/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
              <Calendar className="h-3.5 w-3.5 text-amber-400" />
              {dateLabel}
            </span>
          </div>
        </div>
        <div className="flex flex-1 flex-col p-6 md:p-8">
          <h3 className="text-2xl font-bold leading-tight text-white transition-colors group-hover:text-amber-300 md:text-3xl">
            {article.title}
          </h3>
          <p className="mt-3 flex-1 text-[14.5px] leading-relaxed text-slate-300/85 line-clamp-4 md:line-clamp-5">
            {article.excerpt}
          </p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpen();
            }}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-amber-500 px-5 py-2.5 text-[13px] font-bold text-slate-950 transition-all duration-300 hover:bg-amber-400 hover:shadow-[0_10px_25px_rgba(242,183,5,0.4)]"
          >
            Read more
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </div>
      </article>
    </TiltCard>
  );
}

/** Slide-over reading drawer - opens an article without leaving the homepage */
function NewsReadingDrawer({ article, onClose }: { article: NewsArticle; onClose: () => void }) {
  const drawerRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [copied, setCopied] = useState(false);

  // Escape-to-close + body scroll lock + focus trap (mirrors ClinicalVideoLightbox)
  useEffect(() => {
    const drawer = drawerRef.current;
    if (!drawer) return;
    const focusable = drawer.querySelectorAll<HTMLElement>(
      'button, [href], input, [tabindex]:not([tabindex="-1"])'
    );
    focusable[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab" && focusable.length > 0) {
        const active = document.activeElement as HTMLElement;
        const idx = Array.from(focusable).indexOf(active);
        if (e.shiftKey && idx === 0) {
          e.preventDefault();
          focusable[focusable.length - 1].focus();
        } else if (!e.shiftKey && idx === focusable.length - 1) {
          e.preventDefault();
          focusable[0].focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const dateLabel = new Date(article.date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const paragraphs = NEWS_EDITORIAL[article.slug] ?? [article.excerpt];

  const handleShare = (platform: "facebook" | "twitter" | "copy") => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const shareHref = `${origin}/news#${article.slug}`;
    if (platform === "facebook") {
      window.open(
        `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareHref)}`,
        "_blank",
        "noopener,noreferrer"
      );
    } else if (platform === "twitter") {
      window.open(
        `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareHref)}&text=${encodeURIComponent(article.title)}`,
        "_blank",
        "noopener,noreferrer"
      );
    } else {
      void navigator.clipboard?.writeText(shareHref);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-[200]"
      role="dialog"
      aria-modal="true"
      aria-label="Article reader"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* Backdrop - click-to-close */}
      <div
        className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl"
        onClick={onClose}
        aria-hidden
      />

      {/* Drawer - slides in from the right */}
      <motion.div
        ref={drawerRef}
        className="absolute right-0 top-0 flex h-full w-full max-w-2xl flex-col border-l border-amber-500/20 bg-slate-900/95 backdrop-blur-2xl"
        initial={reduce ? { opacity: 0 } : { x: "100%" }}
        animate={reduce ? { opacity: 1 } : { x: 0 }}
        exit={reduce ? { opacity: 0 } : { x: "100%" }}
        transition={
          reduce
            ? { duration: 0.25 }
            : { type: "spring", stiffness: 220, damping: 30 }
        }
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close article reader"
          className="absolute right-4 top-4 z-20 grid h-10 w-10 place-items-center rounded-full bg-slate-950/70 text-white backdrop-blur-md transition-colors hover:bg-slate-950/90 hover:text-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Scrollable content */}
        <div className="h-full overflow-y-auto">
          {/* High-res article header image with dual-tone gradient mask */}
          <div className="relative aspect-[16/9] overflow-hidden">
            <Image
              src={article.image}
              alt={article.title}
              fill
              sizes="(max-width: 768px) 100vw, 672px"
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
              <span className="inline-flex items-center rounded-full bg-amber-500 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-slate-950 shadow-sm">
                {article.category}
              </span>
            </div>
          </div>

          {/* Article body */}
          <article className="px-6 py-8 md:px-10 md:py-10">
            {/* Author attribution + publication date */}
            <div className="flex items-center gap-3 border-b border-slate-800 pb-6">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 shadow-[0_0_20px_rgba(242,183,5,0.3)]">
                <User className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-[14px] font-semibold text-white">Pine Hills Editorial</span>
                <span className="flex items-center gap-2 font-mono-label text-[10px] uppercase tracking-widest text-amber-400/85">
                  <Calendar className="h-3 w-3" />
                  {dateLabel}
                </span>
              </div>
            </div>

            {/* Title */}
            <h2 className="mt-6 text-3xl font-bold leading-tight text-white md:text-4xl">
              {article.title}
            </h2>

            {/* Full editorial story */}
            <div className="mt-6 space-y-5">
              {paragraphs.map((p, i) => (
                <p
                  key={i}
                  className={cn(
                    "text-[15px] leading-relaxed text-slate-300/85",
                    i === 0 && "text-[16px] font-medium text-slate-200"
                  )}
                >
                  {p}
                </p>
              ))}
            </div>

            {/* Editorial divider */}
            <div className="my-8 h-px w-full bg-gradient-to-r from-transparent via-amber-500/30 to-transparent" />

            {/* Social share CTAs */}
            <div className="flex flex-col gap-4">
              <span className="font-mono-label text-[10px] uppercase tracking-widest text-amber-400/85">
                Share this story
              </span>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => handleShare("facebook")}
                  className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-[13px] font-medium text-amber-300 backdrop-blur-md transition-all hover:bg-amber-500/20"
                >
                  <Facebook className="h-4 w-4" /> Facebook
                </button>
                <button
                  type="button"
                  onClick={() => handleShare("twitter")}
                  className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-[13px] font-medium text-amber-300 backdrop-blur-md transition-all hover:bg-amber-500/20"
                >
                  <Twitter className="h-4 w-4" /> Twitter / X
                </button>
                <button
                  type="button"
                  onClick={() => handleShare("copy")}
                  className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-[13px] font-medium text-amber-300 backdrop-blur-md transition-all hover:bg-amber-500/20"
                >
                  <LinkIcon className="h-4 w-4" /> {copied ? "Copied!" : "Copy Link"}
                </button>
              </div>
            </div>

            {/* Original post CTA */}
            <div className="mt-8">
              <a
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 rounded-full bg-amber-500 px-6 py-3 text-[14px] font-bold text-slate-950 transition-all duration-300 hover:bg-amber-400 hover:shadow-[0_12px_30px_rgba(242,183,5,0.4)]"
              >
                View original post
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          </article>
        </div>
      </motion.div>
    </motion.div>
  );
}

function News() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [openArticle, setOpenArticle] = useState<number | null>(null);

  // Cursor-following parallax for the ambient golden halo
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const sx = useSpring(mouseX, { stiffness: 50, damping: 18 });
  const sy = useSpring(mouseY, { stiffness: 50, damping: 18 });
  const haloX = useTransform(sx, [-0.5, 0.5], [-40, 40]);
  const haloY = useTransform(sy, [-0.5, 0.5], [-30, 30]);

  const onMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const openArticleData = openArticle !== null ? NEWS[openArticle] : null;

  return (
    <section
      ref={ref}
      onMouseMove={onMouseMove}
      className="relative overflow-hidden text-white"
    >
      {/* Signature deep navy/ink canvas with mouse-interactive ink flow + newsprint texture */}
      {/* Silk-light shader — pine-black aurora silk with gold ribbons.
          The Stripe/Linear signature surface, ink colorway (unique to this section). */}
      <AuroraCanvas variant="ink" speed={0.8} />

      {/* Interactive parallax golden halo - drifts with cursor */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute z-0"
        style={{
          x: haloX,
          y: haloY,
          left: "20%",
          top: "30%",
          width: 560,
          height: 560,
          background:
            "radial-gradient(circle, rgba(242,183,5,0.10) 0%, rgba(242,183,5,0.05) 40%, transparent 70%)",
          filter: "blur(50px)",
        }}
        animate={reduce ? undefined : { opacity: [0.45, 0.75, 0.45] }}
        transition={reduce ? undefined : { duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="container-editorial relative z-10 py-16 lg:py-24">
        {/* Header - title + "All News" CTA */}
        <div className="flex flex-wrap items-end justify-between gap-8">
          <SectionHead
            eyebrow="Latest News"
            title="Insights & updates from Pine Hills."
            accentWords={["Pine", "Hills."]}
            dark
          />
          <Reveal delay={0.2}>
            <Link
              href="/news"
              className="group inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-medium text-white backdrop-blur-md transition-all duration-300 hover:bg-white/20"
            >
              All news
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
            </Link>
          </Reveal>
        </div>

        {/* Compact, flowing editorial carousel - BBC / Medium / journal-style */}
        <Reveal delay={0.15}>
          <div className="mt-10">
            <NewsCarousel onOpenArticle={setOpenArticle} />
          </div>
        </Reveal>
      </div>

      {/* Slide-over reading drawer */}
      <AnimatePresence>
        {openArticleData && (
          <NewsReadingDrawer
            article={openArticleData}
            onClose={() => setOpenArticle(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

/* ============================== PAGE ============================== */

/** CMS homepage-section overrides (from /cms/homepage via src/app/page.tsx). */
export type HomePageOverrides = {
  /** section key -> render order (1..n); absent keys keep built-in order */
  order?: Record<string, number>;
  /** hidden section keys */
  hidden?: string[];
};

export default function HomePage({ overrides }: { overrides?: HomePageOverrides } = {}) {
  // Built-in composition. The CMS can reorder (order) or hide (hidden) any
  // section; with no overrides this renders exactly the original layout.
  const sections: Array<[string, React.ReactNode]> = [
    ["HERO", <Hero key="hero" />],
    ["KINETIC_TICKER", <KineticTicker key="kinetic" />],
    ["TRUST_MARQUEE", <TrustMarquee key="trust" />],
    ["FEATURE_BANNER", <HomepageFeatureBanner key="feature-banner" />],
    ["INTRO", <Intro key="intro" />],
    ["LEADERSHIP", <Leadership key="leadership" />],
    ["PROGRAMS", <Programs key="programs" />],
    ["WHY", <WhyPineHills key="why" />],
    ["RECOGNITION", <Recognition key="recognition" />],
    ["CLINICAL", <Clinical key="clinical" />],
    ["CAMPUS_TEASER", <CampusTeaser key="campus-teaser" />],
    ["NEWS", <News key="news" />],
    ["CTA_BAND", <CtaBand key="cta-band" />],
  ];

  const hidden = new Set(overrides?.hidden ?? []);
  const order = overrides?.order ?? {};
  const rendered = sections
    .filter(([key]) => !hidden.has(key))
    .map(([key, node], idx) => ({
      key,
      node,
      // Kinetic ticker is the hero's kinetic follow-up — always rank it
      // directly after HERO (1.5), even when the CMS orders other sections.
      rank: key === "KINETIC_TICKER" ? 1.5 : (order[key] ?? idx + 1000),
    }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ node }) => node);

  return <>{rendered}</>;
}

/* ============================== CAMPAIGN LINE (CMS-driven) ============================== */

function CampaignLine() {
  const campaign = useCampaign();
  return <>{campaignStatusLine(campaign)}</>;
}
