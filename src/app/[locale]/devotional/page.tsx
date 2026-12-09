import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/data/i18n";
import { listDevotionals } from "@/lib/db";
import { isSupportedLocale, type Locale } from "@/lib/utils";
import type { LocalePageProps } from "@/types/ministry";
import { DevotionalClient } from "@/components/devotional/DevotionalClient";
import { BlurText } from "@/components/react-bits/BlurText";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: LocalePageProps): Promise<Metadata> {
  const { locale } = await params;
  const loc: Locale = isSupportedLocale(locale) ? locale : "en";
  const dict = getDictionary(loc);
  return {
    title: dict.devotionalPage.pageTitle,
    description: dict.devotionalPage.pageSubtitle,
  };
}

/** The full 7-day devotional rotation — the homepage's `DevotionalTeaser`
 *  shows only today's entry and links here for the rest. */
export default async function DevotionalPage({ params }: LocalePageProps) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const devotionals = await listDevotionals();

  return (
    <main className="min-h-screen bg-ivory-100">
      <div className="bg-navy-900 px-5 py-14 text-center sm:px-8">
        <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
          <BlurText text={dict.devotionalPage.pageTitle} animateBy="words" direction="top" delay={80} as="span" />
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-navy-100 sm:text-base">{dict.devotionalPage.pageSubtitle}</p>
      </div>

      <div className="px-5 py-12 sm:px-8">
        <DevotionalClient locale={locale} devotionals={devotionals} />
      </div>
    </main>
  );
}
