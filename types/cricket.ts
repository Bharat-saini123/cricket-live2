export interface CricbuzzMatch {
  matchInfo: {
    matchId: number;
    seriesName: string;
    matchDesc: string;
    matchFormat: string;
    startDate: string;
    endDate: string;
    state: string;        // "In Progress" | "Complete" | "Preview"
    status: string;
    venue: { name: string; city: string; country: string; };
    team1: { teamId: number; teamName: string; teamSName: string; imageId: number; };
    team2: { teamId: number; teamName: string; teamSName: string; imageId: number; };
  };
  matchScore?: {
    team1Score?: { inngs1?: { runs: number; wickets: number; overs: number; }; inngs2?: { runs: number; wickets: number; overs: number; }; };
    team2Score?: { inngs1?: { runs: number; wickets: number; overs: number; }; inngs2?: { runs: number; wickets: number; overs: number; }; };
  };
}

export interface ProcessedMatch {
  id: number;
  seriesName: string;
  matchDesc: string;
  format: string;
  state: "live" | "upcoming" | "completed";
  status: string;
  startDate: string;
  venue: string;
  city: string;
  team1: { id: number; name: string; short: string; imageId: number; };
  team2: { id: number; name: string; short: string; imageId: number; };
  team1Score?: { r: number; w: number; o: number; };
  team2Score?: { r: number; w: number; o: number; };
  team1Score2?: { r: number; w: number; o: number; };
  team2Score2?: { r: number; w: number; o: number; };
}

export interface ScorecardBatter {
  batId: number;
  batName: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  strikeRate: number;
  outDesc?: string;
}

export interface ScorecardBowler {
  bowlId: number;
  bowlName: string;
  overs: number;
  maidens: number;
  runs: number;
  wickets: number;
  economy: number;
}

// IPL team brand colors
export const TEAM_COLORS: Record<string, string> = {
  "MI":   "#004BA0",
  "CSK":  "#F5A800",
  "RCB":  "#C8102E",
  "KKR":  "#3A225D",
  "SRH":  "#F26522",
  "DC":   "#0078BC",
  "PBKS": "#D11930",
  "RR":   "#E91E8C",
  "LSG":  "#A4DBED",
  "GT":   "#1B4D8E",
  "IND":  "#003580",
  "AUS":  "#FFCD00",
  "ENG":  "#003865",
  "PAK":  "#006400",
  "SA":   "#007A4D",
  "NZ":   "#000000",
  "WI":   "#7B0041",
  "SL":   "#003478",
  "BAN":  "#006A4E",
  "ZIM":  "#006400",
};

export function getTeamColor(short: string): string {
  const key = short.toUpperCase();
  return TEAM_COLORS[key] || "#374151";
}
