"use client";

import { getDictionary } from "@/data/i18n";
import type { Locale } from "@/lib/utils";
import { usePrayerModal } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/Button";
import { LightGlow } from "@/components/ui/LightGlow";

/**
 * "Prayer CTA" (navy + LightGlow, `id="global-prayer-army"`) — a calm
 * two-button ask, replacing the old inline prayer-request form and
 * "Recent Prayer Requests" wall with the shared prayer modal.
 */
export function PrayerCta({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const { openPrayerModal } = usePrayerModal();

  return (
    <section id="global-prayer-army" className="relative overflow-hidden bg-navy-950 px-5 py-16 text-center sm:px-8 md:py-24">
      <LightGlow />
      <div className="relative mx-auto max-w-2xl">
        <h2 className="text-balance font-display text-2xl font-bold text-white sm:text-3xl">
          {dict.prayerCta.title}
        </h2>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button variant="primary" size="lg" onClick={openPrayerModal}>
            {dict.prayerCta.submitRequestCta}
          </Button>
          <Button variant="secondary" size="lg" onClick={openPrayerModal}>
            {dict.prayerCta.joinArmyCta}
          </Button>
        </div>
      </div>
    </section>
  );
}
