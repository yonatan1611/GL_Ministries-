import { cn } from "@/lib/utils";

/**
 * The site's signature light motif: a soft gold radial glow plus a
 * faint grain texture, for navy sections. Used on at most three
 * sections — it's a signature, not a wallpaper. Render as the first
 * child of a `relative` navy section; it's absolutely positioned and
 * ignores pointer events.
 */
export function LightGlow({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      <div className="absolute inset-0 bg-light-glow" />
      <svg className="absolute inset-0 h-full w-full opacity-[0.03]" aria-hidden="true">
        <filter id="glm-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.9 0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#glm-grain)" />
      </svg>
    </div>
  );
}
