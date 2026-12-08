import { type NextRequest, NextResponse } from "next/server";
import { parseFilters } from "@/lib/catalog";
import { getRandomProblemUrl } from "@/lib/db";

// Кнопка «Случайная»: перенаправляет на случайную задачу под текущие фильтры.
export async function GET(req: NextRequest) {
  const filters = parseFilters(Object.fromEntries(req.nextUrl.searchParams));
  const url = await getRandomProblemUrl(filters);
  return NextResponse.redirect(url ?? new URL("/problems", req.url), 307);
}
