"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

export interface AnimatedContentProps {
  children: ReactNode;
  /** Pixels traveled during the entrance. */
  distance?: number;
  direction?: "vertical" | "horizontal";
  duration?: number;
  /** Stagger delay in seconds, for siblings rendered with increasing
   *  `delay` props (e.g. a card grid). */
  delay?: number;
  className?: string;
  /** Fraction of the element that must be visible before it animates. */
  threshold?: number;
}

/**
 * The site's one motion language: fade + 12px rise, 400ms ease-out,
 * triggered once per element at 15% visibility. Every section and
 * card entrance uses this same wrapper — for a staggered list, pass
 * `delay={index * 0.06}` (60ms per item) from the caller. Content is
 * never hidden behind a positive `initial` offset large enough to
 * leave a section blank while scrolling — 12px is deliberately small.
 */
export function AnimatedContent({
  children,
  distance = 12,
  direction = "vertical",
  duration = 0.4,
  delay = 0,
  className,
  threshold = 0.15,
}: AnimatedContentProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const offset = direction === "vertical" ? { y: distance } : { x: distance };

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: threshold }}
      transition={{ duration, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
