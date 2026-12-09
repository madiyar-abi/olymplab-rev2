// Режим тренера: прогресс участника группы по заданиям (темы и отдельные задачи).
import { problemKey } from "./solved";

export type GroupTask = { id: number; kind: "path" | "problem"; ref: string };
export type TaskInfo = { title: string; urls: string[]; href: string };
export type TaskProgress = { solved: number; total: number; done: boolean };

// Решено ли: по никам (ключи площадок) или ручной отметкой (ключ или адрес) — как в «Моём прогрессе».
export function solvedChecker(synced: string[], manual: string[]): (url: string) => boolean {
  const all = new Set([...synced, ...manual]);
  return (url) => all.has(problemKey(url) ?? url);
}

export function taskProgress(info: TaskInfo | undefined, isSolved: (url: string) => boolean): TaskProgress {
  const total = info?.urls.length ?? 0;
  const solved = info ? info.urls.filter(isSolved).length : 0;
  return { solved, total, done: total > 0 && solved === total };
}

// Короткая сводка по участнику: сколько заданий выполнено целиком.
export const doneCount = (progress: TaskProgress[]) => progress.filter((p) => p.done).length;
