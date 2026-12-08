import { describe, expect, it } from "vitest";
import { parseCodeforcesContests } from "./contests";

const fixture = {
  status: "OK",
  result: [
    { id: 3, name: "Later", phase: "BEFORE", durationSeconds: 7200, startTimeSeconds: 2_000_000_000 },
    { id: 2, name: "Done", phase: "FINISHED", durationSeconds: 7200, startTimeSeconds: 1_000_000_000 },
    { id: 1, name: "Sooner", phase: "BEFORE", durationSeconds: 5400, startTimeSeconds: 1_900_000_000 },
  ],
};

describe("parseCodeforcesContests", () => {
  it("keeps only upcoming contests, sorted by start", () => {
    const res = parseCodeforcesContests(fixture);
    expect(res.map((c) => c.name)).toEqual(["Sooner", "Later"]);
    expect(res[0]).toEqual({
      id: "cf-1",
      name: "Sooner",
      platform: "Codeforces",
      start: new Date(1_900_000_000 * 1000).toISOString(),
      durationMin: 90,
      url: "https://codeforces.com/contests/1",
    });
  });

  it("returns [] for a failed or malformed response", () => {
    expect(parseCodeforcesContests({ status: "FAILED", comment: "x" })).toEqual([]);
    expect(parseCodeforcesContests(null)).toEqual([]);
  });
});
