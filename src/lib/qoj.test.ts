import { describe, expect, it } from "vitest";
import { ojuzRows, qojRows, type LuoguProblem, type QojProblem } from "./qoj";

const row = (problems: QojProblem[], id: number) => qojRows(problems).find((r) => r.id === `qoj-${id}`);

describe("qojRows", () => {
  it("keeps USACO Silver/Gold/Platinum since December 2015 and drops Bronze and older contests", () => {
    const ps: QojProblem[] = [
      { id: 1, title: "Flight Routes", tags: ["USACO 2023 December Gold"] },
      { id: 2, title: "A", tags: ["USACO 2023 December Silver"] },
      { id: 3, title: "B", tags: ["USACO 2023 February Contest Platinum"] },
      { id: 4, title: "C", tags: ["USACO 2023 December Bronze"] },
      { id: 5, title: "D", tags: ["USACO 2015 February Gold"] },
      { id: 6, title: "E", tags: ["USACO 2015 December Platinum"] },
      { id: 7, title: "F", tags: ["USACO 2026 First Contest Silver"] },
      { id: 8, title: "G", tags: ["USACO 2019 Open Gold"] },
    ];
    expect(row(ps, 1)).toEqual({
      id: "qoj-1",
      title: "Flight Routes",
      title_en: "",
      platform_id: "usaco",
      url: "https://qoj.ac/problem/1",
      difficulty: "hard",
      tags: [],
      rating: null,
      source: "USACO 2023, декабрь, Gold",
    });
    expect(row(ps, 2)?.difficulty).toBe("medium");
    expect(row(ps, 3)?.source).toBe("USACO 2023, февраль, Platinum");
    expect(row(ps, 4)).toBeUndefined();
    expect(row(ps, 5)).toBeUndefined();
    expect(row(ps, 6)?.source).toBe("USACO 2015, декабрь, Platinum");
    expect(row(ps, 7)?.source).toBe("USACO 2026, первый тур, Silver");
    expect(row(ps, 8)?.source).toBe("USACO 2019, US Open, Gold");
  });

  it("takes the JOI final and spring camp, the first two final problems are medium", () => {
    const ps: QojProblem[] = [
      { id: 12, title: "B", tags: ["JOI 2023/2024"] },
      { id: 11, title: "A", tags: ["JOI 2023/2024"] },
      { id: 13, title: "C", tags: ["JOI 2023/2024"] },
      { id: 14, title: "Q", tags: ["JOI 2023/2024 Preliminary Round"] },
      { id: 15, title: "S", tags: ["JOISC 2024 Day 3", "Communication"] },
      { id: 16, title: "T", tags: ["JOI Final 2026 Day 2"] },
      { id: 17, title: "U", tags: ["JOI 2025/2026 Second Qualifying Round"] },
    ];
    expect(row(ps, 11)).toMatchObject({ platform_id: "joi", difficulty: "medium", source: "JOI 2023/2024, финал" });
    expect(row(ps, 12)?.difficulty).toBe("medium");
    expect(row(ps, 13)?.difficulty).toBe("hard");
    expect(row(ps, 14)).toBeUndefined();
    expect(row(ps, 15)).toMatchObject({ difficulty: "hard", tags: ["интерактив"], source: "JOI, весенний сбор 2024, день 3" });
    expect(row(ps, 16)?.source).toBe("JOI 2026, финал, день 2");
    expect(row(ps, 17)).toBeUndefined();
  });

  it("takes POI stages II and III only", () => {
    const ps: QojProblem[] = [
      { id: 21, title: "Pizza", tags: ["XXIV Olimpiada Informatyczna – III etap", "POI 2016/2017 Stage 3"] },
      { id: 22, title: "B", tags: ["POI 2016/2017 Stage 2 Day 1"] },
      { id: 23, title: "C", tags: ["POI 2016/2017 Stage 1"] },
      { id: 24, title: "D", tags: ["POI 2016/2017 Stage 3 Trial Day"] },
      { id: 25, title: "E", tags: ["POI 2014 Stage 2"] },
    ];
    expect(row(ps, 21)).toMatchObject({ platform_id: "poi", difficulty: "hard", source: "POI 2016/2017, III этап" });
    expect(row(ps, 22)?.source).toBe("POI 2016/2017, II этап, день 1");
    expect(row(ps, 23)).toBeUndefined();
    expect(row(ps, 24)).toBeUndefined();
    expect(row(ps, 25)?.source).toBe("POI 2014, II этап");
  });

  it("takes Chinese NOI and NOIP but not Singapore NOI or NOI Online", () => {
    const ps: QojProblem[] = [
      { id: 31, title: "桂花树", tags: ["NOI 2023 Day 1"] },
      { id: 32, title: "X", tags: ["NOI 2020 Day 2 (China)"] },
      { id: 33, title: "Y", tags: ["NOI 2017"] },
      { id: 34, title: "Burgers", tags: ["NOI 2023 Qualification (Singapore)"] },
      { id: 35, title: "Z", tags: ["NOI Online 2022 提高组"] },
      { id: 36, title: "排水系统", tags: ["NOIP 2020"] },
      { id: 37, title: "字符串匹配", tags: ["NOIP 2020"] },
      { id: 38, title: "P", tags: ["NOIP 2012 Day 1"] },
    ];
    expect(row(ps, 31)).toMatchObject({ platform_id: "noi", difficulty: "hard", source: "NOI 2023, день 1" });
    expect(row(ps, 32)?.source).toBe("NOI 2020, день 2");
    expect(row(ps, 33)?.source).toBe("NOI 2017");
    expect(row(ps, 34)).toBeUndefined();
    expect(row(ps, 35)).toBeUndefined();
    expect(row(ps, 36)).toMatchObject({ platform_id: "noi", difficulty: "medium", source: "NOIP 2020" });
    expect(row(ps, 37)?.difficulty).toBe("hard");
    expect(row(ps, 38)?.source).toBe("NOIP 2012, день 1");
  });

  it("takes ROI final and regional stages, IZhO, and nothing else", () => {
    const ps: QojProblem[] = [
      { id: 41, title: "A", tags: ["ROI 2024 Day 1"] },
      { id: 42, title: "B", tags: ["ROI Regional 2024 Day 2"] },
      { id: 43, title: "C", tags: ["ROI Regional 2024 Day 2"] },
      { id: 44, title: "D", tags: ["ROI Regional 2024 Day 2"] },
      { id: 45, title: "E", tags: ["ROI District 2006 Day 1"] },
      { id: 46, title: "F", tags: ["IZhO 2024 Day 1"] },
      { id: 47, title: "G", tags: ["IZhO 2017"] },
      { id: 48, title: "H", tags: ["Petrozavodsk Winter 2016 Day 2"] },
    ];
    expect(row(ps, 41)).toMatchObject({ platform_id: "roi", difficulty: "hard", source: "Всеросс 2024, заключительный этап, день 1" });
    expect(row(ps, 42)).toMatchObject({ difficulty: "medium", source: "Всеросс 2024, региональный этап, день 2" });
    expect(row(ps, 43)?.difficulty).toBe("medium");
    expect(row(ps, 44)?.difficulty).toBe("hard");
    expect(row(ps, 45)).toBeUndefined();
    expect(row(ps, 46)).toMatchObject({ platform_id: "izho", difficulty: "hard", source: "IZhO 2024, день 1" });
    expect(row(ps, 47)?.source).toBe("IZhO 2017");
    expect(row(ps, 48)).toBeUndefined();
  });
});

