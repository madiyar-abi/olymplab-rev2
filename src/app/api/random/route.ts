import { type NextRequest, NextResponse } from "next/server";
import { parseFilters } from "@/lib/catalog";
import { getRandomProblemUrls } from "@/lib/db";

// Кнопка «Случайная»: окно случайных задач под текущие фильтры, из него браузер берёт нерешённую.
// Без JS (?go=1) сразу перенаправляет на одну из них.
export async function GET(req: NextRequest) {
  const filters = parseFilters(Object.fromEntries(req.nextUrl.searchParams));
  const urls = await getRandomProblemUrls(filters);
  if (req.nextUrl.searchParams.has("go")) {
    const url = urls[Math.floor(Math.random() * urls.length)];
    return NextResponse.redirect(url ?? new URL("/problems", req.url), 307);
  }
  return NextResponse.json({ urls }, { headers: { "Cache-Control": "no-store" } });
}
