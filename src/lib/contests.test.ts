import { describe, expect, it } from "vitest";
import { parseAtcoderContests, parseCodeforcesContests } from "./contests";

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

const atcoderHtml = `
<div id="contest-table-upcoming"><table><tbody>
<tr>
  <td class="text-center"><a href='x'><time class='fixtime fixtime-full'>2026-12-12 21:00:00+0900</time></a></td>
  <td ><span title="Algorithm">Ⓐ</span><span class="user-blue">◉</span> <a href="/contests/abc488">AtCoder Beginner Contest 488</a></td>
  <td class="text-center">01:40</td>
  <td class="text-center"> - 1999</td>
</tr>
<tr>
  <td class="text-center"><a href='x'><time class='fixtime fixtime-full'>2026-12-30 12:00:00+0900</time></a></td>
  <td ><a href="/contests/ahc060">AtCoder Heuristic Contest 060 &amp; Co</a></td>
  <td class="text-center">240:00</td>
  <td class="text-center">All</td>
</tr>
</tbody></table></div>
<div id="contest-table-recent"><table><tbody>
<tr>
  <td class="text-center"><a href='x'><time class='fixtime fixtime-full'>2026-12-05 21:00:00+0900</time></a></td>
  <td ><span title="Algorithm">Ⓐ</span> <a href="/contests/abc487">AtCoder Beginner Contest 487</a></td>
  <td class="text-center">01:40</td>
  <td class="text-center"> - 1999</td>
</tr>
</tbody></table></div>`;

describe("parseAtcoderContests", () => {
  it("parses only the upcoming table", () => {
    const res = parseAtcoderContests(atcoderHtml);
    expect(res).toEqual([
      {
        id: "atcoder-abc488",
        name: "AtCoder Beginner Contest 488",
        platform: "AtCoder",
        start: "2026-12-12T12:00:00.000Z",
        durationMin: 100,
        url: "https://atcoder.jp/contests/abc488",
      },
      {
        id: "atcoder-ahc060",
        name: "AtCoder Heuristic Contest 060 & Co",
        platform: "AtCoder",
        start: "2026-12-30T03:00:00.000Z",
        durationMin: 14400,
        url: "https://atcoder.jp/contests/ahc060",
      },
    ]);
  });

  it("returns [] when the table is missing", () => {
    expect(parseAtcoderContests("<html>maintenance</html>")).toEqual([]);
  });
});

describe("recent contests", () => {
  it("Codeforces: finished rounds, newest first, link to problems", () => {
    const res = parseCodeforcesContests(fixture, "recent");
    expect(res.map((c) => c.name)).toEqual(["Done"]);
    expect(res[0].url).toBe("https://codeforces.com/contest/2");
  });
  it("AtCoder: the recent table, link to tasks", () => {
    expect(parseAtcoderContests(atcoderHtml, "recent")).toEqual([
      {
        id: "atcoder-abc487",
        name: "AtCoder Beginner Contest 487",
        platform: "AtCoder",
        start: "2026-12-05T12:00:00.000Z",
        durationMin: 100,
        url: "https://atcoder.jp/contests/abc487/tasks",
      },
    ]);
  });
});

