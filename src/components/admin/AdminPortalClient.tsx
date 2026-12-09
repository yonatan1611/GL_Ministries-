"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Eye, EyeOff, Loader2, LockKeyhole, Mail } from "lucide-react";
import { getDictionary } from "@/data/i18n";
import { CONTACT_EMAILS } from "@/lib/env";
import type { Locale } from "@/lib/utils";
import type {
  BookOrderRecord,
  DonationRecord,
  PrayerRequestRecord,
  RsvpRecord,
  SubscriberRecord,
} from "@/lib/db";
import type {
  Book,
  BranchLocation,
  DailyDevotional,
  HeroMontageClip,
  MinistryEvent,
  NewsHighlight,
  Sermon,
} from "@/types/ministry";
import { AdminShell, type AdminModuleId, type DateRangeFilter } from "@/components/admin/AdminShell";
import { AdminOverviewModule } from "@/components/admin/AdminOverviewModule";
import { AdminGivingModule } from "@/components/admin/AdminGivingModule";
import { AdminBooksModule } from "@/components/admin/AdminBooksModule";
import { AdminDevotionalsModule } from "@/components/admin/AdminDevotionalsModule";
import { AdminSermonsModule } from "@/components/admin/AdminSermonsModule";
import { AdminPrayerModule } from "@/components/admin/AdminPrayerModule";
import { AdminEventsModule } from "@/components/admin/AdminEventsModule";
import { AdminBranchesAndSubscribersModule } from "@/components/admin/AdminBranchesAndSubscribersModule";
import { AdminUpdatesModule } from "@/components/admin/AdminUpdatesModule";

export interface AdminSnapshot {
  donations: DonationRecord[];
  bookOrders: BookOrderRecord[];
  prayerRequests: PrayerRequestRecord[];
  subscribers: SubscriberRecord[];
  rsvps: RsvpRecord[];
  books: Book[];
  events: MinistryEvent[];
  sermons: Sermon[];
  dailyDevotionals: DailyDevotional[];
  locations: BranchLocation[];
  newsUpdates: NewsHighlight[];
  heroClips: HeroMontageClip[];
}

/**
 * Passcode-gated Ministry Admin Portal shell — login form (with a
 * 1-click demo sign-in), the single aggregated `GET /api/admin/data`
 * fetch every module reads from, and the `AdminShell` sidebar/top-bar
 * layout + module router. Modules mutate through their own endpoints
 * and call `refresh()` afterward so every view reflects the real,
 * current state of the Neon Postgres database.
 */
