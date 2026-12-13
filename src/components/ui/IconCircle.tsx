import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The one way an icon renders on the site: a lucide icon (strokeWidth
 * 1.5) inside a 44px soft circle, gold-on-navy or navy-on-light.
 */
export function IconCircle({
  icon: Icon,
  tone = "light",
  className,
}: {
  icon: LucideIcon;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
        tone === "dark" ? "bg-gold-500/15 text-gold-400" : "bg-navy-900/8 text-navy-700",
        className
      )}
    >
      <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
    </span>
  );
}
