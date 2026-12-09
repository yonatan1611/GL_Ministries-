import Link from "next/link";
import { getDictionary } from "@/data/i18n";
import type { Locale } from "@/lib/utils";
import type { DailyDevotional } from "@/types/ministry";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";

/**
 * "Devotional Teaser" (ivory-100) — one card for today's featured
 * devotional, linking to the full 7-day `/devotional` page.
 */
export function DevotionalTeaser({ locale, devotionals }: { locale: Locale; devotionals: DailyDevotional[] }) {
  const dict = getDictionary(locale);
  const today = devotionals[0];
  if (!today) return null;

  const scriptureRef = locale === "am" ? today.scriptureRefAm : today.scriptureRefEn;
  const verseText = locale === "am" ? today.verseTextAm : today.verseTextEn;

  return (
    <section id="todays-scripture" className="bg-ivory-100 px-5 py-16 sm:px-8 md:py-24">
      <div className="mx-auto max-w-3xl">
        <SectionHeader eyebrow={dict.dailyWord.todayLabel} title={dict.dailyWord.sectionTitle} />

        <Card className="mt-10 p-8 text-center sm:p-10">
          <p className="font-semibold text-gold-600">{scriptureRef}</p>
          <blockquote className="mx-auto mt-4 max-w-prose font-display text-xl italic leading-relaxed text-navy-900 sm:text-2xl">
            {verseText}
          </blockquote>
          <Button as={Link} href={`/${locale}/devotional`} size="md" className="mt-8">
            {dict.dailyWord.readDevotionalCta}
          </Button>
        </Card>
      </div>
    </section>
  );
}
