import { describe, expect, it } from "vitest";
import { mergeProgressData, parseProgressFile, type ProgressSnapshot } from "./progress-file";

const empty: ProgressSnapshot = { cf: "", at: "", manual: [], bookmarks: [], lecturesRead: [], practiceHistory: [] };

describe("parseProgressFile", () => {
  it("reads a valid file and drops junk values", () => {
    const text = JSON.stringify({
      app: "olymplab",
      version: 1,
      cf: "tourist",
      at: "bad handle!",
      manual: ["https://cses.fi/problemset/task/1068", 5],
      bookmarks: ["cf-4A"],
      lecturesRead: ["dp"],
      practiceHistory: [{ level: 1200, startedAt: 1, solved: 2, total: 4 }, { level: "x" }],
    });
    expect(parseProgressFile(text)).toEqual({
      cf: "tourist",
      at: "",
      manual: ["https://cses.fi/problemset/task/1068"],
      bookmarks: ["cf-4A"],
      lecturesRead: ["dp"],
      practiceHistory: [{ level: 1200, startedAt: 1, solved: 2, total: 4 }],
    });
  });

  it("rejects files that are not olymplab progress", () => {
    expect(() => parseProgressFile("not json")).toThrow("Файл не похож на прогресс olymplab");
    expect(() => parseProgressFile(JSON.stringify({ app: "other" }))).toThrow("Файл не похож на прогресс olymplab");
  });
});

describe("mergeProgressData", () => {
  it("keeps current handles, unions lists and history", () => {
    const current = { ...empty, cf: "me", manual: ["a"], bookmarks: ["x"] };
    const incoming = { ...empty, cf: "other", at: "at1", manual: ["a", "b"], bookmarks: ["y"], lecturesRead: ["dp"] };
    expect(mergeProgressData(current, incoming)).toEqual({
      cf: "me",
      at: "at1",
      manual: ["a", "b"],
      bookmarks: ["x", "y"],
      lecturesRead: ["dp"],
      practiceHistory: [],
    });
  });
});
