import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import type { Database } from "./database.types";
import type { Difficulty, Olympiad, Path, Platform, Problem } from "./data";
import { parseCodeforcesContests, type Contest } from "./contests";

// Каталог публичный и меняется редко: читаем без сессии и кэшируем на часы.
const supabase = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  { auth: { persistSession: false } },
);

function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

const problemSelect = "id, title, url, difficulty, tags, platform:platforms!inner(id, name)";

type ProblemRow = {
  id: string;
  title: string;
  url: string;
  difficulty: string;
  tags: string[];
  platform: { id: string; name: string };
};

const toProblem = (r: ProblemRow): Problem => ({ ...r, difficulty: r.difficulty as Difficulty });

export async function getPlatforms(): Promise<(Platform & { problemCount: number })[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const rows = must(
    await supabase
      .from("platforms")
      .select("id, name, url, description, lang, problems(count)")
      .order("sort"),
  );
  return rows.map(({ problems, ...p }) => ({ ...p, problemCount: problems[0]?.count ?? 0 }));
}

export async function getProblems(): Promise<Problem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const rows = must(await supabase.from("problems").select(problemSelect).order("created_at").order("id"));
  return (rows as ProblemRow[]).map(toProblem);
}

export async function getPaths(): Promise<Path[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const rows = must(
    await supabase.from("paths").select("slug, title, level, description, path_problems(count)").order("sort"),
  );
  return rows.map(({ path_problems, ...p }) => ({ ...p, problemCount: path_problems[0]?.count ?? 0 }));
}

export async function getPath(slug: string): Promise<(Path & { problems: Problem[] }) | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const { data: row, error } = await supabase
    .from("paths")
    .select(`slug, title, level, description, path_problems(position, problem:problems!inner(${problemSelect}))`)
    .eq("slug", slug)
    .order("position", { referencedTable: "path_problems" })
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!row) return null;
  const { path_problems, ...p } = row;
  const problems = path_problems.map((pp) => toProblem(pp.problem as ProblemRow));
  return { ...p, problemCount: problems.length, problems };
}

export async function getOlympiads(): Promise<Olympiad[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const rows = must(
    await supabase
      .from("olympiads")
      .select("id, name, level, typical_month, period_note, url, note")
      .order("typical_month"),
  );
  return rows.map(({ typical_month, period_note, ...o }) => ({
    ...o,
    typicalMonth: typical_month,
    periodNote: period_note,
  }));
}

// Ближайшие раунды Codeforces из их API. Если API недоступно — пустой список, страница не падает.
export async function getUpcomingContests(): Promise<Contest[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("contests");
  try {
    const res = await fetch("https://codeforces.com/api/contest.list?gym=false", {
      signal: AbortSignal.timeout(5000),
    });
    return parseCodeforcesContests(await res.json());
  } catch {
    return [];
  }
}
