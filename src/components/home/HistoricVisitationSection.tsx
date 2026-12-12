import Link from "next/link";
import { getDictionary } from "@/data/i18n";
import { MINISTRY_IMAGES, SOCIAL_LINKS } from "@/data/social-media";
import { listImpactStats } from "@/lib/db";
import type { Locale } from "@/lib/utils";
import { MinistryImage } from "@/components/ui/MinistryImage";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { CountUp } from "@/components/react-bits/CountUp";

/** Parses impact-stat values such as "50+", "32", and "100,000+". */
function parseStatValue(value: string): { to: number; suffix: string; separator: string } {
  const numericPart = value.replace(/[^0-9]/g, "");
  const suffix = value.replace(/[0-9,]/g, "");
  return { to: Number(numericPart), suffix, separator: value.includes(",") ? "," : "" };
}

/**
 * "The Historic Divine Visitation of the Holy Spirit in Ethiopia" — an
 * ivory-100 section telling the Ethiopia story through a 3-photo
 * asymmetric collage and big Playfair count-up statistics with
 * dividers instead of boxes.
 */
export async function HistoricVisitationSection({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const impactStats = await listImpactStats();
  const featuredStats = impactStats.slice(0, 4).map((stat) =>
    stat.id === "impact-years-ministry" ? { ...stat, value: "50+" } : stat
  );

  return (
    <section className="bg-ivory-100 px-5 py-16 sm:px-8 md:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-center">
          {/* Asymmetric 3-photo collage */}
          <div className="grid grid-cols-2 gap-3">
            <div className="relative col-span-2 aspect-[4/3] overflow-hidden rounded-2xl shadow-soft">
              <MinistryImage src={MINISTRY_IMAGES.historyRevival1970s} alt={dict.historicVisitation.altHistoryPhoto} fill sizes="(min-width: 1024px) 40vw, 90vw" className="object-cover" />
            </div>
            <div className="relative aspect-square overflow-hidden rounded-2xl shadow-soft">
              <MinistryImage src={MINISTRY_IMAGES.crusadeRevivalGathering} alt={dict.historicVisitation.altCrusadePhoto} fill sizes="(min-width: 1024px) 20vw, 45vw" className="object-cover" />
            </div>
            <div className="relative aspect-square overflow-hidden rounded-2xl shadow-soft">
              <MinistryImage src={MINISTRY_IMAGES.apostleDanielPreachingHd} alt={dict.historicVisitation.altPreachingPhoto} fill sizes="(min-width: 1024px) 20vw, 45vw" className="object-cover" />
            </div>
          </div>

          <div>
            <SectionHeader eyebrow={dict.historicVisitation.eyebrow} title={dict.historicVisitation.headlineMobile} align="left" />

            <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-8">
              {featuredStats.map((stat) => {
                const parsed = parseStatValue(stat.value);
                return (
                  <div key={stat.id} className="border-l-2 border-gold-500 pl-4">
                    <p className="font-display text-3xl font-bold text-navy-900 sm:text-4xl">
                      <CountUp to={parsed.to} suffix={parsed.suffix} separator={parsed.separator} duration={2} />
                    </p>
                    <p className="text-eyebrow mt-1 font-semibold text-navy-700">
                      {locale === "am" ? stat.labelAm : stat.labelEn}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button as="a" href={SOCIAL_LINKS.tithelyGivingUrl} size="md">
                {dict.historicVisitation.partnerCta}
              </Button>
              <Button as={Link} href={`/${locale}/locations`} variant="secondary" size="md" className="on-light">
                {dict.historicVisitation.exploreLocationsCta}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
