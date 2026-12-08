// Ближайшие раунды в формате iCalendar (RFC 5545) — для подписки в Google/Apple Calendar.
import type { Contest } from "./contests";

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const escape = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

// Строки длиннее 75 октетов переносятся: CRLF + пробел, не разрывая многобайтовые символы.
function fold(line: string): string {
  const enc = new TextEncoder();
  const parts: string[] = [];
  let cur = "";
  for (const ch of line) {
    const limit = parts.length ? 74 : 75; // у продолжения первый октет — пробел
    if (enc.encode(cur + ch).length > limit) {
      parts.push(cur);
      cur = ch;
    } else cur += ch;
  }
  parts.push(cur);
  return parts.join("\r\n ");
}

export function toIcs(contests: Contest[], now: Date): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//olymplab//contests//RU",
    "CALSCALE:GREGORIAN",
    "X-WR-CALNAME:olymplab: раунды Codeforces и AtCoder",
    "REFRESH-INTERVAL;VALUE=DURATION:PT6H",
  ];
  for (const c of contests) {
    const start = new Date(c.start);
    const end = new Date(start.getTime() + c.durationMin * 60_000);
    lines.push(
      "BEGIN:VEVENT",
      `UID:${c.id}@olymplab.dev`,
      `DTSTAMP:${stamp(now)}`,
      `DTSTART:${stamp(start)}`,
      `DTEND:${stamp(end)}`,
      `SUMMARY:${escape(c.name)}`,
      `DESCRIPTION:${escape(`${c.platform}: ${c.url}`)}`,
      `URL:${c.url}`,
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}
