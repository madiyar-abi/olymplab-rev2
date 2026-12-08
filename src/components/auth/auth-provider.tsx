"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabaseBrowser } from "@/lib/supabase-browser";

export type Viewer = { id: string; username: string; avatarUrl: string | null };

type Auth = {
  viewer: Viewer | null;
  ready: boolean; // сессия уже прочитана
  signIn: () => void;
  signOut: () => void;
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

  useEffect(() => {
    const sb = supabaseBrowser();
    const { data } = sb.auth.onAuthStateChange((_event, session) => {
      setViewer(toViewer(session?.user));
      setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const value: Auth = {
    viewer,
    ready,
    signIn: () =>
      supabaseBrowser().auth.signInWithOAuth({ provider: "github", options: { redirectTo: window.location.href } }),
    signOut: () => supabaseBrowser().auth.signOut(),
  };
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth вне AuthProvider");
  return ctx;
}
