"use client";
import { useEffect, useState } from "react";
import { getTeamColor } from "@/types/cricket";

interface StandingRow {
  team: string; short: string; imageId?: number;
  p: number; w: number; l: number; pts: number; nrr: number;
}

// Fallback static data (used if API fails)
const FALLBACK: StandingRow[] = [
  { team: "Punjab Kings",                short: "PBKS", p:10, w:8, l:2, pts:16, nrr:+1.245 },
  { team: "Mumbai Indians",              short: "MI",   p:10, w:7, l:3, pts:14, nrr:+0.876 },
  { team: "Sunrisers Hyderabad",         short: "SRH",  p:10, w:6, l:4, pts:12, nrr:+0.534 },
  { team: "Kolkata Knight Riders",       short: "KKR",  p:10, w:6, l:4, pts:12, nrr:+0.412 },
  { team: "Royal Challengers Bangalore", short: "RCB",  p:10, w:5, l:5, pts:10, nrr:+0.187 },
  { team: "Rajasthan Royals",            short: "RR",   p:10, w:5, l:5, pts:10, nrr:-0.098 },
  { team: "Chennai Super Kings",         short: "CSK",  p:10, w:4, l:6, pts: 8, nrr:-0.321 },
  { team: "Delhi Capitals",              short: "DC",   p:10, w:3, l:7, pts: 6, nrr:-0.654 },
  { team: "Gujarat Titans",              short: "GT",   p:10, w:2, l:8, pts: 4, nrr:-0.987 },
  { team: "Lucknow Super Giants",        short: "LSG",  p:10, w:1, l:9, pts: 2, nrr:-1.245 },
];

export default function StandingsTable() {
  const [rows, setRows]       = useState<StandingRow[]>(FALLBACK);
  const [loading, setLoading] = useState(true);
  const [isLive, setIsLive]   = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    fetch("/api/standings")
      .then(r => r.json())
      .then(d => {
        if (d.success && d.standings?.length > 0) {
          setRows(d.standings);
          setIsLive(true);
          setLastUpdated(new Date());
        }
        // else keep fallback data already set
      })
      .catch(() => {/* keep fallback */})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{
      background: "var(--surface)", border: "1px solid var(--border)",
      borderRadius: 16, overflow: "hidden",
    }}>
      {/* Header */}
      <div style={{
        padding: "14px 18px",
        background: "linear-gradient(135deg, #0d1e38, #091428)",
        borderBottom: "1px solid var(--border)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 22 }}>🏆</span>
          <div>
            <div style={{ fontWeight: 800, fontSize: 15, color: "#f1f5f9" }}>
              IPL 2026 — Points Table
            </div>
            <div style={{ fontSize: 11, color: "#4b5563", marginTop: 2 }}>
              Season standings
            </div>
          </div>
        </div>

        {/* Live / Fallback badge */}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {loading ? (
            <span style={{ fontSize: 10, color: "#374151", fontWeight: 600 }}>Loading...</span>
          ) : isLive ? (
            <div style={{ display: "flex", alignItems: "center", gap: 4,
              background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.25)",
              borderRadius: 20, padding: "3px 9px" }}>
              <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#22c55e",
                display: "inline-block" }} className="live-pulse" />
              <span style={{ fontSize: 10, fontWeight: 800, color: "#22c55e" }}>LIVE DATA</span>
            </div>
          ) : (
            <span style={{ fontSize: 10, color: "#374151", fontWeight: 600,
              background: "rgba(255,255,255,0.04)", borderRadius: 20, padding: "3px 9px",
              border: "1px solid var(--border)" }}>
              CACHED
            </span>
          )}
          {lastUpdated && (
            <span style={{ fontSize: 10, color: "#374151" }}>
              {lastUpdated.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
            </span>
          )}
        </div>
      </div>

      {/* Col headers */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "28px 1fr 32px 32px 32px 40px 58px",
        padding: "7px 16px", gap: 4,
        background: "rgba(0,0,0,0.3)",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
      }}>
        {["#","TEAM","P","W","L","PTS","NRR"].map((h, i) => (
          <span key={h} style={{
            fontSize: 9, fontWeight: 800, color: "#374151", letterSpacing: 0.8,
            textAlign: i > 1 ? "center" : "left" as "left" | "center",
          }}>{h}</span>
        ))}
      </div>

      {/* Skeleton rows while loading */}
      {loading && rows.length === 0 ? (
        Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="skeleton" style={{
            height: 46, margin: "1px 0",
            animationDelay: `${i * 80}ms`,
          }} />
        ))
      ) : (
        rows.map((row, i) => {
          const color = getTeamColor(row.short);
          const q = i < 4;
          return (
            <div key={row.short + i} style={{
              display: "grid",
              gridTemplateColumns: "28px 1fr 32px 32px 32px 40px 58px",
              padding: "11px 16px", gap: 4, alignItems: "center",
              borderBottom: "1px solid rgba(255,255,255,0.04)",
              borderLeft: q ? `3px solid ${color}` : "3px solid transparent",
              background: q ? `${color}09` : "transparent",
              transition: "background 0.2s",
            }}>
              <span style={{ fontSize: 12, fontWeight: 800,
                color: q ? "#22c55e" : "#374151", textAlign: "center" }}>{i + 1}</span>

              <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: 7, flexShrink: 0,
                  background: `linear-gradient(135deg, ${color}dd, ${color}66)`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 8, fontWeight: 900, color: "#fff", letterSpacing: 0.3,
                }}>{row.short.slice(0, 3)}</div>
                <span style={{
                  fontSize: 12, fontWeight: 700, color: "#d1d5db",
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                }}>{row.short}</span>
              </div>

              <span style={{ fontSize: 12, color: "#4b5563", textAlign: "center" }}>{row.p}</span>
              <span style={{ fontSize: 12, fontWeight: 800, color: "#22c55e", textAlign: "center" }}>{row.w}</span>
              <span style={{ fontSize: 12, fontWeight: 800, color: "#ef4444", textAlign: "center" }}>{row.l}</span>
              <span style={{ fontSize: 16, fontWeight: 900, color: "#f59e0b", textAlign: "center" }}>{row.pts}</span>
              <span style={{ fontSize: 11, fontWeight: 700, textAlign: "center",
                color: row.nrr >= 0 ? "#22c55e" : "#ef4444" }}>
                {row.nrr >= 0 ? "+" : ""}{row.nrr.toFixed(3)}
              </span>
            </div>
          );
        })
      )}

      <div style={{ padding: "10px 16px", borderTop: "1px solid var(--border)",
        display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 10, height: 10, borderRadius: 2,
            background: "rgba(34,197,94,0.15)", border: "1px solid rgba(34,197,94,0.35)" }} />
          <span style={{ fontSize: 11, color: "#374151" }}>Top 4 qualify for playoffs</span>
        </div>
        {!isLive && !loading && (
          <span style={{ fontSize: 10, color: "#374151" }}>
            Showing cached data
          </span>
        )}
      </div>
    </div>
  );
}
