"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, MapPin, Menu, Phone, Search, ShoppingBag, X } from "lucide-react";
import { getDictionary } from "@/data/i18n";
import { SOCIAL_LINKS } from "@/data/social-media";
import { DC_PHONE } from "@/data/locations";
import { resolveSiteSearchHref } from "@/lib/siteSearch";
import { cn, swapLocaleInPathname, type Locale } from "@/lib/utils";
import { useCart } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/Button";
import { LogoWordmark } from "@/components/ui/LogoWordmark";

interface NavLink {
  href: string;
  label: string;
}

const SANCTUARY_ADDRESS = "85 South Bragg St, Suite 600, Alexandria, VA 22312";
const DC_DIRECTIONS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SANCTUARY_ADDRESS)}`;

/**
 * Transparent over the hero, ivory + blur once the page scrolls past
 * it (or on any page that has no hero to float over). Max 6 primary
 * items + a separate gold Give button, per the design system.
 */
export function Navbar({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const pathname = usePathname() ?? `/${locale}`;
  const router = useRouter();
  const { totalItems, setIsCartOpen } = useCart();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<"about" | "ministry" | null>(null);
  const [mobileOpenGroup, setMobileOpenGroup] = useState<"about" | "ministry" | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const aboutRef = useRef<HTMLDivElement>(null);
  const ministryRef = useRef<HTMLDivElement>(null);

  const isHome = pathname === `/${locale}`;
  const transparent = isHome && !scrolled;

  function handleSearchSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(resolveSiteSearchHref(locale, searchQuery));
    setIsSearchOpen(false);
    setSearchQuery("");
  }

  const aboutLinks: NavLink[] = [
    { href: `/${locale}/about#apostle-daniel`, label: dict.about.navApostle },
    { href: `/${locale}/about#pastor-aberham`, label: dict.about.navPastor },
    { href: `/${locale}/about#vision`, label: dict.about.navOverview },
    { href: `/${locale}/about#history`, label: dict.about.navHistory },
    { href: `/${locale}/sermons?topic=Holy+Spirit`, label: dict.about.navWorship },
    { href: `/${locale}/sermons?topic=Revival+%26+Repentance`, label: dict.about.navTestimonies },
    { href: `/${locale}/locations`, label: dict.nav.locations },
  ];

  const ministryLinks: NavLink[] = [
    { href: `/${locale}/sermons`, label: dict.nav.vodSermons },
    { href: `/${locale}#todays-scripture`, label: dict.nav.todaysScripture },
    { href: `/${locale}/about#salvation`, label: dict.nav.faithWalk },
  ];

  const primaryLinks: NavLink[] = [
    { href: `/${locale}#upcoming-events`, label: dict.nav.events },
    { href: `/${locale}#global-prayer-army`, label: dict.nav.prayerArmy },
    { href: `/${locale}/give#partnership`, label: dict.nav.partnership },
  ];

  function isActive(href: string) {
    const path = href.split("#")[0] || `/${locale}`;
    if (path === `/${locale}`) return pathname === path;
    return pathname === path || pathname.startsWith(`${path}/`);
  }

  const isAboutActive = pathname === `/${locale}/about` || pathname.startsWith(`/${locale}/about/`);
  const isMinistryActive = pathname === `/${locale}/sermons` || pathname.startsWith(`/${locale}/sermons/`);

  useEffect(() => {
    setIsMobileOpen(false);
    setOpenDropdown(null);
  }, [pathname]);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 24);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock the background page while the full-screen mobile drawer is
  // open so it doesn't scroll underneath the overlay.
  useEffect(() => {
    if (!isMobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isMobileOpen]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setIsMobileOpen(false);
      setOpenDropdown(null);
    }
    function onClickOutside(event: MouseEvent) {
      if (aboutRef.current && !aboutRef.current.contains(event.target as Node) && openDropdown === "about") {
        setOpenDropdown(null);
      }
      if (
        ministryRef.current &&
        !ministryRef.current.contains(event.target as Node) &&
        openDropdown === "ministry"
      ) {
        setOpenDropdown(null);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("click", onClickOutside);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("click", onClickOutside);
    };
  }, [openDropdown]);

  // The Admin Portal is its own locked app shell (AdminShell) — the
  // public site's navbar would stack on top of it and push the admin
  // header down the page. (After every hook above, per the rules of
  // hooks — this component still renders for every other route.)
  if (pathname.includes("/admin")) return null;

  const linkBase = "whitespace-nowrap border-b-2 border-transparent py-1 text-sm font-medium transition-colors";
  const linkIdle = transparent ? "text-white/90 hover:border-gold-400 hover:text-white" : "text-ink-700 hover:border-gold-500 hover:text-navy-900";
  const linkActiveClass = transparent ? "border-gold-400 text-white" : "border-gold-500 text-navy-900";

  function NavDropdown({
    id,
    label,
    isGroupActive,
    links,
    containerRef,
  }: {
    id: "about" | "ministry";
    label: string;
    isGroupActive: boolean;
    links: NavLink[];
    containerRef: React.RefObject<HTMLDivElement | null>;
  }) {
    const isOpen = openDropdown === id;
    return (
      <div
        ref={containerRef}
        className="relative"
        onMouseEnter={() => setOpenDropdown(id)}
        onMouseLeave={() => setOpenDropdown(null)}
      >
        <button
          type="button"
          aria-haspopup="true"
          aria-expanded={isOpen}
          aria-controls={`${id}-dropdown-menu`}
          onClick={() => setOpenDropdown((current) => (current === id ? null : id))}
          className={cn("flex items-center gap-1", linkBase, isGroupActive ? linkActiveClass : linkIdle)}
        >
          {label}
          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        {isOpen && (
          <div
            id={`${id}-dropdown-menu`}
            role="menu"
            aria-label={label}
            className="absolute left-0 top-full z-50 w-64 rounded-2xl bg-white p-2 shadow-lift"
          >
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                role="menuitem"
                onClick={() => setOpenDropdown(null)}
                className="block rounded-xl px-4 py-2.5 text-sm font-medium text-ink-700 transition-colors hover:bg-ivory-100 hover:text-navy-900"
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-colors duration-300",
        transparent ? "bg-transparent" : "border-b border-ink-900/5 bg-ivory-50/95 shadow-soft backdrop-blur-md"
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <Link href={`/${locale}`} className="flex min-w-0 items-center gap-3">
          <Image
            src="/brand/glm-logo.jpg"
            alt=""
            width={40}
            height={40}
            priority
            className="h-10 w-10 shrink-0 rounded-full object-cover shadow-sm ring-1 ring-black/5"
          />
          <span className="hidden min-w-0 flex-col leading-tight sm:flex">
            <LogoWordmark
              label={locale === "am" ? dict.brand.name : "GOSPEL LIGHT"}
              tone={transparent ? "dark" : "light"}
            />
            <span
              className={cn(
                "mt-0.5 truncate text-[10px] font-semibold uppercase tracking-[0.18em]",
                transparent ? "text-white/70" : "text-ink-500"
              )}
            >
              {locale === "am" ? dict.brand.tagline : "Ministries International"}
            </span>
          </span>
          <span className={cn("truncate font-display text-base font-bold sm:hidden", transparent ? "text-white" : "text-navy-900")}>
            {locale === "am" ? dict.brand.name : "Gospel Light"}
          </span>
        </Link>

        <nav aria-label={dict.a11y.primaryNav} className="hidden items-center gap-5 xl:flex">
          <Link
            href={`/${locale}`}
            aria-current={pathname === `/${locale}` ? "page" : undefined}
            className={cn(linkBase, pathname === `/${locale}` ? linkActiveClass : linkIdle)}
          >
            {dict.nav.home}
          </Link>

          <NavDropdown id="about" label={dict.nav.about} isGroupActive={isAboutActive} links={aboutLinks} containerRef={aboutRef} />

          <Link
            href={primaryLinks[0]!.href}
            aria-current={isActive(primaryLinks[0]!.href) ? "page" : undefined}
            className={cn(linkBase, isActive(primaryLinks[0]!.href) ? linkActiveClass : linkIdle)}
          >
            {primaryLinks[0]!.label}
          </Link>

          <NavDropdown
            id="ministry"
            label={dict.nav.ministryTeaching}
            isGroupActive={isMinistryActive}
            links={ministryLinks}
            containerRef={ministryRef}
          />

          {primaryLinks.slice(1).map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn(linkBase, isActive(link.href) ? linkActiveClass : linkIdle)}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          {isSearchOpen ? (
            <form onSubmit={handleSearchSubmit} className="hidden items-center gap-1 sm:flex">
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={dict.nav.searchPlaceholder}
                aria-label={dict.nav.searchAria}
                className={cn(
                  "w-40 rounded-full border px-3 py-1.5 text-sm focus:outline-none sm:w-52",
                  transparent
                    ? "border-white/30 bg-white/10 text-white placeholder:text-white/60 focus:border-gold-400"
                    : "border-ink-200 bg-white text-ink-900 focus:border-gold-500"
                )}
              />
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                aria-label={dict.buttons.close}
                className={cn("flex h-9 w-9 touch-manipulation items-center justify-center", transparent ? "text-white" : "text-ink-700")}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label={dict.nav.searchAria}
              className={cn("hidden touch-manipulation items-center sm:flex", transparent ? "text-white/90 hover:text-white" : "text-ink-700 hover:text-navy-900")}
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={dict.cart.openAria}
            className={cn(
              "relative hidden h-9 w-9 touch-manipulation items-center justify-center sm:flex",
              transparent ? "text-white/90 hover:text-white" : "text-ink-700 hover:text-navy-900"
            )}
          >
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
            {totalItems > 0 && (
              <span
                aria-hidden="true"
                className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold-500 px-1 text-[10px] font-bold text-navy-950"
              >
                {totalItems}
              </span>
            )}
          </button>

          <div
            className={cn(
              "hidden items-center gap-0.5 rounded-full p-0.5 sm:flex",
              transparent ? "border border-white/25" : "border border-ink-200"
            )}
            role="group"
            aria-label={dict.a11y.languageSwitcher}
          >
            <Link
              href={swapLocaleInPathname(pathname, "en")}
              aria-current={locale === "en" ? "true" : undefined}
              className={cn(
                "inline-flex h-9 min-w-[2.75rem] items-center justify-center rounded-full px-2.5 text-xs font-semibold transition-colors",
                locale === "en" ? "bg-gold-500 text-navy-950" : transparent ? "text-white/80 hover:text-white" : "text-ink-600 hover:text-navy-900"
              )}
            >
              EN
            </Link>
            <Link
              href={swapLocaleInPathname(pathname, "am")}
              lang="am"
              aria-current={locale === "am" ? "true" : undefined}
              className={cn(
                "inline-flex h-9 min-w-[2.75rem] items-center justify-center rounded-full px-2.5 text-xs font-semibold transition-colors",
                locale === "am" ? "bg-gold-500 text-navy-950" : transparent ? "text-white/80 hover:text-white" : "text-ink-600 hover:text-navy-900"
              )}
            >
              አማ
            </Link>
          </div>

          <Button as="a" href={SOCIAL_LINKS.tithelyGivingUrl} size="md" className="hidden sm:inline-flex">
            {dict.nav.give}
          </Button>

          <button
            type="button"
            aria-expanded={isMobileOpen}
            aria-controls="mobile-navigation-menu"
            aria-label={isMobileOpen ? dict.a11y.closeMenu : dict.a11y.openMenu}
            onClick={() => setIsMobileOpen((open) => !open)}
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-full xl:hidden",
              transparent ? "text-white hover:bg-white/10" : "text-navy-900 hover:bg-navy-900/5"
            )}
          >
            {isMobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {isMobileOpen && createPortal((
        <nav
          id="mobile-navigation-menu"
          aria-label={dict.a11y.mobileNav}
          className="fixed inset-0 z-30 overflow-y-auto overscroll-contain bg-navy-950 px-5 pb-28 pt-24 xl:hidden"
        >
          <form onSubmit={handleSearchSubmit} className="mb-5 flex items-center gap-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={dict.nav.searchPlaceholder}
              aria-label={dict.nav.searchAria}
              className="min-h-11 w-full rounded-full border border-white/15 bg-white/5 px-4 text-sm text-white placeholder:text-white/50 focus:border-gold-400 focus:outline-none"
            />
            <button
              type="submit"
              aria-label={dict.nav.searchAria}
              className="flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-full bg-white/10 text-gold-400"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <ul className="flex flex-col gap-1">
            <li>
              <Link
                href={`/${locale}`}
                className="block touch-manipulation rounded-xl px-3 py-3 font-display text-xl font-semibold text-white transition-transform active:scale-[0.98]"
              >
                {dict.nav.home}
              </Link>
            </li>
            <li>
              <button
                type="button"
                aria-expanded={mobileOpenGroup === "about"}
                onClick={() => setMobileOpenGroup((g) => (g === "about" ? null : "about"))}
                className="flex min-h-11 w-full touch-manipulation items-center justify-between rounded-xl px-3 py-3 font-display text-xl font-semibold text-white transition-transform active:scale-[0.98]"
              >
                {dict.nav.about}
                <ChevronDown className={cn("h-5 w-5 text-gold-400 transition-transform", mobileOpenGroup === "about" && "rotate-180")} aria-hidden="true" />
              </button>
              {mobileOpenGroup === "about" && (
                <ul className="ml-3 mt-1 flex flex-col gap-1 border-l border-white/10 pl-4">
                  {aboutLinks.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="block touch-manipulation rounded-lg px-3 py-2.5 text-sm text-white/75 transition-transform active:scale-[0.98]">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
            <li>
              <Link
                href={primaryLinks[0]!.href}
                className="block touch-manipulation rounded-xl px-3 py-3 font-display text-xl font-semibold text-white transition-transform active:scale-[0.98]"
              >
                {primaryLinks[0]!.label}
              </Link>
            </li>
            <li>
              <button
                type="button"
                aria-expanded={mobileOpenGroup === "ministry"}
                onClick={() => setMobileOpenGroup((g) => (g === "ministry" ? null : "ministry"))}
                className="flex min-h-11 w-full touch-manipulation items-center justify-between rounded-xl px-3 py-3 font-display text-xl font-semibold text-white transition-transform active:scale-[0.98]"
              >
                {dict.nav.ministryTeaching}
                <ChevronDown className={cn("h-5 w-5 text-gold-400 transition-transform", mobileOpenGroup === "ministry" && "rotate-180")} aria-hidden="true" />
              </button>
              {mobileOpenGroup === "ministry" && (
                <ul className="ml-3 mt-1 flex flex-col gap-1 border-l border-white/10 pl-4">
                  {ministryLinks.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="block touch-manipulation rounded-lg px-3 py-2.5 text-sm text-white/75 transition-transform active:scale-[0.98]">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
            {primaryLinks.slice(1).map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="block touch-manipulation rounded-xl px-3 py-3 font-display text-xl font-semibold text-white transition-transform active:scale-[0.98]">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex items-center justify-center gap-2 rounded-full border border-white/15 p-1" role="group" aria-label={dict.a11y.languageSwitcher}>
            <Link
              href={swapLocaleInPathname(pathname, "en")}
              className={cn("flex h-11 flex-1 items-center justify-center rounded-full text-sm font-semibold", locale === "en" ? "bg-gold-500 text-navy-950" : "text-white/70")}
            >
              EN
            </Link>
            <Link
              href={swapLocaleInPathname(pathname, "am")}
              lang="am"
              className={cn("flex h-11 flex-1 items-center justify-center rounded-full text-sm font-semibold", locale === "am" ? "bg-gold-500 text-navy-950" : "text-white/70")}
            >
              አማርኛ
            </Link>
          </div>

          <Button
            as="a"
            href={SOCIAL_LINKS.tithelyGivingUrl}
            size="lg"
            className="mt-4 w-full"
            onClick={() => setIsMobileOpen(false)}
          >
            {dict.nav.give}
          </Button>

          <div className="mt-6 flex flex-col gap-2 rounded-2xl bg-white/5 p-3">
            <a
              href={`tel:${DC_PHONE}`}
              className="flex min-h-11 touch-manipulation items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white transition-transform active:scale-[0.98] hover:bg-white/5"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-500/15 text-gold-400">
                <Phone className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </span>
              <span>
                {dict.a11y.callDcSanctuary}
                <span className="block text-xs font-normal text-white/50">{DC_PHONE}</span>
              </span>
            </a>
            <a
              href={DC_DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 touch-manipulation items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white transition-transform active:scale-[0.98] hover:bg-white/5"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-500/15 text-gold-400">
                <MapPin className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </span>
              <span>
                {dict.a11y.directionsToDc}
                <span className="block text-xs font-normal text-white/50">{SANCTUARY_ADDRESS}</span>
              </span>
            </a>
          </div>
        </nav>
      ), document.body)}
    </header>
  );
}
