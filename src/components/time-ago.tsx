"use client";

import { useSyncExternalStore } from "react";
import { timeAgo } from "@/lib/data";
import { useT } from "@/components/i18n";

const date = (iso: string, locale: string) =>
  new Date(iso).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const noop = () => () => {};

// В закэшированной на сервере разметке — дата, в браузере — «5 минут назад» на момент просмотра.
export function TimeAgo({ iso, className }: { iso: string; className?: string }) {
  const { lang, locale } = useT();
  const text = useSyncExternalStore(noop, () => timeAgo(iso, Date.now(), lang), () => date(iso, locale));
  return (
    <time dateTime={iso} title={date(iso, locale)} className={className}>
      {text}
    </time>
  );
}
