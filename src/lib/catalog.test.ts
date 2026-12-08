import { describe, expect, it } from "vitest";
import { filtersToQuery, normalizeProblemUrl, parseFilters, ratingToDifficulty, translateTag } from "./catalog";

describe("normalizeProblemUrl", () => {
  it("unifies both Codeforces forms", () => {
    expect(normalizeProblemUrl("https://codeforces.com/contest/1352/problem/C")).toBe(
      "https://codeforces.com/problemset/problem/1352/C",
    );
    expect(normalizeProblemUrl("http://www.codeforces.com/problemset/problem/4/A/")).toBe(
      "https://codeforces.com/problemset/problem/4/A",
    );
  });
  it("keeps AtCoder contest and task", () => {
    expect(normalizeProblemUrl("https://atcoder.jp/contests/abc300/tasks/abc300_c?lang=ja")).toBe(
      "https://atcoder.jp/contests/abc300/tasks/abc300_c",
    );
  });
  it("normalizes CSES", () => {
    expect(normalizeProblemUrl("https://cses.fi/problemset/task/1068/")).toBe("https://cses.fi/problemset/task/1068");
  });
  it("leaves unknown hosts untouched", () => {
    expect(normalizeProblemUrl("https://acmp.ru/index.asp?main=task&id_task=1")).toBe(
      "https://acmp.ru/index.asp?main=task&id_task=1",
    );
  });
});

describe("ratingToDifficulty", () => {
  it.each([
    [800, "easy"],
    [1299, "easy"],
    [1300, "medium"],
    [1899, "medium"],
    [1900, "hard"],
    [null, "medium"],
  ] as const)("%s → %s", (r, d) => expect(ratingToDifficulty(r)).toBe(d));
});

describe("translateTag", () => {
  it("translates known Codeforces tags", () => {
    expect(translateTag("dp")).toBe("дп");
    expect(translateTag("dfs and similar")).toBe("обходы графа");
  });
  it("keeps unknown tags as is", () => expect(translateTag("something new")).toBe("something new"));
});

describe("parseFilters", () => {
  it("reads valid params", () => {
    expect(parseFilters({ q: " frog ", platform: "cf", difficulty: "hard", tag: "дп", page: "3", view: "grid" })).toEqual({
      q: "frog",
      platform: "cf",
      difficulty: "hard",
      tag: "дп",
      page: 3,
      view: "grid",
    });
  });
  it("drops invalid values and defaults page to 1", () => {
    expect(parseFilters({ difficulty: "impossible", page: "-2", view: "table", q: "" })).toEqual({ page: 1, view: "list" });
    expect(parseFilters({ page: "abc" })).toEqual({ page: 1, view: "list" });
  });
  it("strips characters that break the database filter and caps length", () => {
    expect(parseFilters({ q: "a%b,(c)" }).q).toBe("abc");
    expect(parseFilters({ q: "x".repeat(200) }).q).toHaveLength(60);
  });
  it("takes the first value of repeated params", () => {
    expect(parseFilters({ platform: ["cses", "cf"] }).platform).toBe("cses");
  });
});

describe("filtersToQuery", () => {
  it("omits defaults and applies overrides", () => {
    const f = parseFilters({ platform: "cf", page: "4" });
    expect(filtersToQuery(f)).toBe("?platform=cf&page=4");
    expect(filtersToQuery(f, { page: 1 })).toBe("?platform=cf");
    expect(filtersToQuery(parseFilters({}))).toBe("");
  });
});

describe("sort param", () => {
  it("accepts only hard, round-trips through the query", () => {
    expect(parseFilters({ sort: "hard" }).sort).toBe("hard");
    expect(parseFilters({ sort: "bogus" }).sort).toBeUndefined();
    expect(filtersToQuery(parseFilters({ sort: "hard", difficulty: "easy" }))).toBe("?difficulty=easy&sort=hard");
  });
});

describe("rating range", () => {
  it("parses rmin/rmax, swaps reversed, drops junk, round-trips", () => {
    expect(parseFilters({ rmin: "1200", rmax: "1399" })).toMatchObject({ rmin: 1200, rmax: 1399 });
    expect(parseFilters({ rmin: "1600", rmax: "1200" })).toMatchObject({ rmin: 1200, rmax: 1600 });
    expect(parseFilters({ rmin: "abc", rmax: "-5" }).rmin).toBeUndefined();
    expect(parseFilters({ rmax: "99999" }).rmax).toBeUndefined();
    expect(filtersToQuery(parseFilters({ rmin: "1200", rmax: "1399" }))).toBe("?rmin=1200&rmax=1399");
  });
});
