// Решённые задачи по никам: общий «ключ задачи» для ссылок каталога и ответов API площадок.
import { normalizeProblemUrl } from "./catalog";

export function problemKey(url: string): string | null {
  const u = normalizeProblemUrl(url);
  let m = /^https:\/\/codeforces\.com\/problemset\/problem\/(\d+)\/(\w+)$/.exec(u);
  if (m) return `cf:${m[1]}/${m[2]}`;
  // AtCoder: одна задача может быть в нескольких контестах (abs/arc089_a) — ключ по id задачи.
  m = /^https:\/\/atcoder\.jp\/contests\/[^/]+\/tasks\/([^/]+)$/.exec(u);
  if (m) return `at:${m[1]}`;
  m = /^https:\/\/cses\.fi\/problemset\/task\/(\d+)$/.exec(u);
  if (m) return `cses:${m[1]}`;
  return null;
}

type CfSubmission = { verdict?: string; problem?: { contestId?: number; index?: string } };

export function solvedKeysFromCodeforces(json: unknown): string[] {
  const data = json as { status?: string; comment?: string; result?: CfSubmission[] } | null;
  if (data?.status === "FAILED") {
    throw new Error(/not found/i.test(data.comment ?? "") ? "Ник не найден на Codeforces" : "Codeforces вернул ошибку");
  }
  if (!Array.isArray(data?.result)) throw new Error("Codeforces недоступен");
  const keys = new Set<string>();
  for (const s of data.result) {
    if (s.verdict === "OK" && s.problem?.contestId && s.problem.index) {
      keys.add(`cf:${s.problem.contestId}/${s.problem.index}`);
    }
  }
  return [...keys];
}

type AtSubmission = { problem_id?: string; result?: string };

export function solvedKeysFromAtcoder(json: unknown): string[] {
  if (!Array.isArray(json)) return [];
  const keys = new Set<string>();
  for (const s of json as AtSubmission[]) {
    if (s.result === "AC" && s.problem_id) keys.add(`at:${s.problem_id}`);
  }
  return [...keys];
}

// Сколько задач раунда решено: id раунда как в contests.ts (cf-2287, atcoder-abc487).
// У AtCoder id задачи — «<контест>_<буква>», дефисы в id контеста заменяются на «_».
export function countSolvedInContest(keys: Iterable<string>, contestId: string): number {
  const m = /^(cf|atcoder)-(.+)$/.exec(contestId);
  if (!m) return 0;
  const prefix = m[1] === "cf" ? `cf:${m[2]}/` : `at:${m[2].replace(/-/g, "_")}_`;
  let n = 0;
  for (const k of keys) if (k.startsWith(prefix)) n++;
  return n;
}
