import { type NextRequest, NextResponse } from "next/server";
import { parseFilters } from "@/lib/catalog";
import { getPaths, searchCatalog } from "@/lib/db";
import { getLectureIndex } from "@/lib/lectures";
import { searchLectures } from "@/lib/lecture-search";

// GET /api/search?q= → задачи, темы и разделы лекций для палитры ⌘K.
export async function GET(req: NextRequest) {
  const { q } = parseFilters({ q: req.nextUrl.searchParams.get("q") ?? "" });
  if (!q || q.length < 2) return NextResponse.json({ problems: [], paths: [], lectures: [] });
  const [catalog, paths] = await Promise.all([searchCatalog(q), getPaths()]);
  const lectures = searchLectures(await getLectureIndex(Object.fromEntries(paths.map((p) => [p.slug, p.title]))), q);
  return NextResponse.json({ ...catalog, lectures }, { headers: { "Cache-Control": "public, max-age=300" } });
}
