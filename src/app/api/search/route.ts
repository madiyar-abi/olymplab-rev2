import { type NextRequest, NextResponse } from "next/server";
import { parseFilters } from "@/lib/catalog";
import { searchCatalog } from "@/lib/db";

// GET /api/search?q= → задачи и темы для палитры ⌘K.
export async function GET(req: NextRequest) {
  const { q } = parseFilters({ q: req.nextUrl.searchParams.get("q") ?? "" });
  if (!q || q.length < 2) return NextResponse.json({ problems: [], paths: [] });
  return NextResponse.json(await searchCatalog(q), { headers: { "Cache-Control": "public, max-age=300" } });
}
