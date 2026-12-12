"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SERMONS } from "@/data/ministry-content";
import type { Locale } from "@/lib/utils";
import type { Sermon, SermonTopic } from "@/types/ministry";
import { MediaTheater } from "@/components/sermons/MediaTheater";
import {
  EMPTY_SERMON_FILTERS,
  matchesChannelFilter,
  matchesQuickFilter,
  SermonFilterBar,
  type ChannelFilter,
  type SermonFilters,
} from "@/components/sermons/SermonFilterBar";
import { SermonCardGrid } from "@/components/sermons/SermonCardGrid";
import { MinistryContactModal } from "@/components/home/MinistryContactModal";
import type { ContactInquiryType } from "@/lib/validations";

const DEFAULT_SERMON_ID = "s1";
const VALID_TOPICS: readonly string[] = [
  "Christian Growth",
  "Holy Spirit",
  "Hearing God's Voice",
  "Revival & Repentance",
  "Prophetic Archive",
  "Discipleship",
  "New Upload",
];

const SPEAKER_ALIASES: Record<string, string[]> = {
  "Pastor Aberham Getachew": ["Pastor Aberham Bedasso"],
};

interface LatestYoutubeEntry {
  videoId: string;
  title: string;
  publishedAt: string;
  description?: string;
  channelSource: "DC" | "ETHIOPIA";
}

function feedEntryToSermon(entry: LatestYoutubeEntry): Sermon {
  const publishedYear = new Date(entry.publishedAt).getFullYear();
  const isDcChannel = entry.channelSource === "DC";
  const channelName = isDcChannel ? "Gospel Light Church, DC" : "Aware Gospel Light Ethiopia";
  return {
    id: `latest-${entry.videoId}`,
    slug: `${entry.channelSource.toLowerCase()}-${entry.videoId}`,
    titleAm: entry.title,
    titleEn: entry.title,
    speakerEn: channelName,
    speakerAm: channelName,
    topic: "New Upload",
    yearLabel: isDcChannel ? `${publishedYear} · Washington, D.C.` : `${publishedYear} · Addis Ababa`,
    channelSource: entry.channelSource,
    youtubeId: entry.videoId,
    summaryEn: entry.description ?? "",
    summaryAm: "",
  };
}

function matchesSpeaker(sermon: Sermon, speaker: string): boolean {
  return (
    sermon.speakerEn === speaker ||
    (SPEAKER_ALIASES[speaker]?.includes(sermon.speakerEn) ?? false)
  );
}

