"use client";

import { useUnreadReplies } from "./unread";
import { useT } from "@/components/i18n";

// Метка на иконке «Обсуждения»: сколько новых уведомлений.
export function UnreadBadge() {
  const t = useT();
  const n = useUnreadReplies();
  if (!n) return null;
  return (
    <span className="absolute -right-1.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 font-mono text-[10px] leading-none text-accent-fg">
      <span className="sr-only">{t("Новых уведомлений:")} </span>
      {n > 9 ? "9+" : n}
    </span>
  );
}
