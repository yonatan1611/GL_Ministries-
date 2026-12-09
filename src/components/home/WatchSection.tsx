"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PlayCircle } from "lucide-react";
import { getDictionary } from "@/data/i18n";
import type { Locale } from "@/lib/utils";
import type { Sermon } from "@/types/ministry";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { LightGlow } from "@/components/ui/LightGlow";
import { YoutubeThumbnail } from "@/components/ui/YoutubeThumbnail";

/**
 * "Watch" (navy + LightGlow) — one featured sermon plus a scroll-snap
 * row on mobile / 3-col grid on desktop of the rest.
 */
export function WatchSection({ locale, initialSermons }: { locale: Locale; initialSermons: Sermon[] }) {
  const dict = getDictionary(locale);
  const [sermons, setSermons] = useState<Sermon[]>(initialSermons);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/sermons")
      .then((r) => r.json())
      .then((result) => {
        if (!cancelled && result?.success) setSermons(result.data.sermons as Sermon[]);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const featuredSermons = sermons.filter((s) => s.featured);
  const ordered = (featuredSermons.length > 0 ? featuredSermons : sermons).slice(0, 7);
  const [featured, ...rest] = ordered;

  if (!featured) return null;

  return (
    <section className="relative overflow-hidden bg-navy-950 px-5 py-16 sm:px-8 md:py-24">
      <LightGlow />
      <div className="relative mx-auto max-w-7xl">
        <SectionHeader
          eyebrow={dict.recentHighlights.teachingsTitle}
          title={dict.sermonsSpotlight.sectionTitle}
          lead={dict.sermonsSpotlight.sectionSubtitle}
          tone="dark"
        />

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Link
            href={`/${locale}/sermons?sermon=${featured.id}`}
            className="group relative overflow-hidden rounded-2xl shadow-lift"
          >
            <div className="relative aspect-video w-full bg-navy-900">
              <YoutubeThumbnail
                videoId={featured.youtubeId}
                alt={locale === "am" ? featured.titleAm : featured.titleEn}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-navy-950/20 transition-colors group-hover:bg-navy-950/40">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gold-500 text-navy-950 shadow-lift">
                  <PlayCircle className="h-8 w-8" strokeWidth={1.5} aria-hidden="true" />
                </span>
              </div>
            </div>
            <p className="mt-3 font-display text-lg font-bold text-white">
              {locale === "am" ? featured.titleAm : featured.titleEn}
            </p>
          </Link>

          <div className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 lg:grid lg:grid-cols-2 lg:gap-4 lg:overflow-visible lg:pb-0">
            {rest.slice(0, 4).map((sermon) => (
              <Link
                key={sermon.id}
                href={`/${locale}/sermons?sermon=${sermon.id}`}
                className="group w-[70%] shrink-0 snap-start overflow-hidden rounded-xl lg:w-auto lg:shrink"
              >
                <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-navy-900">
                  <YoutubeThumbnail
                    videoId={sermon.youtubeId}
                    alt={locale === "am" ? sermon.titleAm : sermon.titleEn}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-navy-950/0 transition-colors group-hover:bg-navy-950/40">
                    <PlayCircle className="h-8 w-8 text-white opacity-0 transition-opacity group-hover:opacity-100" strokeWidth={1.5} aria-hidden="true" />
                  </div>
                </div>
                <p className="mt-2 line-clamp-2 text-sm font-semibold leading-5 text-white">
                  {locale === "am" ? sermon.titleAm : sermon.titleEn}
                </p>
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Button as={Link} href={`/${locale}/sermons`} size="md">
            {dict.recentHighlights.watchAllCta}
          </Button>
        </div>
      </div>
    </section>
  );
}
