import { type NextRequest, NextResponse } from "next/server";
import { parseFilters } from "@/lib/catalog";
import { getPaths, searchCatalog } from "@/lib/db";
import { isLang } from "@/lib/i18n";
import { getLectureIndex } from "@/lib/lectures";
import { searchLectures } from "@/lib/lecture-search";

// GET /api/search?q=&lang= → задачи, темы и разделы лекций для палитры ⌘K.
export async function GET(req: NextRequest) {
  const { q } = parseFilters({ q: req.nextUrl.searchParams.get("q") ?? "" });
  if (!q || q.length < 2) return NextResponse.json({ problems: [], paths: [], lectures: [] });
  const l = req.nextUrl.searchParams.get("lang") ?? undefined;
  const lang = isLang(l) ? l : "ru";
  const [catalog, paths] = await Promise.all([searchCatalog(q, lang), getPaths(lang)]);
  const lectures = searchLectures(await getLectureIndex(Object.fromEntries(paths.map((p) => [p.slug, p.title])), lang), q);
  return NextResponse.json({ ...catalog, lectures }, { headers: { "Cache-Control": "public, max-age=300" } });
}
