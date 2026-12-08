"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

function format(iso: string, timeZone?: string) {
  return new Date(iso).toLocaleString("ru-RU", {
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
  const text = useSyncExternalStore(
    noop,
    () => format(iso),
    () => `${format(iso, "UTC")} UTC`,
  );
  return <time dateTime={iso}>{text}</time>;
}
