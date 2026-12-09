// Импорт каталога задач в Supabase: Codeforces, CSES, AtCoder (ABC C–F), олимпиады с QOJ.
// Запуск: node scripts/import-catalog.mts   (нужен SUPABASE_SECRET_KEY в .env.local)
// Только одна площадка: node scripts/import-catalog.mts QOJ
// Повторный запуск безопасен: upsert по url, строки обновляются, дублей нет.
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { normalizeProblemUrl, ratingToDifficulty, translateTag } from "../src/lib/catalog.ts";
import type { Difficulty } from "../src/lib/data.ts";
import { ojuzRows, qojRows } from "../src/lib/qoj.ts";

process.loadEnvFile(".env.local");
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
  auth: { persistSession: false },
});

type Row = {
  id: string;
  title: string;
  platform_id: string;
  url: string;
  difficulty: Difficulty;
  tags: string[];
  rating: number | null;
  source?: string;
  title_en?: string;
};

const UA = { "User-Agent": "olymplab-catalog-import" };

async function getJson(url: string) {
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.json();
}

// Codeforces: рейтинг 800–2400, по 100 самых решаемых задач на каждую ступень рейтинга.
async function codeforces(): Promise<Row[]> {
  const data = await getJson("https://codeforces.com/api/problemset.problems");
  const solved = new Map<string, number>(
    data.result.problemStatistics.map((s: { contestId: number; index: string; solvedCount: number }) => [
      `${s.contestId}${s.index}`,
      s.solvedCount,
    ]),
  );
  const byRating = new Map<number, Row[]>();
  for (const p of data.result.problems as { contestId?: number; index: string; name: string; rating?: number; tags: string[] }[]) {
    if (!p.contestId || !p.rating || p.rating < 800 || p.rating > 2400) continue;
    const row: Row = {
      id: `cf-${p.contestId}${p.index}`,
      title: p.name,
      platform_id: "cf",
      url: normalizeProblemUrl(`https://codeforces.com/problemset/problem/${p.contestId}/${p.index}`),
      difficulty: ratingToDifficulty(p.rating),
      tags: p.tags.filter((t) => !t.startsWith("*")).map(translateTag),
      rating: p.rating,
    };
    byRating.set(p.rating, [...(byRating.get(p.rating) ?? []), row]);
  }
  return [...byRating.values()].flatMap((rows) =>
    rows.sort((a, b) => (solved.get(b.id.slice(3)) ?? 0) - (solved.get(a.id.slice(3)) ?? 0)).slice(0, 100),
  );
}

// CSES: все задачи со страницы сборника; раздел → тег и примерная сложность.
const csesSections: Record<string, { tag: string; difficulty: Difficulty }> = {
  "Introductory Problems": { tag: "реализация", difficulty: "easy" },
  "Sorting and Searching": { tag: "сортировка", difficulty: "medium" },
  "Dynamic Programming": { tag: "дп", difficulty: "medium" },
  "Graph Algorithms": { tag: "графы", difficulty: "medium" },
  "Range Queries": { tag: "структуры данных", difficulty: "hard" },
  "Tree Algorithms": { tag: "деревья", difficulty: "hard" },
  Mathematics: { tag: "математика", difficulty: "hard" },
  "String Algorithms": { tag: "строки", difficulty: "hard" },
  Geometry: { tag: "геометрия", difficulty: "hard" },
  "Advanced Techniques": { tag: "продвинутые техники", difficulty: "hard" },
  "Sliding Window Problems": { tag: "два указателя", difficulty: "medium" },
  "Interactive Problems": { tag: "интерактив", difficulty: "medium" },
  "Bitwise Operations": { tag: "битовые маски", difficulty: "medium" },
  "Construction Problems": { tag: "конструктив", difficulty: "medium" },
  "Advanced Graph Problems": { tag: "графы", difficulty: "hard" },
  "Counting Problems": { tag: "комбинаторика", difficulty: "hard" },
  "Additional Problems I": { tag: "разное", difficulty: "hard" },
  "Additional Problems II": { tag: "разное", difficulty: "hard" },
};

