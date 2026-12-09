"use client";

import { useEffect, useState } from "react";
import { MINISTRY_IMAGES } from "@/data/social-media";
import { cn } from "@/lib/utils";

/**
 * Book cover renderer for the one image source in this codebase that
 * is genuinely arbitrary: an Admin Portal upload (`/uploads/books/...`
 * or a `data:` URI fallback) or a staff-pasted external URL. Unlike
 * `MinistryImage`, this deliberately skips `next/image` — its Vercel
 * image optimizer requires every remote host to be allow-listed in
 * `next.config.ts`'s `remotePatterns` (wrong fit for admin-entered
 * URLs) and doesn't render `data:` URIs at all. A plain `<img>` with
 * the same load-failure fallback handles all three sources uniformly.
 */
export function BookCoverImage({
  src,
  alt,
  fill = false,
  className,
}: {
  src: string;
  alt: string;
  /** Matches `next/image`'s `fill` convention: absolutely positions the
   *  image to cover its (already `relative`, sized) parent. */
  fill?: boolean;
  className?: string;
}) {
  // A falsy/empty `src` (an older record saved before a cover image
  // was required, or a field blanked out some other way) must never
  // reach the <img> tag below: the browser resolves `src=""` against
  // the current page URL and requests *that* as an image, which CSP's
  // img-src then (correctly) blocks. `hasErrored` resets whenever the
  // `src` prop itself changes, so a fresh (valid) src on an already-
  // mounted instance gets a real chance instead of being stuck on a
  // previous src's fallback.
  const [hasErrored, setHasErrored] = useState(false);
  useEffect(() => setHasErrored(false), [src]);
  const effectiveSrc = !src || hasErrored ? MINISTRY_IMAGES.localFallback : src;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={effectiveSrc}
      alt={alt}
      loading="lazy"
      className={cn(fill && "absolute inset-0 h-full w-full", className)}
      onError={() => setHasErrored(true)}
    />
  );
}
