"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PlayCircle, Share2 } from "lucide-react";
import { getDictionary } from "@/data/i18n";
import { getYoutubeEmbedUrl, getYoutubeThumbnailUrl, extractYoutubeVideoId } from "@/lib/youtube";
import type { Locale } from "@/lib/utils";
import type { NewsHighlight, Sermon } from "@/types/ministry";
import { useToast } from "@/components/providers/AppProviders";
import { BookCoverImage } from "@/components/books/BookCoverImage";
import { Modal } from "@/components/ui/Modal";

const CATEGORY_BADGE_CLASS: Record<NewsHighlight["category"], string> = {
  "Washington, D.C. Sanctuary": "bg-blue-50 text-blue-700",
  "Revival & Crusade Report": "bg-amber-50 text-amber-700",
  "Ethiopian Synod Update": "bg-emerald-50 text-emerald-700",
  "Special Announcement": "bg-purple-50 text-purple-700",
  "Testimony & Baptism": "bg-rose-50 text-rose-700",
};

/**
 * "Recent Updates & Highlights" + "Latest Teachings" split grid, styled
 * after bennyhinn.org's Avada-style 2-column news/media split. Both
 * columns are 100% dynamic: updates come from the Admin Portal's News &
 * Highlights manager (`GET /api/updates`, SSR-seeded from
 * `listNewsUpdates()`), and teachings come from the live sermon catalog
 * (`GET /api/sermons`), preferring whichever sermons staff have marked
 * "Featured" so this card never needs a hardcoded video-id list again.
 */
