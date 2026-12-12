"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { PlayCircle } from "lucide-react";
import { getDictionary } from "@/data/i18n";
import { HERO_MONTAGE_CLIPS, MINISTRY_VIDEO_IDS } from "@/data/social-media";
import { getYoutubeAutoplayEmbedUrl, getYoutubeBackgroundEmbedUrl } from "@/lib/youtube";
import { cn, type Locale } from "@/lib/utils";
import { VideoModal } from "@/components/ui/VideoModal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { HeroBottomInfoStrip } from "@/components/layout/HeroBottomInfoStrip";

/** The "Watch Latest" modal uses the current newest upload from the Gospel Light Church, DC YouTube channel. */

/** Full-bleed ambient YouTube loop — the automatic fallback only when
 *  the self-hosted `<video>` fails to load, never on first paint. */
const YOUTUBE_BACKGROUND_URL = `${getYoutubeBackgroundEmbedUrl(MINISTRY_VIDEO_IDS.worshipChoir, [
  MINISTRY_VIDEO_IDS.worshipChoir,
  MINISTRY_VIDEO_IDS.crusadeRevival,
  MINISTRY_VIDEO_IDS.pastoralTime,
])}&iv_load_policy=3&enablejsapi=1&vq=hd1080`;

/** Local, true-HD (1280x720 `maxresdefault`) hero photos (see
 *  `public/images/hero/`) used by the Ken Burns crossfade base layer —
 *  always present, always instant, and never a blurry 480x360
 *  `hqdefault` thumbnail. */
const KEN_BURNS_SLIDES = [
  "/images/hero/hero-hd-1.jpg",
  "/images/hero/hero-hd-2.jpg",
  "/images/hero/hero-hd-3.jpg",
  "/images/hero/hero-hd-4.jpg",
];
const HERO_VIDEO_POSTER = "/images/hero/hero-montage-poster.jpg";
const KEN_BURNS_INTERVAL_MS = 6000;

/** Parses the `HERO_MONTAGE_CLIPS` `HH:MM:SS` timestamps into seconds,
 *  for the "now showing" pill's deep link into the exact source clip. */
function timestampToSeconds(timestamp: string): number {
  return timestamp.split(":").reduce((total, part) => total * 60 + Number(part), 0);
}

/** Where each of the 5 crossfaded clips is "in focus" in
 *  `hero-montage.mp4` — the midpoint of each 1s crossfade, matching
 *  how `scripts/build-hero-montage.sh` stitches 5×5s clips with 1s
 *  overlaps (4s solo + 1s transition, repeated). Drives both the
 *  "now showing" caption pill and its chapter-boundary tracking. */
const HERO_CHAPTER_BOUNDARIES = [0, 4.5, 8.5, 12.5, 16.5];

/** Narrowed shape of the non-standard `navigator.connection` Network
 *  Information API (Chromium only) — used only to skip the self-hosted
 *  video on data-saver / very slow connections. */
interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: "slow-2g" | "2g" | "3g" | "4g";
}

/**
 * Cinema-grade Media Hero: a local Ken Burns photo crossfade under a
 * self-hosted, muted 5-clip montage (`hero-montage.mp4` — see
 * `scripts/build-hero-montage.sh`, desktop/md+ only — see `allowVideo`
 * below), with an automatic ambient-YouTube fallback if the local clip
 * ever fails to load.
 *
 * Desktop (md+): one centered welcome — a quiet pill, a dignified
 * headline, a short subtitle, two calm buttons (Prayer Requests /
 * Donate Now), and one quiet watch link — unchanged from before.
 *
 * Mobile (below md): deliberately lighter, so the video/slides stay
 * mostly uncovered — content is bottom-aligned behind a gradient
 * (not a full overlay) over just the bottom ~60%, with a plain text
 * eyebrow (no pill), a shorter/smaller headline, no subtitle, and one
 * row of two compact buttons ("Watch Live"/"Watch Latest" + "Plan a
 * Visit") replacing the Prayer/Donate pair, which already live in the
 * fixed bottom nav on mobile.
 */
