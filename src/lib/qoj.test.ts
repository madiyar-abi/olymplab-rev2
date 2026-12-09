import { describe, expect, it } from "vitest";
import { qojRows, type QojProblem } from "./qoj";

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
