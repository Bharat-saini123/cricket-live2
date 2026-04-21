"use client";
import { RefreshCw } from "lucide-react";

interface Props {
  liveCount: number;
  onRefresh: () => void;
  loading: boolean;
  lastUpdated: Date | null;
}

export default function Header({ liveCount, onRefresh, loading, lastUpdated }: Props) {
  return (
    <header style={{
      position: "sticky", top: 0, zIndex: 100,
      background: "rgba(5,8,15,0.92)", backdropFilter: "blur(20px)",
      borderBottom: "1px solid rgba(255,255,255,0.07)",
    }}>
      <div style={{
        maxWidth: 1100, margin: "0 auto", padding: "0 16px",
        height: 58, display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg, #22c55e, #16a34a)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 20, boxShadow: "0 4px 12px rgba(34,197,94,0.3)",
          }}>🏏</div>
          <div>
            <div style={{ fontWeight: 900, fontSize: 17, letterSpacing: 0.3, lineHeight: 1.1 }}>
              Cricket<span style={{ color: "#22c55e" }}>Live</span>
            </div>
            <div style={{ fontSize: 10, color: "#4b5563", fontWeight: 600, letterSpacing: 0.8 }}>
              POWERED BY CRICBUZZ
            </div>
          </div>
        </div>

        {/* Right */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {liveCount > 0 && (
            <div style={{
              display: "flex", alignItems: "center", gap: 5,
              background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)",
              borderRadius: 20, padding: "4px 10px",
            }}>
              <span style={{
                width: 7, height: 7, borderRadius: "50%",
                background: "#ef4444", display: "inline-block",
              }} className="live-pulse" />
              <span style={{ fontSize: 11, fontWeight: 800, color: "#ef4444" }}>
                {liveCount} LIVE
              </span>
            </div>
          )}
          {lastUpdated && (
            <span style={{ fontSize: 10, color: "#374151", fontWeight: 500 }}>
              {lastUpdated.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
            </span>
          )}
          <button onClick={onRefresh} disabled={loading} style={{
            display: "flex", alignItems: "center", gap: 5,
            background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 8, padding: "7px 12px", cursor: loading ? "not-allowed" : "pointer",
            color: loading ? "#374151" : "#9ca3af", fontSize: 12, fontWeight: 600,
            transition: "all 0.15s",
          }}>
            <RefreshCw size={12} className={loading ? "spin" : ""} />
            Refresh
          </button>
        </div>
      </div>
    </header>
  );
}
