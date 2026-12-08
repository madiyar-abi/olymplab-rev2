import { type NextRequest, NextResponse } from "next/server";
import { getCodeforcesRating, HANDLE_RE } from "@/lib/solved-server";

// GET /api/cf-rating?handle=<ник> → { rating?, error? }.
export async function GET(req: NextRequest) {
  const handle = req.nextUrl.searchParams.get("handle")?.trim() ?? "";
  if (!HANDLE_RE.test(handle)) return NextResponse.json({ error: "Некорректный ник" }, { status: 400 });
  return NextResponse.json(await getCodeforcesRating(handle), { headers: { "Cache-Control": "private, max-age=3600" } });
}