describe("qojRows with Russian titles", () => {
  it("puts the translation first and keeps the original for search; the Luogu match still uses the original", () => {
    const ps: QojProblem[] = [
      { id: 6756, title: "桂花树", tags: ["NOI 2023 Day 1"] },
      { id: 7, title: "Flight Routes", tags: ["USACO 2023 December Gold"] },
    ];
    const lg: LuoguProblem[] = [{ pid: "P9478", name: "[NOI2023] 桂花树", difficulty: 7, tags: ["动态规划 DP"] }];
    const rows = qojRows(ps, lg, { "6756": "Османтусовое дерево" }, { "6756": "Osmanthus Tree" });
    expect(rows.find((r) => r.id === "qoj-6756")).toMatchObject({ title: "Османтусовое дерево (桂花树)", title_en: "Osmanthus Tree (桂花树)", tags: ["дп"] });
    expect(rows.find((r) => r.id === "qoj-7")).toMatchObject({ title: "Flight Routes", title_en: "" });
  });
});

describe("qojRows with Luogu", () => {
  const lg = (pid: string, name: string, difficulty: number, tags: string[]): LuoguProblem => ({ pid, name, difficulty, tags });

  it("takes topics and difficulty from the Luogu problem with the same olympiad, year and title", () => {
    const ps: QojProblem[] = [
      { id: 1, title: "Flight Routes", tags: ["USACO 2023 December Gold"] },
      { id: 2, title: "桂花树", tags: ["NOI 2023 Day 1"] },
      { id: 3, title: "Room Temperature", tags: ["JOI 2023/2024"] },
      { id: 4, title: "Strikes", tags: ["POI 2016/2017 Stage 2"] },
      { id: 5, title: "Ski 2", tags: ["JOISC 2024 Day 1", "Interactive"] },
    ];
    const luogu = [
      lg("P9980", "[USACO23DEC] Flight Routes G", 4, ["图论", "动态规划 DP"]),
      lg("P9478", "[NOI2023] 桂花树", 6, ["组合数学"]),
      lg("P10205", "[JOI 2024 Final] 室温 / Room Temperature", 2, ["贪心", "排序", "二分"]),
      lg("P12749", "[POI 2017 R2] 罢工 Strikes", 4, ["并查集"]),
      lg("P10432", "[JOIST 2024] 滑雪 2 / Ski 2", 7, ["贪心", "未知标签"]),
    ];
    const rows = qojRows(ps, luogu);
    const by = (id: number) => rows.find((r) => r.id === `qoj-${id}`)!;
    expect(by(1)).toMatchObject({ difficulty: "medium", tags: ["графы", "дп"] });
    expect(by(2)).toMatchObject({ difficulty: "hard", tags: ["комбинаторика"] });
    expect(by(3)).toMatchObject({ difficulty: "easy", tags: ["жадность", "сортировка", "бинпоиск"] });
    expect(by(4)).toMatchObject({ difficulty: "medium", tags: ["снм"] });
    expect(by(5)).toMatchObject({ difficulty: "hard", tags: ["жадность", "интерактив"] });
  });

  it("does not match across years or olympiads, and keeps the stage difficulty without a match", () => {
    const ps: QojProblem[] = [
      { id: 1, title: "Flight Routes", tags: ["USACO 2023 December Silver"] },
      { id: 2, title: "Trade", tags: ["NOI 2022 Day 1"] },
    ];
    const luogu = [
      lg("P1", "[USACO21DEC] Flight Routes S", 2, ["贪心"]),
      lg("P2", "[USACO22DEC] Flight Routes S", 3, ["二分"]),
      lg("P3", "[NOIP2022] Trade", 2, ["贪心"]),
    ];
    const rows = qojRows(ps, luogu);
    expect(rows[0]).toMatchObject({ difficulty: "medium", tags: [] });
    expect(rows[1]).toMatchObject({ difficulty: "hard", tags: [] });
  });

  it("tells USACO divisions apart, strips POI codes and pairs ROI problems by order within a day", () => {
    const ps: QojProblem[] = [
      { id: 1, title: "Lifeguards", tags: ["USACO 2018 January Platinum"] },
      { id: 2, title: "Antisymmetry", tags: ["POI 2009/2010 Stage 3"] },
      { id: 4, title: "Гонка дронов", tags: ["ROI 2024 Day 2"] },
      { id: 3, title: "Восстание газонокосилок", tags: ["ROI 2024 Day 2"] },
      { id: 5, title: "Тигры", tags: ["ROI 2017 Day 1"] },
    ];
    const luogu = [
      lg("P1", "[USACO18JAN] Lifeguards S", 3, ["贪心"]),
      lg("P2", "[USACO18JAN] Lifeguards P", 6, ["动态规划 DP"]),
      lg("P3", "[POI 2010] ANT-Antisymmetry", 5, ["字符串"]),
      lg("P11117", "[ROI 2024] 无人机比赛 (Day 2)", 8, ["贪心"]),
      lg("P11116", "[ROI 2024] 割草 (Day 2)", 3, ["二分"]),
      lg("P20", "[ROI 2017] 虎 (Day 1)", 8, ["图论"]),
      lg("P21", "[ROI 2017] 排序幻觉 (Day 1)", 4, ["排序"]),
    ];
    const rows = qojRows(ps, luogu);
    const by = (id: number) => rows.find((r) => r.id === `qoj-${id}`)!;
    expect(by(1)).toMatchObject({ difficulty: "hard", tags: ["дп"] });
    expect(by(2)).toMatchObject({ tags: ["строки"] });
    expect(by(3)).toMatchObject({ difficulty: "medium", tags: ["бинпоиск"] });
    expect(by(4)).toMatchObject({ difficulty: "hard", tags: ["жадность"] });
    // В дне на Luogu две задачи, на QOJ одна — по порядку не сопоставляем.
    expect(by(5)).toMatchObject({ difficulty: "hard", tags: [] });
  });

  it("falls back to a unique title inside the olympiad when the year labels differ", () => {
    const rows = qojRows(
      [{ id: 1, title: "Moo Route", tags: ["USACO 2026 First Contest Gold"] }],
      [lg("P1", "[USACO25DEC] Moo Route G", 5, ["动态规划 DP"])],
    );
    expect(rows[0]).toMatchObject({ difficulty: "hard", tags: ["дп"] });
  });
});

describe("ojuzRows", () => {
  it("turns an oj.uz IZhO problem into a catalog row linking to oj.uz", () => {
    expect(ojuzRows([{ code: "IZhO14_bank", title: "Bank", year: 2014 }])).toEqual([
      {
        id: "ojuz-izho14_bank",
        title: "Bank",
        title_en: "",
        platform_id: "izho",
        url: "https://oj.uz/problem/view/IZhO14_bank",
        difficulty: "hard",
        tags: [],
        rating: null,
        source: "IZhO 2014",
      },
    ]);
  });
});

