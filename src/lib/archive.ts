// Архив олимпиад: задачи с источником (content/qoj.json → problems.source) по годам и турам.
// Тур — один источник: «USACO 2023, декабрь, Gold», «Всеросс 2024, заключительный этап, день 1».

export type ArchiveProblem = { id: string; title: string; url: string; source: string };
export type Tour<P extends ArchiveProblem = ArchiveProblem> = { source: string; label: string; minutes: number; problems: P[] };
export type ArchiveYear<P extends ArchiveProblem = ArchiveProblem> = { year: number; tours: Tour<P>[] };

// Год — последний в источнике: «JOI 2005/2006, финал» — финал 2006 года.
export const tourYear = (source: string) => Number(source.match(/\d{4}/g)?.at(-1) ?? 0);

// Без олимпиады и года: «USACO 2023, декабрь, Gold» → «декабрь, Gold». NOI и NOIP различаем, поэтому оставляем.
export const tourLabel = (source: string) => source.replace(/ \d{4}(?:\/\d{4})?/, "").replace(/^(USACO|JOI|POI|Всеросс), /, "");

// Длительность тура в минутах, как на настоящей олимпиаде.
export function tourMinutes(source: string): number {
  if (source.startsWith("USACO")) return 240;
  if (source.startsWith("JOI")) return source.includes("финал") ? 240 : 300;
  if (source.startsWith("NOIP")) return tourYear(source) >= 2020 ? 270 : 210;
  return 300; // NOI, POI, Всеросс, IZhO
}

// Порядок туров внутри года: этапы по возрастанию, месяцы по календарю сезона, дивизионы снизу вверх, дни по порядку.
const order: [RegExp, number][] = [
  [/региональный|II этап|NOIP|финал/, 0],
  [/заключительный|III этап|весенний сбор|^NOI /, 1],
  [/декабрь|первый тур/, 0],
  [/январь|второй тур/, 1],
  [/февраль|третий тур/, 2],
  [/март/, 3],
  [/US Open/, 4],
];
const division = (s: string) => ["Silver", "Gold", "Platinum"].findIndex((d) => s.endsWith(d));
const dayOf = (s: string) => Number(/день (\d)/.exec(s)?.[1] ?? 0);

function tourKey(source: string): number[] {
  const stage = order.slice(0, 2).find(([re]) => re.test(source))?.[1] ?? 0;
  const month = order.slice(2).find(([re]) => re.test(source))?.[1] ?? 0;
  return [stage, month, division(source), dayOf(source)];
}

const qojNumber = (id: string) => Number(id.slice(4));
// Задачи QOJ — по номеру (так они идут в турах), остальные (oj.uz) — по названию.
const compareProblems = (a: ArchiveProblem, b: ArchiveProblem) =>
  a.id.startsWith("qoj-") && b.id.startsWith("qoj-") ? qojNumber(a.id) - qojNumber(b.id) : a.title.localeCompare(b.title);

function compareKeys(a: number[], b: number[]): number {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return 0;
}

// Годы — новые сверху; задачи тура — в порядке QOJ (так они идут в условиях).
export function groupArchive<P extends ArchiveProblem>(problems: P[]): ArchiveYear<P>[] {
  const bySource = new Map<string, P[]>();
  for (const p of problems) bySource.set(p.source, [...(bySource.get(p.source) ?? []), p]);
  const years = new Map<number, Tour<P>[]>();
  for (const [source, list] of bySource) {
    const tour = { source, label: tourLabel(source), minutes: tourMinutes(source), problems: list.sort(compareProblems) };
    const y = tourYear(source);
    years.set(y, [...(years.get(y) ?? []), tour]);
  }
  return [...years]
    .sort(([a], [b]) => b - a)
    .map(([year, tours]) => ({ year, tours: tours.sort((a, b) => compareKeys(tourKey(a.source), tourKey(b.source))) }));
}
