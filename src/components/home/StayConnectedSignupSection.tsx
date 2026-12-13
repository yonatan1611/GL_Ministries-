"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Loader2 } from "lucide-react";
import { getDictionary } from "@/data/i18n";
import { emailSmsSignupSchema } from "@/lib/validations";
import { postJson } from "@/lib/http";
import { cn, type Locale } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useToast } from "@/components/providers/AppProviders";

/**
 * "Newsletter" — inline email + Subscribe, an optional WhatsApp number
 * behind a toggle, and one 13px consent line. The full name/phone/
 * 4-checkbox TCPA form the legacy site used lives in the footer's
 * even-lighter mini-form variant; this is the calmer homepage version.
 */
export function StayConnectedSignupSection({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [showWhatsapp, setShowWhatsapp] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    const payload = {
      channel: "email" as const,
      email,
      phone: phone || undefined,
      preferredLanguage: locale,
      wantsUpdates: true,
      agreesInformational: true,
      agreesPrivacyPolicy: true,
    };

    const localCheck = emailSmsSignupSchema.safeParse(payload);
    if (!localCheck.success) {
      showToast(dict.forms.error, "error");
      return;
    }

    setIsSubmitting(true);
    const { result } = await postJson("/api/newsletter", payload);
    setIsSubmitting(false);

    if (!result || !result.success) {
      showToast((result && !result.success && result.error) || dict.forms.error, "error");
      return;
    }

    setEmail("");
    setPhone("");
    showToast(dict.stayConnected.successMessage, "success");
  }

  const [privacyBefore, privacyAfter] = dict.stayConnected.checkboxPrivacyTemplate.split("{privacyPolicyLink}");

  return (
    <section id="stay-connected" className="bg-ivory-50 px-5 py-16 sm:px-8 md:py-24">
      <div className="mx-auto max-w-xl text-center">
        <SectionHeader title={dict.stayConnected.sectionTitle} lead={dict.stayConnected.subheadline} />

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            <label htmlFor="sc-email" className="sr-only">
              {dict.stayConnected.emailPlaceholder}
            </label>
            <input
              id="sc-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={dict.stayConnected.emailPlaceholder}
              className="min-w-0 flex-1 rounded-full border border-ink-200 px-5 py-3 text-sm focus:border-gold-500 focus:outline-none"
            />
            <Button type="submit" disabled={isSubmitting} size="md">
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {dict.stayConnected.submitLabel}
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setShowWhatsapp((open) => !open)}
            aria-expanded={showWhatsapp}
            className="mx-auto flex items-center gap-1 text-sm font-semibold text-navy-700 hover:underline"
          >
            {dict.stayConnected.whatsappToggleLabel}
            <ChevronDown className={cn("h-4 w-4 transition-transform", showWhatsapp && "rotate-180")} aria-hidden="true" />
          </button>

          {showWhatsapp && (
            <input
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={dict.stayConnected.whatsappPlaceholder}
              className="rounded-full border border-ink-200 px-5 py-3 text-sm focus:border-gold-500 focus:outline-none"
            />
          )}

          <p className="mt-2 text-[13px] leading-relaxed text-ink-500">
            {privacyBefore}
            <Link href={`/${locale}/legal/privacy`} className="underline hover:text-gold-700">
              {dict.footer.privacyPolicy}
            </Link>
            {privacyAfter}
          </p>
        </form>
      </div>
    </section>
  );
}
