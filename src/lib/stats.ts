import type { Difficulty } from "./data";

// Компактный индекс каталога для страницы статистики: [url, сложность 0..2, площадка, теги].
export type CatalogIndex = {
  platforms: string[];
  tags: string[];
  rows: [url: string, difficulty: number, platform: number, tags: number[], rating?: number][];
};

export const difficulties: Difficulty[] = ["easy", "medium", "hard"];

type Count = { solved: number; total: number };

export type Stats = {
  solved: number;
  total: number;
  byDifficulty: ({ key: Difficulty } & Count)[];
  byPlatform: ({ name: string } & Count)[];
  topTags: { tag: string; solved: number }[];
  weakTags: ({ tag: string } & Count)[];
  byRating: ({ from: number } & Count)[]; // сотни рейтинга: 700 — «до 800», 2500 — «2500+»
};

export const ratingBucket = (rating: number) => Math.min(Math.max(Math.floor(rating / 100) * 100, 700), 2500);

// minSize: теги и площадки, где задач меньше, не показываем — по ним не сделать выводов.
export function computeStats(index: CatalogIndex, isSolved: (url: string) => boolean, minSize = 30): Stats {
  const diff = difficulties.map(() => ({ solved: 0, total: 0 }));
  const plat = index.platforms.map(() => ({ solved: 0, total: 0 }));
  const tags = index.tags.map(() => ({ solved: 0, total: 0 }));
  const rating = new Map<number, Count>();
  for (let b = 700; b <= 2500; b += 100) rating.set(b, { solved: 0, total: 0 });
  let solved = 0;

  for (const [url, d, p, t, r] of index.rows) {
    const ok = isSolved(url) ? 1 : 0;
    solved += ok;
    diff[d].total++;
    diff[d].solved += ok;
    plat[p].total++;
    plat[p].solved += ok;
    if (r !== undefined) {
      const b = rating.get(ratingBucket(r))!;
      b.total++;
      b.solved += ok;
    }
    for (const i of t) {
      tags[i].total++;
      tags[i].solved += ok;
    }
  }

  // «разное» — сборный раздел CSES, выводов по нему не сделать.
  const named = tags.map((c, i) => ({ tag: index.tags[i], ...c })).filter((t) => t.tag !== "разное");
  return {
    solved,
    total: index.rows.length,
    byDifficulty: difficulties.map((key, i) => ({ key, ...diff[i] })),
    byPlatform: index.platforms.map((name, i) => ({ name, ...plat[i] })).filter((p) => p.total >= minSize),
    topTags: named
      .filter((t) => t.solved > 0)
      .sort((a, b) => b.solved - a.solved || a.tag.localeCompare(b.tag))
      .slice(0, 8)
      .map(({ tag, solved }) => ({ tag, solved })),
    weakTags: named
      .filter((t) => t.total >= minSize)
      .sort((a, b) => a.solved / a.total - b.solved / b.total || b.total - a.total)
      .slice(0, 5),
    byRating: [...rating].map(([from, c]) => ({ from, ...c })),
  };
}
