// Тренировка-мини-контест: четыре нерешённые задачи вокруг уровня.
import { rng } from "./recommend";

export const PRACTICE_SIZE = 4;

// L−100, L, L+100, L+200; L — сотня уровня в пределах 800..2300, чтобы верх не вышел за каталог.
export function practiceTargets(level: number): number[] {
  const l = Math.min(2300, Math.max(800, Math.floor(level / 100) * 100));
  return [-100, 0, 100, 200].map((d) => Math.max(800, l + d));
}

// По каждой цели — нерешённая задача из её сотни; если пусто, окно расширяется на ±100, затем на ±200.
export function pickPractice<T extends { url: string; rating: number | null }>(
  candidates: T[],
  targets: number[],
  isSolved: (url: string) => boolean,
  seed: number,
): T[] {
  const picked: T[] = [];
  targets.forEach((t, i) => {
    for (const pad of [0, 100, 200]) {
      const pool = candidates.filter(
        (c) => c.rating !== null && c.rating >= t - pad && c.rating <= t + 99 + pad && !isSolved(c.url) && !picked.includes(c),
      );
      if (pool.length) {
        picked.push(pool[Math.floor(rng(seed * 31 + i)() * pool.length)]);
        return;
      }
    }
  });
  return picked;
}

export function formatClock(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

export type HistoryItem = { level: number; tag?: string; startedAt: number; solved: number; total: number };

// Объединение двух историй: без повторов по времени начала, новые сверху, не больше 10.
export function mergeHistory(a: HistoryItem[], b: HistoryItem[]): HistoryItem[] {
  const byStart = new Map([...a, ...b].map((h) => [h.startedAt, h]));
  return [...byStart.values()].sort((x, y) => y.startedAt - x.startedAt).slice(0, 10);
}
