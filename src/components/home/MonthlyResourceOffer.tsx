import Link from "next/link";
import { BookOpen, Check, Gift } from "lucide-react";
import { getDictionary } from "@/data/i18n";
import { SOCIAL_LINKS } from "@/data/social-media";
import { listBooks } from "@/lib/db";
import type { Locale } from "@/lib/utils";
import { BookCoverImage } from "@/components/books/BookCoverImage";
import { Button } from "@/components/ui/Button";

/**
 * Monthly Partner Resource Offer card, embedded inside the homepage's
 * "Get Involved + Give" section (not its own section) — surfaces
 * whichever live catalog entry is flagged `isMonthlySpecialOffer`
 * (editable from the Admin Portal) and within its active date range,
 * rendering nothing otherwise.
 */
export async function MonthlyResourceOffer({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);

  const books = await listBooks();
  const today = new Date().toISOString().slice(0, 10);
  const found = books.find(
    (book) =>
      book.isMonthlySpecialOffer &&
      (!book.monthlyOfferStartDate || book.monthlyOfferStartDate <= today) &&
      (!book.monthlyOfferEndDate || book.monthlyOfferEndDate >= today)
  );
  if (!found) return null;
  const offerBook = found;

  const title = locale === "am" ? offerBook.titleAm : offerBook.titleEn;

  return (
    <div className="flex flex-col items-center gap-8 rounded-2xl bg-white/5 p-6 sm:flex-row sm:p-8">
      <div className="relative h-48 w-36 shrink-0 overflow-hidden rounded-xl shadow-lift">
        {offerBook.coverImageUrl ? (
          <BookCoverImage src={offerBook.coverImageUrl} alt={title} fill className="object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-navy-800">
            <BookOpen className="h-10 w-10 text-gold-300" aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="flex-1 text-center sm:text-left">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500/15 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
          <Gift className="h-3.5 w-3.5" aria-hidden="true" />
          {dict.monthlyOffer.badge}
        </span>
        <h3 className="mt-4 text-balance font-display text-xl font-bold text-white sm:text-2xl">
          <span className="sm:hidden">{dict.monthlyOffer.titleMobile}</span>
          <span className="hidden sm:inline">{dict.monthlyOffer.title}</span>
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-navy-200">{dict.monthlyOffer.body}</p>

        <ul className="mt-4 flex flex-col gap-2 text-sm text-navy-100 sm:items-start">
          <li className="flex items-center gap-2">
            <Check className="h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
            {dict.monthlyOffer.bulletDigital}
          </li>
          <li className="flex items-center gap-2">
            <Check className="h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
            {dict.monthlyOffer.bulletPhysical}
          </li>
        </ul>

        <div className="mt-5 flex flex-wrap justify-center gap-3 sm:justify-start">
          <Button as="a" href={SOCIAL_LINKS.tithelyGivingUrl} size="md">
            {dict.monthlyOffer.claimCta}
          </Button>
          <Button as={Link} href={`/${locale}/books`} variant="secondary" size="md">
            {dict.monthlyOffer.exploreBookPackCta}
          </Button>
        </div>
      </div>
    </div>
  );
}
