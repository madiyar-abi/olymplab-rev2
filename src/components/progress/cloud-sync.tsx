"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { mergeProgress } from "@/lib/progress-merge";
import { useAuth } from "@/components/auth/auth-provider";
import * as store from "./store";
import { lecturesStore, parseLectures } from "./lecture-read";
import { bookmarksStore, MAX_BOOKMARKS, parseBookmarks } from "./bookmarks";
import { historyStore } from "@/components/practice/history-store";
import { mergeHistory, type HistoryItem } from "@/lib/practice";
import { parseJson } from "@/lib/local-store";

// После входа сливает прогресс устройства с облаком и дальше сохраняет каждое изменение.
// Без входа ничего не делает: прогресс остаётся в localStorage.
export function CloudSync() {
  const { viewer } = useAuth();
  const viewerId = viewer?.id ?? null;
  const handles = useSyncExternalStore(store.subscribe, store.getHandles, store.serverHandles);
  const manual = useSyncExternalStore(store.subscribe, store.getManual, store.serverManual);
  const lecturesRaw = lecturesStore.useValue();
  const bookmarksRaw = bookmarksStore.useValue();
  const historyRaw = historyStore.useValue();
  const [mergedId, setMergedId] = useState<string | null>(null); // для кого слияние уже сделано
  const currentId = useRef(viewerId);

  // 1) Слияние один раз на вход. Объект viewer меняется при обновлении токена, поэтому смотрим на id.
  useEffect(() => {
    currentId.current = viewerId;
    if (!viewerId) return;
    const sb = supabaseBrowser();
    (async () => {
      const { data, error } = await sb.from("user_progress").select("cf, at, manual, lectures_read, bookmarks, practice_history").maybeSingle();
      if (error || currentId.current !== viewerId) return;
      const merged = mergeProgress({ ...store.getHandles(), manual: store.getManual() }, data);
      store.setHandles({ cf: merged.cf, at: merged.at });
      store.setManual(merged.manual);
      const lectures = [...new Set([...parseLectures(lecturesStore.get()), ...(data?.lectures_read ?? [])])];
      lecturesStore.set(JSON.stringify(lectures));
      const bookmarks = [...new Set([...parseBookmarks(bookmarksStore.get()), ...(data?.bookmarks ?? [])])].slice(0, MAX_BOOKMARKS);
      bookmarksStore.set(JSON.stringify(bookmarks));
      const history = mergeHistory(
        parseJson<HistoryItem[]>(historyStore.get(), []),
        (data?.practice_history ?? []) as HistoryItem[],
      );
      historyStore.set(JSON.stringify(history));
      await sb
        .from("user_progress")
        .upsert({ user_id: viewerId, ...merged, lectures_read: lectures, bookmarks, practice_history: history, updated_at: new Date().toISOString() });
      if (currentId.current === viewerId) setMergedId(viewerId);
    })();
  }, [viewerId]);

  // При выходе очищаем прогресс устройства: он сохранён в облаке, а следующий вход
  // (возможно, другим аккаунтом) не должен унаследовать чужие отметки.
  useEffect(() => {
    if (viewerId || !mergedId) return;
    store.setHandles({ cf: "", at: "" });
    store.setManual([]);
    store.setSolvedCache(null);
    lecturesStore.set(null);
    bookmarksStore.set(null);
    historyStore.set(null);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- сброс после выхода, один раз
    setMergedId(null);
  }, [viewerId, mergedId]);

  // 2) Дальнейшие изменения — в облако с небольшой задержкой.
  useEffect(() => {
    if (!viewerId || mergedId !== viewerId) return;
    const t = setTimeout(() => {
      // Запрос supabase-js ленивый: выполняется только по then/await.
      supabaseBrowser()
        .from("user_progress")
        .upsert({
          user_id: viewerId,
          cf: handles.cf,
          at: handles.at,
          manual,
          lectures_read: parseLectures(lecturesRaw),
          bookmarks: parseBookmarks(bookmarksRaw),
          practice_history: parseJson<HistoryItem[]>(historyRaw, []),
          updated_at: new Date().toISOString(),
        })
        .then(() => {});
    }, 800);
    return () => clearTimeout(t);
  }, [viewerId, mergedId, handles, manual, lecturesRaw, bookmarksRaw, historyRaw]);

  return null;
}
