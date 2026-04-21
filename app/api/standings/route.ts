import { NextRequest, NextResponse } from "next/server";

const BASE = "https://cricbuzz-cricket.p.rapidapi.com";
const HEADERS = {
  "x-rapidapi-host": "cricbuzz-cricket.p.rapidapi.com",
  "x-rapidapi-key": process.env.RAPIDAPI_KEY || "3232886204msh21d16f3d5292f55p18d389jsna7f45c08d05b",
};

// IPL 2026 series ID — Cricbuzz assigns IDs dynamically.
// We find it by scanning current/upcoming series for "Indian Premier League"
async function findIPLSeriesId(): Promise<number | null> {
  try {
    // Try both scheduled and current series lists
    for (const endpoint of ["/series/v1/scheduled", "/series/v1/upcoming"]) {
      const res = await fetch(`${BASE}${endpoint}`, { headers: HEADERS, next: { revalidate: 3600 } });
      if (!res.ok) continue;
      const data = await res.json();

      for (const group of data.seriesMapProto || []) {
        for (const series of group.series || []) {
          const name: string = series.name || "";
          if (name.toLowerCase().includes("indian premier league") || name.toLowerCase().includes("ipl")) {
            return series.id;
          }
        }
      }
    }
  } catch {}
  return null;
}

export async function GET(req: NextRequest) {
  // Allow manual seriesId override via query param
  const manualId = req.nextUrl.searchParams.get("seriesId");

  try {
    const seriesId = manualId ? Number(manualId) : await findIPLSeriesId();

    if (!seriesId) {
      return NextResponse.json({ success: false, error: "IPL series not found", standings: [] });
    }

    const res = await fetch(`${BASE}/series/v1/${seriesId}/standings`, {
      headers: HEADERS,
      next: { revalidate: 300 }, // cache 5 min
    });

    if (!res.ok) throw new Error(`Standings API error: ${res.status}`);
    const data = await res.json();

    // Cricbuzz standings shape: data.standings.clsStandings[].teams[]
    const rows: Array<{
      team: string; short: string; imageId: number;
      p: number; w: number; l: number; pts: number; nrr: number;
    }> = [];

    const groups = data.standings?.clsStandings || data.standings?.standings || [];
    for (const group of groups) {
      for (const t of group.teams || []) {
        rows.push({
          team:    t.teamName  || t.team?.teamName  || "",
          short:   t.teamSName || t.team?.teamSName || "",
          imageId: t.imageId   || t.team?.imageId   || 0,
          p:   Number(t.matchesPlayed  ?? t.played  ?? 0),
          w:   Number(t.matchesWon     ?? t.won      ?? 0),
          l:   Number(t.matchesLost    ?? t.lost     ?? 0),
          pts: Number(t.points         ?? t.pts      ?? 0),
          nrr: parseFloat(t.nrr        ?? t.netRunRate ?? "0"),
        });
      }
    }

    // Sort by pts desc, then nrr desc
    rows.sort((a, b) => b.pts - a.pts || b.nrr - a.nrr);

    return NextResponse.json({ success: true, standings: rows, seriesId });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ success: false, error: message, standings: [] }, { status: 500 });
  }
}
