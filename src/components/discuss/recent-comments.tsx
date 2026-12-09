"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, MessagesSquare } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { timeAgo } from "@/lib/data";
import { commentPreview } from "@/lib/comment-format";
import { Card } from "@/components/ui";
import { useAuth } from "@/components/auth/auth-provider";
import { Avatar } from "./avatar";
import { markRepliesSeen } from "./unread";

type Row = {
  id: number;
  body: string;
  created_at: string;
  author: { username: string; avatar_url: string | null } | null;
  problem: { id: string; title: string; platform: { name: string } } | null;
  post: { id: number; title: string } | null;
};

const fields =
  "id, body, created_at, author:profiles(username, avatar_url), problem:problems(id, title, platform:platforms!inner(name)), post:posts(id, title)";

// Лента обсуждений: все последние комментарии или, для вошедших, ответы на мои.
export function RecentComments() {
  const { viewer } = useAuth();
  const [tab, setTab] = useState<"all" | "replies">("all");
  const mode = viewer ? tab : "all";
  const viewerId = viewer?.id;
  const [state, setState] = useState<{ key: string; rows: Row[] | null; failed: boolean }>({
    key: "",
    rows: null,
    failed: false,
  });
  const key = `${mode}:${viewerId ?? ""}`;

  useEffect(() => {
    const sb = supabaseBrowser();
    (async () => {
      let q = sb.from("comments").select(fields);
      if (mode === "replies" && viewerId) {
        // Ответы на мои комментарии: сначала мои (последние 200), потом чужие ответы на них.
        const mine = await sb
          .from("comments")
          .select("id")
          .eq("user_id", viewerId)
          .is("parent_id", null)
          .order("created_at", { ascending: false })
          .limit(200);
        if (mine.error) return setState({ key, rows: null, failed: true });
        q = q.in("parent_id", mine.data.map((c) => c.id)).neq("user_id", viewerId);
      }
      const { data, error } = await q.order("created_at", { ascending: false }).limit(40);
      setState({ key, rows: error ? null : data, failed: Boolean(error) });
      if (mode === "replies" && !error) markRepliesSeen();
    })();
  }, [key, mode, viewerId]);

  const ready = state.key === key;
  return (
    <>
      {viewer && (
        <div role="tablist" aria-label="Какие комментарии показать" className="mb-4 inline-flex rounded-md border border-border p-0.5">
          {(
            [
              ["all", "Все"],
              ["replies", "Мне ответили"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`h-7 rounded px-3 text-sm transition-colors ${
                tab === id ? "bg-surface-hover text-fg" : "text-fg-muted hover:text-fg"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {!ready ? (
        <Loader2 className="size-4 animate-spin text-fg-subtle" />
      ) : state.failed ? (
        <p className="text-fg-muted">Не удалось загрузить обсуждения.</p>
      ) : mode === "replies" && state.rows!.length === 0 ? (
        <p className="text-fg-muted">Пока никто не ответил на ваши комментарии.</p>
      ) : (
        <List rows={state.rows!} />
      )}
    </>
  );
}

function List({ rows }: { rows: Row[] }) {
  if (rows.length === 0)
    return (
      <Card className="flex flex-col items-center gap-3 p-14 text-center">
        <MessagesSquare className="size-6 text-fg-subtle" strokeWidth={1.5} />
        <p className="font-medium">Пока тихо</p>
        <p className="max-w-sm text-fg-muted">
          Откройте любую задачу в <Link href="/problems" className="text-fg underline underline-offset-2">каталоге</Link> и
          начните обсуждение — вопрос, идея или подсказка.
        </p>
      </Card>
    );

  return (
    <Card className="overflow-hidden">
      <ul className="divide-y divide-border">
        {rows.map((r) => {
          const name = r.author?.username ?? "удалённый пользователь";
          return (
            <li key={r.id}>
              <Link
                href={r.problem ? `/problems/${r.problem.id}#discussion` : `/blog/${r.post?.id}#discussion`}
                className="flex gap-3 px-4 py-3.5 transition-colors hover:bg-surface-hover"
              >
                <Avatar name={name} url={r.author?.avatar_url ?? null} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 text-xs text-fg-subtle">
                    <span className="font-medium text-fg">{name}</span>
                    {r.problem ? "в задаче" : "в посте"}
                    <span className="text-fg">{r.problem?.title ?? r.post?.title}</span>
                    {r.problem && <span>· {r.problem.platform.name}</span>}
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
