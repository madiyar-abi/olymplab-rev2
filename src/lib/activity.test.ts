import { describe, expect, it } from "vitest";
import { acceptedHoursFromAtcoder, acceptedHoursFromCodeforces, daysFromHours, heatmapWeeks, localToday, mergeDays, streak } from "./activity";

const t = (iso: string) => Date.parse(iso) / 1000;

describe("accepted hours", () => {
  it("counts only accepted submissions per UTC hour", () => {
    const cf = {
      status: "OK",
      result: [
        { verdict: "OK", creationTimeSeconds: t("2026-12-08T23:30:00Z") },
        { verdict: "OK", creationTimeSeconds: t("2026-12-08T23:10:00Z") },
        { verdict: "WRONG_ANSWER", creationTimeSeconds: t("2026-12-07T10:00:00Z") },
        { verdict: "OK", creationTimeSeconds: t("2026-12-09T00:10:00Z") },
      ],
    };
    expect(acceptedHoursFromCodeforces(cf)).toEqual({ "2026-12-08T23": 2, "2026-12-09T00": 1 });
    expect(acceptedHoursFromAtcoder([{ result: "AC", epoch_second: t("2026-12-01T12:00:00Z") }, { result: "WA", epoch_second: 1 }])).toEqual({
      "2026-12-01T12": 1,
    });
    expect(acceptedHoursFromCodeforces({ status: "FAILED" })).toEqual({});
  });

  it("groups hours into local days by timezone offset", () => {
    const hours = { "2026-12-08T18": 1, "2026-12-08T19": 2, "2026-12-09T03": 1 };
    expect(daysFromHours(hours, 0)).toEqual({ "2026-12-08": 3, "2026-12-09": 1 });
    // UTC+5: 19:00 UTC — это уже 00:00 следующего дня
    expect(daysFromHours(hours, 300)).toEqual({ "2026-12-08": 1, "2026-12-09": 3 });
    expect(daysFromHours({ "2026-12-09T03": 1 }, -300)).toEqual({ "2026-12-08": 1 });
  });

  it("local today follows the offset", () => {
    const now = Date.parse("2026-12-08T20:00:00Z");
    expect(localToday(now, 0)).toBe("2026-12-08");
    expect(localToday(now, 300)).toBe("2026-12-09");
  });

  it("merges maps", () => {
    expect(mergeDays({ a: 1, b: 2 }, { b: 3, c: 1 })).toEqual({ a: 1, b: 5, c: 1 });
  });
});

describe("streak", () => {
  const today = "2026-12-09";
  it("is alive if the last solve was today or yesterday", () => {
    expect(streak({ "2026-12-07": 1, "2026-12-08": 2, "2026-12-09": 1 }, today)).toEqual({ current: 3, best: 3 });
    expect(streak({ "2026-12-07": 1, "2026-12-08": 1 }, today).current).toBe(2);
    expect(streak({ "2026-12-06": 1, "2026-12-07": 1 }, today).current).toBe(0);
  });
  it("finds the best run anywhere", () => {
    expect(streak({ "2026-01-01": 1, "2026-01-02": 1, "2026-01-03": 1, "2026-12-09": 1 }, today)).toEqual({ current: 1, best: 3 });
    expect(streak({}, today)).toEqual({ current: 0, best: 0 });
  });
});

describe("heatmapWeeks", () => {
  it("returns full Monday-first weeks ending with the current week", () => {
    const weeks = heatmapWeeks({ "2026-12-09": 4 }, "2026-12-09", 3); // среда
    expect(weeks).toHaveLength(3);
    expect(weeks[0][0].date).toBe("2026-11-23"); // понедельник
    const last = weeks[2];
    expect(last[0].date).toBe("2026-12-07");
    expect(last[2]).toEqual({ date: "2026-12-09", count: 4, future: false });
    expect(last[3].future).toBe(true);
  });
});
