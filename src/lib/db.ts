import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import type { Database } from "./database.types";
import type { Difficulty, Olympiad, Path, Platform, Problem } from "./data";
import { parseAtcoderContests, parseCodeforcesContests, type Contest } from "./contests";
import type { ProblemFilters } from "./catalog";
import type { Lang } from "./i18n";
import { pickLang } from "./i18n-data";
import { ratingBucket, difficulties, type CatalogIndex } from "./stats";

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

const problemSelect = "id, title, title_en, url, difficulty, tags, rating, source, platform:platforms!inner(id, name, name_en)";

type ProblemRow = {
  id: string;
  title: string;
  title_en: string;
  url: string;
  difficulty: string;
  tags: string[];
  rating: number | null;
  source: string | null;
  platform: { id: string; name: string; name_en: string };
};

// Текст из базы на нужном языке: названия и описания с переводом лежат в колонках *_en.
const toProblem = ({ platform, title_en, ...r }: ProblemRow, lang: Lang): Problem => ({
  ...r,
  title: pickLang(lang, r.title, title_en),
  difficulty: r.difficulty as Difficulty,
  platform: { id: platform.id, name: pickLang(lang, platform.name, platform.name_en) },
});

export async function getPlatforms(lang: Lang = "ru"): Promise<(Platform & { problemCount: number })[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const rows = must(
    await supabase
      .from("platforms")
      .select("id, name, name_en, url, description, description_en, lang, problems(count)")
      .order("sort"),
  );
  return rows.map(({ problems, name_en, description_en, ...p }) => ({
    ...p,
    name: pickLang(lang, p.name, name_en),
    description: pickLang(lang, p.description, description_en),
    problemCount: problems[0]?.count ?? 0,
  }));
}

export const PAGE_SIZE = 30;

type FilterableQuery = {
  eq(column: string, value: string): FilterableQuery;
  or(filters: string): FilterableQuery;
  contains(column: string, value: string[]): FilterableQuery;
  gte(column: string, value: number): FilterableQuery;
  lte(column: string, value: number): FilterableQuery;
};

function applyFilters<Q>(query: Q, f: Omit<ProblemFilters, "page" | "view">): Q {
  let q = query as unknown as FilterableQuery;
  if (f.platform) q = q.eq("platform_id", f.platform);
  if (f.difficulty) q = q.eq("difficulty", f.difficulty);
  // Каждое слово ищем в названии или в источнике: «USACO 2023 Gold» находит «USACO 2023, декабрь, Gold».
  for (const word of f.q?.split(/\s+/).filter(Boolean) ?? []) {
    const pattern = `"%${word.replace(/["\\]/g, "\\$&")}%"`; // в кавычках PostgREST не путает значение с синтаксисом
    q = q.or(`title.ilike.${pattern},source.ilike.${pattern}`);
  }
  if (f.tag) q = q.contains("tags", [f.tag]);
  if (f.rmin !== undefined) q = q.gte("rating", f.rmin);
  if (f.rmax !== undefined) q = q.lte("rating", f.rmax);
  return q as unknown as Q;
}

// Страница каталога с фильтрами.
export async function getProblemsPage(f: ProblemFilters, lang: Lang = "ru"): Promise<{ items: Problem[]; total: number }> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const from = (f.page - 1) * PAGE_SIZE;
  let query = applyFilters(supabase.from("problems").select(problemSelect, { count: "exact" }), f);
  // Внутри одной площадки — по её рейтингу; в общем списке — по уровню, площадки вперемешку.
  const asc = f.sort !== "hard";
  // С диапазоном рейтинга тоже сортируем по рейтингу.
  const byRating = f.platform || f.rmin !== undefined || f.rmax !== undefined;
  query = byRating
    ? query.order("rating", { ascending: asc, nullsFirst: false }).order("level", { ascending: asc }).order("id")
    : query.order("level", { ascending: asc }).order("mix");
  query = query.range(from, from + PAGE_SIZE - 1);
  const { data, count, error } = await query;
  if (error?.code === "PGRST103") {
    // Страница за пределами результатов: задач на ней нет, но общее число нужно для навигации.
    const head = await applyFilters(supabase.from("problems").select("id", { count: "exact", head: true }), f);
    return { items: [], total: head.count ?? 0 };
  }
  if (error) throw new Error(error.message);
  return { items: ((data ?? []) as ProblemRow[]).map((r) => toProblem(r, lang)), total: count ?? 0 };
}

