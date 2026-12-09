# Images to replace / fix

Compiled during the `redesign/look-and-feel` visual redesign. Scope: public-facing pages only (admin excluded).

## High priority — replace the photo

| Where | Current image | Problem | What's needed |
|---|---|---|---|
| Homepage → News, "22 Rural Outreach Stations" update (`src/data/ministry-content.ts`, rendered by `NewsSection.tsx`) | `public/images/hero/east-showa-synod-badge.png` (300×300 circular badge) | A small synod badge graphic is stretched full-bleed as a 16:9 news photo — looks pixelated and reads as a logo, not a story photo. | A real photo from one of the 22 rural outreach stations (a gathering, a baptism, a building). |
| Homepage → Ethiopia Story collage (`HistoricVisitationSection.tsx`) + About → History (`HistorySection.tsx`) | `public/images/hero/history-revival-1970s.jpg` (300×209px, 14KB) | Visibly lower resolution than every other hero/section photo on the site (others are 1024–1280px wide); will look soft/blurry at the large display sizes both sections use it at. | A higher-resolution scan or re-export of this historic photo, ideally 1600px+ on the long edge. |
| Homepage → Welcome section (`WashingtonDcSpotlightSection.tsx`) + About → Facebook gallery | `public/images/hero/apostle-daniel-portrait.png` (300×209px) | Same low-resolution problem, and it's the featured leadership portrait on the new homepage Welcome section's gold-framed photo — the one place a soft/blurry image is most visible. | A higher-resolution portrait of Apostle Daniel Makonnen, at least 800×1000px. |

## Medium priority — alt text

Real, descriptive alt text (EN + AM) is missing on several meaningful (non-decorative) photos — they currently ship `alt=""`, which screen readers skip entirely:

- `src/components/about/OverviewSection.tsx` — crusade gathering photo
- `src/components/about/HistorySection.tsx` — 1970s revival photo (also see the resolution issue above)
- `src/components/home/FacebookCommunitySection.tsx` — the Facebook page photo, and the gallery photos (each already has a `caption` field in the data — just needs wiring to `alt`)
- `src/components/ui/YoutubeChannelCards.tsx` — channel avatar images
- `src/components/books/CartDrawer.tsx` — book cover thumbnails in the cart (should use the book title)

Already fixed as part of this redesign: `HistoricVisitationSection.tsx`'s 3-photo collage now has real bilingual alt text.

## Low priority / judgment calls

- **Fallback image risk**: every `MinistryImage` usage falls back to `public/brand/glm-logo.jpg` (the church logo) if its real photo fails to load from an external host (YouTube or Facebook). That's a sensible last resort, but it means a slow/blocked third-party host can silently turn a crusade or worship photo into the church logo. Not fixed in this pass — flagging for a future decision on a better per-context fallback (e.g. a plain navy card instead of the logo).
- **Sermon thumbnails and book covers never go through `next/image`** (`YoutubeThumbnail` and `BookCoverImage` are both plain `<img>`, by design — one needs the `maxresdefault`/`hqdefault` fallback chain, the other handles admin-uploaded/arbitrary URLs and `data:` URIs that the Vercel image optimizer can't). They always ship at their original, unoptimized size. Not a redesign regression, but worth knowing: these two image types sit outside Next's automatic resizing/compression.
- **News story photos in general**: several `NewsHighlight` entries are admin-entered and some read as flyer-style graphics with baked-in text rather than photos (see the outreach-stations example above). There's no data flag to detect this automatically, so `NewsSection.tsx` now falls back to a clean branded navy title-card only when `imageUrl` is empty — it can't detect "has an image, but that image is a bad flyer." Recommend a staff pass over the News & Highlights admin module to swap any flyer-style images for real photos.

## Already handled by this redesign

- The logo wordmark ("GOSPEL LIGHT") is now an inline SVG (`src/components/ui/LogoWordmark.tsx`) instead of a raster image or a plain styled `<span>`.
- The homepage no longer uses the circular logo photo as a stand-in for ministry photography anywhere in its sections.
- Every `next/image` usage with `fill` across the homepage sections this redesign touched has an explicit `sizes` prop.
