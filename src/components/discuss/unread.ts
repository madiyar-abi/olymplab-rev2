"use client";

// Новые ответы на мои комментарии с прошлого открытия вкладки «Мне ответили».
// Время визита хранится в localStorage, число ответов спрашиваем у базы.
import { useEffect, useState, useSyncExternalStore } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { useAuth } from "@/components/auth/auth-provider";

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
      const sb = supabaseBrowser();
      const mine = await sb.from("comments").select("id").eq("user_id", viewerId).is("parent_id", null).limit(200);
      if (cancelled || mine.error || mine.data.length === 0) return;
      const { count } = await sb
        .from("comments")
        .select("id", { count: "exact", head: true })
        .in("parent_id", mine.data.map((c) => c.id))
        .neq("user_id", viewerId)
        .gt("created_at", seen);
      if (!cancelled) setState({ key, n: count ?? 0 });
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
