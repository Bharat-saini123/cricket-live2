import { NextRequest, NextResponse } from "next/server";
import { getLiveMatches, getUpcomingMatches, getRecentMatches } from "@/lib/cricbuzz";

export async function GET(req: NextRequest) {
  const tab = req.nextUrl.searchParams.get("tab") || "live";
  try {
    let matches;
    if (tab === "live")     matches = await getLiveMatches();
    else if (tab === "upcoming") matches = await getUpcomingMatches();
    else                    matches = await getRecentMatches();
    return NextResponse.json({ success: true, matches, source: "live" });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Cricbuzz error:", message);
    return NextResponse.json({ success: false, error: message, matches: [], source: "error" }, { status: 500 });
  }
}
