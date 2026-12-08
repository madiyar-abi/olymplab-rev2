"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, MessagesSquare } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { timeAgo } from "@/lib/data";
import { commentPreview } from "@/lib/comment-format";
import { Card } from "@/components/ui";
import { Avatar } from "./avatar";

type Row = {
  id: number;
  body: string;
  created_at: string;
  author: { username: string; avatar_url: string | null } | null;
  problem: { id: string; title: string; platform: { name: string } };
};

// Лента последних комментариев по всем задачам.
export function RecentComments() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    supabaseBrowser()
      .from("comments")
      .select(
        "id, body, created_at, author:profiles(username, avatar_url), problem:problems!inner(id, title, platform:platforms!inner(name))",
      )
      .order("created_at", { ascending: false })
      .limit(40)
      .then(({ data, error }) => (error ? setFailed(true) : setRows(data)));
  }, []);

  if (failed) return <p className="text-fg-muted">Не удалось загрузить обсуждения.</p>;
  if (!rows) return <Loader2 className="size-4 animate-spin text-fg-subtle" />;
  if (rows.length === 0)
    return (
      <Card className="flex flex-col items-center gap-3 p-14 text-center">
        <MessagesSquare className="size-6 text-fg-subtle" strokeWidth={1.5} />
        <p className="font-medium">Пока тихо</p>
        <p className="max-w-sm text-fg-muted">
          Откройте любую задачу в <Link href="/problems" className="text-fg underline-offset-2 hover:underline">каталоге</Link> и
          начните обсуждение — вопрос, идея или подсказка.
        </p>
      </Card>
    );

  return (
    <Card className="overflow-hidden">
      <ul className="stagger divide-y divide-border">
        {rows.map((r) => {
          const name = r.author?.username ?? "удалённый пользователь";
          return (
            <li key={r.id}>
              <Link
                href={`/problems/${r.problem.id}#discussion`}
                className="flex gap-3 px-4 py-3.5 transition-colors hover:bg-surface-hover"
              >
                <Avatar name={name} url={r.author?.avatar_url ?? null} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 text-xs text-fg-subtle">
                    <span className="font-medium text-fg">{name}</span>в задаче
                    <span className="text-fg">{r.problem.title}</span>
                    <span>· {r.problem.platform.name}</span>
                    <time dateTime={r.created_at} className="ml-auto">
                      {timeAgo(r.created_at)}
                    </time>
                  </div>
                  <p className="mt-1 line-clamp-2 break-words text-fg-muted">{commentPreview(r.body)}</p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
