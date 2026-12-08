// Прогресс без аккаунта: ники, ручные отметки и последний ответ /api/solved — в localStorage.
// Обёртка над localStorage как внешнее хранилище для useSyncExternalStore (вкладки синхронизируются).

export type Handles = { cf: string; at: string };
export type SolvedCache = {
  handles: Handles;
  keys: string[];
  hours?: Record<string, number>; // принятые посылки по часам UTC (YYYY-MM-DDTHH)
  errors: { cf?: string; at?: string };
  fetchedAt: number;
};

const KEYS = { handles: "olymplab:handles", manual: "olymplab:manual", solved: "olymplab:solved" } as const;

const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string | null; value: unknown }>();

function read<T>(key: string, fallback: T): T {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
  } catch {}
  const hit = cache.get(key);
  // Возвращаем тот же объект, пока строка не изменилась, иначе useSyncExternalStore зациклится.
  if (hit && hit.raw === raw) return hit.value as T;
  let value: T = fallback;
  try {
    if (raw) value = JSON.parse(raw) as T;
  } catch {}
  cache.set(key, { raw, value });
  return value;
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
  listeners.forEach((l) => l());
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => e.key?.startsWith("olymplab:") && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const emptyHandles: Handles = { cf: "", at: "" };
const emptyList: string[] = [];

export const getHandles = () => read<Handles>(KEYS.handles, emptyHandles);
export const getManual = () => read<string[]>(KEYS.manual, emptyList);
export const getSolvedCache = () => read<SolvedCache | null>(KEYS.solved, null);
export const serverHandles = () => emptyHandles;
export const serverManual = () => emptyList;
export const serverSolved = () => null;

export const setHandles = (h: Handles) => write(KEYS.handles, h);
export const setManual = (keys: string[]) => write(KEYS.manual, keys);
export const setSolvedCache = (c: SolvedCache | null) => write(KEYS.solved, c);