export function HeroSection({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const [isWatchOpen, setIsWatchOpen] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  // Defaults closed (not open-then-closed) so the <video> below never
  // even mounts — and therefore never requests hero-montage.mp4 — on
  // a device the matchMedia check hasn't cleared yet.
  const [allowVideo, setAllowVideo] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [showYoutubeFallback, setShowYoutubeFallback] = useState(false);
  const [chapterIndex, setChapterIndex] = useState(0);
  const [openClipEmbedUrl, setOpenClipEmbedUrl] = useState<string | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [isLoadingLatest, setIsLoadingLatest] = useState(false);
  const [latestDcVideoId, setLatestDcVideoId] = useState(MINISTRY_VIDEO_IDS.dcHeIsWorthy);
  const videoRef = useRef<HTMLVideoElement>(null);
  const activeClip = HERO_MONTAGE_CLIPS[chapterIndex];

  // Drives the mobile hero's primary button label ("Watch Live" vs
  // "Watch Latest") — same check the Sermons page's Live tab polls.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/youtube/live")
      .then((response) => response.json())
      .then((result) => {
        if (!cancelled && result?.success) setIsLive(Boolean(result.data?.isLiveNow));
      })
      .catch(() => {
        // Label just falls back to "Watch Latest" — not worth surfacing.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleWatchLatest() {
    if (isLoadingLatest) return;
    setIsLoadingLatest(true);
    try {
      const response = await fetch("/api/youtube/latest?channel=DC", { cache: "no-store" });
      const result = await response.json();
      const video = result?.success ? result.data?.video : null;
      if (video?.channelSource === "DC" && video.videoId) {
        setLatestDcVideoId(video.videoId);
      }
    } catch {
      // Keep the known DC video as a fallback if YouTube is unavailable.
    } finally {
      setIsLoadingLatest(false);
      setIsWatchOpen(true);
    }
  }

  // Advance the Ken Burns photo crossfade every 6s.
  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((current) => (current + 1) % KEN_BURNS_SLIDES.length);
    }, KEN_BURNS_INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);

  // The self-hosted montage (2.5MB) is a desktop-only background: the
  // Ken Burns photo crossfade alone carries mobile, both to keep
  // mobile's first load light and because autoplaying video rarely
  // adds anything on a phone-sized hero anyway. Gated on viewport
  // width (matches the `md` breakpoint used everywhere else for
  // "desktop-only"), data-saver / slow connections, and
  // `prefers-reduced-motion` (no autoplay at all under reduced motion
  // — the static poster frame and Ken Burns crossfade, itself disabled
  // under reduced motion in globals.css, are what's left).
  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
    const prefersLessData =
      connection?.saveData || connection?.effectiveType === "2g" || connection?.effectiveType === "slow-2g";
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isDesktopWidth = window.matchMedia("(min-width: 768px)").matches;
    if (isDesktopWidth && !prefersLessData && !prefersReducedMotion) {
      setAllowVideo(true);
    }
    setMounted(true);
  }, []);

  // Fade the local <video> in immediately once mounted (not gated behind
  // a `canplaythrough` event, which may never fire for a cached/short
  // clip) and force playback. React's hydration does not reliably sync
  // the live `muted` DOM property from the server-rendered `muted`
  // attribute, so the browser's "autoplay requires muted" policy can
  // silently reject `.play()` even though `muted` is in the JSX —
  // setting `.muted = true` imperatively first is what actually makes
  // autoplay work.
  useEffect(() => {
    const videoEl = videoRef.current;
    if (allowVideo && !videoFailed && videoEl) {
      videoEl.muted = true;
      const playPromise = videoEl.play();
      if (playPromise) {
        playPromise.catch(() => {
          // Autoplay was blocked outright (rare once `.muted` is forced,
          // but can still happen) — fall back to the ambient YouTube
          // stream rather than leaving the poster frame on screen.
          setShowYoutubeFallback(true);
        });
      }
    }
  }, [allowVideo, videoFailed]);

  // Track which of the 4 montage clips is currently "in focus" for the
  // ambient "now showing" pill — only setting state when crossing a
  // chapter boundary (not on every `timeupdate` tick) so this stays
  // cheap.
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    function handleTimeUpdate() {
      const time = videoEl!.currentTime;
      const next = Math.max(
        0,
        HERO_CHAPTER_BOUNDARIES.findLastIndex((boundary) => time >= boundary)
      );
      setChapterIndex((current) => (current === next ? current : next));
    }
    videoEl.addEventListener("timeupdate", handleTimeUpdate);
    return () => videoEl.removeEventListener("timeupdate", handleTimeUpdate);
  }, []);

  // Once the self-hosted video is actually up and playing, it should
  // fully replace the Ken Burns photo crossfade underneath — not sit
  // blended on top of it.
  const videoActive = allowVideo && !videoFailed && mounted;

  const [headlineBefore, headlineAfter] = dict.hero.headline.split(dict.hero.headlineEmphasis);

  return (
    <section className="relative flex h-dvh flex-col bg-navy-950 text-white">
      {/* Media + content wrapper fills whatever space is left after
          `HeroBottomInfoStrip` below it (via `flex-1` on an `h-dvh`
          flex column) — together they always cover the full viewport
          exactly, with no gap of body background peeking past the
          bottom edge on first load, regardless of window height.
          Deliberately `h-dvh` (a definite height) rather than
          `min-h-dvh`: a flex container sized only by `min-height`
          never counts as having a definite size, so flex-1's resolved
          height here wouldn't count as definite either — and then the
          content block's `h-full` below silently resolves to its own
          content height instead of filling this wrapper, collapsing
          the bottom-aligned hero copy up to the top of the section. */}
      <div className="relative flex-1 overflow-hidden">
      <div className="absolute inset-0">
        {/* Layer 1: instant local Ken Burns photo crossfade — fades
            fully out once the self-hosted video takes over, instead of
            staying blended underneath it. */}
        <div
          className={cn(
            "absolute inset-0 opacity-70 transition-opacity duration-1000",
            videoActive ? "opacity-0" : "opacity-70"
          )}
        >
          {KEN_BURNS_SLIDES.map((src, index) => (
            <div
              key={src}
              aria-hidden="true"
              className={cn(
                "absolute inset-0 transition-opacity duration-[1500ms]",
                index === slideIndex ? "opacity-100" : "opacity-0"
              )}
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="100vw"
                priority={index === 0}
                className="animate-hero-ken-burns object-cover"
              />
            </div>
          ))}
        </div>

        {/* Layer 2: self-hosted cinematic montage — 4 real Gospel Light
            worship/teaching clips crossfaded together (see
            `scripts/build-hero-montage.sh`), shown at full opacity and
            true color — only a neutral black scrim (below) sits over
            it for text legibility, not a color-washing overlay. */}
        {allowVideo && !videoFailed && (
          <video
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            preload="none"
            poster={HERO_VIDEO_POSTER}
            onError={() => {
              setVideoFailed(true);
              setShowYoutubeFallback(true);
            }}
            className={cn(
              "absolute inset-0 h-full w-full object-cover opacity-100 transition-opacity duration-1000",
              mounted ? "opacity-100" : "opacity-0"
            )}
          >
            <source src="/videos/hero-montage.mp4" type="video/mp4" />
          </video>
        )}

        {/* Layer 2b: full-bleed ambient YouTube stream — only when the
            local clip fails to load. Cropped to a true "object-fit:
            cover" via the oversized width/min-height trick below,
            hiding YouTube's own letterboxing at any viewport size. */}
        {showYoutubeFallback && (
          <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
            <iframe
              src={YOUTUBE_BACKGROUND_URL}
              title={dict.hero.watchModalTitle}
              tabIndex={-1}
              allow="autoplay; encrypted-media"
              className="pointer-events-none absolute left-1/2 top-1/2 w-[177.77vh] min-w-full min-h-[56.25vw] -translate-x-1/2 -translate-y-1/2 opacity-70"
            />
          </div>
        )}

        {/* One bottom-up navy scrim at every breakpoint — content sits
            bottom-left everywhere now, so only the lower portion of
            the video/slides ever needs legibility help. */}
        <div className="absolute inset-x-0 bottom-0 h-[75%] bg-gradient-to-t from-navy-950 via-navy-950/60 to-transparent" />
        {/* A second, top-anchored scrim just for the fixed header
            riding over this hero — guarantees its white nav text stays
            readable no matter how bright the Ken Burns photo/video
            frame underneath it happens to be. */}
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-navy-950/70 to-transparent" />
        <div className="absolute inset-0 bg-navy-950/15" />

        {/* Whisper-quiet "now showing" chapter pill — clicking it opens
            the exact source YouTube video for the clip currently in
            focus, starting at that moment. */}
        {videoActive && activeClip && (
          <button
            type="button"
            onClick={() =>
              setOpenClipEmbedUrl(
                getYoutubeAutoplayEmbedUrl(activeClip.youtubeId, timestampToSeconds(activeClip.startTime))
              )
            }
            className="absolute bottom-4 right-4 z-10 hidden rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-ink-300/80 backdrop-blur-sm transition hover:bg-white/10 hover:text-white md:block"
          >
            {activeClip.label}
          </button>
        )}
      </div>

      {/* Content sits bottom-left at every breakpoint. */}
      <div className="relative z-10 mx-auto flex h-full max-w-4xl flex-col items-start justify-end px-5 pb-10 text-left sm:px-8 md:pb-16">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <span className="text-eyebrow font-semibold text-white/80">{dict.hero.badgeMobile}</span>
          {isLive && (
            <Badge tone="live" className="bg-red-600 text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-white" aria-hidden="true" />
              {dict.mobileNav.liveBadge}
            </Badge>
          )}
        </div>

        <h1 className="mb-5 text-balance font-display text-[32px] font-bold leading-[1.1] text-white sm:text-5xl md:text-[60px]">
          {headlineBefore}
          <em className="italic text-gold-400">{dict.hero.headlineEmphasis}</em>
          {headlineAfter}
        </h1>

        <p className="mb-8 hidden max-w-xl text-base leading-relaxed text-ink-200/90 md:block md:text-lg">
          {dict.hero.subtitle}
        </p>

        <div className="flex flex-wrap gap-3">
          <Button variant="primary" size="lg" onClick={handleWatchLatest} disabled={isLoadingLatest}>
            <PlayCircle className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            {isLive ? dict.hero.ctaWatchLiveShort : dict.hero.ctaWatchLatestShort}
          </Button>
          <Button as={Link} href={`/${locale}#visit-dc`} variant="secondary" size="lg">
            {dict.hero.ctaPlanVisitShort}
          </Button>
        </div>
      </div>
      </div>

      <HeroBottomInfoStrip locale={locale} />

      <VideoModal
        isOpen={isWatchOpen}
        onClose={() => setIsWatchOpen(false)}
        title={dict.hero.watchModalTitle}
        closeLabel={dict.hero.closeVideoAria}
        embedUrl={getYoutubeAutoplayEmbedUrl(latestDcVideoId)}
      />

      <VideoModal
        isOpen={openClipEmbedUrl !== null}
        onClose={() => setOpenClipEmbedUrl(null)}
        title={activeClip?.label ?? dict.hero.watchModalTitle}
        closeLabel={dict.hero.closeVideoAria}
        embedUrl={openClipEmbedUrl ?? ""}
      />
    </section>
  );
}
