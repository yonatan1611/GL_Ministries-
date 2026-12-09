"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

/** True below the `lg` breakpoint (1024px) — the same cutoff this
 *  whole mobile-optimization pass uses everywhere else for
 *  "don't touch desktop." Defaults to `false` so a desktop SSR/first
 *  paint never flashes the mobile-clamped values. */
function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 1023px)");
    setIsMobile(query.matches);
    const onChange = (event: MediaQueryListEvent) => setIsMobile(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return isMobile;
}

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
 * React Bits-style `AnimatedContent`: a generic scroll-triggered
 * glide-and-fade wrapper for sections, cards, and form containers.
 * Also covers the "FadeContent" use-case (pass `distance={0}`).
 */
export function AnimatedContent({
  children,
  distance = 20,
  direction = "vertical",
  duration = 0.6,
  delay = 0,
  className,
  threshold = 0.2,
}: AnimatedContentProps) {
  const prefersReducedMotion = useReducedMotion();
  const isMobile = useIsMobileViewport();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  // Below lg: a smaller glide, a shorter fade, and a lower visibility
  // threshold — large offsets/long durations left big empty gaps on a
  // short mobile viewport while content was still animating in.
  const effectiveDistance = isMobile ? Math.min(distance, 16) : distance;
  const effectiveDuration = isMobile ? Math.min(duration, 0.4) : duration;
  const effectiveThreshold = isMobile ? Math.min(threshold, 0.1) : threshold;

  const offset = direction === "vertical" ? { y: effectiveDistance } : { x: effectiveDistance };

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: effectiveThreshold }}
      transition={{ duration: effectiveDuration, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
