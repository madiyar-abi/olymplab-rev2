import { describe, expect, it } from "vitest";
import { doneCount, solvedChecker, taskProgress } from "./groups";

describe("прогресс участника группы", () => {
  const isSolved = solvedChecker(["cf:1/A"], ["cses:1633", "https://qoj.ac/problem/7"]);

  it("решено по нику или вручную", () => {
    expect(isSolved("https://codeforces.com/problemset/problem/1/A")).toBe(true);
    expect(isSolved("https://cses.fi/problemset/task/1633")).toBe(true);
    expect(isSolved("https://qoj.ac/problem/7")).toBe(true);
    expect(isSolved("https://cses.fi/problemset/task/1634")).toBe(false);
  });

  it("тема выполнена, когда решены все её задачи; неизвестное задание — не выполнено", () => {
    const path = { title: "ДП", href: "/paths/dp", urls: ["https://cses.fi/problemset/task/1633", "https://cses.fi/problemset/task/1634"] };
    const one = { title: "A", href: "/problems/cf-1a", urls: ["https://codeforces.com/problemset/problem/1/A"] };
    const p = [taskProgress(path, isSolved), taskProgress(one, isSolved), taskProgress(undefined, isSolved)];
    expect(p).toEqual([
      { solved: 1, total: 2, done: false },
      { solved: 1, total: 1, done: true },
      { solved: 0, total: 0, done: false },
    ]);
    expect(doneCount(p)).toBe(1);
  });
});
