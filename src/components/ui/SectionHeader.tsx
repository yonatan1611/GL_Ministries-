import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  lead?: string;
  /** `light` (default) for ivory/white sections; `dark` for navy sections. */
  tone?: "light" | "dark";
  align?: "center" | "left";
  className?: string;
}

/**
 * The only way a section heading renders on the site: a small gold/navy
 * eyebrow label, a Playfair Display title, and an optional lead
 * paragraph. Replaces every bespoke heading + "◆" divider pattern.
 */
export function SectionHeader({
  eyebrow,
  title,
  lead,
  tone = "light",
  align = "center",
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" ? "mx-auto text-center" : "text-left",
        className
      )}
    >
      {eyebrow && (
        <p
          className={cn(
            "text-eyebrow mb-3 font-semibold uppercase",
            tone === "dark" ? "text-gold-400" : "text-navy-600"
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={cn(
          "text-balance font-display text-[26px] font-bold leading-[1.15] sm:text-4xl md:text-[44px]",
          tone === "dark" ? "text-white" : "text-navy-900"
        )}
      >
        {title}
      </h2>
      {lead && (
        <p
          className={cn(
            "mx-auto mt-4 max-w-prose text-base leading-[1.7] sm:text-lg",
            align === "left" && "mx-0",
            tone === "dark" ? "text-ink-200" : "text-ink-600"
          )}
        >
          {lead}
        </p>
      )}
    </div>
  );
}
