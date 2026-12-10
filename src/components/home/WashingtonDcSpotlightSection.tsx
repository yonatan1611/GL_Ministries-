"use client";

import { useState } from "react";
import { Clock, MapPin } from "lucide-react";
import { getDictionary } from "@/data/i18n";
import { MINISTRY_IMAGES } from "@/data/social-media";
import type { Locale } from "@/lib/utils";
import { MinistryImage } from "@/components/ui/MinistryImage";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { MinistryContactModal } from "@/components/home/MinistryContactModal";
import type { ContactInquiryType } from "@/lib/validations";

const DC_SANCTUARY_ADDRESS = "2401 Virginia Ave NW, Washington, DC 20037";
const DC_ADMIN_OFFICE_ADDRESS = "85 South Bragg St, Suite 200, Alexandria, VA 22312";
const DC_DIRECTIONS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(DC_SANCTUARY_ADDRESS)}`;

/**
 * "Welcome + Service Times" (`id="visit-dc"`) — Apostle Daniel's
 * welcome portrait and short word on the left, a single "Join Us This
 * Sunday" card (service times, sanctuary address, Alexandria office,
 * DMV cell groups) on the right.
 */
export function WashingtonDcSpotlightSection({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const [activeInquiry, setActiveInquiry] = useState<ContactInquiryType | null>(null);

  return (
    <section id="visit-dc" className="bg-ivory-50 px-5 py-16 sm:px-8 md:py-24">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 lg:grid-cols-2 lg:items-start">
        {/* Left: Apostle's welcome */}
        <div>
          <div className="relative inline-block">
            <div className="absolute -bottom-3 -right-3 h-full w-full rounded-2xl border-2 border-gold-500" aria-hidden="true" />
            <div className="relative h-56 w-56 overflow-hidden rounded-2xl shadow-soft sm:h-64 sm:w-64">
              <MinistryImage
                src={MINISTRY_IMAGES.apostleDanielPortrait}
                alt={dict.dcSpotlight.galleryApostleAlt}
                fill
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-cover object-[70%_30%]"
              />
            </div>
          </div>

          <p className="mt-8 max-w-prose text-base leading-[1.7] text-ink-700 sm:text-lg">
            {dict.dcSpotlight.welcomeMessage}
          </p>
          <p className="mt-4 font-display text-lg italic text-navy-900">— {dict.dcSpotlight.welcomeSignature}</p>
        </div>

        {/* Right: Join Us This Sunday */}
        <Card className="p-6 sm:p-8">
          <SectionHeader eyebrow={dict.dcSpotlight.eyebrow} title={dict.dcSpotlight.joinSundayTitle} align="left" className="mb-6" />

          <div className="flex flex-col gap-4 text-sm">
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" strokeWidth={1.5} aria-hidden="true" />
              <p className="text-ink-700">
                {dict.schedule.dcSunday}
                <br />
                {dict.schedule.dcWednesday}
              </p>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" strokeWidth={1.5} aria-hidden="true" />
              <div>
                <p className="text-ink-700">{DC_SANCTUARY_ADDRESS}</p>
                <a href={DC_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-navy-700 hover:underline">
                  {dict.dcSpotlight.ctaDirections}
                </a>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 border-t border-ink-100 pt-6 sm:grid-cols-2">
            <div>
              <p className="text-sm font-semibold text-navy-900">{dict.dcSpotlight.infoOfficeTitle}</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-500">{DC_ADMIN_OFFICE_ADDRESS}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-navy-900">{dict.dcSpotlight.infoCellGroupsTitle}</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-500">{dict.dcSpotlight.infoCellGroupsBody}</p>
            </div>
          </div>

          <Button
            variant="primary"
            size="md"
            className="mt-6 w-full"
            onClick={() => setActiveInquiry("General Inquiry")}
          >
            {dict.dcSpotlight.ctaPlanVisit}
          </Button>
        </Card>
      </div>

      <MinistryContactModal
        locale={locale}
        inquiryType={activeInquiry}
        defaultOffice="dc@glministries.org"
        onClose={() => setActiveInquiry(null)}
      />
    </section>
  );
}
