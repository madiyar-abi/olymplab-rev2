import { describe, expect, it } from "vitest";
import { formatDate, formatDuration, monthName, plural } from "./data";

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
