"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Link, useT } from "@/components/i18n";
import { MessageSquare } from "lucide-react";
import { getCount, requestCount, subscribeCounts } from "./comment-counts";

// Иконка-ссылка на страницу задачи с обсуждением; рядом — число комментариев, если они есть.
export function DiscussLink({ id, title }: { id: string; title: string }) {
  const t = useT();
  const n = useSyncExternalStore(subscribeCounts, () => getCount(id), () => 0);
  useEffect(() => requestCount(id), [id]);

  return (
    <Link
      href={`/problems/${id}`}
      aria-label={n ? t("Обсуждение: {0}, комментариев: {1}", title, n) : t("Обсуждение: {0}", title)}
      title={t("Страница задачи и обсуждение")}
      className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-md px-1.5 transition-colors hover:bg-surface-hover hover:text-fg ${
        n ? "text-fg-muted" : "text-fg-subtle"
      }`}
    >
      <MessageSquare className="size-3.5" />
      {n > 0 && <span className="font-mono text-[11px]">{n}</span>}
    </Link>
  );
}
