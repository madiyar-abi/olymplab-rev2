// Чистые функции для импорта каталога: одна форма ссылок, сложность, русские теги.
import type { Difficulty } from "./data";

export function normalizeProblemUrl(raw: string): string {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return raw;
  }
  const host = u.hostname.replace(/^www\./, "");
  const parts = u.pathname.split("/").filter(Boolean);

  if (host === "codeforces.com") {
    // /problemset/problem/{c}/{i} или /contest/{c}/problem/{i}
    if (parts[0] === "problemset" && parts[1] === "problem" && parts.length >= 4)
      return `https://codeforces.com/problemset/problem/${parts[2]}/${parts[3]}`;
    if (parts[0] === "contest" && parts[2] === "problem" && parts.length >= 4)
      return `https://codeforces.com/problemset/problem/${parts[1]}/${parts[3]}`;
  }
  if (host === "atcoder.jp" && parts[0] === "contests" && parts[2] === "tasks" && parts.length >= 4)
    return `https://atcoder.jp/contests/${parts[1]}/tasks/${parts[3]}`;
  if (host === "cses.fi" && parts[0] === "problemset" && parts[1] === "task" && parts[2])
    return `https://cses.fi/problemset/task/${parts[2]}`;
  return raw;
}

// Рейтинг в шкале Codeforces → три уровня сложности.
export function ratingToDifficulty(rating: number | null): Difficulty {
  if (rating === null) return "medium";
  if (rating < 1300) return "easy";
  if (rating < 1900) return "medium";
  return "hard";
}

const tagRu: Record<string, string> = {
  greedy: "жадность",
  math: "математика",
  implementation: "реализация",
  dp: "дп",
  "constructive algorithms": "конструктив",
  "data structures": "структуры данных",
  "brute force": "перебор",
  "binary search": "бинпоиск",
  sortings: "сортировка",
  graphs: "графы",
  "dfs and similar": "обходы графа",
  trees: "деревья",
  "number theory": "теория чисел",
  combinatorics: "комбинаторика",
  strings: "строки",
  bitmasks: "битовые маски",
  "two pointers": "два указателя",
  geometry: "геометрия",
  dsu: "снм",
  "divide and conquer": "разделяй и властвуй",
  interactive: "интерактив",
  games: "игры",
  "shortest paths": "кратчайшие пути",
  probabilities: "вероятности",
  hashing: "хеширование",
  flows: "потоки",
  matrices: "матрицы",
  fft: "бпф",
  "graph matchings": "паросочетания",
  "string suffix structures": "суффиксные структуры",
  "ternary search": "тернарный поиск",
  "meet-in-the-middle": "встреча посередине",
  "2-sat": "2-sat",
  "expression parsing": "разбор выражений",
  "chinese remainder theorem": "китайская теорема",
  schedules: "расписания",
};

export function translateTag(tag: string): string {
  return tagRu[tag] ?? tag;
}

// ── Фильтры каталога в адресе страницы ────────────────────────────

export type ProblemFilters = {
  q?: string;
  platform?: string;
  difficulty?: Difficulty;
  tag?: string;
  sort?: "hard"; // по умолчанию — сначала простые
  rmin?: number; // диапазон рейтинга (Codeforces или оценка AtCoder Problems)
  rmax?: number;
  page: number;
  view: "list" | "grid";
};

type Params = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
const difficulties: Difficulty[] = ["easy", "medium", "hard"];

export function parseFilters(sp: Params): ProblemFilters {
  const f: ProblemFilters = { page: 1, view: "list" };
  // % , ( ) ломают фильтр PostgREST — убираем; длину ограничиваем.
  const q = first(sp.q)?.replace(/[%,()]/g, "").slice(0, 60);
  if (q) f.q = q;
  const platform = first(sp.platform);
  if (platform && /^[a-z]+$/.test(platform)) f.platform = platform;
  const difficulty = first(sp.difficulty) as Difficulty | undefined;
  if (difficulty && difficulties.includes(difficulty)) f.difficulty = difficulty;
  const tag = first(sp.tag)?.slice(0, 40);
  if (tag) f.tag = tag;
  if (first(sp.sort) === "hard") f.sort = "hard";
  const rating = (v: string | string[] | undefined) => {
    const n = Number(first(v));
    return Number.isInteger(n) && n >= 0 && n <= 5000 ? n : undefined;
  };
  let [rmin, rmax] = [rating(sp.rmin), rating(sp.rmax)];
  if (rmin !== undefined && rmax !== undefined && rmin > rmax) [rmin, rmax] = [rmax, rmin];
  if (rmin !== undefined) f.rmin = rmin;
  if (rmax !== undefined) f.rmax = rmax;
  const page = Number(first(sp.page));
  if (Number.isInteger(page) && page > 1) f.page = page;
  if (first(sp.view) === "grid") f.view = "grid";
  return f;
}

export function filtersToQuery(f: ProblemFilters, overrides: Partial<ProblemFilters> = {}): string {
  const merged = { ...f, ...overrides };
  const p = new URLSearchParams();
  if (merged.q) p.set("q", merged.q);
  if (merged.platform) p.set("platform", merged.platform);
  if (merged.difficulty) p.set("difficulty", merged.difficulty);
  if (merged.tag) p.set("tag", merged.tag);
  if (merged.sort) p.set("sort", merged.sort);
  if (merged.rmin !== undefined) p.set("rmin", String(merged.rmin));
  if (merged.rmax !== undefined) p.set("rmax", String(merged.rmax));
  if (merged.view === "grid") p.set("view", "grid");
  if (merged.page > 1) p.set("page", String(merged.page));
  const s = p.toString();
  return s ? `?${s}` : "";
}
