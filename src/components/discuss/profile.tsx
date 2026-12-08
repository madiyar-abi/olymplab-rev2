"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { plural, timeAgo } from "@/lib/data";
import { commentPreview } from "@/lib/comment-format";
import { Card } from "@/components/ui";
import { Avatar } from "./avatar";

type Data = {
  username: string;
  avatar_url: string | null;
  created_at: string;
  comments: { id: number; body: string; created_at: string; problem: { id: string; title: string } }[];
};

export function Profile({ params }: { params: Promise<{ username: string }> }) {
  const username = decodeURIComponent(use(params).username);
  const [state, setState] = useState<{ for: string; data: Data | null; failed: boolean } | null>(null);

  useEffect(() => {
    supabaseBrowser()
      .from("profiles")
      .select("username, avatar_url, created_at, comments(id, body, created_at, problem:problems!inner(id, title))")
      .eq("username", username)
      .order("created_at", { referencedTable: "comments", ascending: false })
      .limit(50, { referencedTable: "comments" })
      .maybeSingle()
      .then(({ data, error }) => setState({ for: username, data: data as Data | null, failed: Boolean(error) }));
  }, [username]);

  if (!state || state.for !== username) return <Loader2 className="size-4 animate-spin text-fg-subtle" />;
  if (state.failed) return <p className="text-fg-muted">Не удалось загрузить профиль.</p>;
  if (!state.data)
    return (
      <div className="flex flex-col items-start gap-3">
        <h1 className="text-xl font-semibold tracking-tight">Нет такого пользователя</h1>
        <p className="text-fg-muted">Профиль появляется после первого входа на сайт через GitHub.</p>
        <Link href="/discuss" className="text-fg underline underline-offset-2">
          К обсуждениям
        </Link>
      </div>
    );

  const p = state.data;
  return (
    <div className="max-w-3xl">
      <div className="mb-8 flex items-center gap-4">
        <Avatar name={p.username} url={p.avatar_url} size={56} />
        <div>
          <h1 className="text-xl font-semibold tracking-tight">{p.username}</h1>
          <p className="mt-0.5 text-fg-muted">
            <a
              href={`https://github.com/${p.username}`}
              target="_blank"
              rel="noreferrer"
              className="text-fg underline-offset-2 hover:underline"
            >
              GitHub
            </a>
            , на сайте с {new Date(p.created_at).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
      </div>

      <h2 className="mb-3 font-medium">
        Комментарии
        {p.comments.length > 0 && (
          <span className="ml-2 text-fg-subtle">
            {p.comments.length === 50 ? "последние 50" : plural(p.comments.length, ["комментарий", "комментария", "комментариев"])}
          </span>
        )}
      </h2>
      {p.comments.length === 0 ? (
        <p className="text-fg-muted">Пока ничего не писал(а).</p>
      ) : (
        <Card className="overflow-hidden">
          <ul className="divide-y divide-border">
            {p.comments.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/problems/${c.problem.id}#discussion`}
                  className="block px-4 py-3.5 transition-colors hover:bg-surface-hover"
                >
                  <span className="flex items-baseline justify-between gap-3 text-xs">
                    <span className="truncate text-fg">{c.problem.title}</span>
                    <time dateTime={c.created_at} className="shrink-0 text-fg-subtle">
                      {timeAgo(c.created_at)}
                    </time>
                  </span>
                  <span className="mt-1 line-clamp-2 break-words text-fg-muted">{commentPreview(c.body)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
