// Классификация снимка QOJ (content/qoj.json) в строки каталога: какая олимпиада, этап и сложность.
// Берём только главные этапы — см. docs/superpowers/plans/2026-12-09-olymplab-phase45.md.
import type { Difficulty } from "./data";

export type QojProblem = { id: number; title: string; tags: string[] };

export type QojRow = {
  id: string;
  title: string;
  platform_id: string;
  url: string;
  difficulty: Difficulty;
  tags: string[];
  rating: null;
  source: string;
};

// Сколько первых задач источника (тура) считать средними; остальные сложные.
type Match = { platform: string; source: string; medium: number };

const month: Record<string, string> = {
  January: "январь",
  February: "февраль",
  March: "март",
  December: "декабрь",
  "US Open": "US Open",
  Open: "US Open",
  First: "первый тур",
  Second: "второй тур",
  Third: "третий тур",
};

const day = (d: string | undefined) => (d ? `, день ${d}` : "");

function classify(tag: string): Match | null {
  let m: RegExpExecArray | null;
  if ((m = /^USACO (\d{4}) (.+?) (?:Contest )?(Silver|Gold|Platinum)$/.exec(tag))) {
    const [, y, when, div] = m;
    const year = Number(y);
    if (!month[when] || year < 2015 || (year === 2015 && when !== "December")) return null;
    return { platform: "usaco", source: `USACO ${y}, ${month[when]}, ${div}`, medium: div === "Silver" ? Infinity : 0 };
  }
  if ((m = /^JOI (\d{4})\/(\d{4})$/.exec(tag))) return { platform: "joi", source: `JOI ${m[1]}/${m[2]}, финал`, medium: 2 };
  if ((m = /^JOI Final (\d{4}) Day (\d)$/.exec(tag))) return { platform: "joi", source: `JOI ${m[1]}, финал${day(m[2])}`, medium: 1 };
  if ((m = /^JOISC (\d{4}) Day (\d)$/.exec(tag))) return { platform: "joi", source: `JOI, весенний сбор ${m[1]}${day(m[2])}`, medium: 0 };
  if ((m = /^JOIST (\d{4}) Day (\d)$/.exec(tag))) return { platform: "joi", source: `JOI, весенний сбор ${m[1]}${day(m[2])}`, medium: 0 };
  if ((m = /^POI (\d{4}(?:\/\d{4})?) Stage ([23])(?: Day (\d))?$/.exec(tag)))
    return { platform: "poi", source: `POI ${m[1]}, ${m[2] === "2" ? "II" : "III"} этап${day(m[3])}`, medium: 0 };
  if ((m = /^NOI (\d{4})(?: Day (\d)(?: \(China\))?)?$/.exec(tag))) return { platform: "noi", source: `NOI ${m[1]}${day(m[2])}`, medium: 0 };
  if ((m = /^NOIP (\d{4})(?: Day (\d))?$/.exec(tag))) return { platform: "noi", source: `NOIP ${m[1]}${day(m[2])}`, medium: 1 };
  if ((m = /^ROI (\d{4}) Day (\d)$/.exec(tag)))
    return { platform: "roi", source: `Всеросс ${m[1]}, заключительный этап${day(m[2])}`, medium: 0 };
  if ((m = /^ROI Regional (\d{4}) Day (\d)$/.exec(tag)))
    return { platform: "roi", source: `Всеросс ${m[1]}, региональный этап${day(m[2])}`, medium: 2 };
  if ((m = /^IZhO (\d{4})(?: Day (\d))?$/.exec(tag))) return { platform: "izho", source: `IZhO ${m[1]}${day(m[2])}`, medium: 0 };
  return null;
}

export function qojRows(problems: QojProblem[]): QojRow[] {
  const matched = problems
    .map((p) => ({ p, m: p.tags.map(classify).find((x) => x !== null) }))
    .filter((x): x is { p: QojProblem; m: Match } => x.m !== undefined)
    .sort((a, b) => a.p.id - b.p.id);
  // Номер задачи внутри тура — по возрастанию id на QOJ.
  const seen = new Map<string, number>();
  return matched.map(({ p, m }) => {
    const pos = seen.get(m.source) ?? 0;
    seen.set(m.source, pos + 1);
    return {
      id: `qoj-${p.id}`,
      title: p.title,
      platform_id: m.platform,
      url: `https://qoj.ac/problem/${p.id}`,
      difficulty: pos < m.medium ? "medium" : "hard",
      tags: p.tags.some((t) => t === "Interactive" || t === "Communication") ? ["интерактив"] : [],
      rating: null,
      source: m.source,
    };
  });
}
