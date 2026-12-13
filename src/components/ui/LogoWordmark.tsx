import { cn } from "@/lib/utils";

/**
 * The "GOSPEL LIGHT" wordmark as inline SVG rather than styled HTML
 * text — crisp at any size, no layout shift while the Cinzel face
 * loads. Kept to the one remaining use of Cinzel on the site.
 */
export function LogoWordmark({
  label,
  tone = "light",
  className,
}: {
  label: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 260 24"
      className={cn("h-4 w-auto overflow-visible sm:h-[18px]", className)}
      role="img"
      aria-label={label}
    >
      <text
        x="0"
        y="17"
        className={cn("font-crest text-[17px] font-bold", tone === "dark" ? "fill-ivory-50" : "fill-navy-900")}
        style={{ letterSpacing: "0.15em" }}
      >
        {label}
      </text>
    </svg>
  );
}
