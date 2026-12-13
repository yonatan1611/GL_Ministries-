"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { getDictionary } from "@/data/i18n";
import { emailSmsSignupSchema } from "@/lib/validations";
import { postJson } from "@/lib/http";
import { type Locale } from "@/lib/utils";
import { useToast } from "@/components/providers/AppProviders";

/**
 * The footer's compact, email-only newsletter signup — the homepage's
 * `StayConnectedSignupSection` is the full form with checkboxes and an
 * optional WhatsApp number; this one is just an email field, a
 * Subscribe button, and one line of consent text, for visitors who
 * scroll all the way down without having signed up yet.
 */
export function FooterNewsletterForm({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    const payload = {
      channel: "email" as const,
      email,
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
    showToast(dict.footer.newsletterSuccessShort, "success");
  }

  const [consentBefore, consentAfter] = dict.footer.newsletterConsentTemplate.split("{privacyPolicyLink}");

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <label htmlFor="footer-newsletter-email" className="sr-only">
          {dict.footer.newsletterPlaceholder}
        </label>
        <input
          id="footer-newsletter-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={dict.footer.newsletterPlaceholder}
          className="min-w-0 flex-1 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:border-gold-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex shrink-0 items-center gap-1.5 rounded-full bg-gold-500 px-4 py-2 text-sm font-semibold text-navy-950 transition-colors hover:bg-gold-400 disabled:opacity-60"
        >
          {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
          {dict.footer.newsletterSubmit}
        </button>
      </div>
      <p className="text-xs leading-relaxed text-white/40">
        {consentBefore}
        <Link href={`/${locale}/legal/privacy`} className="underline hover:text-gold-400">
          {dict.footer.privacyPolicy}
        </Link>
        {consentAfter}
      </p>
    </form>
  );
}
