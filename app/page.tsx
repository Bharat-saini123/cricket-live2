"use client";
import { useEffect, useState, useCallback } from "react";
import { ProcessedMatch } from "@/types/cricket";
import Header from "@/components/Header";
import MatchCard from "@/components/MatchCard";
import Scorecard from "@/components/Scorecard";
import StandingsTable from "@/components/StandingsTable";

type Tab = "live" | "upcoming" | "recent" | "standings";

const TABS: { key: Tab; label: string; icon: string }[] = [
  { key: "live",      label: "Live",      icon: "🔴" },
  { key: "upcoming",  label: "Upcoming",  icon: "📅" },
  { key: "recent",    label: "Recent",    icon: "✅" },
  { key: "standings", label: "Standings", icon: "🏆" },
];

export default function Home() {
  const [matches, setMatches] = useState<ProcessedMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState<ProcessedMatch | null>(null);
  const [tab, setTab] = useState<Tab>("upcoming");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchMatches = useCallback(async (quiet = false) => {
    if (!quiet) setRefreshing(true);
    setError(null);
    try {
      const apiTab = tab === "standings" ? "live" : tab;
      const res = await fetch(`/api/matches?tab=${apiTab}`);
      const data = await res.json();
      if (data.success) {
        setMatches(data.matches);
        setLastUpdated(new Date());
      } else {
        setError(data.error || "Failed to load matches");
      }
    } catch {
      setError("Network error — check your connection");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [tab]);

  // Fetch on tab change
  useEffect(() => {
    if (tab !== "standings") {
      setLoading(true);
      fetchMatches(false);
    }
  }, [tab]);

  // Auto-refresh every 30s for live
  useEffect(() => {
    if (tab !== "live") return;
    const t = setInterval(() => fetchMatches(true), 30000);
    return () => clearInterval(t);
  }, [tab, fetchMatches]);

  const liveCount = matches.filter(m => m.state === "live").length;

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <Header
        liveCount={liveCount}
        onRefresh={() => fetchMatches(false)}
        loading={refreshing}
        lastUpdated={lastUpdated}
      />

      <main style={{ maxWidth: 1100, margin: "0 auto", padding: "20px 14px 48px" }}>

        {/* Hero Banner */}
        <div style={{
          borderRadius: 18, overflow: "hidden", marginBottom: 24,
          background: "linear-gradient(135deg, #0e2040 0%, #09152a 55%, #0e1f3a 100%)",
          border: "1px solid rgba(255,255,255,0.08)",
          padding: "22px 22px",
          position: "relative",
        }}>
          {/* Decorative circles */}
          <div style={{ position: "absolute", right: -30, top: -30, width: 160, height: 160,
            borderRadius: "50%", background: "radial-gradient(circle, rgba(34,197,94,0.07), transparent 70%)",
            pointerEvents: "none" }} />
          <div style={{ position: "absolute", left: "50%", bottom: -60, width: 200, height: 200,
            borderRadius: "50%", background: "radial-gradient(circle, rgba(59,130,246,0.05), transparent 70%)",
            pointerEvents: "none" }} />

          <div style={{ position: "relative" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
              <span style={{ fontSize: 32 }}>🏏</span>
              <div>
                <h1 style={{ fontSize: 22, fontWeight: 900, color: "#f1f5f9",
                  letterSpacing: 0.4, margin: 0, lineHeight: 1.2 }}>
                  Live Cricket Scores
                </h1>
                <p style={{ margin: 0, fontSize: 12, color: "#4b5563", marginTop: 2 }}>
                  Powered by Cricbuzz · Real-time updates
                </p>
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 14 }}>
              {[
                { icon: "🔴", label: `${liveCount} Live` },
                { icon: "📍", label: "All India Matches" },
                { icon: "⚡", label: "Auto-refresh 30s" },
                { icon: "🎯", label: "Ball-by-ball" },
              ].map(({ icon, label }) => (
                <span key={label} style={{
                  fontSize: 11, fontWeight: 600, color: "#6b7280",
                  background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.07)",
                  borderRadius: 20, padding: "4px 10px",
                }}>{icon} {label}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 6, marginBottom: 18, overflowX: "auto", paddingBottom: 2 }}>
          {TABS.map(({ key, label, icon }) => {
            const active = tab === key;
            return (
              <button key={key} onClick={() => setTab(key)} style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "8px 16px", borderRadius: 10, cursor: "pointer",
                border: active ? "1px solid rgba(34,197,94,0.35)" : "1px solid var(--border)",
                background: active ? "rgba(34,197,94,0.1)" : "rgba(255,255,255,0.03)",
                color: active ? "#22c55e" : "#6b7280",
                fontWeight: 700, fontSize: 12, whiteSpace: "nowrap",
                transition: "all 0.15s ease",
              }}>
                {key === "live" && liveCount > 0 && !active && (
                  <span style={{ width: 5, height: 5, borderRadius: "50%",
                    background: "#ef4444", display: "inline-block" }} className="live-pulse" />
                )}
                <span>{icon}</span>
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Error */}
        {error && (
          <div style={{
            padding: "12px 16px", borderRadius: 10, marginBottom: 16,
            background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)",
            fontSize: 13, color: "#ef4444", fontWeight: 600,
            display: "flex", alignItems: "center", gap: 8,
          }}>
            ⚠️ {error}
          </div>
        )}

        {/* Content */}
        {tab === "standings" ? (
          <StandingsTable />
        ) : loading ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 14 }}>
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="skeleton" style={{ height: 210, borderRadius: 16,
                animationDelay: `${i * 100}ms` }} />
            ))}
          </div>
        ) : matches.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px" }}>
            <div style={{ fontSize: 52, marginBottom: 14 }}>🏏</div>
            <p style={{ fontSize: 16, fontWeight: 700, color: "#374151", marginBottom: 6 }}>
              {tab === "live" ? "No live matches right now" : "No matches found"}
            </p>
            <p style={{ fontSize: 12, color: "#1f2937" }}>Check back soon</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 14 }}>
            {matches.map((m, i) => (
              <MatchCard key={m.id} match={m} index={i} onClick={() => setSelected(m)} />
            ))}
          </div>
        )}
      </main>

      {selected && <Scorecard match={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
