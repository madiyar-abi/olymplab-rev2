import { describe, expect, it } from "vitest";
import { searchLectures, type LectureEntry } from "./lecture-search";

const entries: LectureEntry[] = [
  {
    slug: "graphs",
    title: "Графы: обходы и кратчайшие пути",
    sections: [
      { heading: "Хранение", text: "список смежности" },
      { heading: "Дейкстра: рёбра с неотрицательными весами", text: "очередь с приоритетом" },
    ],
  },
  { slug: "dsu", title: "Система непересекающихся множеств", sections: [{ heading: "Где применяется", text: "алгоритм Краскала" }] },
];

describe("searchLectures", () => {
  it("matches title, then heading, then text, with an anchor to the section", () => {
    expect(searchLectures(entries, "граф")).toEqual([{ slug: "graphs", title: "Графы: обходы и кратчайшие пути" }]);
    expect(searchLectures(entries, "дейкстр")).toEqual([
      { slug: "graphs", title: "Графы: обходы и кратчайшие пути", section: "Дейкстра: рёбра с неотрицательными весами" },
    ]);
    expect(searchLectures(entries, "краскал")).toEqual([
      { slug: "dsu", title: "Система непересекающихся множеств", section: "Где применяется" },
    ]);
  });
  it("ranks heading matches above text matches across lectures", () => {
    const more: LectureEntry[] = [
      { slug: "graphs-advanced", title: "Графы: продвинутые", sections: [{ heading: "Беллман — Форд", text: "Дейкстра ошибается" }] },
      ...entries,
    ];
    expect(searchLectures(more, "дейкстр").map((h) => h.slug)).toEqual(["graphs", "graphs-advanced"]);
  });
  it("is case-insensitive, treats ё as е and ignores short queries", () => {
    expect(searchLectures(entries, "РЕБРА")[0]?.section).toBe("Дейкстра: рёбра с неотрицательными весами");
    expect(searchLectures(entries, "г")).toEqual([]);
  });
});
