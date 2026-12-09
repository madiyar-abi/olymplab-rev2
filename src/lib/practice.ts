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

// title — у виртуального тура архива олимпиад («USACO 2023, декабрь, Gold»); level у него 0.
export type HistoryItem = { level: number; tag?: string; title?: string; startedAt: number; solved: number; total: number };

export type PracticeProblem = { id: string; title: string; url: string; rating: number | null; platform: string };
export type PracticeSession = {
  level: number;
  tag?: string;
  title?: string;
  minutes: number;
  startedAt: number;
  endedAt?: number;
  problems: PracticeProblem[];
};

// Идёт ли тренировка или тур: не завершена и время не вышло.
export const isRunning = (s: PracticeSession | null, now: number) => !!s && s.endedAt === undefined && now < s.startedAt + s.minutes * 60_000;

// Объединение двух историй: без повторов по времени начала, новые сверху, не больше 10.
export function mergeHistory(a: HistoryItem[], b: HistoryItem[]): HistoryItem[] {
  const byStart = new Map([...a, ...b].map((h) => [h.startedAt, h]));
  return [...byStart.values()].sort((x, y) => y.startedAt - x.startedAt).slice(0, 10);
}
