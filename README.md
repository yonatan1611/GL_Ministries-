# Gospel Light Ministries International — Platform

Production bilingual (English / Amharic) web platform for Gospel Light Ministries
International (glministries.org) — Washington, D.C. sanctuary + 32 branch churches
across Ethiopia. Next.js 15 (App Router), Neon Postgres, and Stripe/Tithe.ly giving,
replacing the ministry's legacy WordPress + SiteGround site.

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | [Next.js 15](https://nextjs.org/) (App Router, React 19) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database | [Neon](https://neon.tech) Postgres (via `@neondatabase/serverless`) |
| Payments | Stripe (cards/Apple Pay/Google Pay) + Tithe.ly (hosted giving) |
| Validation | Zod |
| Hosting | Railway |

## Project Structure

```
src/
├── app/
│   ├── [locale]/      # Localized pages (en / am) — home, about, books,
│   │                  # give, sermons, locations, admin, legal
│   └── api/           # Route handlers — admin, books, give, stripe,
│                      # youtube, prayer, events, cron, etc.
├── components/
│   ├── admin/         # Admin Portal modules (CRUD for every content type)
│   ├── books/         # Book store, cart, checkout
│   ├── give/          # Giving portal, receipts, payment modal
│   ├── home/          # Homepage sections (Hero, highlights, etc.)
│   └── ...            # locations, prayer, sermons, layout, ui
├── data/
│   ├── i18n.ts             # All EN/AM UI copy (single source of truth)
│   ├── ministry-content.ts # Seed content (books, sermons, events, devotionals)
│   ├── social-media.ts     # YouTube IDs, hero montage clip list, impact stats
│   └── locations.ts        # Branch church directory
├── lib/
│   ├── db.ts                  # All Postgres reads/writes (one table per collection)
│   ├── neon.ts                # Lazy Neon connection pool
│   ├── stripe.ts / stripe-public.ts
│   ├── youtube.ts / youtube-sync.ts
│   ├── env.ts / env.server.ts # Zod-validated environment config
│   └── adminAuth.ts / cronAuth.ts
├── types/ministry.ts  # Shared domain types
└── middleware.ts      # Locale routing + security headers/CSP
```

## Local Development

```bash
npm install
cp .env.example .env.local   # fill in at least DATABASE_URL
npm run dev                  # http://localhost:3000
```

Everything else in `.env.example` has a safe local fallback (see `src/lib/env.ts`) —
the app runs with zero other setup. `DATABASE_URL` has no fallback (`src/lib/db.ts`
throws without it), so it's the one variable you need even in development.

Other scripts:

```bash
npm run build       # production build
npm run start        # run a production build locally
npm run lint          # ESLint
npm run typecheck      # tsc --noEmit
```

## Environment Variables

See [`.env.example`](.env.example) for the full list with explanations. Summary:

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | **Always** | Neon Postgres connection string |
| `NEXT_PUBLIC_SITE_URL` | Production | Canonical URL for SEO/OG tags, CSP, redirects |
| `STRIPE_SECRET_KEY` / `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` / `STRIPE_WEBHOOK_SECRET` | Optional | Real Stripe checkout; without them, giving/book checkout uses a local test-mode modal |
| `NEXT_PUBLIC_TITHELY_URL` | Optional | Hosted giving page link |
| `YOUTUBE_CHANNEL_ID` / `YOUTUBE_API_KEY` | Optional | Sermon sync + live-stream detection (works via RSS fallback without the API key) |
| `CRON_SECRET` | Required for the sync cron | Bearer token the scheduled sync job must present |
| `GLM_ADDIS_EMAIL` / `GLM_DC_EMAIL` / `GLM_ADDIS_PHONE` / `GLM_DC_PHONE` | Optional | Official contact info shown across the site |
| `NEXT_PUBLIC_FACEBOOK_URL` / `NEXT_PUBLIC_TELEGRAM_URL` / `NEXT_PUBLIC_INSTAGRAM_URL` | Optional | Social links |
| `ADMIN_PASSCODE` | Recommended | Admin Portal access code (demo default: `2026`) |

## Data Layer

Postgres (Neon) is the single source of truth, accessed exclusively through
`src/lib/db.ts`. Each content collection (books, sermons, devotionals, events,
donations, locations, etc.) is one table with a `data JSONB` column holding the
full record, plus a few plain columns promoted out for anything a query actually
filters or sorts by. Schema is applied idempotently at runtime (`CREATE TABLE IF
NOT EXISTS` on cold start) rather than through a separate migration tool, and the
database is seeded once from `src/data/ministry-content.ts` the first time it's
empty.

## Admin Portal

A passcode-gated Admin Portal at `/[locale]/admin` provides full CRUD for every
content type (books, sermons, devotionals, events, news, locations, giving/prayer
records) plus YouTube sync controls, served from `src/components/admin/*` and
`src/app/api/admin/*`.

## Internationalization

Every user-facing string lives in `src/data/i18n.ts`, keyed by section
(`booksPage`, `give`, `cart`, `nav`, etc.) with parallel `en` and `am` entries.
Locale is resolved via the `/[locale]/...` route segment (`src/middleware.ts`
handles redirects/detection); there is no per-string fallback — both locales must
stay in sync.

## Deployment (Railway)

The app is deployed on [Railway](https://railway.com), connected directly to this
GitHub repo — every push to `main` triggers an automatic build (`npm run build`)
and deploy (`npm run start`), no manual steps required.

- **Environment variables**: set in the Railway service's Variables tab (same
  keys as `.env.example`).
- **Scheduled YouTube sync**: replaces the old Vercel Cron — a separate Railway
  service (or external scheduler) hits `/api/cron/sync-youtube-videos` with
  `Authorization: Bearer $CRON_SECRET` on a daily schedule.
- **Custom domain**: `glministries.org` DNS is managed at SiteGround; see the
  service's Settings → Networking → Custom Domain for the required CNAME/TXT
  records.
- **Database**: Neon Postgres is managed independently of Railway (not a Railway
  add-on) — the same `DATABASE_URL` works regardless of which platform hosts the
  app.

## Hero Background Montage

The homepage hero's background video (`public/videos/hero-montage.mp4`) is built
from real sanctuary clips by `scripts/build-hero-montage.sh` (requires `yt-dlp`
and `ffmpeg`). The clip list lives in `HERO_MONTAGE_CLIPS` in
`src/data/social-media.ts` and is shown read-only in the Admin Portal's Sermons
module. To change the clips: edit that list, then re-run the script — it is a
one-time build tool, not part of the Next.js build itself.
