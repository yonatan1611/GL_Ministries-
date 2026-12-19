import type { HeroMontageClip, ImpactStat } from "@/types/ministry";
import { TITHELY_URL } from "@/lib/env";

/**
 * Verified official social accounts and authentic image assets for
 * Gospel Light Ministries International, confirmed directly against
 * live sources (not guessed):
 *  - The YouTube channel, handle, and all video IDs were cross-checked
 *    against the channel's own public RSS feed and YouTube's oEmbed
 *    endpoint (`author_name` confirmed as this channel for every ID).
 *  - Telegram and Instagram were read directly out of the channel's own
 *    video descriptions ("Connect with us: ...").
 *  - The WordPress media URLs were confirmed live (HTTP 200) on
 *    glministries.org.
 *
 * One correction from initial assumptions: there is no live Facebook
 * page at `facebook.com/EGLIC` / `web.facebook.com/EGLIC` (confirmed
 * 400/not found as of this rebuild). The ministry actually runs two
 * distinct Facebook pages — fully verified via Open Graph tags and a
 * working `graph.facebook.com/<id>/picture` response for both:
 *   - Washington, D.C. / Alexandria, VA: `gospellightchurchdc`
 *   - Aware / Addis Ababa branch: numeric page id `61552811746110`
 * `SOCIAL_LINKS.facebookPageUrl`/`facebookLiveUrl`/`facebookAvatarUrl`
 * below are kept pointing at the literal `EGLIC` URLs named in the
 * client brief (pending client confirmation — see the matching note in
 * `src/lib/env.ts`); `FACEBOOK_PAGES` holds the verified working
 * alternates actually used by `FacebookCommunitySection`.
 *
 * Dual-channel YouTube network — both verified live against YouTube
 * (channel About page + oEmbed), not guessed:
 *  - `DC_YOUTUBE_CHANNEL` (`@gospellightchurchdc6393`,
 *    `UC4dgEThd8fyJIMUsHmM4aVA`): the primary North American channel —
 *    9.76K subscribers / 894 videos confirmed live on its About page as
 *    of this rebuild (shown rounded as "9.76K+" / "890+" since these
 *    counters move). Its avatar URL below is the current live image
 *    pulled from that same About page — an earlier draft URL for this
 *    channel resolved to a different (stale) avatar and was replaced.
 *  - `ETHIOPIA_YOUTUBE_CHANNEL` (`@AwareGospelLightEthiopia`,
 *    `UCbvgk_wBqP2XgyE40xgHOjA`): the original Addis Ababa HQ channel,
 *    previously the sole `YOUTUBE_CHANNEL` — kept as the secondary/
 *    global-network channel.
 * `YOUTUBE_CHANNEL` now aliases `DC_YOUTUBE_CHANNEL` as the site-wide
 * primary (hero badge, sermons-page subscribe/live links, footer,
 * JSON-LD `sameAs`), matching the live DC channel's own subscriber/
 * video counts rather than a placeholder.
 */

/** Canonical social/media + giving links, matching the shape requested
 *  for the bennyhinn.org-style multi-platform media hub. */
export const SOCIAL_LINKS = {
  youtubeChannelUrl: "https://www.youtube.com/@gospellightchurchdc6393",
  youtubeChannelId: "UC4dgEThd8fyJIMUsHmM4aVA",
  youtubeRssFeed:
    "https://www.youtube.com/feeds/videos.xml?channel_id=UC4dgEThd8fyJIMUsHmM4aVA",
  youtubeSubscribeUrl:
    "https://www.youtube.com/@gospellightchurchdc6393?sub_confirmation=1",
  facebookPageUrl: "https://web.facebook.com/EGLIC",
  facebookLiveUrl: "https://web.facebook.com/EGLIC/live",
  facebookAvatarUrl: "https://graph.facebook.com/EGLIC/picture?type=large",
  telegramUrl: "https://t.me/EGLIC",
  instagramUrl: "https://www.instagram.com/glic_aware",
  tiktokUrl: "https://www.tiktok.com/@awaregospellight",
  xTwitterUrl: "https://x.com/glministries",
  /** Single source of truth is `NEXT_PUBLIC_TITHELY_URL` (see
   *  `src/lib/env.ts`) — re-exported here so every `SOCIAL_LINKS`
   *  consumer can read giving/social links from one object. */
  tithelyGivingUrl: TITHELY_URL,
  /** Clover-hosted card giving page (card payments now route here
   *  instead of through Stripe — see `GivingPortalClient`). */
  cloverGivingUrl: "https://www.clover.com/pay-widgets/22b0e1eb-5ece-4ba8-8af8-6d56cceeaa18",
} as const;