// Случайная задача под фильтры (для кнопки «Случайная»). Не кэшируется.
// Случайное окно из n задач под фильтры (в порядке mix — md5 от id, то есть перемешанном).
// Браузер выбирает из него нерешённую.
export async function getRandomProblemUrls(f: Omit<ProblemFilters, "page" | "view">, n = 50): Promise<string[]> {
  const { count } = await applyFilters(supabase.from("problems").select("id", { count: "exact", head: true }), f);
  if (!count) return [];
  const offset = Math.floor(Math.random() * Math.max(1, count - n + 1));
  const { data } = await applyFilters(supabase.from("problems").select("url"), f).order("mix").range(offset, offset + n - 1);
  return (data ?? []).map((p) => p.url);
}

// «Подборка на сегодня»: одинакова для всех в течение суток (см. функцию daily_problems в БД).
export async function getDailyProblems(lang: Lang = "ru"): Promise<Problem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const [rows, platforms] = await Promise.all([
    supabase.rpc("daily_problems", { n: 6 }).then(must),
    getPlatforms(lang),
  ]);
  const names = new Map(platforms.map((p) => [p.id, p.name]));
  return rows.map((r) =>
    toProblem({
      id: r.id,
      title: r.title,
      title_en: r.title_en,
      url: r.url,
      difficulty: r.difficulty,
      tags: r.tags,
      rating: r.rating,
      source: r.source,
      platform: { id: r.platform_id, name: names.get(r.platform_id) ?? r.platform_id, name_en: "" }, // имя уже на нужном языке
    }, lang),
  );
}

export async function getPaths(lang: Lang = "ru"): Promise<Path[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const rows = must(
    await supabase
      .from("paths")
      .select("slug, title, title_en, level, description, description_en, path_problems(position, problem:problems!inner(title, title_en, url))")
      .order("sort")
      .order("position", { referencedTable: "path_problems" }),
  );
  return rows.map(({ path_problems, ...p }) => {
    const items = path_problems.map((pp) => ({ title: pickLang(lang, pp.problem.title, pp.problem.title_en), url: pp.problem.url }));
    return { ...pathText(p, lang), problemCount: items.length, items };
  });
}

type PathRow = { slug: string; title: string; title_en: string; level: string; description: string; description_en: string };
const pathText = ({ title_en, description_en, ...p }: PathRow, lang: Lang) => ({
  ...p,
  title: pickLang(lang, p.title, title_en),
  description: pickLang(lang, p.description, description_en),
});

export async function getPath(slug: string, lang: Lang = "ru"): Promise<(Path & { problems: Problem[] }) | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const { data: row, error } = await supabase
    .from("paths")
    .select(`slug, title, title_en, level, description, description_en, path_problems(position, problem:problems!inner(${problemSelect}))`)
    .eq("slug", slug)
    .order("position", { referencedTable: "path_problems" })
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!row) return null;
  const { path_problems, ...p } = row;
  const problems = path_problems.map((pp) => toProblem(pp.problem as ProblemRow, lang));
  return { ...pathText(p, lang), problemCount: problems.length, items: problems.map(({ title, url }) => ({ title, url })), problems };
}

// Олимпиады с архивом задач (импорт с QOJ): у всех их задач есть источник.
export const ARCHIVE_PLATFORMS = ["usaco", "joi", "poi", "noi", "roi", "izho"];

export type ArchiveRow = { id: string; title: string; url: string; difficulty: Difficulty; source: string };

