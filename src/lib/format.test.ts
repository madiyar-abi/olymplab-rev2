import { describe, expect, it } from "vitest";
import { formatDate, formatDuration, monthName, plural, timeAgo } from "./data";

const forms: [string, string, string] = ["задача", "задачи", "задач"];

describe("plural", () => {
  it.each([
    [1, "1 задача"],
    [2, "2 задачи"],
    [5, "5 задач"],
    [11, "11 задач"],
    [21, "21 задача"],
    [0, "0 задач"],
  ])("%i", (n, expected) => expect(plural(n, forms)).toBe(expected));
});

describe("formatDate", () => {
  it("formats in Russian, UTC", () => expect(formatDate("2026-12-12")).toBe("12 декабря 2026 г."));
});

describe("monthName", () => {
  it("returns nominative month", () => {
    expect(monthName(1)).toBe("январь");
    expect(monthName(8)).toBe("август");
  });
});

describe("formatDuration", () => {
  it.each([
    [120, "2 ч"],
    [135, "2 ч 15 мин"],
    [45, "45 мин"],
    [300, "5 ч"],
  ])("%i", (min, expected) => expect(formatDuration(min)).toBe(expected));
});

describe("timeAgo", () => {
  const now = Date.parse("2026-12-09T12:00:00Z");
  const ago = (s: number) => new Date(now - s * 1000).toISOString();
  it("свежие — только что", () => expect(timeAgo(ago(30), now)).toBe("только что"));
  it("минуты и часы", () => {
    expect(timeAgo(ago(5 * 60), now)).toBe("5 минут назад");
    expect(timeAgo(ago(3 * 3600), now)).toBe("3 часа назад");
  });
  it("вчера", () => expect(timeAgo(ago(26 * 3600), now)).toBe("вчера"));
  it("старше месяца — дата", () => expect(timeAgo("2026-10-01T10:00:00Z", now)).toBe(formatDate("2026-10-01T10:00:00Z")));
});
