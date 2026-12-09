"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone, ShoppingBag } from "lucide-react";
import { getDictionary } from "@/data/i18n";
import { DC_PHONE } from "@/data/locations";
import { swapLocaleInPathname, type Locale } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { useCart } from "@/components/providers/AppProviders";

/**
 * Tier 1 of the 2-tier header: a whisper-quiet utility strip carrying
 * only the D.C. sanctuary quick-contact (left) and Products / Cart /
 * Language (right) — Donate already lives in the main `Navbar` and the
 * Hero, so it isn't repeated here, and Contact/Search move to the main
 * nav rather than crowding this top sliver.
 */
export function TopUtilityBar({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const pathname = usePathname() ?? `/${locale}`;
  const { totalItems, setIsCartOpen } = useCart();

  // The Admin Portal is its own locked app shell (AdminShell) — the
  // public site's utility bar would stack on top of it and push the
  // admin header down the page.
  if (pathname.includes("/admin")) return null;

  return (
    <div className="border-b border-blue-600/30 bg-navy-950 text-sm text-slate-300">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-1.5 sm:px-6 lg:px-8">
        <a
          href={`tel:${DC_PHONE}`}
          aria-label={dict.mobileNav.callDcAria}
          className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 hover:text-amber-400 md:min-h-[28px] md:min-w-0 md:justify-start"
        >
          <Phone className="h-4 w-4 shrink-0 text-amber-500 md:h-3 md:w-3" aria-hidden="true" />
          <span className="hidden truncate md:inline">
            {dict.topBar.sanctuaryLabel} • {DC_PHONE}
          </span>
        </a>

        <div className="flex shrink-0 items-center gap-3">
          <Link href={`/${locale}/books`} className="hidden hover:text-amber-400 sm:inline">
            {dict.topBar.productsLabel}
          </Link>
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={dict.cart.openAria}
            className="relative flex min-h-11 min-w-11 touch-manipulation items-center justify-center hover:text-amber-400"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            {totalItems > 0 && (
              <span
                aria-hidden="true"
                className="absolute -right-2 -top-2 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-crimson-600 px-1 text-[9px] font-bold text-white"
              >
                {totalItems}
              </span>
            )}
          </button>

          <div
            className="flex items-center gap-0.5 rounded border border-navy-700 p-0.5"
            role="group"
            aria-label={dict.a11y.languageSwitcher}
          >
            <Link
              href={swapLocaleInPathname(pathname, "en")}
              aria-current={locale === "en" ? "true" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center rounded px-2 font-semibold transition-colors",
                locale === "en" ? "bg-amber-600 text-navy-950" : "text-navy-300 hover:text-white"
              )}
            >
              EN
            </Link>
            <Link
              href={swapLocaleInPathname(pathname, "am")}
              lang="am"
              aria-current={locale === "am" ? "true" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center rounded px-2 font-semibold transition-colors",
                locale === "am" ? "bg-amber-600 text-navy-950" : "text-navy-300 hover:text-white"
              )}
            >
              አማርኛ
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
