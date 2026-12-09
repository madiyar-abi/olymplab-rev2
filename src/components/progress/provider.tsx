"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { countSolvedInContest, problemKey } from "@/lib/solved";
import * as store from "./store";
import { daysFromHours, localOffset } from "@/lib/activity";

const STALE_MS = 10 * 60 * 1000;

type Progress = {
  handles: store.Handles;
  saveHandles: (h: store.Handles) => void;
  isSolved: (url: string) => boolean;
  isManual: (url: string) => boolean;
  solvedInContest: (contestId: string) => number; // id как в contests.ts: cf-2287, atcoder-abc487
  toggleManual: (url: string) => void;
  syncedCount: number;
  manualCount: number;
  loading: boolean;
  errors: { cf?: string; at?: string };
  refresh: () => void;
  hasAny: boolean;
  days: Record<string, number>; // активность по никам по местным дням; пусто, если ников нет
};

const Ctx = createContext<Progress | null>(null);

const keyOf = (url: string) => problemKey(url) ?? url;
const sameHandles = (a: store.Handles, b: store.Handles) => a.cf === b.cf && a.at === b.at;

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const handles = useSyncExternalStore(store.subscribe, store.getHandles, store.serverHandles);
  const manual = useSyncExternalStore(store.subscribe, store.getManual, store.serverManual);
  const solved = useSyncExternalStore(store.subscribe, store.getSolvedCache, store.serverSolved);
  const [loading, setLoading] = useState(false);

  const fetchSolved = useCallback(async (h: store.Handles) => {
    if (!h.cf && !h.at) {
      store.setSolvedCache(null);
      return;
    }
    setLoading(true);
    try {
      const qs = new URLSearchParams({ cf: h.cf, at: h.at });
      const res = await fetch(`/api/solved?${qs}`);
      const data = (await res.json()) as { keys: string[]; hours?: store.SolvedCache["hours"]; errors: store.SolvedCache["errors"] };
      store.setSolvedCache({ handles: h, keys: data.keys, hours: data.hours, errors: data.errors, fetchedAt: Date.now() });
    } catch {
      store.setSolvedCache({ handles: h, keys: [], errors: { cf: h.cf ? "Нет связи" : undefined, at: h.at ? "Нет связи" : undefined }, fetchedAt: Date.now() });
    } finally {
      setLoading(false);
    }
  }, []);

  // Подтягиваем решённые при первом открытии, если кэш устарел или ники сменились в другой вкладке.
  useEffect(() => {
    if (!handles.cf && !handles.at) return;
    if (solved && solved.hours && sameHandles(solved.handles, handles) && Date.now() - solved.fetchedAt < STALE_MS) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchSolved(handles);
  }, [handles, solved, fetchSolved]);

  const value = useMemo<Progress>(() => {
    const synced = new Set(solved && sameHandles(solved.handles, handles) ? solved.keys : []);
    const manualSet = new Set(manual);
    return {
      handles,
      saveHandles: (h) => {
        store.setHandles(h);
        void fetchSolved(h);
      },
      isSolved: (url) => synced.has(keyOf(url)) || manualSet.has(keyOf(url)),
      isManual: (url) => manualSet.has(keyOf(url)) && !synced.has(keyOf(url)),
      solvedInContest: (id) => countSolvedInContest(new Set([...synced, ...manualSet]), id),
      toggleManual: (url) => {
        const k = keyOf(url);
        store.setManual(manualSet.has(k) ? manual.filter((x) => x !== k) : [...manual, k]);
      },
      syncedCount: synced.size,
      manualCount: manualSet.size,
      loading,
      errors: solved?.errors ?? {},
      refresh: () => void fetchSolved(handles),
      hasAny: synced.size > 0 || manualSet.size > 0,
      days: solved?.hours && sameHandles(solved.handles, handles) ? daysFromHours(solved.hours, localOffset()) : {},
    };
  }, [handles, manual, solved, loading, fetchSolved]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useProgress() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useProgress вне ProgressProvider");
  return ctx;
}
