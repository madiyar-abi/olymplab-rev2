import { describe, expect, it } from "vitest";
import { computeStats, type CatalogIndex } from "./stats";

const index: CatalogIndex = {
  platforms: ["Codeforces", "CSES"],
  tags: ["дп", "графы"],
  rows: [
    ["u1", 0, 0, [0], 650],
    ["u2", 1, 0, [0, 1], 1250],
    ["u3", 2, 1, [1], 1299],
    ["u4", 0, 1, []],
  ],
};

describe("computeStats", () => {
  const solved = new Set(["u1", "u2"]);
  const s = computeStats(index, (u) => solved.has(u), 1);

  it("counts totals, difficulty and platform", () => {
    expect(s.solved).toBe(2);
    expect(s.total).toBe(4);
    expect(s.byDifficulty).toEqual([
      { key: "easy", solved: 1, total: 2 },
      { key: "medium", solved: 1, total: 1 },
      { key: "hard", solved: 0, total: 1 },
    ]);
    expect(s.byPlatform).toEqual([
      { name: "Codeforces", solved: 2, total: 2 },
      { name: "CSES", solved: 0, total: 2 },
    ]);
  });

  it("buckets rated problems by hundred (до 800 … 2500+), skipping unrated", () => {
    expect(s.byRating).toHaveLength(19);
    expect(s.byRating[0]).toEqual({ from: 700, solved: 1, total: 1 });
    expect(s.byRating.find((b) => b.from === 1200)).toEqual({ from: 1200, solved: 1, total: 2 });
    expect(s.byRating.reduce((n, b) => n + b.total, 0)).toBe(3);
  });

  it("top tags by solved count, weak tags by lowest share", () => {
    expect(s.topTags).toEqual([
      { tag: "дп", solved: 2 },
      { tag: "графы", solved: 1 },
    ]);
    expect(s.weakTags[0]).toEqual({ tag: "графы", solved: 1, total: 2 });
  });

  it("ignores tags with too few problems for weak list", () => {
    expect(computeStats(index, (u) => solved.has(u), 3).weakTags).toEqual([]);
  });
});
