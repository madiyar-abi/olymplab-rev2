"use client";

import { useEffect, useState } from "react";
import { Link, useT } from "@/components/i18n";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { timeAgo } from "@/lib/data";
import { commentPreview } from "@/lib/comment-format";
import { pickLang } from "@/lib/i18n-data";

type Row = {
  id: number;
  body: string;
  created_at: string;
  problem: { id: string; title: string; title_en: string } | null;
  post: { id: number; title: string } | null;
};

// Компактный блок для обзора: последние комментарии. Пока обсуждений нет — не показываем.
export function DiscussingNow() {
  const t = useT();
  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    supabaseBrowser()
      .from("comments")
      .select("id, body, created_at, problem:problems(id, title, title_en), post:posts(id, title)")
      .order("created_at", { ascending: false })
      .limit(5)
      .then(({ data }) => data && setRows(data));
  }, []);

  if (rows.length === 0) return null;
  return (
    <div className="page-enter mt-8">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-medium">{t("Обсуждают сейчас")}</h2>
        <Link href="/discuss" className="text-fg-muted hover:text-fg">
          {t("Все")}
        </Link>
      </div>
      <ul className="divide-y divide-border border-y border-border">
        {rows.map((r) => (
          <li key={r.id}>
            <Link href={r.problem ? `/problems/${r.problem.id}#discussion` : `/blog/${r.post?.id}#discussion`} className="group block py-3">
              <span className="flex items-baseline justify-between gap-3">
                <span className="truncate text-fg group-hover:underline">{r.problem ? pickLang(t.lang, r.problem.title, r.problem.title_en) : r.post?.title}</span>
                <time dateTime={r.created_at} className="shrink-0 text-xs text-fg-subtle">
                  {timeAgo(r.created_at, undefined, t.lang)}
                </time>
              </span>
              <span className="mt-0.5 line-clamp-1 text-xs text-fg-muted">{commentPreview(r.body)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