export function AdminPortalClient({
  locale,
  initialAuthenticated,
}: {
  locale: Locale;
  initialAuthenticated: boolean;
}) {
  const dict = getDictionary(locale);
  const [isAuthenticated, setIsAuthenticated] = useState(initialAuthenticated);
  const [passcode, setPasscode] = useState("");
  const [showPasscode, setShowPasscode] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [snapshot, setSnapshot] = useState<AdminSnapshot | null>(null);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [activeModule, setActiveModule] = useState<AdminModuleId>("overview");
  const [dateRange, setDateRange] = useState<DateRangeFilter>("all");

  async function refresh() {
    setIsLoadingData(true);
    try {
      const response = await fetch("/api/admin/data");
      if (response.status === 401) {
        setIsAuthenticated(false);
        setSnapshot(null);
        return;
      }
      const result = await response.json().catch(() => null);
      if (result?.success) setSnapshot(result.data as AdminSnapshot);
    } finally {
      setIsLoadingData(false);
    }
  }

  useEffect(() => {
    if (isAuthenticated) refresh();
  }, [isAuthenticated]);

  async function submitPasscode(value: string) {
    setLoginError(null);
    setIsLoggingIn(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: value }),
      });
      if (!response.ok) {
        setLoginError(dict.admin.loginError);
        return;
      }
      setPasscode("");
      setIsAuthenticated(true);
    } catch {
      setLoginError(dict.admin.loginError);
    } finally {
      setIsLoggingIn(false);
    }
  }

  async function handleLogin(event: React.FormEvent) {
    event.preventDefault();
    await submitPasscode(passcode);
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => undefined);
    setIsAuthenticated(false);
    setSnapshot(null);
  }

  if (!isAuthenticated) {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-navy-950 px-4 py-14">
        {/* Ambient brand-color glow — same dark "stage" surface as the
            rest of the Admin Portal, dressed up for the one screen a
            visitor can reach without a session. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(37,99,235,0.16),transparent_55%),radial-gradient(circle_at_85%_85%,rgba(27,54,93,0.35),transparent_55%)]"
        />

        <form
          onSubmit={handleLogin}
          className="relative w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-2xl sm:p-10"
        >
          <div className="flex flex-col items-center text-center">
            <Image
              src="/brand/glm-logo.jpg"
              alt=""
              width={64}
              height={64}
              className="h-16 w-16 rounded-full object-cover shadow-md ring-2 ring-slate-100"
            />
            <span className="mt-3 font-crest text-sm font-bold tracking-[0.15em] text-navy-900">
              GOSPEL LIGHT
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-amber-700">
              MINISTRIES INTERNATIONAL
            </span>
          </div>

          <div className="my-6 h-px bg-slate-200" />

          <div className="flex items-center justify-center gap-2 text-navy-900">
            <LockKeyhole className="h-4 w-4 text-amber-600" aria-hidden="true" />
            <h1 className="font-display text-lg font-bold">{dict.admin.loginTitle}</h1>
          </div>
          <p className="mt-2 text-center text-sm text-slate-600">{dict.admin.loginSubtitle}</p>

          <label htmlFor="admin-passcode" className="mb-1 mt-6 block text-xs font-medium text-slate-600">
            {dict.admin.passcodeLabel}
          </label>
          <div className="relative">
            <input
              id="admin-passcode"
              type={showPasscode ? "text" : "password"}
              autoComplete="off"
              autoFocus
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 pr-10 text-sm transition focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/10"
            />
            <button
              type="button"
              onClick={() => setShowPasscode((visible) => !visible)}
              aria-label={showPasscode ? dict.admin.hidePasscodeAria : dict.admin.showPasscodeAria}
              className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-slate-400 transition hover:text-slate-600"
            >
              {showPasscode ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {loginError && <p className="mt-2 text-xs font-medium text-red-600">{loginError}</p>}

          <button
            type="submit"
            disabled={isLoggingIn || passcode.length === 0}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoggingIn && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {dict.admin.loginButton}
          </button>

          <a
            href={`mailto:${CONTACT_EMAILS.addis}`}
            className="mt-6 flex items-center justify-center gap-1.5 text-xs text-slate-500 transition hover:text-slate-700"
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            {dict.admin.loginHelpText}
          </a>
        </form>
      </main>
    );
  }

  if (!snapshot) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm text-slate-500">{dict.admin.loadingLabel}</p>
      </main>
    );
  }

  return (
    <AdminShell
      locale={locale}
      snapshot={snapshot}
      activeModule={activeModule}
      onModuleChange={setActiveModule}
      onRefresh={refresh}
      isLoadingData={isLoadingData}
      onLogout={handleLogout}
      dateRange={dateRange}
      onDateRangeChange={setDateRange}
    >
      {activeModule === "overview" && (
        <AdminOverviewModule snapshot={snapshot} dateRange={dateRange} onModuleChange={setActiveModule} />
      )}
      {activeModule === "giving" && (
        <AdminGivingModule locale={locale} donations={snapshot.donations} dateRange={dateRange} onChanged={refresh} />
      )}
      {activeModule === "books" && (
        <AdminBooksModule
          locale={locale}
          bookOrders={snapshot.bookOrders}
          books={snapshot.books}
          onChanged={refresh}
        />
      )}
      {activeModule === "devotionals" && (
        <AdminDevotionalsModule devotionals={snapshot.dailyDevotionals} onChanged={refresh} />
      )}
      {activeModule === "sermons" && (
        <AdminSermonsModule
          locale={locale}
          sermons={snapshot.sermons}
          heroClips={snapshot.heroClips}
          onChanged={refresh}
        />
      )}
      {activeModule === "prayer" && (
        <AdminPrayerModule
          locale={locale}
          prayerRequests={snapshot.prayerRequests}
          rsvps={snapshot.rsvps}
          onChanged={refresh}
        />
      )}
      {activeModule === "events" && (
        <AdminEventsModule locale={locale} rsvps={snapshot.rsvps} events={snapshot.events} onChanged={refresh} />
      )}
      {activeModule === "branches" && (
        <AdminBranchesAndSubscribersModule
          locale={locale}
          locations={snapshot.locations}
          subscribers={snapshot.subscribers}
          onChanged={refresh}
        />
      )}
      {activeModule === "updates" && (
        <AdminUpdatesModule updates={snapshot.newsUpdates} onChanged={refresh} />
      )}
    </AdminShell>
  );
}
