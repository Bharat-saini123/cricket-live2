import { CricbuzzMatch, ProcessedMatch } from "@/types/cricket";

const BASE = "https://cricbuzz-cricket.p.rapidapi.com";
const HEADERS = {
  "x-rapidapi-host": "cricbuzz-cricket.p.rapidapi.com",
  "x-rapidapi-key": process.env.RAPIDAPI_KEY || "3232886204msh21d16f3d5292f55p18d389jsna7f45c08d05b",
};

async function fetchCricbuzz(path: string) {
  const res = await fetch(`${BASE}${path}`, {
    headers: HEADERS,
    next: { revalidate: 30 },
  });
  if (!res.ok) throw new Error(`Cricbuzz API error: ${res.status}`);
  return res.json();
}

function parseScore(score?: { runs: number; wickets: number; overs: number }) {
  if (!score) return undefined;
  return { r: score.runs, w: score.wickets, o: score.overs };
}

function processMatch(match: CricbuzzMatch): ProcessedMatch {
  const info = match.matchInfo;
  const score = match.matchScore;

  const stateRaw = info.state?.toLowerCase() || "";
  const state: ProcessedMatch["state"] =
    stateRaw.includes("progress") || stateRaw === "in progress" ? "live"
    : stateRaw === "complete" ? "completed"
    : "upcoming";

  return {
    id: info.matchId,
    seriesName: info.seriesName,
    matchDesc: info.matchDesc,
    format: info.matchFormat,
    state,
    status: info.status,
    startDate: info.startDate,
    venue: info.venue?.name || "",
    city: info.venue?.city || "",
    team1: { id: info.team1.teamId, name: info.team1.teamName, short: info.team1.teamSName, imageId: info.team1.imageId },
    team2: { id: info.team2.teamId, name: info.team2.teamName, short: info.team2.teamSName, imageId: info.team2.imageId },
    team1Score:  parseScore(score?.team1Score?.inngs1),
    team2Score:  parseScore(score?.team2Score?.inngs1),
    team1Score2: parseScore(score?.team1Score?.inngs2),
    team2Score2: parseScore(score?.team2Score?.inngs2),
  };
}

export async function getLiveMatches(): Promise<ProcessedMatch[]> {
  const data = await fetchCricbuzz("/matches/v1/live");
  const matches: ProcessedMatch[] = [];
  for (const type of data.typeMatches || []) {
    for (const series of type.seriesMatches || []) {
      for (const m of series.seriesAdWrapper?.matches || []) {
        try { matches.push(processMatch(m)); } catch {}
      }
    }
  }
  return matches;
}

export async function getUpcomingMatches(): Promise<ProcessedMatch[]> {
  const data = await fetchCricbuzz("/matches/v1/upcoming");
  const matches: ProcessedMatch[] = [];
  for (const type of data.typeMatches || []) {
    for (const series of type.seriesMatches || []) {
      for (const m of series.seriesAdWrapper?.matches || []) {
        try { matches.push(processMatch(m)); } catch {}
      }
    }
  }
  return matches.slice(0, 20);
}

export async function getRecentMatches(): Promise<ProcessedMatch[]> {
  const data = await fetchCricbuzz("/matches/v1/recent");
  const matches: ProcessedMatch[] = [];
  for (const type of data.typeMatches || []) {
    for (const series of type.seriesMatches || []) {
      for (const m of series.seriesAdWrapper?.matches || []) {
        try { matches.push(processMatch(m)); } catch {}
      }
    }
  }
  return matches.slice(0, 20);
}

export async function getScorecard(matchId: number) {
  return fetchCricbuzz(`/mcenter/v1/${matchId}/scard`);
}

export async function getCommentary(matchId: number) {
  return fetchCricbuzz(`/mcenter/v1/${matchId}/comm`);
}

export async function getSeriesStandings(seriesId: number) {
  return fetchCricbuzz(`/series/v1/${seriesId}/standings`);
}

export async function searchSeries(query: string) {
  return fetchCricbuzz(`/series/v1/search?q=${encodeURIComponent(query)}`);
}

export async function getCurrentSeries() {
  return fetchCricbuzz(`/series/v1/scheduled`);
}
