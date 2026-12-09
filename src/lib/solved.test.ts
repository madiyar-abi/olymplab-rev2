import { describe, expect, it } from "vitest";
import { countSolvedInContest, problemKey, solvedKeysFromAtcoder, solvedKeysFromCodeforces } from "./solved";

describe("problemKey", () => {
  it("maps each platform to a stable key", () => {
    expect(problemKey("https://codeforces.com/problemset/problem/4/A")).toBe("cf:4/A");
    expect(problemKey("https://codeforces.com/contest/1352/problem/C")).toBe("cf:1352/C");
    expect(problemKey("https://atcoder.jp/contests/abs/tasks/arc089_a")).toBe("at:arc089_a");
    expect(problemKey("https://cses.fi/problemset/task/1068")).toBe("cses:1068");
  });
  it("returns null for platforms without sync", () => {
    expect(problemKey("https://acmp.ru/index.asp?main=task&id_task=1")).toBeNull();
  });
});

describe("solvedKeysFromCodeforces", () => {
  it("keeps only accepted submissions, once each", () => {
    const json = {
      status: "OK",
      result: [
        { verdict: "OK", problem: { contestId: 4, index: "A" } },
        { verdict: "OK", problem: { contestId: 4, index: "A" } },
        { verdict: "WRONG_ANSWER", problem: { contestId: 5, index: "B" } },
        { verdict: "OK", problem: { index: "A" } },
      ],
    };
    expect(solvedKeysFromCodeforces(json)).toEqual(["cf:4/A"]);
  });
  it("throws a readable error for an unknown handle", () => {
    expect(() =>
      solvedKeysFromCodeforces({ status: "FAILED", comment: "handle: User with handle x not found" }),
    ).toThrow("Ник не найден на Codeforces");
  });
});

describe("solvedKeysFromAtcoder", () => {
  it("keeps AC only and dedupes a task solved in several contests", () => {
    const json = [
      { problem_id: "arc089_a", contest_id: "arc089", result: "AC" },
      { problem_id: "arc089_a", contest_id: "abs", result: "AC" },
      { problem_id: "abc300_c", contest_id: "abc300", result: "WA" },
    ];
    expect(solvedKeysFromAtcoder(json)).toEqual(["at:arc089_a"]);
  });
  it("returns [] for a malformed response", () => expect(solvedKeysFromAtcoder({})).toEqual([]));
});

describe("countSolvedInContest", () => {
  const keys = ["cf:2287/A", "cf:2287/B1", "cf:228/A", "at:abc487_a", "at:abc487_c", "at:abc4870_a", "cses:1068"];
  it("counts keys of the round's problems", () => {
    expect(countSolvedInContest(keys, "cf-2287")).toBe(2);
    expect(countSolvedInContest(keys, "atcoder-abc487")).toBe(2);
    expect(countSolvedInContest(keys, "atcoder-arc200")).toBe(0);
    expect(countSolvedInContest(keys, "unknown")).toBe(0);
  });
});