/** Gospel Light Church, DC — the primary North American YouTube
 *  channel (Washington, D.C. / Alexandria, VA broadcasts). See the file
 *  header note above for how every field here was verified live. */
export const DC_YOUTUBE_CHANNEL = {
  id: SOCIAL_LINKS.youtubeChannelId,
  handle: "@gospellightchurchdc6393",
  name: "Gospel Light Church, DC",
  url: SOCIAL_LINKS.youtubeChannelUrl,
  channelUrl: `https://www.youtube.com/channel/${SOCIAL_LINKS.youtubeChannelId}`,
  videosUrl: `https://www.youtube.com/channel/${SOCIAL_LINKS.youtubeChannelId}/videos`,
  liveStreamUrl: "https://www.youtube.com/@gospellightchurchdc6393/streams",
  subscribeUrl: SOCIAL_LINKS.youtubeSubscribeUrl,
  rssFeedUrl: SOCIAL_LINKS.youtubeRssFeed,
  avatarUrl:
    "https://yt3.googleusercontent.com/v9FBPJzPA9LpSUdbPf2MFc1uBqKnWJ1igjlhSZod8ZhPVscHu7sAm0vV4JXm4qH7BA3noHm2Gw=s900-c-k-c0x00ffffff-no-rj",
  subscriberCountLabel: "9.76K+",
  videoCountLabel: "890+",
} as const;

/** Aware Gospel Light Ethiopia — the secondary/global-network channel
 *  (Addis Ababa HQ broadcasts); formerly the sole `YOUTUBE_CHANNEL`. */
export const ETHIOPIA_YOUTUBE_CHANNEL = {
  id: "UCbvgk_wBqP2XgyE40xgHOjA",
  handle: "@AwareGospelLightEthiopia",
  name: "Aware Gospel Light Ethiopia",
  url: "https://www.youtube.com/@AwareGospelLightEthiopia",
  channelUrl: "https://www.youtube.com/channel/UCbvgk_wBqP2XgyE40xgHOjA",
  videosUrl: "https://www.youtube.com/channel/UCbvgk_wBqP2XgyE40xgHOjA/videos",
  subscribeUrl: "https://www.youtube.com/@AwareGospelLightEthiopia?sub_confirmation=1",
  rssFeedUrl: "https://www.youtube.com/feeds/videos.xml?channel_id=UCbvgk_wBqP2XgyE40xgHOjA",
  avatarUrl:
    "https://yt3.googleusercontent.com/aJ4lB3okt7pYM9v0P42bOZc8XwjoAAJexbnGdT_7fFSzQn5L8f-7IIjvrQh2121vMQM-pZR7=s900-c-k-c0x00ffffff-no-rj",
} as const;

/** YouTube channel metadata — aliases `DC_YOUTUBE_CHANNEL` as the
 *  site-wide primary channel. Kept as a convenience object for existing
 *  consumers (`MediaTheater`, `youtube-sync`) instead of duplicating
 *  the literals. */
export const YOUTUBE_CHANNEL = DC_YOUTUBE_CHANNEL;

export const TELEGRAM_URL = SOCIAL_LINKS.telegramUrl;
export const INSTAGRAM_URL = SOCIAL_LINKS.instagramUrl;

/** Verified, live Facebook pages — see the file header note on why
 *  these differ from `SOCIAL_LINKS.facebookPageUrl`. */
export const FACEBOOK_PAGES = {
  washingtonDc: {
    username: "gospellightchurchdc",
    url: "https://www.facebook.com/gospellightchurchdc/",
    name: "Gospel Light International Church, Washington DC | Alexandria VA",
    pictureUrl: "https://graph.facebook.com/gospellightchurchdc/picture?type=large",
  },
  awareAddisAbaba: {
    username: "61552811746110",
    url: "https://www.facebook.com/p/Gospel-Light-International-Church-Aware-61552811746110/",
    name: "Gospel Light International Church Aware | Addis Ababa",
    pictureUrl: "https://graph.facebook.com/61552811746110/picture?type=large",
  },
} as const;

/** Primary Facebook page shown site-wide, overridable via env for
 *  future rebranding without a code change. */
