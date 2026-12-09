"use client";

import { useEffect, useState } from "react";
import { Share2 } from "lucide-react";
import { getDictionary } from "@/data/i18n";
import { getYoutubeEmbedUrl, extractYoutubeVideoId } from "@/lib/youtube";
import type { Locale } from "@/lib/utils";
import type { NewsHighlight } from "@/types/ministry";
import { useToast } from "@/components/providers/AppProviders";
import { BookCoverImage } from "@/components/books/BookCoverImage";
import { Modal } from "@/components/ui/Modal";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SectionHeader } from "@/components/ui/SectionHeader";

const CATEGORY_TONE: Record<NewsHighlight["category"], "gold" | "navy"> = {
  "Washington, D.C. Sanctuary": "navy",
  "Revival & Crusade Report": "gold",
  "Ethiopian Synod Update": "navy",
  "Special Announcement": "gold",
  "Testimony & Baptism": "navy",
};

/** Branded fallback used whenever a story has no photo — a title
 *  card in Playfair on navy, never a text-heavy flyer rendered as an
 *  image. */
function StoryFallbackCard({ title }: { title: string }) {
  return (
    <div className="flex h-full w-full items-center justify-center bg-navy-900 p-4 text-center">
      <p className="font-display text-base font-bold leading-snug text-white sm:text-lg">{title}</p>
    </div>
  );
}

export function NewsSection({ locale, initialUpdates }: { locale: Locale; initialUpdates: NewsHighlight[] }) {
  const dict = getDictionary(locale);
  const { showToast } = useToast();
  const [updates, setUpdates] = useState<NewsHighlight[]>(initialUpdates);
  const [openStoryId, setOpenStoryId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/updates")
      .then((r) => r.json())
      .then((result) => {
        if (!cancelled && result?.success) setUpdates(result.data.updates as NewsHighlight[]);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (updates.length === 0) return null;

  const lead = updates.find((u) => u.isPinnedLeadStory) ?? updates[0]!;
  const rest = updates.filter((u) => u.id !== lead.id).slice(0, 3);
  const openStory = updates.find((u) => u.id === openStoryId) ?? null;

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
    <section className="bg-white px-5 py-16 sm:px-8 md:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeader eyebrow={dict.recentHighlights.eyebrow} title={dict.recentHighlights.highlightsTitle} align="left" className="mb-10" />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <Card as="button" type="button" interactive onClick={() => setOpenStoryId(lead.id)} className="flex flex-col overflow-hidden text-left">
            <div className="relative aspect-video w-full">
              {lead.imageUrl ? (
                <BookCoverImage src={lead.imageUrl} alt={locale === "am" ? lead.titleAm : lead.titleEn} fill className="object-cover" />
              ) : (
                <StoryFallbackCard title={locale === "am" ? lead.titleAm : lead.titleEn} />
              )}
            </div>
            <div className="flex flex-1 flex-col gap-2 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={CATEGORY_TONE[lead.category]}>{lead.category}</Badge>
                <span className="text-sm text-ink-500">{lead.publishedDateLabel}</span>
              </div>
              <p className="font-display text-lg font-bold text-navy-900">{locale === "am" ? lead.titleAm : lead.titleEn}</p>
              <p className="line-clamp-2 text-sm leading-relaxed text-ink-600">
                {locale === "am" ? lead.summaryAm : lead.summaryEn}
              </p>
            </div>
          </Card>

          <div className="flex flex-col gap-4">
            {rest.map((update) => (
              <button
                key={update.id}
                type="button"
                onClick={() => setOpenStoryId(update.id)}
                className="flex items-center gap-4 rounded-2xl p-2 text-left transition-colors hover:bg-ivory-50"
              >
                <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl">
                  {update.imageUrl ? (
                    <BookCoverImage src={update.imageUrl} alt={locale === "am" ? update.titleAm : update.titleEn} fill className="object-cover" />
                  ) : (
                    <StoryFallbackCard title="" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-semibold uppercase tracking-wide text-navy-600">{update.category}</span>
                  <p className="mt-1 line-clamp-2 text-sm font-semibold text-navy-900">
                    {locale === "am" ? update.titleAm : update.titleEn}
                  </p>
                  <span className="mt-1 block text-xs text-ink-500">{update.publishedDateLabel}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <Modal
        isOpen={Boolean(openStory)}
        onClose={() => setOpenStoryId(null)}
        title={openStory ? (locale === "am" ? openStory.titleAm : openStory.titleEn) : ""}
        closeLabel={dict.buttons.close}
      >
        {openStory && (
          <div className="flex flex-col gap-4">
            <div className="relative aspect-video w-full overflow-hidden rounded-xl">
              {openStory.imageUrl ? (
                <BookCoverImage src={openStory.imageUrl} alt={locale === "am" ? openStory.titleAm : openStory.titleEn} fill className="object-cover" />
              ) : (
                <StoryFallbackCard title={locale === "am" ? openStory.titleAm : openStory.titleEn} />
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={CATEGORY_TONE[openStory.category]}>{openStory.category}</Badge>
              <span className="text-sm text-ink-500">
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

            <div className="flex flex-col gap-3 text-sm leading-relaxed text-ink-700">
              {(locale === "am" ? openStory.contentAm : openStory.contentEn)
                .split("\n\n")
                .map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </div>

            <button
              type="button"
              onClick={() => handleShare(openStory)}
              className="flex w-fit items-center gap-1.5 self-start rounded-full border border-ink-200 px-3 py-2 text-xs font-semibold text-ink-700 hover:bg-ivory-50"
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
