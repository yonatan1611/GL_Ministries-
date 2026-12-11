import { notFound } from "next/navigation";
import { isSupportedLocale } from "@/lib/utils";
import { listDevotionals, listNewsUpdates, listSermons } from "@/lib/db";
import { HeroSection } from "@/components/home/HeroSection";
import { SalvationBanner } from "@/components/home/SalvationBanner";
import { WashingtonDcSpotlightSection } from "@/components/home/WashingtonDcSpotlightSection";
import { WatchSection } from "@/components/home/WatchSection";
import { HistoricVisitationSection } from "@/components/home/HistoricVisitationSection";
import { GetInvolvedSection } from "@/components/home/GetInvolvedSection";
import { MonthlyResourceOffer } from "@/components/home/MonthlyResourceOffer";
import { UpcomingEventsSection } from "@/components/home/UpcomingEventsSection";
import { NewsSection } from "@/components/home/NewsSection";
import { DevotionalTeaser } from "@/components/home/DevotionalTeaser";
import { PrayerCta } from "@/components/home/PrayerCta";
import { StayConnectedSignupSection } from "@/components/home/StayConnectedSignupSection";
import { ScriptureDividerBanner } from "@/components/home/ScriptureDividerBanner";
import { AnimatedContent } from "@/components/react-bits/AnimatedContent";

// Several sections read the live catalog (src/lib/db.ts, backed by
// Neon Postgres) on every render — force dynamic rendering so Next.js
// never tries to statically prerender this page at build time, which
// would both bake in stale data and require a real DATABASE_URL to be
// reachable during the build itself.
export const dynamic = "force-dynamic";

/**
 * Homepage, sequenced as one calm top-to-bottom story: Hero, Salvation,
 * Plan Your Visit, Watch, the Ethiopia Story, Get Involved + Give,
 * Events, News, a Devotional teaser, a Prayer CTA, Newsletter, and a
 * closing Scripture. The full devotional rotation and the book store
 * still live on their own pages, reachable from the header, footer, or
 * a teaser here.
 */
export default async function LocaleHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const [devotionals, newsUpdates, sermons] = await Promise.all([
    listDevotionals(),
    listNewsUpdates(),
    listSermons(),
  ]);

  return (
    <main className="min-h-screen bg-ivory-50 pb-[calc(56px+env(safe-area-inset-bottom))] lg:pb-0">
      <HeroSection locale={locale} />
      <AnimatedContent>
        <SalvationBanner locale={locale} />
      </AnimatedContent>
      <AnimatedContent>
        <WashingtonDcSpotlightSection locale={locale} />
      </AnimatedContent>
      <AnimatedContent>
        <WatchSection locale={locale} initialSermons={sermons} />
      </AnimatedContent>
      <AnimatedContent>
        <HistoricVisitationSection locale={locale} />
      </AnimatedContent>
      <AnimatedContent>
        <GetInvolvedSection locale={locale} monthlyOffer={<MonthlyResourceOffer locale={locale} />} />
      </AnimatedContent>
      <AnimatedContent>
        <UpcomingEventsSection locale={locale} />
      </AnimatedContent>
      <AnimatedContent>
        <NewsSection locale={locale} initialUpdates={newsUpdates} />
      </AnimatedContent>
      <AnimatedContent>
        <DevotionalTeaser locale={locale} devotionals={devotionals} />
      </AnimatedContent>
      <AnimatedContent>
        <PrayerCta locale={locale} />
      </AnimatedContent>
      <AnimatedContent>
        <StayConnectedSignupSection locale={locale} />
      </AnimatedContent>
      <AnimatedContent>
        <ScriptureDividerBanner locale={locale} />
      </AnimatedContent>
    </main>
  );
}
