import { NextResponse } from "next/server";
import { getLatestYoutubeUpload, getLatestYoutubeUploads } from "@/lib/youtube-sync";
import { rateLimitGuard, serverErrorResponse } from "@/lib/api/guards";
import { RATE_LIMIT_PRESETS } from "@/lib/security/rate-limit";
import type { Sermon } from "@/types/ministry";

export async function GET(request: Request) {
  const limited = rateLimitGuard(request, "youtube-sync", RATE_LIMIT_PRESETS.youtubeSync);
  if (limited) return limited;

  const url = new URL(request.url);
  const channel = url.searchParams.get("channel");
  if (channel !== "DC" && channel !== "ETHIOPIA" && channel !== "both") {
    return NextResponse.json(
      { success: false, error: "Choose a valid YouTube channel." },
      { status: 400 }
    );
  }

  try {
    const requestedLimit = url.searchParams.get("limit");
    if (channel === "both" || requestedLimit !== null) {
      const channels: Sermon["channelSource"][] = channel === "both" ? ["DC", "ETHIOPIA"] : [channel];
      const parsedLimit = Number.parseInt(requestedLimit ?? "8", 10);
      const limit = Number.isFinite(parsedLimit) ? Math.max(1, Math.min(parsedLimit, 15)) : 8;
      const videos = (await Promise.all(channels.map((source) => getLatestYoutubeUploads(source, limit))))
        .flat()
        .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
      return NextResponse.json(
        { success: true, message: "Latest channel uploads.", data: { video: videos[0] ?? null, videos } },
        { status: 200, headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } }
      );
    }
    const video = await getLatestYoutubeUpload(channel);
    return NextResponse.json(
      { success: true, message: "Latest channel upload.", data: { video } },
      { status: 200 }
    );
  } catch {
    return serverErrorResponse();
  }
}
