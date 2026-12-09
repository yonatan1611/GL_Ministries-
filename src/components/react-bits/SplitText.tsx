"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";

/** Same lg (1024px) cutoff used across this mobile pass. Defaults
 *  `false` so desktop's first paint never flashes the plain-text
 *  fallback. */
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

export interface SplitTextProps {
  text: string;
  /** Always "words" for Amharic/Ethiopic text — see BlurText. */
  animateBy?: "words" | "letters";
  className?: string;
  as?: "span" | "h1" | "h2" | "h3" | "p";
  delay?: number;
}

/**
 * React Bits-style `SplitText`: word-by-word (or letter-by-letter) rise +
 * fade, triggered once when the heading scrolls into view — used for
 * section headlines further down each page, as opposed to `BlurText`'s
 * above-the-fold, animate-on-mount hero treatment.
 */
export function SplitText({ text, animateBy = "words", className, as = "span", delay = 40 }: SplitTextProps) {
  const prefersReducedMotion = useReducedMotion();
  const isMobile = useIsMobileViewport();
  const Tag = motion[as];

  const units = useMemo(
    () => (animateBy === "words" ? text.split(/(\s+)/) : Array.from(text)),
    [text, animateBy]
  );

  // Below lg, a scroll-triggered word-by-word stagger just reads as a
  // blank heading while scrolling fast — same plain-text fallback as
  // reduced-motion.
  if (prefersReducedMotion || isMobile) {
    return <Tag className={className}>{text}</Tag>;
  }

  const variants: Variants = {
    hidden: { opacity: 0, y: 18 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <Tag className={className} aria-label={text}>
      {units.map((unit, index) => (
        <motion.span
          key={`${unit}-${index}`}
          aria-hidden="true"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.6 }}
          variants={variants}
          transition={{ duration: 0.45, delay: (index * delay) / 1000, ease: "easeOut" }}
          style={{ display: "inline-block", whiteSpace: unit.trim() === "" ? "pre" : "normal" }}
        >
          {unit}
        </motion.span>
      ))}
    </Tag>
  );
}
