"use client";

import { useEffect, useState } from "react";
import { getYoutubeMaxResThumbnailUrl, getYoutubeThumbnailUrl } from "@/lib/youtube";
import { cn } from "@/lib/utils";

/**
 * YouTube serves a 120x90 grey placeholder (not a 404) for videos that
 * never got a `maxresdefault` generated, so a plain `onError` handler
 * can't detect it — this checks the loaded image's own width too, and
 * drops to the guaranteed-to-exist `hqdefault` either way.
 */
export function YoutubeThumbnail({
  videoId,
  alt,
  fill = false,
  className,
}: {
  videoId: string;
  alt: string;
  fill?: boolean;
  className?: string;
}) {
  const [useMaxRes, setUseMaxRes] = useState(true);
  useEffect(() => setUseMaxRes(true), [videoId]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={useMaxRes ? getYoutubeMaxResThumbnailUrl(videoId) : getYoutubeThumbnailUrl(videoId)}
      alt={alt}
      loading="lazy"
      className={cn(fill && "absolute inset-0 h-full w-full", className)}
      onError={() => setUseMaxRes(false)}
      onLoad={(event) => {
        if (useMaxRes && event.currentTarget.naturalWidth < 121) setUseMaxRes(false);
      }}
    />
  );
}