export async function getArchive(platform: string, lang: Lang = "ru"): Promise<ArchiveRow[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  if (!ARCHIVE_PLATFORMS.includes(platform)) return [];
  const rows = must(
    await supabase.from("problems").select("id, title, title_en, url, difficulty, source").eq("platform_id", platform).not("source", "is", null).limit(1000),
  );
  return rows.map(({ title_en, ...r }) => ({ ...r, title: pickLang(lang, r.title, title_en), difficulty: r.difficulty as Difficulty, source: r.source! }));
}

export async function getOlympiads(lang: Lang = "ru"): Promise<Olympiad[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const rows = must(
    await supabase
      .from("olympiads")
      .select("id, name, name_en, level, typical_month, period_note, period_note_en, url, note, note_en")
      .order("typical_month"),
  );
  return rows.map(({ typical_month, period_note, period_note_en, name_en, note_en, ...o }) => ({
    ...o,
    name: pickLang(lang, o.name, name_en),
    note: pickLang(lang, o.note, note_en),
    typicalMonth: typical_month,
    periodNote: pickLang(lang, period_note, period_note_en),
  }));
}

// Раунды Codeforces (API) и AtCoder (страница контестов): ближайшие и прошедшие за две недели.
// Если площадка недоступна, её раундов просто нет, страница не падает.
async function getContests(): Promise<{ upcoming: Contest[]; recent: Contest[] }> {
  "use cache";
  cacheLife("minutes");
  cacheTag("contests");
  const [cfJson, atHtml] = await Promise.all([
    fetch("https://codeforces.com/api/contest.list?gym=false", { signal: AbortSignal.timeout(5000) })
      .then((r) => r.json())
      .catch(() => null),
    fetch("https://atcoder.jp/contests/?lang=en", { signal: AbortSignal.timeout(5000) })
      .then((r) => (r.ok ? r.text() : ""))
      .catch(() => ""),
  ]);
  const since = new Date(Date.now() - 14 * 86_400_000).toISOString();
  return {
    upcoming: [...parseCodeforcesContests(cfJson), ...parseAtcoderContests(atHtml)].sort((a, b) => a.start.localeCompare(b.start)),
    recent: [...parseCodeforcesContests(cfJson, "recent"), ...parseAtcoderContests(atHtml, "recent")]
      .filter((c) => c.start >= since)
      .sort((a, b) => b.start.localeCompare(a.start))
      .slice(0, 8),
  };
}

export async function getUpcomingContests(): Promise<Contest[]> {
  return (await getContests()).upcoming;
}

export async function getRecentContests(): Promise<Contest[]> {
  return (await getContests()).recent;
}

export type SearchResult = {
  problems: { id: string; title: string; url: string; platform: string }[];
  paths: { slug: string; title: string }[];
};

export async function searchCatalog(q: string, lang: Lang = "ru"): Promise<SearchResult> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const pattern = `"%${q.replace(/["\\]/g, "\\$&")}%"`;
  const [problems, paths] = await Promise.all([
    supabase.from("problems").select(problemSelect).or(`title.ilike.${pattern},title_en.ilike.${pattern}`).order("level").order("mix").limit(8).then(must),
    // Ищем и по английскому названию: на английской версии его и вводят.
    supabase
      .from("paths")
      .select("slug, title, title_en")
      .or(`title.ilike.${pattern},title_en.ilike.${pattern}`)
      .order("sort")
      .limit(3)
      .then(must),
  ]);
  return {
    problems: (problems as ProblemRow[]).map((r) => toProblem(r, lang)).map((p) => ({ id: p.id, title: p.title, url: p.url, platform: p.platform.name })),
    paths: paths.map(({ slug, title, title_en }) => ({ slug, title: pickLang(lang, title, title_en) })),
  };
}

export type ProblemPathRef = {
  slug: string;
  title: string;
  position: number;
  total: number;
  next: { id: string; title: string } | null;
};
export type ProblemDetails = Problem & { paths: ProblemPathRef[] };