function matchesSearch(sermon: Sermon, query: string): boolean {
  if (!query.trim()) return true;
  const haystack = [
    sermon.titleAm,
    sermon.titleEn,
    sermon.scriptureAm,
    sermon.scriptureEn,
    sermon.speakerEn,
    sermon.speakerAm,
    sermon.summaryEn,
    sermon.summaryAm,
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(query.trim().toLowerCase());
}

export function SermonsPageClient({ locale }: { locale: Locale }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname() ?? `/${locale}/sermons`;
  const requestedChannel = searchParams.get("channel");
  const latestVideoLanding = !searchParams.get("sermon");

  // Trusts the query param directly rather than checking it against
  // the static SERMONS import — `activeSermon` below falls back to the
  // first live sermon if the id turns out not to exist, which also
  // covers a deep link to a brand-new synced sermon before the live
  // fetch has landed.
  const [activeSermonId, setActiveSermonId] = useState<string>(
    () => searchParams.get("sermon") || DEFAULT_SERMON_ID
  );
  const [theaterMode, setTheaterMode] = useState<"ondemand" | "live">(() =>
    typeof window !== "undefined" && window.location.hash === "#live" ? "live" : "ondemand"
  );
  const [filters, setFilters] = useState<SermonFilters>(() => {
    const requestedTopic = searchParams.get("topic");
    const requestedQuery = searchParams.get("q") ?? "";
    const requestedSpeaker = searchParams.get("speaker");
    const requestedChannel = searchParams.get("channel");
    const topic =
      requestedTopic && VALID_TOPICS.includes(requestedTopic) ? (requestedTopic as SermonTopic) : "all";
    const channel: ChannelFilter =
      requestedChannel === "DC" || requestedChannel === "ETHIOPIA" ? requestedChannel : "all";
    return {
      ...EMPTY_SERMON_FILTERS,
      topic,
      search: requestedQuery,
      speaker: requestedSpeaker ?? "all",
      channel,
    };
  });
  const [activeInquiry, setActiveInquiry] = useState<ContactInquiryType | null>(null);
  // Seeded with the curated static list so there's no empty-state flash
  // before the live fetch lands — matches it exactly until an admin
  // syncs/adds a sermon through the Admin Portal.
  const [sermons, setSermons] = useState<Sermon[]>(SERMONS);

  useEffect(() => {
    fetch("/api/sermons")
      .then((response) => response.json())
      .then((result) => {
        if (result?.success && Array.isArray(result.data?.sermons)) {
          const catalog = result.data.sermons as Sermon[];
          setSermons((current) => {
            const latest = current.filter((sermon) => sermon.id.startsWith("latest-"));
            if (latest.length === 0) return catalog;
            const promoted = latest.map((item) => {
              const existing = catalog.find((sermon) => sermon.youtubeId === item.youtubeId);
              return existing ? { ...existing, id: item.id } : item;
            });
            const latestIds = new Set(latest.map((item) => item.youtubeId));
            return [...promoted, ...catalog.filter((sermon) => !latestIds.has(sermon.youtubeId))];
          });
        }
      })
      .catch(() => {
        // Live sermon catalog is a progressive enhancement — fail silently.
      });
  }, []);

  useEffect(() => {
    if (!latestVideoLanding) return;

    const channels: Array<"DC" | "ETHIOPIA"> =
      requestedChannel === "DC" || requestedChannel === "ETHIOPIA"
        ? [requestedChannel]
        : ["DC", "ETHIOPIA"];

    Promise.all(
      channels.map((channel) =>
        fetch(`/api/youtube/latest?channel=${channel}`)
          .then((response) => response.json())
          .then((result) =>
            result?.success
              ? (result.data?.video as LatestYoutubeEntry | null | undefined) ?? null
              : null
          )
          .catch(() => null)
      )
    ).then((entries) => {
      const latestEntries = entries
        .filter((entry): entry is LatestYoutubeEntry => Boolean(entry?.videoId))
        .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
      if (latestEntries.length === 0) return;

      const latestSermons = latestEntries.map(feedEntryToSermon);
      setSermons((current) => {
        const promoted = latestSermons.map((item) => {
          const existing = current.find((sermon) => sermon.youtubeId === item.youtubeId);
          return existing ? { ...existing, id: item.id } : item;
        });
        const latestIds = new Set(latestSermons.map((item) => item.youtubeId));
        return [...promoted, ...current.filter((sermon) => !latestIds.has(sermon.youtubeId))];
      });
      setActiveSermonId(latestSermons[0]!.id);
    });
  }, [latestVideoLanding, requestedChannel]);

  const filteredSermons = useMemo(
    () =>
      sermons.filter(
        (sermon) =>
          matchesSearch(sermon, filters.search) &&
          (filters.topic === "all" || sermon.topic === filters.topic) &&
          (filters.speaker === "all" || matchesSpeaker(sermon, filters.speaker)) &&
          matchesQuickFilter(sermon, filters.quickFilterId) &&
          matchesChannelFilter(sermon, filters.channel)
      ),
    [sermons, filters]
  );

  const activeSermon =
    filteredSermons.find((sermon) => sermon.id === activeSermonId) ?? filteredSermons[0];

  function syncUrl(nextSermonId: string, nextMode: "ondemand" | "live") {
    const params = new URLSearchParams(searchParams.toString());
    if (nextMode === "live") {
      params.delete("sermon");
    } else {
      params.set("sermon", nextSermonId);
    }
    const query = params.toString();
    const hash = nextMode === "live" ? "#live" : "";
    router.replace(`${pathname}${query ? `?${query}` : ""}${hash}`, { scroll: false });
  }

  function handleSelectSermon(id: string) {
    setActiveSermonId(id);
    setTheaterMode("ondemand");
    syncUrl(id, "ondemand");
    document.getElementById("live")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleModeChange(nextMode: "ondemand" | "live") {
    setTheaterMode(nextMode);
    syncUrl(activeSermonId, nextMode);
  }

  return (
    <div className="flex flex-col gap-8">
      {activeSermon && (
        <MediaTheater
          locale={locale}
          sermon={activeSermon}
          mode={theaterMode}
          onModeChange={handleModeChange}
          onRequestPrayerComment={() => setActiveInquiry("Prayer Request")}
        />
      )}

      <SermonFilterBar
        locale={locale}
        sermons={sermons}
        filters={filters}
        onChange={setFilters}
        filteredCount={filteredSermons.length}
        totalCount={sermons.length}
      />

      <SermonCardGrid
        locale={locale}
        sermons={filteredSermons}
        activeSermonId={activeSermon?.id ?? ""}
        onSelectSermon={handleSelectSermon}
      />

      <MinistryContactModal
        locale={locale}
        inquiryType={activeInquiry}
        onClose={() => setActiveInquiry(null)}
      />
    </div>
  );
}
