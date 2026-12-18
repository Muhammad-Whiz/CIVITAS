"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useEffect, useRef, useState, type ReactNode } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

/* Native IntersectionObserver-based reveal - minimal, slow fade-in. */
function useNativeInView<T extends Element>(options?: IntersectionObserverInit) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    const io = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) {
        setInView(true);
        io.disconnect();
      }
    }, options);
    io.observe(el);
    return () => io.disconnect();
  }, [inView]);

  return { ref, inView };
}

export function SchoolReveal({
  children,
  delay = 0,
  y = 16,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const { ref, inView } = useNativeInView<HTMLDivElement>({ rootMargin: "-5% 0px -5% 0px" });
  const reduce = useReducedMotion();

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      animate={inView || reduce ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

export const schoolStaggerParent = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

export const schoolStaggerChild = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

export function SchoolStaggerGroup({ children, className }: { children: ReactNode; className?: string }) {
  const { ref, inView } = useNativeInView<HTMLDivElement>({ rootMargin: "-5% 0px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      variants={schoolStaggerParent}
      initial="hidden"
      animate={inView ? "show" : "hidden"}
    >
      {children}
    </motion.div>
  );
}

export function SchoolStaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={schoolStaggerChild}>
      {children}
    </motion.div>
  );
}

/* Simple word fade-in for serif headlines. */
export function SchoolWordsReveal({
  text,
  className,
  accentWords = [],
  accentClassName = "text-[var(--school-gold)]",
  delay = 0,
}: {
  text: string;
  className?: string;
  accentWords?: string[];
  accentClassName?: string;
  delay?: number;
}) {
  const { ref, inView } = useNativeInView<HTMLSpanElement>();
  const reduce = useReducedMotion();
  const words = text.split(" ");
  return (
    <motion.span
      ref={ref}
      className={cn("inline", className)}
      initial={reduce ? false : "hidden"}
      animate={inView || reduce ? "show" : "hidden"}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: delay } } }}
      aria-label={text}
    >
      {words.map((word, i) => {
        const clean = word.replace(/[^a-zA-Z]/g, "").toLowerCase();
        const isAccent = accentWords.some((a) =>
          clean.includes(a.replace(/[^a-zA-Z]/g, "").toLowerCase())
        );
        return (
          <span key={i} className="inline-block overflow-hidden pb-[0.1em] -mb-[0.1em] align-bottom">
            <motion.span
              className={cn("inline-block", isAccent && accentClassName)}
              variants={{
                hidden: { y: "100%" },
                show: { y: "0%", transition: { duration: 0.7, ease: EASE } },
              }}
            >
              {word}
              {i < words.length - 1 ? " " : ""}
            </motion.span>
          </span>
        );
      })}
    </motion.span>
  );
}
