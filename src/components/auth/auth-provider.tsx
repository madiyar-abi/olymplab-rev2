"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabaseBrowser } from "@/lib/supabase-browser";

export type Viewer = { id: string; username: string; avatarUrl: string | null };

export type Provider = "github" | "google";

type Auth = {
  viewer: Viewer | null;
  ready: boolean; // сессия уже прочитана
  canSignIn: boolean; // включён хотя бы один способ входа
  providers: Provider[]; // какие включены в Supabase
  signIn: (provider: Provider) => void;
  signOut: () => void;
  refreshViewer: () => void; // после смены ника
};

const AuthContext = createContext<Auth | null>(null);

function toViewer(u: User | null | undefined): Viewer | null {
  if (!u) return null;
  const m = u.user_metadata ?? {};
  return { id: u.id, username: m.user_name ?? m.name ?? "без имени", avatarUrl: m.avatar_url ?? null };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [viewer, setViewer] = useState<Viewer | null>(null);
  const [ready, setReady] = useState(false);
  // По умолчанию вход считаем включённым (так и есть в production): тогда серверная разметка
  // совпадает с клиентской. Проверка ниже выключит кнопки, если провайдер отключат.
  const [providers, setProviders] = useState<Provider[]>(["github"]);

  // Ник и аватар — из профиля на сайте (ник можно сменить), пока он грузится — из данных входа.
  const loadProfile = useCallback(async (id: string) => {
    const { data } = await supabaseBrowser().from("profiles").select("username, avatar_url").eq("id", id).maybeSingle();
    if (data) setViewer((v) => (v?.id === id ? { id, username: data.username, avatarUrl: data.avatar_url } : v));
  }, []);

  useEffect(() => {
    const sb = supabaseBrowser();
    const { data } = sb.auth.onAuthStateChange((_event, session) => {
      setViewer(toViewer(session?.user));
      setReady(true);
      // Вне колбэка: из onAuthStateChange нельзя ждать запросы Supabase.
      if (session) setTimeout(() => void loadProfile(session.user.id), 0);
      // Признак сессии для CSS (его же до отрисовки ставит скрипт в layout): прячет плашку входа без мелькания.
      document.documentElement.toggleAttribute("data-auth", Boolean(session));
    });
    // Кнопки входа показываем только для включённых провайдеров.
    fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY! },
    })
      .then((r) => r.json())
      .then((s) => setProviders((["github", "google"] as const).filter((p) => s?.external?.[p])))
      .catch(() => {});
    return () => data.subscription.unsubscribe();
  }, [loadProfile]);

  const value: Auth = {
    viewer,
    ready,
    canSignIn: providers.length > 0,
    providers,
    signIn: (provider) => supabaseBrowser().auth.signInWithOAuth({ provider, options: { redirectTo: window.location.href } }),
    signOut: () => supabaseBrowser().auth.signOut(),
    refreshViewer: () => viewer && void loadProfile(viewer.id),
  };
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth вне AuthProvider");
  return ctx;
}
