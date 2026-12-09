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
import { HeroBottomInfoStrip } from "@/components/layout/HeroBottomInfoStrip";
import { usePrayerModal } from "@/components/providers/AppProviders";
import { BlurText } from "@/components/react-bits/BlurText";
import { Magnet } from "@/components/react-bits/Magnet";

/** The "Watch Latest Washington, D.C. Service" modal leads with
 *  Gospel Light Church, DC's live service broadcasts, then the
 *  Ethiopia HQ worship video, via YouTube's `playlist` param — so the
 *  modal still surfaces both channels without a second button. */
const WATCH_PLAYLIST_IDS = [
  MINISTRY_VIDEO_IDS.dcHeIsWorthy,
  MINISTRY_VIDEO_IDS.dcSeasonLordLookedUpon,
  MINISTRY_VIDEO_IDS.dcGiveMeThisLivingWater,
  MINISTRY_VIDEO_IDS.worshipChoir,
];
const WATCH_EMBED_URL = `${getYoutubeAutoplayEmbedUrl(MINISTRY_VIDEO_IDS.dcHeIsWorthy)}&playlist=${WATCH_PLAYLIST_IDS.join(",")}`;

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
  const { openPrayerModal } = usePrayerModal();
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
  // "desktop-only") and data-saver / slow connections, on any device.
  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
    const prefersLessData =
      connection?.saveData || connection?.effectiveType === "2g" || connection?.effectiveType === "slow-2g";
    const isDesktopWidth = window.matchMedia("(min-width: 768px)").matches;
    if (isDesktopWidth && !prefersLessData) {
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

  return (
    <section className="relative bg-[#091528] text-white">
      {/* Media + content wrapper, sized to the hero's own content
          height (the `min-h-[78svh]`/`md:min-h-[78vh]` block below) —
          NOT the full
          `<section>`, which also contains `HeroBottomInfoStrip`. Scoping
          it this way keeps the "now showing" pill's `bottom-4` pinned
          to the bottom of the video itself, instead of being pushed
          down behind the opaque info strip and hidden. */}
      <div className="relative overflow-hidden">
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

        {/* Mobile-only: a bottom-anchored gradient instead of a full
            overlay, so the top ~40% of the video/slides stays
            completely clear — content is bottom-aligned now, so
            that's the only part that ever needs legibility help. */}
        <div className="absolute inset-x-0 bottom-0 h-[60%] bg-gradient-to-t from-black/80 via-black/40 to-transparent md:hidden" />

        {/* Desktop-only: original light, neutral charcoal scrim — just
            enough for text legibility, without color-washing the real
            footage behind it. */}
        <div className="absolute inset-0 hidden bg-gradient-to-b from-black/35 via-black/25 to-black/55 md:block" />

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
            className="absolute bottom-4 right-4 z-10 hidden rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-slate-300/80 backdrop-blur-sm transition hover:bg-white/10 hover:text-white md:block"
          >
            {activeClip.label}
          </button>
        )}
      </div>

      {/* Mobile: bottom-aligned, left-text, short content so the top
          ~half of the video/slides stays clear. Desktop (md+):
          unchanged — centered, full copy, original spacing. */}
      <div className="relative z-10 mx-auto flex min-h-[78svh] max-w-4xl flex-col items-start justify-end px-4 pb-8 text-left md:min-h-[78vh] md:items-center md:justify-center md:py-28 md:pb-0 md:text-center lg:py-36">
        {/* Mobile-only plain eyebrow (no pill/border) */}
        <span className="mb-2 text-xs uppercase tracking-[0.2em] text-white/80 md:hidden">
          {dict.hero.badgeMobile}
        </span>
        {/* Desktop-only pill, unchanged */}
        <span className="mb-6 hidden rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-blue-200 backdrop-blur-md md:inline-block">
          {dict.hero.badge}
        </span>

        <h1 className="mb-6 line-clamp-3 text-balance font-display text-[28px] font-bold leading-tight tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)] md:line-clamp-none md:text-center md:text-4xl md:leading-[1.15] md:drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)] lg:text-5xl">
          <BlurText text={dict.hero.headline} animateBy="words" direction="top" delay={60} duration={0.8} />
        </h1>

        <p className="mb-10 hidden max-w-2xl text-xs font-normal leading-relaxed text-slate-200/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)] md:block sm:text-base">
          {dict.hero.subtitle}
        </p>

        {/* Mobile-only: one row, two auto-width buttons. Prayer/Give
            already live in the fixed bottom nav on mobile. */}
        <div className="flex gap-3 md:hidden">
          <button
            type="button"
            onClick={() => setIsWatchOpen(true)}
            className="flex min-h-11 touch-manipulation items-center justify-center gap-1.5 rounded-full bg-[#2563EB] px-5 py-2.5 text-center text-sm font-semibold leading-snug text-white shadow-lg transition active:scale-[0.98]"
          >
            <PlayCircle className="h-4 w-4" aria-hidden="true" />
            {isLive ? dict.hero.ctaWatchLiveShort : dict.hero.ctaWatchLatestShort}
          </button>
          <Link
            href={`/${locale}#visit-dc`}
            className="flex min-h-11 touch-manipulation items-center justify-center rounded-full border border-white/60 bg-white/10 px-5 py-2.5 text-center text-sm font-semibold leading-snug text-white backdrop-blur-sm transition active:scale-[0.98]"
          >
            {dict.hero.ctaPlanVisitShort}
          </Link>
        </div>

        {/* Desktop-only: original Prayer Requests / Donate Now pair */}
        <div className="hidden w-full flex-col items-center justify-center gap-4 md:flex md:w-auto md:flex-row">
          <Magnet padding={40} magnetStrength={3} className="w-full sm:w-auto">
            <button
              type="button"
              onClick={openPrayerModal}
              className="flex w-full min-w-[200px] touch-manipulation items-center justify-center rounded-xl bg-[#2563EB] px-8 py-4 font-semibold text-white shadow-lg transition hover:bg-[#1D4ED8] active:scale-[0.98] sm:w-auto"
            >
              {dict.hero.ctaSecondary}
            </button>
          </Magnet>
          <Magnet padding={40} magnetStrength={3} className="w-full sm:w-auto">
            <Link
              href={`/${locale}/give`}
              className="flex w-full min-w-[200px] touch-manipulation items-center justify-center rounded-xl border border-white/30 bg-white/5 px-8 py-4 font-semibold text-white backdrop-blur-sm transition hover:bg-white/15 active:scale-[0.98] sm:w-auto"
            >
              {dict.hero.ctaPrimary}
            </Link>
          </Magnet>
        </div>

        {/* Desktop-only: original "Watch Latest..." link (mobile's
            primary button already covers this). */}
        <button
          type="button"
          onClick={() => setIsWatchOpen(true)}
          className="mt-5 hidden items-center gap-2 text-sm text-slate-300 transition-colors hover:text-white md:inline-flex"
        >
          <PlayCircle className="h-4 w-4" aria-hidden="true" />
          {dict.hero.ctaWatch}
        </button>
      </div>
      </div>

      <HeroBottomInfoStrip locale={locale} />

      <VideoModal
        isOpen={isWatchOpen}
        onClose={() => setIsWatchOpen(false)}
        title={dict.hero.watchModalTitle}
        closeLabel={dict.hero.closeVideoAria}
        embedUrl={WATCH_EMBED_URL}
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
