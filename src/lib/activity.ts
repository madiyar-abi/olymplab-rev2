// Активность по дням: принятые посылки Codeforces и AtCoder, серия дней и сетка для тепловой карты.

export type Days = Record<string, number>; // YYYY-MM-DD (UTC) → принятых посылок

const day = (sec: number) => new Date(sec * 1000).toISOString().slice(0, 10);

function count(items: { ok: boolean; sec?: number }[]): Days {
  const out: Days = {};
  for (const { ok, sec } of items) if (ok && sec) out[day(sec)] = (out[day(sec)] ?? 0) + 1;
  return out;
}

export function acceptedDaysFromCodeforces(json: unknown): Days {
  const r = (json as { result?: { verdict?: string; creationTimeSeconds?: number }[] } | null)?.result;
  return Array.isArray(r) ? count(r.map((s) => ({ ok: s.verdict === "OK", sec: s.creationTimeSeconds }))) : {};
}

export function acceptedDaysFromAtcoder(json: unknown): Days {
  if (!Array.isArray(json)) return {};
  return count((json as { result?: string; epoch_second?: number }[]).map((s) => ({ ok: s.result === "AC", sec: s.epoch_second })));
}

export function mergeDays(...maps: Days[]): Days {
  const out: Days = {};
  for (const m of maps) for (const [k, v] of Object.entries(m)) out[k] = (out[k] ?? 0) + v;
  return out;
}

const shift = (iso: string, n: number) => new Date(Date.parse(iso + "T00:00:00Z") + n * 86_400_000).toISOString().slice(0, 10);

// Серия жива, если последний решённый день — сегодня или вчера.
export function streak(days: Days, today: string): { current: number; best: number } {
  const sorted = Object.keys(days).filter((d) => days[d] > 0).sort();
  let best = 0;
  let run = 0;
  for (let i = 0; i < sorted.length; i++) {
    run = i > 0 && shift(sorted[i - 1], 1) === sorted[i] ? run + 1 : 1;
    best = Math.max(best, run);
  }
  let current = 0;
  let d = days[today] ? today : shift(today, -1);
  while (days[d]) {
    current++;
    d = shift(d, -1);
  }
  return { current, best };
}

export type Cell = { date: string; count: number; future: boolean };

// Недели с понедельника; последняя — текущая (дни после сегодня помечены future).
export function heatmapWeeks(days: Days, today: string, weeks = 26): Cell[][] {
  const dow = (new Date(today + "T00:00:00Z").getUTCDay() + 6) % 7; // 0 = понедельник
  const start = shift(today, -dow - 7 * (weeks - 1));
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, i) => {
      const date = shift(start, w * 7 + i);
      return { date, count: days[date] ?? 0, future: date > today };
    }),
  );
}
