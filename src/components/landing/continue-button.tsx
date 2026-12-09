"use client";

import { useSyncExternalStore } from "react";
import { Link, useT } from "@/components/i18n";

// Вернувшийся пользователь (вошёл или уже вёл прогресс) идёт сразу в обзор, новый — в каталог.
function isReturning() {
  try {
    const h = JSON.parse(localStorage.getItem("olymplab:handles") ?? "null");
    const manual = JSON.parse(localStorage.getItem("olymplab:manual") ?? "[]");
    const session = Object.keys(localStorage).some((k) => k.startsWith("sb-") && k.endsWith("-auth-token"));
    return Boolean(h?.cf || h?.at || manual.length || session);
  } catch {
    return false;
  }
}

const subscribe = (cb: () => void) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};

export function ContinueButton() {
  const t = useT();
  const returning = useSyncExternalStore(subscribe, isReturning, () => false);
  return (
    <Link
      href={returning ? "/overview" : "/problems"}
      className="inline-flex h-8 items-center rounded-md bg-accent px-3.5 font-medium text-accent-fg transition-[opacity,transform] hover:opacity-90 active:scale-95"
    >
      {returning ? t("Продолжить") : t("Открыть каталог")}
    </Link>
  );
}
