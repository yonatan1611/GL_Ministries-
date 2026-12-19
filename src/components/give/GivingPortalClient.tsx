"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CreditCard,
  ExternalLink,
  Gift,
  Heart,
  Landmark,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Wallet,
} from "lucide-react";
import { getDictionary } from "@/data/i18n";
import {
  donationSchema,
  DONATION_FUNDS,
  type DonationFund,
  type DonationPaymentMethod,
} from "@/lib/validations";
import { postJson } from "@/lib/http";
import { DC_EMAIL, DC_PHONE } from "@/data/locations";
import { SOCIAL_LINKS } from "@/data/social-media";
import { cn, type Locale } from "@/lib/utils";
import type { Book } from "@/types/ministry";
import { useToast } from "@/components/providers/AppProviders";
import { BookCoverImage } from "@/components/books/BookCoverImage";
import { StewardshipReceiptModal, type GivingReceiptData } from "@/components/give/StewardshipReceiptModal";
import { AnimatedContent } from "@/components/react-bits/AnimatedContent";

type Frequency = "one-time" | "monthly" | "annual";

const USD_PRESETS = [35, 50, 100, 250, 500];
const MONTHLY_PARTNER_USD = 35;

interface GivePayload {
  currency: "USD";
  amount: number;
  frequency: Frequency;
  fund: DonationFund;
  paymentMethod: DonationPaymentMethod;
  donorName: string;
  donorEmail: string;
  donorPhone?: string;
  prayerNote?: string;
  claimMonthlyBookOffer: boolean;
  /** Logs a book request without representing a real or completed gift
   *  — used when claiming the book alongside Card, Apple Pay, or
   *  Tithe.ly, none of which this site ever submits a real donation
   *  for (those are external hand-offs; only Check by Mail does). */
  claimOnly?: boolean;
  locale: Locale;
}

const PAYMENT_METHOD_ICONS: Record<DonationPaymentMethod, typeof CreditCard> = {
  card: CreditCard,
  apple_pay: Wallet,
  tithely: ExternalLink,
  check: Landmark,
};

interface FormState {
  donorName: string;
  donorEmail: string;
  donorPhone: string;
  prayerNote: string;
}

const EMPTY_FORM: FormState = { donorName: "", donorEmail: "", donorPhone: "", prayerNote: "" };

/**
 * USD-only Giving & Covenant Partnership Portal. Stripe card, Apple Pay /
 * Google Pay, Tithe.ly, and Check by Mail are the only payment rails —
 * there is no currency switcher and no local Ethiopian payment rail
 * here; Ethiopian branches and stations are supported through the
 * ministry's standard USD giving channels instead.
 */
