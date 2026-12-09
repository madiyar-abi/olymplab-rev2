// Файл прогресса: перенос между браузерами без входа в аккаунт.
import { mergeProgress } from "./progress-merge";
import { mergeHistory, type HistoryItem } from "./practice";

export type ProgressSnapshot = {
  cf: string;
  at: string;
  manual: string[];
  bookmarks: string[];
  lecturesRead: string[];
  practiceHistory: HistoryItem[];
};

const HANDLE_RE = /^[A-Za-z0-9_.-]{1,24}$/;
const strings = (v: unknown, max: number) =>
  Array.isArray(v) ? v.filter((s): s is string => typeof s === "string" && s.length <= 300).slice(0, max) : [];
const handle = (v: unknown) => (typeof v === "string" && HANDLE_RE.test(v) ? v : "");
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

export function toProgressFile(s: ProgressSnapshot): string {
  return JSON.stringify({ app: "olymplab", version: 1, exportedAt: new Date().toISOString(), ...s }, null, 2);
}

export function parseProgressFile(text: string): ProgressSnapshot {
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(text);
  } catch {
    data = {};
  }
  if (!data || typeof data !== "object" || data.app !== "olymplab") throw new Error("Файл не похож на прогресс olymplab");
  const history = Array.isArray(data.practiceHistory) ? data.practiceHistory : [];
  return {
    cf: handle(data.cf),
    at: handle(data.at),
    manual: strings(data.manual, 5000),
    bookmarks: strings(data.bookmarks, 500),
    lecturesRead: strings(data.lecturesRead, 100),
    practiceHistory: mergeHistory(
      history.filter(
        (h): h is HistoryItem =>
          !!h && isNum(h.level) && isNum(h.startedAt) && isNum(h.solved) && isNum(h.total) && (h.tag === undefined || typeof h.tag === "string") &&
          (h.title === undefined || typeof h.title === "string"),
      ),
      [],
    ),
  };
}

// Ники текущего браузера важнее, пустые заполняются из файла; списки объединяются.
export function mergeProgressData(current: ProgressSnapshot, incoming: ProgressSnapshot): ProgressSnapshot {
  const base = mergeProgress(current, incoming);
  const union = (a: string[], b: string[], max: number) => [...new Set([...a, ...b])].slice(0, max);
  return {
    ...base,
    bookmarks: union(current.bookmarks, incoming.bookmarks, 500),
    lecturesRead: union(current.lecturesRead, incoming.lecturesRead, 100),
    practiceHistory: mergeHistory(current.practiceHistory, incoming.practiceHistory),
  };
}