async function cses(): Promise<Row[]> {
  const res = await fetch("https://cses.fi/problemset/", { headers: UA });
  const html = await res.text();
  const rows: Row[] = [];
  for (const block of html.split("<h2>").slice(1)) {
    const section = block.slice(0, block.indexOf("</h2>"));
    const meta = csesSections[section];
    if (!meta) continue;
    for (const m of block.matchAll(/<a href="\/problemset\/task\/(\d+)">([^<]+)<\/a>/g)) {
      rows.push({
        id: `cses-${m[1]}`,
        title: m[2].replace(/&amp;/g, "&").replace(/&#39;/g, "'"),
        platform_id: "cses",
        url: normalizeProblemUrl(`https://cses.fi/problemset/task/${m[1]}`),
        difficulty: meta.difficulty,
        tags: [meta.tag],
        rating: null,
      });
    }
  }
  return rows;
}

// AtCoder: задачи C–F последних 150 ABC с оценкой сложности от AtCoder Problems (kenkoooo).
async function atcoder(): Promise<Row[]> {
  const [problems, models] = await Promise.all([
    getJson("https://kenkoooo.com/atcoder/resources/problems.json"),
    getJson("https://kenkoooo.com/atcoder/resources/problem-models.json"),
  ]);
  // contest_id в problems.json — контест, где задачу использовали последней (часто ADT),
  // поэтому номер ABC и букву берём из id задачи: abc400_c → abc400, C.
  const parse = (id: string) => /^abc(\d+)_([a-z])$/.exec(id);
  const abcNums = (problems as { id: string }[]).map((p) => parse(p.id)?.[1]).filter(Boolean).map(Number);
  const minAbc = Math.max(...abcNums) - 149;
  const rows: Row[] = [];
  for (const p of problems as { id: string; name: string }[]) {
    const m = parse(p.id);
    if (!m || Number(m[1]) < minAbc || !["c", "d", "e", "f"].includes(m[2])) continue;
    const raw = models[p.id]?.difficulty as number | undefined;
    if (raw === undefined) continue;
    // Как в AtCoder Problems: низкие значения сжимаются, чтобы не уходить в минус.
    const diff = Math.round(raw >= 400 ? raw : 400 / Math.exp((400 - raw) / 400));
    rows.push({
      id: `atcoder-${p.id.replace(/_/g, "-")}`,
      title: p.name,
      platform_id: "atcoder",
      url: normalizeProblemUrl(`https://atcoder.jp/contests/abc${m[1]}/tasks/${p.id}`),
      difficulty: diff < 800 ? "easy" : diff < 1600 ? "medium" : "hard",
      tags: [],
      rating: diff,
    });
  }
  return rows;
}

// Олимпиады: снимок QOJ из scripts/fetch-qoj.mts (сам QOJ закрыт Cloudflare),
// темы и сложность — из снимка Luogu (scripts/fetch-luogu.mts), русские и английские названия китайских и японских задач — content/titles-ru.json и titles-en.json.
async function qoj(): Promise<Row[]> {
  const read = (file: string) => JSON.parse(readFileSync(file, "utf8"));
  return qojRows(read("content/qoj.json"), read("content/luogu.json"), read("content/titles-ru.json"), read("content/titles-en.json"));
}

// IZhO 2011–2014: снимок oj.uz из scripts/fetch-ojuz.mts.
async function ojuz(): Promise<Row[]> {
  return ojuzRows(JSON.parse(readFileSync("content/ojuz.json", "utf8")));
}

async function upsert(rows: Row[]) {
  for (let i = 0; i < rows.length; i += 500) {
    const { error } = await supabase.from("problems").upsert(rows.slice(i, i + 500), { onConflict: "url" });
    if (error) throw new Error(error.message);
  }
}

for (const [name, load] of [
  ["Codeforces", codeforces],
  ["CSES", cses],
  ["AtCoder", atcoder],
  ["QOJ", qoj],
  ["OJUZ", ojuz],
] as const) {
  if (process.argv[2] && process.argv[2] !== name) continue;
  const rows = await load();
  await upsert(rows);
  console.log(`${name}: ${rows.length}`);
}
const { count } = await supabase.from("problems").select("*", { count: "exact", head: true });
console.log(`Всего задач в базе: ${count}`);
