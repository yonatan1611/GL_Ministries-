import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type BadgeTone = "gold" | "navy" | "ivory" | "live";

const TONE_CLASSES: Record<BadgeTone, string> = {
  gold: "bg-gold-500/15 text-gold-700",
  navy: "bg-navy-900/8 text-navy-800",
  ivory: "bg-white/15 text-ivory-50",
  live: "bg-red-600/10 text-red-600",
};

/** Subtle pill used for categories, tags, and the "Live" status chip. */
export function Badge({
  tone = "navy",
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide",
        TONE_CLASSES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
