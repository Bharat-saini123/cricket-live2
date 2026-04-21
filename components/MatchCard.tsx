"use client";
import { ProcessedMatch, getTeamColor } from "@/types/cricket";
import TeamBadge from "./TeamBadge";
import { MapPin, Calendar } from "lucide-react";

interface Props { match: ProcessedMatch; onClick: () => void; index: number; }

function ScoreBox({ score, score2 }: { score?: { r:number;w:number;o:number }; score2?: { r:number;w:number;o:number } }) {
  if (!score) return <span style={{ fontSize: 13, color: "#374151" }}>Yet to bat</span>;
  return (
    <div style={{ textAlign: "right" }}>
      <div style={{ fontSize: 22, fontWeight: 900, color: "#f1f5f9", lineHeight: 1.1 }}>
        {score.r}<span style={{ color: "#4b5563", fontWeight: 600, fontSize: 16 }}>/{score.w}</span>
      </div>
      <div style={{ fontSize: 10, color: "#4b5563", marginTop: 1 }}>{score.o} ov</div>
      {score2 && (
        <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>
          &amp; {score2.r}/{score2.w} ({score2.o})
        </div>
      )}
    </div>
  );
}

export default function MatchCard({ match, onClick, index }: Props) {
  const { team1, team2, state, status, seriesName, venue, city, format } = match;
  const c1 = getTeamColor(team1.short);
  const c2 = getTeamColor(team2.short);

  const isLive = state === "live";
  const isDone = state === "completed";

  const dt = match.startDate ? new Date(Number(match.startDate)) : null;
  const dateStr = dt ? dt.toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";

  return (
    <div
      onClick={onClick}
      className="fade-up"
      style={{
        animationDelay: `${index * 55}ms`,
        background: "var(--surface)",
        border: isLive ? "1px solid rgba(34,197,94,0.25)" : "1px solid var(--border)",
        borderRadius: 16, overflow: "hidden", cursor: "pointer",
        transition: "transform 0.17s ease, box-shadow 0.17s ease",
        boxShadow: isLive ? "0 0 28px rgba(34,197,94,0.06)" : "none",
        position: "relative",
      }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLDivElement;
        el.style.transform = "translateY(-3px)";
        el.style.boxShadow = "0 16px 40px rgba(0,0,0,0.5)";
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLDivElement;
        el.style.transform = "translateY(0)";
        el.style.boxShadow = isLive ? "0 0 28px rgba(34,197,94,0.06)" : "none";
      }}
    >
      {/* Top gradient accent */}
      <div style={{
        height: 2,
        background: isLive
          ? "linear-gradient(90deg, #22c55e, #16a34a)"
          : isDone
          ? `linear-gradient(90deg, ${c1}, ${c2})`
          : "linear-gradient(90deg, #1f2937, #374151)",
      }} />

      {/* Series + Badge */}
      <div style={{
        padding: "10px 14px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        borderBottom: "1px solid var(--border)",
      }}>
        <div style={{ fontSize: 11, color: "#4b5563", fontWeight: 600,
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "70%" }}>
          {seriesName} · {format}
        </div>
        {isLive ? (
          <div style={{ display: "flex", alignItems: "center", gap: 4,
            background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)",
            borderRadius: 20, padding: "2px 8px", flexShrink: 0 }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#ef4444",
              display: "inline-block" }} className="live-pulse" />
            <span style={{ fontSize: 10, fontWeight: 800, color: "#ef4444" }}>LIVE</span>
          </div>
        ) : isDone ? (
          <span style={{ fontSize: 10, fontWeight: 700, color: "#6b7280",
            background: "rgba(107,114,128,0.1)", borderRadius: 20, padding: "2px 8px", flexShrink: 0 }}>
            FINAL
          </span>
        ) : (
          <span style={{ fontSize: 10, fontWeight: 700, color: "#3b82f6",
            background: "rgba(59,130,246,0.1)", borderRadius: 20, padding: "2px 8px", flexShrink: 0 }}>
            UPCOMING
          </span>
        )}
      </div>

      {/* Teams + Scores */}
      <div style={{ padding: "14px 14px 10px" }}>
        {/* Team 1 */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <TeamBadge name={team1.name} short={team1.short} imageId={team1.imageId} size={46} />
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: "#f1f5f9", lineHeight: 1.2 }}>
                {team1.short}
              </div>
              <div style={{ fontSize: 11, color: "#4b5563", marginTop: 1,
                maxWidth: 110, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {team1.name}
              </div>
            </div>
          </div>
          <ScoreBox score={match.team1Score} score2={match.team1Score2} />
        </div>

        {/* Divider */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
          <span style={{ fontSize: 10, fontWeight: 800, color: "#1f2937" }}>VS</span>
          <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
        </div>

        {/* Team 2 */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <TeamBadge name={team2.name} short={team2.short} imageId={team2.imageId} size={46} />
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: "#f1f5f9", lineHeight: 1.2 }}>
                {team2.short}
              </div>
              <div style={{ fontSize: 11, color: "#4b5563", marginTop: 1,
                maxWidth: 110, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {team2.name}
              </div>
            </div>
          </div>
          <ScoreBox score={match.team2Score} score2={match.team2Score2} />
        </div>
      </div>

      {/* Footer */}
      <div style={{
        padding: "9px 14px",
        background: "rgba(0,0,0,0.2)",
        borderTop: "1px solid var(--border)",
        display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8,
      }}>
        <div style={{ flex: 1, overflow: "hidden" }}>
          {isDone || isLive ? (
            <span style={{ fontSize: 11, color: isLive ? "#f59e0b" : "#22c55e",
              fontWeight: 600, display: "block",
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {status}
            </span>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {venue && (
                <div style={{ display: "flex", alignItems: "center", gap: 3, color: "#4b5563", fontSize: 11 }}>
                  <MapPin size={10} />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 120 }}>
                    {city || venue}
                  </span>
                </div>
              )}
              {dateStr && (
                <div style={{ display: "flex", alignItems: "center", gap: 3, color: "#374151", fontSize: 11 }}>
                  <Calendar size={10} />
                  <span>{dateStr}</span>
                </div>
              )}
            </div>
          )}
        </div>
        <span style={{ fontSize: 14, color: "#1f2937" }}>›</span>
      </div>
    </div>
  );
}
