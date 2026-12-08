import { type NextRequest, NextResponse } from "next/server";
import { getAtcoderSolved, getCodeforcesSolved, HANDLE_RE, type SolvedResult } from "@/lib/solved-server";
import { mergeDays, type Days } from "@/lib/activity";

// GET /api/solved?cf=<ник>&at=<ник> → { keys, errors }. Одна площадка не мешает другой.
export async function GET(req: NextRequest) {
  const cf = req.nextUrl.searchParams.get("cf")?.trim() ?? "";
  const at = req.nextUrl.searchParams.get("at")?.trim() ?? "";
  const errors: { cf?: string; at?: string } = {};
  const keys: string[] = [];
  let days: Days = {};

  async function load(handle: string, platform: "cf" | "at", fn: (h: string) => Promise<SolvedResult>) {
    if (!handle) return;
    if (!HANDLE_RE.test(handle)) {
      errors[platform] = "Некорректный ник";
      return;
    }
    const res = await fn(handle);
    keys.push(...res.keys);
    if (res.days) days = mergeDays(days, res.days);
    if (res.error) errors[platform] = res.error;
  }

  await Promise.all([load(cf, "cf", getCodeforcesSolved), load(at, "at", getAtcoderSolved)]);
  return NextResponse.json({ keys, days, errors }, { headers: { "Cache-Control": "private, max-age=60" } });
}