export function RecentHighlightsAndTeachings({
  locale,
  initialUpdates,
  initialSermons,
}: {
  locale: Locale;
  initialUpdates: NewsHighlight[];
  initialSermons: Sermon[];
}) {
  const dict = getDictionary(locale);
  const { showToast } = useToast();
  const [updates, setUpdates] = useState<NewsHighlight[]>(initialUpdates);
  const [sermons, setSermons] = useState<Sermon[]>(initialSermons);
  const [openStoryId, setOpenStoryId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function refreshUpdates() {
      try {
        const response = await fetch("/api/updates");
        const result = await response.json().catch(() => null);
        if (!cancelled && result?.success) setUpdates(result.data.updates as NewsHighlight[]);
      } catch {
        // Progressive enhancement over the SSR snapshot — fail silently.
      }
    }

    async function refreshSermons() {
      try {
        const response = await fetch("/api/sermons");
        const result = await response.json().catch(() => null);
        if (!cancelled && result?.success) setSermons(result.data.sermons as Sermon[]);
      } catch {
        // Progressive enhancement over the SSR snapshot — fail silently.
      }
    }

    refreshUpdates();
    refreshSermons();
    return () => {
      cancelled = true;
    };
  }, []);

  const displayedUpdates = updates.slice(0, 4);
  const openStory = updates.find((u) => u.id === openStoryId) ?? null;

  const featuredSermons = sermons.filter((s) => s.featured);
  const featuredTeachings = (featuredSermons.length > 0 ? featuredSermons : sermons).slice(0, 4);

  async function handleShare(update: NewsHighlight) {
    const title = locale === "am" ? update.titleAm : update.titleEn;
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      showToast(dict.dailyWord.copiedLabel, "success");
    } catch {
      // User-cancelled share sheets throw too — not an error worth surfacing.
    }
  }

  return (
    <section className="bg-slate-50 px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-10 lg:grid-cols-2">
        {/* Left: Recent Updates & Highlights */}
        <div>
          <p className="font-crest text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
            {dict.recentHighlights.highlightsTitle}
          </p>

          {displayedUpdates.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">{dict.recentHighlights.noUpdatesLabel}</p>
          ) : (
            <div className="no-scrollbar mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto -mx-4 px-4 pb-4 md:mx-0 md:grid md:grid-cols-2 md:gap-4 md:overflow-visible md:px-0 md:pb-0">
              {displayedUpdates.map((update) => (
                <button
                  key={update.id}
                  type="button"
                  onClick={() => setOpenStoryId(update.id)}
                  className="flex w-[80%] shrink-0 snap-start flex-col overflow-hidden border border-[#E6DFD3] bg-white text-left shadow-sm transition-shadow hover:shadow-md md:w-auto md:shrink"
                >
                  <div className="relative aspect-video w-full">
                    <BookCoverImage
                      src={update.imageUrl}
                      alt={locale === "am" ? update.titleAm : update.titleEn}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col gap-2 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-sm font-bold ${CATEGORY_BADGE_CLASS[update.category]}`}
                      >
                        {update.category}
                      </span>
                      <span className="text-sm text-slate-500">{update.publishedDateLabel}</span>
                    </div>
                    <p className="line-clamp-2 text-sm font-semibold text-navy-900">
                      {locale === "am" ? update.titleAm : update.titleEn}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Latest Teachings (VOD) */}
        <div>
          <p className="font-crest text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
            {dict.recentHighlights.teachingsTitle}
          </p>
          <div className="mt-4 overflow-hidden border border-[#E6DFD3] bg-white p-6 shadow-md">
            <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto -mx-6 px-6 pb-4 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 md:pb-0">
              {featuredTeachings.map((sermon) => (
                <Link
                  key={sermon.id}
                  href={`/${locale}/sermons?sermon=${sermon.id}`}
                  className="group w-[80%] shrink-0 snap-start overflow-hidden border border-[#E6DFD3] md:w-auto md:shrink"
                >
                  <div className="relative aspect-video w-full bg-navy-950">
                    <BookCoverImage
                      src={getYoutubeThumbnailUrl(sermon.youtubeId)}
                      alt={locale === "am" ? sermon.titleAm : sermon.titleEn}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-navy-950/0 transition-colors group-hover:bg-navy-950/40">
                      <PlayCircle
                        className="h-8 w-8 text-white opacity-0 transition-opacity group-hover:opacity-100"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                  <p className="line-clamp-2 h-12 px-2 pt-2 text-sm font-semibold leading-5 text-navy-900">
                    {locale === "am" ? sermon.titleAm : sermon.titleEn}
                  </p>
                </Link>
              ))}
            </div>
            <Link
              href={`/${locale}/sermons`}
              className="mt-5 flex items-center justify-center gap-1.5 rounded bg-brand-logo-gradient px-4 py-3 font-nav text-xs font-bold uppercase tracking-[0.1em] text-white hover:brightness-110"
            >
              {dict.recentHighlights.watchAllCta}
            </Link>
          </div>
        </div>
      </div>

      {/* Story Reader Modal */}
      <Modal
        isOpen={Boolean(openStory)}
        onClose={() => setOpenStoryId(null)}
        title={openStory ? (locale === "am" ? openStory.titleAm : openStory.titleEn) : ""}
        closeLabel={dict.buttons.close}
      >
        {openStory && (
          <div className="flex flex-col gap-4">
            <div className="relative aspect-video w-full overflow-hidden rounded-xl">
              <BookCoverImage
                src={openStory.imageUrl}
                alt={locale === "am" ? openStory.titleAm : openStory.titleEn}
                fill
                className="object-cover"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${CATEGORY_BADGE_CLASS[openStory.category]}`}
              >
                {openStory.category}
              </span>
              <span className="text-sm text-slate-500">
                {openStory.locationLabel} · {openStory.publishedDateLabel}
              </span>
            </div>

            {openStory.videoUrl && extractYoutubeVideoId(openStory.videoUrl) && (
              <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
                <iframe
                  src={getYoutubeEmbedUrl(extractYoutubeVideoId(openStory.videoUrl)!)}
                  title={locale === "am" ? openStory.titleAm : openStory.titleEn}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            )}

            <div className="flex flex-col gap-3 text-sm leading-relaxed text-slate-700">
              {(locale === "am" ? openStory.contentAm : openStory.contentEn)
                .split("\n\n")
                .map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </div>

            <button
              type="button"
              onClick={() => handleShare(openStory)}
              className="flex w-fit items-center gap-1.5 self-start rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              {dict.recentHighlights.shareCta}
            </button>
          </div>
        )}
      </Modal>
    </section>
  );
}
