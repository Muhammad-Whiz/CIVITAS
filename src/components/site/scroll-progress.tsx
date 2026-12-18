"use client";

import { motion, useScroll, useSpring } from "framer-motion";

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.001 });

  return (
    <motion.div
      aria-hidden
      data-scroll-progress
      className="fixed top-0 left-0 right-0 h-[3px] z-[90] origin-left bg-gold"
      style={{ scaleX }}
    />
  );
}
