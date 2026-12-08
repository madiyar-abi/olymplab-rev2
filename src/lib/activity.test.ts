import { describe, expect, it } from "vitest";
import { acceptedDaysFromAtcoder, acceptedDaysFromCodeforces, heatmapWeeks, mergeDays, streak } from "./activity";

const t = (iso: string) => Date.parse(iso) / 1000;

describe("accepted days", () => {
  it("counts only accepted submissions per UTC day", () => {
    const cf = {
      status: "OK",
      result: [
        { verdict: "OK", creationTimeSeconds: t("2026-12-08T23:30:00Z") },
        { verdict: "OK", creationTimeSeconds: t("2026-12-08T01:00:00Z") },
        { verdict: "WRONG_ANSWER", creationTimeSeconds: t("2026-12-07T10:00:00Z") },
        { verdict: "OK", creationTimeSeconds: t("2026-12-09T00:10:00Z") },
      ],
    };
    expect(acceptedDaysFromCodeforces(cf)).toEqual({ "2026-12-08": 2, "2026-12-09": 1 });
    expect(acceptedDaysFromAtcoder([{ result: "AC", epoch_second: t("2026-12-01T12:00:00Z") }, { result: "WA", epoch_second: 1 }])).toEqual({
      "2026-12-01": 1,
    });
    expect(acceptedDaysFromCodeforces({ status: "FAILED" })).toEqual({});
  });

  it("merges day maps", () => {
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
