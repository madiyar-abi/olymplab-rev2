"use client";

// Значение в localStorage как внешнее хранилище React: обновляется во всех компонентах и вкладках.
// undefined — ещё не прочитано (серверный рендер), null — ключа нет.
import { useSyncExternalStore } from "react";

export function localStore(key: string) {
  const listeners = new Set<() => void>();
  const get = (): string | null => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };
  const subscribe = (l: () => void) => {
    listeners.add(l);
    const onStorage = (e: StorageEvent) => e.key === key && l();
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(l);
      window.removeEventListener("storage", onStorage);
    };
  };
  return {
    get,
    set(value: string | null) {
      try {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, value);
      } catch {}
      listeners.forEach((l) => l());
    },
    useValue: (): string | null | undefined => useSyncExternalStore(subscribe, get, () => undefined),
  };
}

export function parseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
