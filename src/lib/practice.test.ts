import { describe, expect, it } from "vitest";
import { formatClock, mergeHistory, pickPractice, practiceTargets } from "./practice";

describe("practiceTargets", () => {
  it("spreads four problems around the level, clamped to the catalog", () => {
    expect(practiceTargets(1543)).toEqual([1400, 1500, 1600, 1700]);
    expect(practiceTargets(0)).toEqual([800, 800, 900, 1000]);
    expect(practiceTargets(3300)).toEqual([2200, 2300, 2400, 2500]);
  });
});

describe("pickPractice", () => {
  const c = (url: string, rating: number) => ({ url, rating });
  const cands = [c("a", 1400), c("b", 1450), c("c", 1500), c("d", 1610), c("e", 1900), c("s", 1700)];

  it("takes one unsolved problem per target without repeats", () => {
    const picks = pickPractice(cands, [1400, 1500, 1600, 1700], (u) => u === "s", 1);
    expect(picks).toHaveLength(4);
    expect(new Set(picks.map((p) => p.url)).size).toBe(4);
    expect(picks.map((p) => p.url)).not.toContain("s");
    expect(picks[2].url).toBe("d");
    expect(picks[3].url).toBe("e"); // в 1700 только решённая, ±100 пусто — взяли из ±200
  });

  it("is deterministic for the same seed", () => {
    const run = () => pickPractice(cands, [1400, 1400], () => false, 7).map((p) => p.url);
    expect(run()).toEqual(run());
    expect(run().sort()).toEqual(["a", "b"]);
  });

  it("skips a target when nothing is near", () => {
    expect(pickPractice([c("x", 800)], [800, 2400], () => false, 1).map((p) => p.url)).toEqual(["x"]);
  });
});

describe("formatClock", () => {
  it("formats remaining time", () => {
    expect(formatClock(3_909_000)).toBe("1:05:09");
    expect(formatClock(249_000)).toBe("4:09");
    expect(formatClock(-5)).toBe("0:00");
  });
});

describe("mergeHistory", () => {
  const h = (startedAt: number) => ({ level: 1200, startedAt, solved: 1, total: 4 });
  it("unions by start time, newest first, keeps 10", () => {
    expect(mergeHistory([h(1), h(3)], [h(3), h(2)]).map((x) => x.startedAt)).toEqual([3, 2, 1]);
    const many = Array.from({ length: 12 }, (_, i) => h(i));
    expect(mergeHistory(many, [])).toHaveLength(10);
    expect(mergeHistory(many, [])[0].startedAt).toBe(11);
  });
});
