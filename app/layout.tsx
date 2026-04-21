import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CricketLive — Live Scores & IPL 2026",
  description: "Real-time cricket scores powered by Cricbuzz",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
