import { NextRequest, NextResponse } from "next/server";
import { getScorecard } from "@/lib/cricbuzz";

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Match ID required" }, { status: 400 });
  try {
    const data = await getScorecard(Number(id));
    return NextResponse.json({ success: true, data });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