export async function getProblem(id: string, lang: Lang = "ru"): Promise<ProblemDetails | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const { data, error } = await supabase
    .from("problems")
    .select(`${problemSelect}, path_problems(position, path:paths!inner(slug, title, title_en, sort, path_problems(count)))`)
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const { path_problems, ...row } = data;
  // Для каждой темы — место задачи в ней и следующая задача.
  const paths = await Promise.all(
    [...path_problems]
      .sort((a, b) => a.path.sort - b.path.sort)
      .map(async ({ position, path }) => {
        const { data: next, error: nextError } = await supabase
          .from("path_problems")
          .select("problem:problems!inner(id, title, title_en)")
          .eq("path_slug", path.slug)
          .eq("position", position + 1)
          .maybeSingle();
        if (nextError) throw new Error(nextError.message);
        return {
          slug: path.slug,
          title: pickLang(lang, path.title, path.title_en),
          position,
          total: path.path_problems[0]?.count ?? 0,
          next: next ? { id: next.problem.id, title: pickLang(lang, next.problem.title, next.problem.title_en) } : null,
        };
      }),
  );
  return { ...toProblem(row as ProblemRow, lang), paths };
}

// Все id задач для sitemap; PostgREST отдаёт не больше 1000 строк за запрос.
export async function getAllProblemIds(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const ids: string[] = [];
  for (let from = 0; ; from += 1000) {
    const rows = must(await supabase.from("problems").select("id").order("id").range(from, from + 999));
    ids.push(...rows.map((r) => r.id));
    if (rows.length < 1000) return ids;
  }
}

// Весь каталог в компактном виде — для подсчёта личной статистики в браузере.
export async function getCatalogIndex(lang: Lang = "ru"): Promise<CatalogIndex> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const platforms: string[] = [];
  const tags: string[] = [];
  const idx = (list: string[], v: string) => {
    const i = list.indexOf(v);
    return i >= 0 ? i : list.push(v) - 1;
  };
  const rows: CatalogIndex["rows"] = [];
  for (let from = 0; ; from += 1000) {
    const page = must(
      await supabase
        .from("problems")
        .select("url, difficulty, tags, rating, platform:platforms!inner(name, name_en)")
        .order("id")
        .range(from, from + 999),
    );
    for (const p of page) {
      rows.push([
        p.url,
        difficulties.indexOf(p.difficulty as Difficulty),
        idx(platforms, pickLang(lang, p.platform.name, p.platform.name_en)),
        p.tags.map((t) => idx(tags, t)),
        ...(p.rating !== null ? [p.rating] : []),
      ] as CatalogIndex["rows"][number]);
    }
    if (page.length < 1000) return { platforms, tags, rows };
  }
}

// Похожие: тот же главный тег и та же сложность, порядок стабильный (по mix).
export async function getSimilarProblems(p: Problem, lang: Lang = "ru"): Promise<Problem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  if (p.tags.length === 0) return [];
  const rows = must(
    await supabase
      .from("problems")
      .select(problemSelect)
      .contains("tags", [p.tags[0]])
      .eq("difficulty", p.difficulty)
      .neq("id", p.id)
      .order("mix")
      .limit(5),
  );
  return (rows as ProblemRow[]).map((r) => toProblem(r, lang));
}

// Сколько задач каталога в каждой сотне рейтинга (крайние столбцы: «до 800» и «2500+»).
export async function getRatingHistogram(): Promise<{ from: number; count: number }[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const counts = new Map<number, number>();
  for (let b = 700; b <= 2500; b += 100) counts.set(b, 0);
  for (let from = 0; ; from += 1000) {
    const rows = must(
      await supabase.from("problems").select("rating").not("rating", "is", null).order("id").range(from, from + 999),
    );
    for (const { rating } of rows) {
      const b = ratingBucket(rating!);
      counts.set(b, counts.get(b)! + 1);
    }
    if (rows.length < 1000) break;
  }
  return [...counts].map(([from, count]) => ({ from, count }));
}
