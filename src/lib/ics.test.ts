import { describe, expect, it } from "vitest";
import { toIcs } from "./ics";
import type { Contest } from "./contests";

const c: Contest = {
  id: "cf-2000",
  name: "Codeforces Round 1140 (Div. 3); test, \\ ok",
  platform: "Codeforces",
  start: "2026-12-11T14:35:00.000Z",
  durationMin: 135,
  url: "https://codeforces.com/contest/2000",
};

describe("toIcs", () => {
  const ics = toIcs([c], new Date("2026-12-09T10:00:00Z"));
  const lines = ics.split("\r\n");

  it("is a CRLF calendar with one event", () => {
    expect(lines[0]).toBe("BEGIN:VCALENDAR");
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(1);
    expect(ics).not.toMatch(/[^\r]\n/);
  });

  it("uses UTC times, end = start + duration, stable UID", () => {
    expect(ics).toContain("DTSTART:20261211T143500Z");
    expect(ics).toContain("DTEND:20261211T165000Z");
    expect(ics).toContain("DTSTAMP:20261209T100000Z");
    expect(ics).toContain("UID:cf-2000@olymplab.dev");
  });

  it("escapes text and folds long lines to 75 octets", () => {
    const unfolded = ics.replace(/\r\n /g, "");
    expect(unfolded).toContain("SUMMARY:Codeforces Round 1140 (Div. 3)\; test\\, \\\\ ok");
    expect(lines.every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true);
  });

  it("folds multibyte text without splitting characters", () => {
    const ru = toIcs([{ ...c, name: "Олимпиада ".repeat(12) }], new Date());
    expect(ru.replace(/\r\n /g, "")).toContain("SUMMARY:" + "Олимпиада ".repeat(12).trimEnd());
    expect(ru.split("\r\n").every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true);
  });
});