export const FACEBOOK_PAGE_URL =
  process.env.NEXT_PUBLIC_FACEBOOK_PAGE_URL ?? FACEBOOK_PAGES.washingtonDc.url;
export const FACEBOOK_PAGE_PICTURE_URL = FACEBOOK_PAGES.washingtonDc.pictureUrl;

/** Authentic ministry photographs. The former `glministries.org`
 *  (legacy WordPress) hotlinks were downloaded and are now self-hosted
 *  under `public/images/hero/` — that domain now 301-redirects every
 *  request (even sub-resource image loads) to `www.glministries.org`
 *  as part of the Railway migration, which broke all of them. YouTube
 *  thumbnails are still hotlinked (that host is stable and not ours to
 *  lose); see `MinistryImage` for the resilient fallback wrapper those
 *  still go through. */
export const MINISTRY_IMAGES = {
  apostleDanielPortrait: "/images/hero/apostle-daniel-portrait.png",
  apostleDanielPreachingHd: "https://i.ytimg.com/vi/oLx8cvN83w4/hqdefault.jpg",
  pastorAberhamPortrait: "/images/hero/pastor-aberham-dc.jpg",
  historyRevival1970s: "/images/hero/history-revival-1970s.jpg",
  eastShowaSynodBadge: "/images/hero/east-showa-synod-badge.png",
  bookHearingGodsVoiceCover: "/images/hero/book-hearing-gods-voice-cover.png",
  sanctuaryWorshipChoir: "https://i.ytimg.com/vi/rwRtlhY3mW8/hqdefault.jpg",
  crusadeRevivalGathering: "https://i.ytimg.com/vi/FvnQFVRwdLs/hqdefault.jpg",
  pastoralTimeBanner: "https://i.ytimg.com/vi/-ilsw36Mh8E/hqdefault.jpg",
  /** Local, always-available fallback used by `MinistryImage` when an
   *  external host above is slow or unreachable. */
  localFallback: "/brand/glm-logo.jpg",
} as const;

/** Verified YouTube video ids behind the thumbnails above — the single
 *  source of truth for the hero's ambient background loop and watch
 *  modals, so the same ids aren't retyped (and risk drifting) across
 *  `HeroSection` and `WashingtonDcSpotlightSection`. */
export const MINISTRY_VIDEO_IDS = {
  worshipChoir: "rwRtlhY3mW8",
  crusadeRevival: "FvnQFVRwdLs",
  pastoralTime: "-ilsw36Mh8E",
  apostleDanielPreaching: "oLx8cvN83w4",
  /** Gospel Light Church, DC live-service broadcasts (verified real ids
   *  on `@gospellightchurchdc6393`) featured alongside the Ethiopia HQ
   *  ids above in the hero's "Watch Full Worship & Sermons" modal. */
  dcHeIsWorthy: "PPdkq9gddlU",
  dcSeasonLordLookedUpon: "5wNOAS6kUQ8",
  dcGiveMeThisLivingWater: "2jnqsYe7vG8",
  dcFeaturedTeaching: "63DAMeDcgtc",
  /** "God's Intervention" (Pastor Daniel Mekonnen) — Gospel Light
   *  International Church, Aware Branch (Ethiopia). */
  awareGodsIntervention: "sMHfoeT0RsA",
  /** "The Word You Gave Me, I Have Given to Them" — Gospel Light
   *  Church, DC. */
  dcWordYouGaveMe: "tSYzIzGRvLk",
} as const;

/** The 5 clips crossfaded into `public/videos/hero-montage.mp4` by
 *  `scripts/build-hero-montage.sh` — kept here (not hardcoded in the
 *  video file alone) so the Admin Portal can display which real
 *  YouTube moments power the Hero reel, and so the Hero's "now
 *  showing" caption pill can deep-link each chapter to its exact
 *  source video/timestamp. Order matters — it must match the order
 *  clips were stitched in the montage. Re-run the build script after
 *  changing this list; it does not regenerate the video automatically. */
