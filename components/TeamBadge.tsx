"use client";
import { getTeamColor } from "@/types/cricket";

interface Props {
  name: string;
  short: string;
  imageId?: number;
  size?: number;
}

export default function TeamBadge({ name, short, imageId, size = 48 }: Props) {
  const color = getTeamColor(short);
  const initials = short.slice(0, 3).toUpperCase();
  const fontSize = size < 36 ? 9 : size < 48 ? 11 : 13;

  return (
    <div title={name} style={{
      width: size, height: size, borderRadius: size * 0.22,
      flexShrink: 0, position: "relative", overflow: "hidden",
      background: `linear-gradient(145deg, ${color}dd, ${color}66)`,
      border: `1.5px solid ${color}55`,
      display: "flex", alignItems: "center", justifyContent: "center",
      boxShadow: `0 4px 14px ${color}30`,
    }}>
      {imageId ? (
        <img
          src={`https://cricbuzz-cricket.p.rapidapi.com/img/v1/i1/c${imageId}/i.jpg`}
          alt={name}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          onError={e => { (e.target as HTMLImageElement).style.display = "none"; }}
        />
      ) : null}
      <span style={{
        position: "absolute", fontWeight: 900, color: "#fff",
        fontSize, letterSpacing: 0.5, textShadow: "0 1px 4px rgba(0,0,0,0.5)",
      }}>{initials}</span>
    </div>
  );
}
