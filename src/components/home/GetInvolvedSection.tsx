"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { HandHeart, Heart, MapPinned, UsersRound, Wrench } from "lucide-react";
import { getDictionary } from "@/data/i18n";
import type { ContactInquiryType, MinistryActionType } from "@/lib/validations";
import type { Locale } from "@/lib/utils";
import { SOCIAL_LINKS } from "@/data/social-media";
import { MinistryActionModal } from "@/components/home/MinistryActionModal";
import { MinistryContactModal } from "@/components/home/MinistryContactModal";
import { usePrayerModal } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { IconCircle } from "@/components/ui/IconCircle";

/**
 * "Get Involved" (navy) — 4 glass action cards (Volunteer, Rural
 * Outreach, 24/7 Prayer, Partnership/Home Groups) followed by a Give
 * band and, when one is active, the Monthly Partner Resource Offer
 * (passed in as `monthlyOffer` since it's an async Server Component
 * that reads the database directly — it can't be imported into this
 * "use client" file).
 */
export function GetInvolvedSection({ locale, monthlyOffer }: { locale: Locale; monthlyOffer: ReactNode }) {
  const dict = getDictionary(locale);
  const { openPrayerModal } = usePrayerModal();
  const [activeAction, setActiveAction] = useState<MinistryActionType | null>(null);
  const [activeInquiry, setActiveInquiry] = useState<ContactInquiryType | null>(null);

  return (
    <section className="bg-navy-950 px-5 py-16 sm:px-8 md:py-24">
      <div className="mx-auto max-w-7xl">
        <SectionHeader eyebrow={dict.nav.partnership} title={dict.actionCards.sectionTitle} lead={dict.actionCards.sectionSubtitle} tone="dark" />

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => setActiveAction("Volunteer")}
            className="flex flex-col items-start rounded-2xl bg-white/5 p-6 text-left transition-colors hover:bg-white/10"
          >
            <IconCircle icon={Wrench} tone="dark" />
            <p className="mt-4 font-display text-base font-bold text-white">{dict.actionCards.volunteerTitle}</p>
            <p className="mt-2 text-sm leading-relaxed text-navy-300">{dict.actionCards.volunteerDesc}</p>
          </button>

          <div className="flex flex-col items-start rounded-2xl bg-white/5 p-6 text-left">
            <button type="button" onClick={() => setActiveAction("Outreach")} className="flex flex-col items-start text-left">
              <IconCircle icon={MapPinned} tone="dark" />
              <p className="mt-4 font-display text-base font-bold text-white">{dict.actionCards.outreachTitle}</p>
              <p className="mt-2 text-sm leading-relaxed text-navy-300">{dict.actionCards.outreachDesc}</p>
            </button>
            <Link
              href={`/${locale}/locations?synod=Eastern+Ethiopia`}
              className="mt-3 flex min-h-11 items-center text-sm font-semibold text-gold-400 hover:underline md:min-h-0"
            >
              {dict.actionCards.outreachLinkLabel}
            </Link>
          </div>

          <div className="flex flex-col items-start rounded-2xl bg-white/5 p-6 text-left">
            <button type="button" onClick={openPrayerModal} className="flex flex-col items-start text-left">
              <IconCircle icon={HandHeart} tone="dark" />
              <p className="mt-4 font-display text-base font-bold text-white">{dict.actionCards.prayerTitle}</p>
              <p className="mt-2 text-sm leading-relaxed text-navy-300">{dict.actionCards.prayerDesc}</p>
            </button>
            <button
              type="button"
              onClick={() => setActiveInquiry("Pastoral Counseling")}
              className="mt-3 flex min-h-11 items-center text-sm font-semibold text-gold-400 hover:underline md:min-h-0"
            >
              {dict.actionCards.pastoralCounselingCta}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setActiveAction("Home Groups")}
            className="flex flex-col items-start rounded-2xl bg-white/5 p-6 text-left transition-colors hover:bg-white/10"
          >
            <IconCircle icon={UsersRound} tone="dark" />
            <p className="mt-4 font-display text-base font-bold text-white">{dict.actionCards.groupsTitle}</p>
            <p className="mt-2 text-sm leading-relaxed text-navy-300">{dict.actionCards.groupsDesc}</p>
          </button>
        </div>

        {/* Give band */}
        <div className="mt-16 border-t border-white/10 pt-16 text-center">
          <p className="mx-auto max-w-xl text-balance font-display text-xl font-bold text-white sm:text-2xl">
            {dict.actionCards.giveBandHeadline}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button as={Link} href={`/${locale}/give`} size="md">
              <Heart className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              {dict.buttons.donateNow}
            </Button>
            <Button as="a" href={SOCIAL_LINKS.tithelyGivingUrl} target="_blank" rel="noopener noreferrer" variant="secondary" size="md">
              {dict.footer.tithelyCta}
            </Button>
          </div>
        </div>

        <div className="mt-10">{monthlyOffer}</div>
      </div>

      <MinistryActionModal locale={locale} actionType={activeAction} onClose={() => setActiveAction(null)} />
      <MinistryContactModal locale={locale} inquiryType={activeInquiry} onClose={() => setActiveInquiry(null)} />
    </section>
  );
}
