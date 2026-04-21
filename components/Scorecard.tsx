"use client";
import { useEffect, useState } from "react";
import { ProcessedMatch, getTeamColor } from "@/types/cricket";
import TeamBadge from "./TeamBadge";
import { X, MapPin, Calendar, Loader2 } from "lucide-react";

interface Props { match: ProcessedMatch; onClose: () => void; }

function StatPill({ label, value, color = "#9ca3af" }: { label: string; value: string | number; color?: string }) {
  return (
    <div style={{ textAlign: "center", padding: "8px 12px",
      background: "rgba(255,255,255,0.04)", borderRadius: 8, minWidth: 52 }}>
      <div style={{ fontSize: 15, fontWeight: 800, color }}>{value}</div>
      <div style={{ fontSize: 9, color: "#4b5563", fontWeight: 700, marginTop: 1, letterSpacing: 0.5 }}>{label}</div>
    </div>
  );
}

function BatterRow({ b }: { b: { batName: string; runs: number; balls: number; fours: number; sixes: number; strikeRate: number; outDesc?: string } }) {
  return (
    <div style={{ padding: "10px 14px", borderBottom: "1px solid rgba(255,255,255,0.04)",
      display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: 13, color: "#f1f5f9",
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{b.batName}</div>
        {b.outDesc && (
          <div style={{ fontSize: 10, color: "#4b5563", marginTop: 2,
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{b.outDesc}</div>
        )}
      </div>
      <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
        <StatPill label="R"  value={b.runs}        color="#f1f5f9" />
        <StatPill label="B"  value={b.balls}       color="#6b7280" />
        <StatPill label="4s" value={b.fours}       color="#22c55e" />
        <StatPill label="6s" value={b.sixes}       color="#f59e0b" />
        <StatPill label="SR" value={b.strikeRate}  color="#3b82f6" />
      </div>
    </div>
  );
}

function BowlerRow({ b }: { b: { bowlName: string; overs: number; maidens: number; runs: number; wickets: number; economy: number } }) {
  return (
    <div style={{ padding: "10px 14px", borderBottom: "1px solid rgba(255,255,255,0.04)",
      display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: 13, color: "#f1f5f9",
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{b.bowlName}</div>
      </div>
      <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
        <StatPill label="O"   value={b.overs}    color="#f1f5f9" />
        <StatPill label="M"   value={b.maidens}  color="#6b7280" />
        <StatPill label="R"   value={b.runs}     color="#6b7280" />
        <StatPill label="W"   value={b.wickets}  color="#22c55e" />
        <StatPill label="ECO" value={b.economy}  color="#f59e0b" />
      </div>
    </div>
  );
}

function SectionHead({ title, score }: { title: string; score?: string }) {
  return (
    <div style={{ padding: "10px 14px", background: "rgba(0,0,0,0.3)",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
      <span style={{ fontWeight: 800, fontSize: 12, color: "#9ca3af", letterSpacing: 0.8 }}>{title}</span>
      {score && <span style={{ fontWeight: 900, fontSize: 14, color: "#f1f5f9" }}>{score}</span>}
    </div>
  );
}

export default function Scorecard({ match, onClose }: Props) {
  const [scard, setScard] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"scorecard" | "info">("scorecard");
  const [inningsTab, setInningsTab] = useState(0);

  const { team1, team2, state, status, seriesName, venue, city, format, startDate } = match;
  const c1 = getTeamColor(team1.short);
  const c2 = getTeamColor(team2.short);

  useEffect(() => {
    fetch(`/api/scorecard?id=${match.id}`)
      .then(r => r.json())
      .then(d => { if (d.success) setScard(d.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [match.id]);

  // Parse innings from scorecard
  const innings: Array<{
    inningsId: number; batTeamName: string; bowlTeamName: string;
    score: string; batsmen: unknown[]; bowlers: unknown[];
  }> = [];

  if (scard) {
    const scoreCard = (scard as { scoreCard?: unknown[] }).scoreCard || [];
    for (const inn of scoreCard) {
      const i = inn as Record<string, unknown>;
      innings.push({
        inningsId: i.inningsId as number,
        batTeamName: (i.batTeamDetails as Record<string,unknown>)?.batTeamName as string || "",
        bowlTeamName: "",
        score: `${(i.scoreDetails as Record<string,unknown>)?.runs ?? "-"}/${(i.scoreDetails as Record<string,unknown>)?.wickets ?? "-"} (${(i.scoreDetails as Record<string,unknown>)?.overs ?? "-"} ov)`,
        batsmen: (i.batsmenData ? Object.values(i.batsmenData as object) : []),
        bowlers: (i.bowlersData ? Object.values(i.bowlersData as object) : []),
      });
    }
  }

  const dt = startDate ? new Date(Number(startDate)) : null;
  const dateStr = dt ? dt.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "";
  const timeStr = dt ? dt.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) + " IST" : "";

  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 200,
        background: "rgba(0,0,0,0.85)", backdropFilter: "blur(16px)",
        display: "flex", alignItems: "flex-end", justifyContent: "center" }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="slide-up" style={{
        width: "100%", maxWidth: 700,
        background: "var(--surface)", borderRadius: "20px 20px 0 0",
        border: "1px solid rgba(255,255,255,0.09)", borderBottom: "none",
        maxHeight: "92vh", display: "flex", flexDirection: "column",
        overflow: "hidden",
      }}>
        {/* Drag handle */}
        <div style={{ display: "flex", justifyContent: "center", paddingTop: 10 }}>
          <div style={{ width: 36, height: 4, borderRadius: 2, background: "#1f2937" }} />
        </div>

        {/* Score banner */}
        <div style={{
          padding: "14px 18px 16px",
          background: "linear-gradient(135deg, #0d1e38, #091428)",
          borderBottom: "1px solid rgba(255,255,255,0.07)",
        }}>
          {/* Series + close */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
            <div>
              <div style={{ fontSize: 11, color: "#4b5563", fontWeight: 600, marginBottom: 2 }}>
                {seriesName} · {format}
              </div>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#f1f5f9" }}>
                {team1.short} vs {team2.short}
              </div>
            </div>
            <button onClick={onClose} style={{
              width: 30, height: 30, borderRadius: "50%",
              background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)",
              color: "#6b7280", cursor: "pointer", display: "flex",
              alignItems: "center", justifyContent: "center",
            }}><X size={13} /></button>
          </div>

          {/* Teams score */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 10 }}>
              <TeamBadge name={team1.name} short={team1.short} imageId={team1.imageId} size={44} />
              <div>
                <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 2 }}>{team1.short}</div>
                {match.team1Score ? (
                  <div style={{ fontSize: 22, fontWeight: 900, color: "#f1f5f9", lineHeight: 1 }}>
                    {match.team1Score.r}
                    <span style={{ fontSize: 15, color: "#6b7280" }}>/{match.team1Score.w}</span>
                    <span style={{ fontSize: 11, color: "#4b5563", marginLeft: 4 }}>({match.team1Score.o})</span>
                  </div>
                ) : <div style={{ color: "#374151", fontSize: 13 }}>—</div>}
              </div>
            </div>

            <div style={{ textAlign: "center", padding: "0 6px" }}>
              {state === "live" && (
                <div style={{ display: "flex", alignItems: "center", gap: 3,
                  background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)",
                  borderRadius: 20, padding: "3px 8px" }}>
                  <span style={{ width: 5, height: 5, borderRadius: "50%",
                    background: "#ef4444", display: "inline-block" }} className="live-pulse" />
                  <span style={{ fontSize: 9, fontWeight: 800, color: "#ef4444" }}>LIVE</span>
                </div>
              )}
              {state === "completed" && (
                <span style={{ fontSize: 9, fontWeight: 700, color: "#6b7280",
                  background: "rgba(107,114,128,0.1)", borderRadius: 20, padding: "3px 8px" }}>FINAL</span>
              )}
              {state === "upcoming" && (
                <span style={{ fontSize: 9, fontWeight: 700, color: "#3b82f6" }}>VS</span>
              )}
            </div>

            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 10 }}>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 2 }}>{team2.short}</div>
                {match.team2Score ? (
                  <div style={{ fontSize: 22, fontWeight: 900, color: "#f1f5f9", lineHeight: 1 }}>
                    {match.team2Score.r}
                    <span style={{ fontSize: 15, color: "#6b7280" }}>/{match.team2Score.w}</span>
                    <span style={{ fontSize: 11, color: "#4b5563", marginLeft: 4 }}>({match.team2Score.o})</span>
                  </div>
                ) : <div style={{ color: "#374151", fontSize: 13 }}>—</div>}
              </div>
              <TeamBadge name={team2.name} short={team2.short} imageId={team2.imageId} size={44} />
            </div>
          </div>

          {status && (
            <div style={{
              marginTop: 12, padding: "7px 10px", borderRadius: 8,
              background: "rgba(34,197,94,0.07)", border: "1px solid rgba(34,197,94,0.15)",
              fontSize: 12, color: "#22c55e", fontWeight: 600, textAlign: "center",
            }}>{status}</div>
          )}
        </div>

        {/* Main tabs */}
        <div style={{ display: "flex", background: "rgba(0,0,0,0.25)", borderBottom: "1px solid var(--border)" }}>
          {["scorecard", "info"].map(t => (
            <button key={t} onClick={() => setTab(t as typeof tab)} style={{
              flex: 1, padding: "12px", border: "none", background: "transparent",
              cursor: "pointer", fontSize: 12, fontWeight: 700,
              color: tab === t ? "#22c55e" : "#4b5563",
              borderBottom: tab === t ? "2px solid #22c55e" : "2px solid transparent",
              textTransform: "capitalize", transition: "all 0.15s",
            }}>{t === "scorecard" ? "📊 Scorecard" : "📍 Match Info"}</button>
          ))}
        </div>

        {/* Scrollable body */}
        <div style={{ flex: 1, overflowY: "auto" }}>
          {tab === "info" && (
            <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { icon: "📍", label: "Venue",   val: `${venue}${city ? ", " + city : ""}` },
                { icon: "📅", label: "Date",    val: dateStr },
                { icon: "🕐", label: "Time",    val: timeStr },
                { icon: "🏏", label: "Format",  val: format },
                { icon: "🏆", label: "Series",  val: seriesName },
              ].map(({ icon, label, val }) => val && (
                <div key={label} style={{
                  padding: "12px 14px", borderRadius: 10,
                  background: "rgba(255,255,255,0.03)", border: "1px solid var(--border)",
                }}>
                  <div style={{ fontSize: 10, color: "#4b5563", fontWeight: 700,
                    letterSpacing: 0.8, marginBottom: 4 }}>{icon} {label.toUpperCase()}</div>
                  <div style={{ fontSize: 13, color: "#d1d5db", fontWeight: 600 }}>{val}</div>
                </div>
              ))}
            </div>
          )}

          {tab === "scorecard" && (
            <>
              {loading ? (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 48, gap: 10 }}>
                  <Loader2 size={20} className="spin" style={{ color: "#22c55e" }} />
                  <span style={{ color: "#4b5563", fontSize: 13 }}>Loading scorecard...</span>
                </div>
              ) : innings.length === 0 ? (
                <div style={{ textAlign: "center", padding: "40px 16px" }}>
                  <div style={{ fontSize: 32, marginBottom: 10 }}>🏏</div>
                  <p style={{ color: "#4b5563", fontSize: 13 }}>
                    {state === "upcoming" ? "Match has not started yet" : "Scorecard not available"}
                  </p>
                </div>
              ) : (
                <>
                  {/* Innings tabs */}
                  {innings.length > 1 && (
                    <div style={{ display: "flex", background: "rgba(0,0,0,0.2)", gap: 0,
                      borderBottom: "1px solid var(--border)" }}>
                      {innings.map((inn, i) => (
                        <button key={i} onClick={() => setInningsTab(i)} style={{
                          flex: 1, padding: "9px 4px", border: "none", background: "transparent",
                          cursor: "pointer", fontSize: 11, fontWeight: 700,
                          color: inningsTab === i ? "#22c55e" : "#4b5563",
                          borderBottom: inningsTab === i ? "2px solid #22c55e" : "2px solid transparent",
                          transition: "all 0.12s",
                        }}>{inn.batTeamName || `Innings ${i+1}`}</button>
                      ))}
                    </div>
                  )}

                  {innings[inningsTab] && (() => {
                    const inn = innings[inningsTab];
                    return (
                      <div>
                        {/* Batting */}
                        <SectionHead title="BATTING" score={inn.score} />
                        <div style={{ overflowX: "auto" }}>
                          {(inn.batsmen as Array<Record<string,unknown>>).map((b, i) => (
                            <BatterRow key={i} b={{
                              batName: b.batName as string,
                              runs: Number(b.runs),
                              balls: Number(b.balls),
                              fours: Number(b.fours),
                              sixes: Number(b.sixes),
                              strikeRate: Number(b.strikeRate),
                              outDesc: b.outDesc as string,
                            }} />
                          ))}
                        </div>

                        {/* Bowling */}
                        {inn.bowlers.length > 0 && (
                          <>
                            <SectionHead title="BOWLING" />
                            <div style={{ overflowX: "auto" }}>
                              {(inn.bowlers as Array<Record<string,unknown>>).map((b, i) => (
                                <BowlerRow key={i} b={{
                                  bowlName: b.bowlName as string,
                                  overs: Number(b.overs),
                                  maidens: Number(b.maidens),
                                  runs: Number(b.runs),
                                  wickets: Number(b.wickets),
                                  economy: Number(b.economy),
                                }} />
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })()}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
