"use client";

import { useSyncExternalStore } from "react";
import { timeAgo } from "@/lib/data";

const date = (iso: string) =>
  new Date(iso).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const noop = () => () => {};

// В закэшированной на сервере разметке — дата, в браузере — «5 минут назад» на момент просмотра.
export function TimeAgo({ iso, className }: { iso: string; className?: string }) {
  const text = useSyncExternalStore(noop, () => timeAgo(iso), () => date(iso));
  return (
    <time dateTime={iso} title={date(iso)} className={className}>
      {text}
    </time>
  );
}
