// Снимок задач олимпиад с Luogu (luogu.com.cn) в content/luogu.json: название, оценка сложности и теги алгоритмов.
// По нему src/lib/qoj.ts размечает темы и сложность задач QOJ. Запуск: node scripts/fetch-luogu.mts
import { writeFileSync } from "node:fs";

type LuoguProblem = { pid: string; name: string; difficulty: number; tags: string[] };

const headers = { "User-Agent": "olymplab-catalog-import", "x-lentille-request": "content-only" };
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// Поисковый запрос и начало названия, по которому отбираем результаты (поиск Luogu нечёткий).
const queries: [string, RegExp][] = [
  ...range(15, 26).flatMap((y) =>
    ["DEC", "JAN", "FEB", "OPEN"].map((m): [string, RegExp] => [`USACO${y}${m}`, new RegExp(`^\\[USACO${y}${m}\\]`)]),
  ),
  ...range(2001, 2026).map((y): [string, RegExp] => [`NOI${y}`, new RegExp(`^\\[NOI ?${y}\\]`)]),
  ...range(2010, 2026).map((y): [string, RegExp] => [`NOIP${y}`, new RegExp(`^\\[NOIP ?${y}`)]),
  ...range(2006, 2026).flatMap((y): [string, RegExp][] => [
    [`JOI ${y} Final`, new RegExp(`^\\[JOI (${y} Final|Final ${y})\\]`)],
    [`JOISC ${y}`, new RegExp(`^\\[JOIS[CT] ${y}\\]`)],
  ]),
  ...range(1994, 2026).map((y): [string, RegExp] => [`POI ${y}`, new RegExp(`^\\[POI ?${y}`)]),
  ...range(2006, 2026).map((y): [string, RegExp] => [`ROI ${y}`, new RegExp(`^\\[ROI ${y}`)]),
];

const tagDict: { tags: { id: number; name: string; type: number }[] } = await (
  await fetch("https://www.luogu.com.cn/_lfe/tags", { headers })
).json();
const algorithm = new Map(tagDict.tags.filter((t) => t.type === 2).map((t) => [t.id, t.name]));

const byPid = new Map<string, LuoguProblem>();
for (const [keyword, prefix] of queries) {
  const res = await fetch(`https://www.luogu.com.cn/problem/list?keyword=${encodeURIComponent(keyword)}&page=1`, { headers });
  if (!res.ok) throw new Error(`${keyword}: ${res.status}`);
  const result: { pid: string; name: string; difficulty: number; tags: number[] }[] = (await res.json()).data.problems.result;
  const hits = result.filter((p) => prefix.test(p.name));
  for (const p of hits)
    byPid.set(p.pid, {
      pid: p.pid,
      name: p.name,
      difficulty: p.difficulty,
      tags: p.tags.flatMap((id) => algorithm.get(id) ?? []),
    });
  console.log(`${keyword}: ${hits.length}`);
  await new Promise((r) => setTimeout(r, 1200));
}

const all = [...byPid.values()].sort((a, b) => a.pid.localeCompare(b.pid, "en", { numeric: true }));
writeFileSync("content/luogu.json", JSON.stringify(all, null, 1) + "\n");
console.log(`Всего: ${all.length}`);
