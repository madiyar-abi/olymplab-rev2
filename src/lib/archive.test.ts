import { describe, expect, it } from "vitest";
import { groupArchive, tourLabel, tourMinutes, tourYear } from "./archive";

const p = (id: number, source: string) => ({ id: `qoj-${id}`, title: `t${id}`, url: `https://qoj.ac/problem/${id}`, source });

describe("архив олимпиад", () => {
  it("год и подпись тура без олимпиады и года", () => {
    expect(tourYear("JOI 2005/2006, финал")).toBe(2006);
    expect(tourYear("JOI, весенний сбор 2025, день 1")).toBe(2025);
    expect(tourLabel("USACO 2023, декабрь, Gold")).toBe("декабрь, Gold");
    expect(tourLabel("JOI, весенний сбор 2025, день 1")).toBe("весенний сбор, день 1");
    expect(tourLabel("POI 2023/2024, III этап")).toBe("III этап");
    expect(tourLabel("Всеросс 2011, заключительный этап, день 1")).toBe("заключительный этап, день 1");
    expect(tourLabel("NOIP 2023")).toBe("NOIP");
    expect(tourLabel("NOI 2001, день 2")).toBe("NOI, день 2");
  });

  it("длительность как на олимпиаде", () => {
    expect(tourMinutes("USACO 2023, декабрь, Gold")).toBe(240);
    expect(tourMinutes("JOI 2024, финал")).toBe(240);
    expect(tourMinutes("JOI, весенний сбор 2025, день 1")).toBe(300);
    expect(tourMinutes("NOIP 2018, день 1")).toBe(210);
    expect(tourMinutes("NOIP 2023")).toBe(270);
    expect(tourMinutes("IZhO 2026, день 1")).toBe(300);
  });

  it("годы новые сверху, туры по сезону и дивизиону, задачи по номеру QOJ", () => {
    const years = groupArchive([
      p(30, "USACO 2023, US Open, Silver"),
      p(12, "USACO 2023, январь, Gold"),
      p(11, "USACO 2023, январь, Silver"),
      p(5, "USACO 2022, декабрь, Silver"),
      p(9, "USACO 2023, январь, Silver"),
    ]);
    expect(years.map((y) => y.year)).toEqual([2023, 2022]);
    expect(years[0].tours.map((t) => t.source)).toEqual([
      "USACO 2023, январь, Silver",
      "USACO 2023, январь, Gold",
      "USACO 2023, US Open, Silver",
    ]);
    expect(years[0].tours[0].problems.map((x) => x.id)).toEqual(["qoj-9", "qoj-11"]);
    const roi = groupArchive([
      p(40, "Всеросс 2023, заключительный этап, день 2"),
      p(42, "Всеросс 2023, заключительный этап, день 1"),
      p(41, "Всеросс 2023, региональный этап, день 1"),
    ]);
    expect(roi[0].tours.map((t) => t.label)).toEqual(["региональный этап, день 1", "заключительный этап, день 1", "заключительный этап, день 2"]);
  });
});
