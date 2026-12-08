import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { solvedKeysFromAtcoder, solvedKeysFromCodeforces } from "./solved";
import { acceptedHoursFromAtcoder, acceptedHoursFromCodeforces, mergeDays, type Hours } from "./activity";

export const HANDLE_RE = /^[A-Za-z0-9_.-]{1,24}$/;

// Результат, а не исключение: Next.js скрывает текст ошибок из кэшируемых функций в production.
export type SolvedResult = { keys: string[]; hours?: Hours; error?: string };

const message = (e: unknown) => (e instanceof Error && e.name !== "TimeoutError" ? e.message : "Площадка не ответила");

// Codeforces: все посылки пользователя одним запросом.
export async function getCodeforcesSolved(handle: string): Promise<SolvedResult> {
  "use cache";
  cacheLife("minutes");
  cacheTag("solved");
  try {
    const res = await fetch(`https://codeforces.com/api/user.status?handle=${encodeURIComponent(handle)}`, {
      signal: AbortSignal.timeout(15000),
    });
    const json = await res.json();
    return { keys: solvedKeysFromCodeforces(json), hours: acceptedHoursFromCodeforces(json) };
  } catch (e) {
    return { keys: [], error: message(e) };
  }
}

// AtCoder через AtCoder Problems: по 500 посылок за запрос, с паузой в секунду
// между запросами, как просит автор API. Не больше 20 страниц (10 000 посылок).
export async function getAtcoderSolved(handle: string): Promise<SolvedResult> {
  "use cache";
  cacheLife("minutes");
  cacheTag("solved");
  try {
    return await fetchAtcoder(handle);
  } catch (e) {
    return { keys: [], error: message(e) };
  }
}

async function fetchAtcoder(handle: string): Promise<SolvedResult> {
  const keys = new Set<string>();
  let hours: Hours = {};
  let from = 0;
  for (let page = 0; page < 20; page++) {
    if (page > 0) await new Promise((r) => setTimeout(r, 1100));
    const res = await fetch(
      `https://kenkoooo.com/atcoder/atcoder-api/v3/user/submissions?user=${encodeURIComponent(handle)}&from_second=${from}`,
      { headers: { "User-Agent": "olymplab" }, signal: AbortSignal.timeout(15000) },
    );
    if (!res.ok) throw new Error("AtCoder Problems недоступен");
    const batch = (await res.json()) as { epoch_second: number }[];
    solvedKeysFromAtcoder(batch).forEach((k) => keys.add(k));
    hours = mergeDays(hours, acceptedHoursFromAtcoder(batch));
    if (batch.length < 500) break;
    from = Math.max(...batch.map((s) => s.epoch_second)) + 1;
  }
  return { keys: [...keys], hours };
}

// Текущий рейтинг Codeforces (у unrated его нет). Для подбора задач под уровень.
export async function getCodeforcesRating(handle: string): Promise<{ rating?: number; error?: string }> {
  "use cache";
  cacheLife("hours");
  cacheTag("solved");
  try {
    const res = await fetch(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(handle)}`, {
      signal: AbortSignal.timeout(10000),
    });
    const data = (await res.json()) as { status: string; result?: { rating?: number }[] };
    if (data.status !== "OK") return { error: "Нет такого ника на Codeforces" };
    return { rating: data.result?.[0]?.rating };
  } catch (e) {
    return { error: message(e) };
  }
}
