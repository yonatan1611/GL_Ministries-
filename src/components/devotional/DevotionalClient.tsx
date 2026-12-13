"use client";

import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { getDictionary } from "@/data/i18n";
import { cn, type Locale } from "@/lib/utils";
import type { DailyDevotional } from "@/types/ministry";
import { useToast } from "@/components/providers/AppProviders";
import { Card } from "@/components/ui/Card";

export function DevotionalClient({ locale, devotionals }: { locale: Locale; devotionals: DailyDevotional[] }) {
  const dict = getDictionary(locale);
  const { showToast } = useToast();
  const [activeId, setActiveId] = useState<string | null>(devotionals[0]?.id ?? null);
  const [copied, setCopied] = useState(false);

  const active = useMemo(
    () => devotionals.find((d) => d.id === activeId) ?? devotionals[0] ?? null,
    [devotionals, activeId]
  );

  if (!active) return null;

  const verseText = locale === "am" ? active.verseTextAm : active.verseTextEn;
  const scriptureRef = locale === "am" ? active.scriptureRefAm : active.scriptureRefEn;

  async function handleCopyVerse() {
    try {
      await navigator.clipboard.writeText(`${verseText} — ${scriptureRef}`);
      setCopied(true);
      showToast(dict.dailyWord.copiedLabel, "success");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast(dict.forms.error, "error");
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex flex-wrap items-center gap-2">
        {devotionals.map((devotional, index) => (
          <button
            key={devotional.id}
            type="button"
            onClick={() => setActiveId(devotional.id)}
            aria-pressed={devotional.id === activeId}
            aria-label={locale === "am" ? devotional.titleAm : devotional.titleEn}
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold transition-colors",
              devotional.id === activeId
                ? "bg-navy-900 text-white"
                : "bg-white text-ink-600 ring-1 ring-ink-200 hover:bg-ivory-100"
            )}
          >
            {index + 1}
          </button>
        ))}
      </div>

      <Card className="mt-6 overflow-hidden p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-500">
          <span className="font-semibold uppercase tracking-wide text-gold-700">{dict.dailyWord.todayLabel}</span>
          <span>{active.dateLabel}</span>
        </div>
        <h2 className="mt-4 font-display text-xl font-bold text-navy-900">
          {locale === "am" ? active.titleAm : active.titleEn}
        </h2>
        <p className="mt-1 text-sm font-semibold text-gold-700">{scriptureRef}</p>
        <blockquote className="mt-4 border-l-2 border-gold-500 pl-4 font-display text-lg italic leading-relaxed text-navy-900">
          {verseText}
        </blockquote>

        <p className="mt-6 text-sm leading-relaxed text-ink-700">
          {locale === "am" ? active.reflectionAm : active.reflectionEn}
        </p>

        <div className="mt-5 rounded-xl bg-ivory-100 p-4">
          <p className="text-sm font-medium italic text-navy-800">
            {locale === "am" ? active.prayerDeclarationAm : active.prayerDeclarationEn}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 pt-5">
          <p className="text-xs text-ink-500">
            {dict.dailyWord.authorLabel} {locale === "am" ? active.authorAm : active.authorEn}
          </p>
          <button
            type="button"
            onClick={handleCopyVerse}
            className="flex items-center gap-1.5 rounded-full border border-ink-200 px-3 py-2 text-xs font-semibold text-ink-700 hover:bg-ivory-50"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
            {dict.dailyWord.copyVerseCta}
          </button>
        </div>
      </Card>
    </div>
  );
}
