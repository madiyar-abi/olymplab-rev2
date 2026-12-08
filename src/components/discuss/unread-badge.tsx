"use client";

import { useUnreadReplies } from "./unread";

// Метка на иконке «Обсуждения»: сколько новых ответов на мои комментарии.
export function UnreadBadge() {
  const n = useUnreadReplies();
  if (!n) return null;
  return (
    <span className="absolute -right-1.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 font-mono text-[10px] leading-none text-accent-fg">
      <span className="sr-only">Новых ответов: </span>
      {n > 9 ? "9+" : n}
    </span>
  );
}