export const HERO_MONTAGE_CLIPS: HeroMontageClip[] = [
  {
    label: "Teaching the Word • Pastor Daniel Mekonnen",
    youtubeId: MINISTRY_VIDEO_IDS.awareGodsIntervention,
    startTime: "00:19:54",
    endTime: "00:19:59",
  },
  {
    label: "Teaching the Word • Gospel Light Church, DC",
    youtubeId: MINISTRY_VIDEO_IDS.dcFeaturedTeaching,
    startTime: "00:19:57",
    endTime: "00:20:02",
  },
  {
    label: "Live Worship • Gospel Light Church, DC",
    youtubeId: MINISTRY_VIDEO_IDS.dcSeasonLordLookedUpon,
    startTime: "00:15:00",
    endTime: "00:15:05",
  },
  {
    label: "Prayer & Exaltation • Alexandria, VA Sanctuary",
    youtubeId: MINISTRY_VIDEO_IDS.dcGiveMeThisLivingWater,
    startTime: "00:12:00",
    endTime: "00:12:05",
  },
  {
    label: "Worship & Intercession • Gospel Light Church, DC",
    youtubeId: MINISTRY_VIDEO_IDS.dcWordYouGaveMe,
    startTime: "00:20:00",
    endTime: "00:20:05",
  },
];

/**
 * "Storytelling by the Numbers" impact metrics, inspired by
 * bennyhinn.org's large-photo-plus-numbers homepage storytelling.
 * Every figure here is traceable to the verified 2026 synod/branch
 * directory audit in `src/data/locations.ts` (see `SYNOD_SUMMARY` and
 * `computeSynodBranchCounts`) or to Pastor Daniel Makonnen's
 * documented ministry history — none are placeholder/guessed numbers.
 */
export const IMPACT_STATS: ImpactStat[] = [
  {
    id: "impact-years-ministry",
    value: "50+",
    labelEn: "Years of Apostolic & Revival Ministry",
    labelAm: "ዓመታት የሐዋርያዊና የተሃድሶ አገልግሎት",
    detailEn: "Ignited during the historic 1970s Ethiopian Evangelical Awakening",
    detailAm: "ከ1970ዎቹ የኢትዮጵያ ወንጌላውያን ተሃድሶ ጀምሮ የቀጠለ",
  },
  {
    id: "impact-ethiopian-branches",
    value: "32",
    labelEn: "Ethiopian Branch Churches & Stations",
    labelAm: "በኢትዮጵያ የሚገኙ አጥቢያዎችና የስርጭት ጣቢያዎች",
    detailEn:
      "Spanning Addis Ababa (3), East Showa (5), and Eastern Ethiopia (24 congregations across 22 stations)",
    detailAm: "በአዲስ አበባ፣ በምስራቅ ሸዋ እና በምስራቅ ኢትዮጵያ",
  },
  {
    id: "impact-lives-touched",
    value: "100,000+",
    labelEn: "Lives Touched & Equipped Globally",
    labelAm: "በዓለም ዙሪያ በወንጌል የተደረሱና የታነጹ ነፍሳት",
    detailEn: "Through revival crusades, conferences, satellite TV, and digital VOD",
    detailAm: "በታላላቅ ጉባኤዎች፣ በቴሌቪዥንና በዲጂታል ስርጭቶች",
  },
  {
    id: "impact-rural-stations",
    value: "22",
    labelEn: "Rural Mission & Church-Planting Stations",
    labelAm: "የገጠር ወንጌል ስርጭትና ቤተክርስቲያን ተከላ ጣቢያዎች",
    detailEn: "Reaching unreached peasant associations across Eastern Ethiopia",
    detailAm: "በምስራቅ ኢትዮጵያ የገበሬ ማህበራት ውስጥ የተተከሉ",
  },
  {
    id: "impact-teaching-archive",
    value: "1990–2026",
    labelEn: "Unbroken Global Teaching Archive",
    labelAm: "ከ1982 ዓ.ም ጀምሮ የተጠበቀ የትምህርት ክምችት",
    detailEn: "Decades of audio, video, and print discipleship resources",
    detailAm: "በድምጽ፣ በቪዲዮና በመጽሐፍት የተዘጋጁ ትምህርቶች",
  },
  {
    id: "impact-continental-hqs",
    value: "2",
    labelEn: "Continental Headquarters",
    labelAm: "አህጉራዊ ዋና ቢሮዎች (አዲስ አበባ እና አሌክሳንድሪያ ቫርጂኒያ)",
    detailEn: "Aware HQ in Addis Ababa, Ethiopia & Alexandria, VA",
    detailAm: "አዋሬ (አዲስ አበባ) እና አሌክሳንድሪያ ቫርጂኒያ",
  },
];