export function GivingPortalClient({ locale, books }: { locale: Locale; books: Book[] }) {
  const dict = getDictionary(locale);
  const { showToast } = useToast();
  const searchParams = useSearchParams();
  const MONTHLY_OFFER_BOOK = books.find((book) => book.isMonthlySpecialOffer);

  const [amount, setAmount] = useState<number>(100);
  const [customAmountInput, setCustomAmountInput] = useState("");
  const [isCustomAmount, setIsCustomAmount] = useState(false);
  const [frequency, setFrequency] = useState<Frequency>("one-time");
  const [fund, setFund] = useState<DonationFund>(DONATION_FUNDS[0]);
  const [paymentMethod, setPaymentMethod] = useState<DonationPaymentMethod>("card");
  const [claimMonthlyBookOffer, setClaimMonthlyBookOffer] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<GivingReceiptData | null>(null);
  const [isClaimingBook, setIsClaimingBook] = useState(false);
  const [bookClaimed, setBookClaimed] = useState(false);

  // Deep-linked from the homepage Monthly Offer banner
  // (`/give?offer=<slug>#partnership`) — pre-selects Monthly Partner
  // giving and the book-offer checkbox so the visitor lands one click
  // from claiming it.
  useEffect(() => {
    const offerSlug = searchParams.get("offer");
    if (!offerSlug || !MONTHLY_OFFER_BOOK || offerSlug !== MONTHLY_OFFER_BOOK.slug) return;
    setFrequency("monthly");
    setClaimMonthlyBookOffer(true);
    setAmount(MONTHLY_PARTNER_USD);
    // MONTHLY_OFFER_BOOK is derived fresh each render from `books` — depend
    // on that root input rather than the derived value itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, books]);

  const paymentOptions: { value: DonationPaymentMethod; label: string }[] = [
    { value: "card", label: dict.give.paymentCardLabel },
    { value: "apple_pay", label: dict.give.paymentApplePayLabel },
    { value: "tithely", label: dict.give.paymentTithelyLabel },
    { value: "check", label: dict.give.paymentCheckLabel },
  ];

  // Tithe.ly's hosted give page genuinely supports pre-filling the
  // amount (in cents) and locking it to a one-time gift via URL query
  // params — unlike Clover's widget, which has no equivalent hook. It
  // has no documented param for our `fund`, so that still isn't carried
  // over (donors pick a fund directly on Tithe.ly's own page instead).
  const tithelyUrl = new URL(SOCIAL_LINKS.tithelyGivingUrl);
  tithelyUrl.searchParams.set("amount", String(Math.round(amount * 100)));
  if (frequency === "one-time") tithelyUrl.searchParams.set("frequency", "one-time");
  const tithelyHref = tithelyUrl.toString();

  function handlePresetClick(value: number) {
    setAmount(value);
    setIsCustomAmount(false);
    setCustomAmountInput("");
  }

  function handleCustomAmountChange(value: string) {
    setCustomAmountInput(value);
    setIsCustomAmount(true);
    const parsed = Number(value);
    if (!Number.isNaN(parsed) && parsed > 0) setAmount(parsed);
  }

  async function submitDonation(payload: GivePayload) {
    setIsSubmitting(true);
    const { result } = await postJson<GivingReceiptData & { redirectUrl?: string }>("/api/give", payload);
    setIsSubmitting(false);

    if (!result || !result.success) {
      showToast((result && !result.success && result.error) || dict.forms.error, "error");
      return;
    }

    if (result.data.redirectUrl) {
      window.location.href = result.data.redirectUrl;
      return;
    }

    setReceipt(result.data);
    setForm(EMPTY_FORM);
    showToast(dict.give.receiptThankYou, "success");
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    const payload: GivePayload = {
      currency: "USD",
      amount,
      frequency,
      fund,
      paymentMethod,
      donorName: form.donorName,
      donorEmail: form.donorEmail,
      donorPhone: form.donorPhone || undefined,
      prayerNote: form.prayerNote || undefined,
      claimMonthlyBookOffer,
      locale,
    };

    const localCheck = donationSchema.safeParse(payload);
    if (!localCheck.success) {
      const fieldErrors: Partial<Record<string, string>> = {};
      for (const issue of localCheck.error.issues) {
        fieldErrors[String(issue.path[0])] = issue.message;
      }
      setErrors(fieldErrors);
      showToast(dict.forms.error, "error");
      return;
    }

    setErrors({});
    await submitDonation(payload);
  }

  // Card, Apple Pay, and Tithe.ly are all completed on an external site
  // this app never observes — the main form above only ever submits
  // for Check by Mail. This lets a donor on any of those three rails
  // still log a book request (just name/email) without it being
  // mistaken for a real or completed gift; `claimOnly: true` tells
  // `POST /api/give` to record it as a pending request only.
  async function handleClaimBookOnly() {
    const payload: GivePayload = {
      currency: "USD",
      amount,
      frequency,
      fund,
      paymentMethod,
      donorName: form.donorName,
      donorEmail: form.donorEmail,
      donorPhone: form.donorPhone || undefined,
      prayerNote: form.prayerNote || undefined,
      claimMonthlyBookOffer: true,
      claimOnly: true,
      locale,
    };

    const localCheck = donationSchema.safeParse(payload);
    if (!localCheck.success) {
      const fieldErrors: Partial<Record<string, string>> = {};
      for (const issue of localCheck.error.issues) {
        fieldErrors[String(issue.path[0])] = issue.message;
      }
      setErrors(fieldErrors);
      showToast(dict.forms.error, "error");
      return;
    }

    setErrors({});
    setIsClaimingBook(true);
    const { result } = await postJson<{ referenceId: string }>("/api/give", payload);
    setIsClaimingBook(false);

    if (!result || !result.success) {
      showToast((result && !result.success && result.error) || dict.forms.error, "error");
      return;
    }

    setBookClaimed(true);
    showToast(dict.give.claimBookOnlyConfirmation, "success");
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      {/* Left column: giving form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-6 lg:col-span-2">
        {MONTHLY_OFFER_BOOK && (
          <div
            id="partnership"
            className="flex flex-col items-center gap-6 rounded-2xl border border-gold-300 bg-gold-50 p-6 text-center shadow-sm sm:flex-row sm:items-center sm:text-left"
          >
            {MONTHLY_OFFER_BOOK.coverImageUrl && (
              <div className="relative h-40 w-28 shrink-0 overflow-hidden rounded-xl border border-gold-500/40 shadow-md">
                <BookCoverImage
                  src={MONTHLY_OFFER_BOOK.coverImageUrl}
                  alt={locale === "am" ? MONTHLY_OFFER_BOOK.titleAm : MONTHLY_OFFER_BOOK.titleEn}
                  fill
                  className="object-cover"
                />
              </div>
            )}
            <div className="flex-1">
              <h2 className="flex items-center justify-center gap-2 font-display text-lg font-bold text-navy-900 sm:justify-start sm:text-xl">
                <Gift className="h-5 w-5 shrink-0 text-gold-600" aria-hidden="true" />
                {dict.give.partnershipBannerTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">{dict.give.partnershipBannerBody}</p>

              <label className="mt-4 flex items-start gap-2.5 rounded-lg border border-gold-300 bg-white p-3 text-left text-sm text-ink-700">
                <input
                  type="checkbox"
                  checked={claimMonthlyBookOffer}
                  onChange={(e) => setClaimMonthlyBookOffer(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-gold-600"
                />
                <span>
                  {dict.give.claimOfferCheckboxTemplate
                    .replace("{author}", locale === "am" ? MONTHLY_OFFER_BOOK.authorAm : MONTHLY_OFFER_BOOK.authorEn)
                    .replace("{title}", locale === "am" ? MONTHLY_OFFER_BOOK.titleAm : MONTHLY_OFFER_BOOK.titleEn)}
                </span>
              </label>
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-ink-200 bg-white p-6 shadow-sm">
          <div className="mt-6">
            <p className="text-sm font-semibold text-navy-800">{dict.give.amountSectionLabel}</p>
            <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-5 sm:gap-2">
              {USD_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handlePresetClick(preset)}
                  aria-pressed={!isCustomAmount && amount === preset}
                  className={cn(
                    "min-h-[48px] touch-manipulation rounded-lg border px-3 py-2.5 text-sm font-semibold transition-transform active:scale-[0.98]",
                    !isCustomAmount && amount === preset
                      ? "border-gold-600 bg-gold-50 text-gold-800"
                      : "border-ink-300 text-ink-600 hover:bg-ivory-50"
                  )}
                >
                  {`$${preset}`}
                  {preset === MONTHLY_PARTNER_USD && (
                    <span className="ml-1 block text-[10px] font-normal text-gold-700">
                      {dict.give.monthlyPartnerSuffix}
                    </span>
                  )}
                </button>
              ))}
            </div>
            <div className="mt-3">
              <label htmlFor="give-custom-amount" className="sr-only">
                {dict.give.customAmountLabel}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink-400">$</span>
                <input
                  id="give-custom-amount"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  placeholder={dict.give.customAmountLabel}
                  value={customAmountInput}
                  onChange={(e) => handleCustomAmountChange(e.target.value)}
                  className={cn(
                    "w-full rounded-lg border py-2.5 pl-8 pr-3 text-sm focus:border-gold-500 focus:outline-none",
                    isCustomAmount ? "border-gold-500" : "border-ink-300"
                  )}
                />
              </div>
              {errors.amount && <p className="mt-1 text-xs text-red-600">{errors.amount}</p>}
            </div>
          </div>

          <div className="mt-6">
            <p className="text-sm font-semibold text-navy-800">{dict.give.paymentMethodLabel}</p>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {paymentOptions.map((option) => {
                const Icon = PAYMENT_METHOD_ICONS[option.value];
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setPaymentMethod(option.value)}
                    aria-pressed={paymentMethod === option.value}
                    className={cn(
                      "flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium",
                      paymentMethod === option.value
                        ? "border-gold-600 bg-gold-50 text-gold-800"
                        : "border-ink-300 text-ink-600 hover:bg-ivory-50"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {paymentMethod === "card" && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-gold-400 bg-gold-50 p-4">
              <p className="text-sm text-gold-800">{dict.give.cloverBoxBody}</p>
              <a
                href={SOCIAL_LINKS.cloverGivingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex shrink-0 items-center gap-1.5 rounded-lg bg-gold-600 px-4 py-2 text-sm font-semibold text-white hover:bg-gold-700"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                {dict.give.launchCloverCta}
              </a>
            </div>
          )}

          {paymentMethod === "apple_pay" && (
            <div className="mt-5 rounded-xl border border-dashed border-gold-400 bg-gold-50 p-4">
              <p className="text-sm text-gold-800">{dict.give.zelleBoxBodyTemplate.replace("{phone}", DC_PHONE)}</p>
            </div>
          )}

          {paymentMethod === "tithely" && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-gold-400 bg-gold-50 p-4">
              <p className="text-sm text-gold-800">{dict.give.tithelyBoxBody}</p>
              <a
                href={tithelyHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex shrink-0 items-center gap-1.5 rounded-lg bg-gold-600 px-4 py-2 text-sm font-semibold text-white hover:bg-gold-700"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                {dict.give.launchTithelyCta}
              </a>
            </div>
          )}

          {paymentMethod === "check" && (
            <div className="mt-5 rounded-xl border border-dashed border-gold-400 bg-gold-50 p-4">
              <p className="text-sm text-gold-800">{dict.give.checkBoxBody}</p>
              <p className="mt-2 text-sm font-semibold text-navy-900">Gospel Light Church</p>
              <p className="text-sm text-gold-700">85 South Bragg St, Suite 600, Alexandria, VA 22312</p>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-ink-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-navy-800">{dict.give.sectionTitle}</p>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {(["one-time", "monthly", "annual"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setFrequency(option)}
                aria-pressed={frequency === option}
                className={cn(
                  "rounded-lg border px-3 py-2.5 text-sm font-medium",
                  frequency === option
                    ? "border-gold-600 bg-gold-50 text-gold-800"
                    : "border-ink-300 text-ink-600 hover:bg-ivory-50"
                )}
              >
                {option === "one-time"
                  ? dict.give.frequencyOneTime
                  : option === "monthly"
                    ? dict.give.frequencyMonthly
                    : dict.give.frequencyAnnual}
              </button>
            ))}
          </div>

          {frequency !== "one-time" && (
            <p className="mt-3 text-xs leading-relaxed text-ink-500">
              {paymentMethod === "tithely"
                ? dict.give.frequencyNoteTithely
                : paymentMethod === "card"
                  ? dict.give.frequencyNoteCard
                  : paymentMethod === "apple_pay"
                    ? dict.give.frequencyNoteApplePay
                    : dict.give.frequencyNoteCheck}
            </p>
          )}

          {paymentMethod === "check" && (
            <div className="mt-5">
              <label htmlFor="give-fund" className="mb-1 block text-sm font-semibold text-navy-800">
                {dict.give.fundLabel}
              </label>
              <select
                id="give-fund"
                value={fund}
                onChange={(e) => setFund(e.target.value as DonationFund)}
                className="w-full rounded-lg border border-ink-300 px-3 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
              >
                {DONATION_FUNDS.map((option) => (
                  <option key={option} value={option}>
                    {dict.give.funds[option]}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Card, Apple Pay, and Tithe.ly donors complete their actual
            gift directly on Clover/Tithe.ly's own hosted page (or, for
            Apple Pay/Zelle, in their own banking app) — this form never
            submits a real donation for those three rails. It still
            shows up here when claiming the book, purely to collect the
            name/email for that separate, decoupled claim-only request
            (see `handleClaimBookOnly`). */}
        {(paymentMethod === "check" || claimMonthlyBookOffer) && (
          <div className="rounded-2xl border border-ink-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-navy-800">{dict.give.donorDetailsTitle}</p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="give-name" className="mb-1 block text-xs font-medium text-ink-600">
                  {dict.forms.fullName}
                </label>
                <input
                  id="give-name"
                  type="text"
                  autoComplete="name"
                  value={form.donorName}
                  onChange={(e) => setForm((f) => ({ ...f, donorName: e.target.value }))}
                  className={cn(
                    "w-full rounded-lg border px-3 py-2 text-sm",
                    errors.donorName ? "border-red-500" : "border-ink-300"
                  )}
                />
                {errors.donorName && <p className="mt-1 text-xs text-red-600">{errors.donorName}</p>}
              </div>
              <div>
                <label htmlFor="give-email" className="mb-1 block text-xs font-medium text-ink-600">
                  {dict.forms.email}
                </label>
                <input
                  id="give-email"
                  type="email"
                  autoComplete="email"
                  value={form.donorEmail}
                  onChange={(e) => setForm((f) => ({ ...f, donorEmail: e.target.value }))}
                  className={cn(
                    "w-full rounded-lg border px-3 py-2 text-sm",
                    errors.donorEmail ? "border-red-500" : "border-ink-300"
                  )}
                />
                {errors.donorEmail && <p className="mt-1 text-xs text-red-600">{errors.donorEmail}</p>}
              </div>
              <div>
                <label htmlFor="give-phone" className="mb-1 block text-xs font-medium text-ink-600">
                  {dict.forms.phone}
                </label>
                <input
                  id="give-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={form.donorPhone}
                  onChange={(e) => setForm((f) => ({ ...f, donorPhone: e.target.value }))}
                  className="w-full rounded-lg border border-ink-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="mt-4">
              <label htmlFor="give-prayer-note" className="mb-1 block text-xs font-medium text-ink-600">
                {dict.forms.prayerNote}
              </label>
              <textarea
                id="give-prayer-note"
                rows={3}
                value={form.prayerNote}
                onChange={(e) => setForm((f) => ({ ...f, prayerNote: e.target.value }))}
                className="w-full rounded-lg border border-ink-300 px-3 py-2 text-sm"
              />
            </div>

            {paymentMethod === "check" ? (
              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-gold-600 px-4 py-3 text-sm font-semibold text-white hover:bg-gold-700 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Heart className="h-4 w-4" aria-hidden="true" />
                )}
                {dict.give.submitGift}
              </button>
            ) : bookClaimed ? (
              <p className="mt-5 rounded-lg border border-dashed border-gold-400 bg-gold-50 p-3 text-sm font-medium text-gold-800">
                {dict.give.claimBookOnlyConfirmation}
              </p>
            ) : (
              <>
                <p className="mt-4 text-xs leading-relaxed text-ink-500">{dict.give.claimBookOnlyHelper}</p>
                <button
                  type="button"
                  onClick={handleClaimBookOnly}
                  disabled={isClaimingBook}
                  className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg bg-gold-600 px-4 py-3 text-sm font-semibold text-white hover:bg-gold-700 disabled:opacity-60"
                >
                  {isClaimingBook ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Gift className="h-4 w-4" aria-hidden="true" />
                  )}
                  {dict.give.claimBookOnlyCta}
                </button>
              </>
            )}
          </div>
        )}
      </form>

      {/* Right column: mail-in giving */}
      <div className="flex flex-col gap-6">
        <AnimatedContent distance={30} duration={0.6} className="rounded-2xl border border-ink-200 bg-white p-6 shadow-sm">
          <p className="font-display text-base font-bold text-navy-900">{dict.give.checkWireTitle}</p>

          <div className="mt-4 border-t border-ink-100 pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">
              {dict.give.usOfficeGiveLabel}
            </p>
            <p className="mt-1 text-xs text-ink-500">
              {dict.give.payableToLabel}: <span className="font-medium text-navy-900">Gospel Light Church</span>
            </p>
            <p className="mt-2 flex items-start gap-2 text-sm text-ink-600">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
              85 South Bragg Street, Suite 600, Alexandria, VA 22312
            </p>
            <a href={`tel:${DC_PHONE}`} className="mt-1 flex items-center gap-2 text-sm text-ink-600 hover:text-gold-700">
              <Phone className="h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
              {DC_PHONE}
            </a>
            <a href={`mailto:${DC_EMAIL}`} className="flex items-center gap-2 text-sm text-ink-600 hover:text-gold-700">
              <Mail className="h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
              {DC_EMAIL}
            </a>
          </div>
        </AnimatedContent>
      </div>

      <StewardshipReceiptModal locale={locale} receipt={receipt} onClose={() => setReceipt(null)} />
    </div>
  );
}
