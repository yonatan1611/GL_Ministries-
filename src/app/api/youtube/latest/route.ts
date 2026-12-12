import { NextResponse } from "next/server";
import { getLatestYoutubeUpload } from "@/lib/youtube-sync";
import { rateLimitGuard, serverErrorResponse } from "@/lib/api/guards";
import { RATE_LIMIT_PRESETS } from "@/lib/security/rate-limit";

export async function GET(request: Request) {
  const limited = rateLimitGuard(request, "youtube-sync", RATE_LIMIT_PRESETS.youtubeSync);
  if (limited) return limited;

  const channel = new URL(request.url).searchParams.get("channel");
  if (channel !== "DC" && channel !== "ETHIOPIA") {
    return NextResponse.json(
      { success: false, error: "Choose a valid YouTube channel." },
      { status: 400 }
    );
  }

  try {
    const video = await getLatestYoutubeUpload(channel);
    return NextResponse.json(
      { success: true, message: "Latest channel upload.", data: { video } },
      { status: 200 }
    );
  } catch {
    return serverErrorResponse();
  }
}
