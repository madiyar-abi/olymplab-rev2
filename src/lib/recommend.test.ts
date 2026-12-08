import { describe, expect, it } from "vitest";
import { levelRange, pickForLevel } from "./recommend";

describe("levelRange", () => {
  it("rounds down to a hundred and spans +300", () => {
    expect(levelRange(1534)).toEqual([1500, 1800]);
    expect(levelRange(2000)).toEqual([2000, 2300]);
  });
  it("starts at 800 for low or missing rating", () => {
    expect(levelRange(412)).toEqual([800, 1100]);
    expect(levelRange(undefined)).toEqual([800, 1100]);
  });
  it("caps at the top of the catalog (2400+)", () => {
    expect(levelRange(3408)).toEqual([2400, 2700]);
  });
});

describe("pickForLevel", () => {
  const items = Array.from({ length: 20 }, (_, i) => ({ url: `u${i}` }));
  it("skips solved, returns n, stable for the same seed", () => {
    const solved = new Set(["u0", "u1", "u2"]);
    const a = pickForLevel(items, (u) => solved.has(u), 42, 6);
    expect(a).toHaveLength(6);
    expect(a.some((x) => solved.has(x.url))).toBe(false);
    expect(pickForLevel(items, (u) => solved.has(u), 42, 6)).toEqual(a);
  });
  it("changes with the seed and returns fewer when few remain", () => {
    expect(pickForLevel(items, () => false, 1, 6)).not.toEqual(pickForLevel(items, () => false, 2, 6));
    expect(pickForLevel(items, (u) => u !== "u5", 1, 6)).toEqual([{ url: "u5" }]);
  });
});
