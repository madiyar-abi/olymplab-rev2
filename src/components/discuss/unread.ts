"use client";

// Новые уведомления (ответы, комментарии и лайки под моими постами) с прошлого открытия вкладки «Уведомления».
// Время визита хранится в localStorage, число уведомлений спрашиваем у базы.
import { useEffect, useState, useSyncExternalStore } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { useAuth } from "@/components/auth/auth-provider";
import { countNotices } from "./notices";

const KEY = "olymplab:replies-seen";
const listeners = new Set<() => void>();

function getSeen() {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

export function markRepliesSeen() {
  try {
    localStorage.setItem(KEY, new Date().toISOString());
  } catch {}
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useUnreadReplies(): number {
  const { viewer } = useAuth();
  const viewerId = viewer?.id;
  const seen = useSyncExternalStore(subscribe, getSeen, () => "");
  const [state, setState] = useState<{ key: string; n: number }>({ key: "", n: 0 });
  const key = `${viewerId ?? ""}|${seen}`;

  useEffect(() => {
    if (!viewerId) return;
    // Первый вход на этом устройстве: старые ответы не считаем новыми.
    if (!seen) return markRepliesSeen();
    let cancelled = false;
    const load = async () => {
      const n = await countNotices(supabaseBrowser(), viewerId, seen);
      if (!cancelled && n !== null) setState({ key, n });
    };
    load();
    window.addEventListener("focus", load);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", load);
    };
  }, [viewerId, seen, key]);

  return viewerId && state.key === key ? state.n : 0;
}
