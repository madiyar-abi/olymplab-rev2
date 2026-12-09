"use client";

import { useSyncExternalStore } from "react";
import { useT } from "@/components/i18n";

const noop = () => () => {};

function format(iso: string, locale: string, timeZone?: string) {
  return new Date(iso).toLocaleString(locale, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  });
}

// Время раунда в часовом поясе читателя. На сервере и при гидрации — UTC,
// сразу после гидрации React перерисует в локальном поясе (без ошибки рассинхрона).
export function LocalTime({ iso }: { iso: string }) {
  const { locale } = useT();
  const text = useSyncExternalStore(
    noop,
    () => format(iso, locale),
    () => `${format(iso, locale, "UTC")} UTC`,
  );
  return <time dateTime={iso}>{text}</time>;
}
