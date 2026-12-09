"use client";

import { useEffect, useState } from "react";
import { Link, useT } from "@/components/i18n";
import { Heart, Loader2, MessagesSquare } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { timeAgo } from "@/lib/data";
import { pickLang } from "@/lib/i18n-data";
import { commentPreview } from "@/lib/comment-format";
import { Card } from "@/components/ui";
import { useAuth } from "@/components/auth/auth-provider";
import { Avatar } from "./avatar";
import { markRepliesSeen } from "./unread";
import { commentFilter, noticeTargets } from "./notices";

type Row = {
  id: number;
  body: string;
  created_at: string;
  author: { username: string; avatar_url: string | null } | null;
  problem: { id: string; title: string; title_en: string; platform: { name: string; name_en: string } } | null;
  post: { id: number; title: string } | null;
};
type Like = { post_id: number; user_id: string; created_at: string; author: Row["author"]; post: { id: number; title: string } | null };
type Item = Row | Like;

const fields =
  "id, body, created_at, author:profiles(username, avatar_url), problem:problems(id, title, title_en, platform:platforms!inner(name, name_en)), post:posts(id, title)";

// Лента обсуждений: все последние комментарии или, для вошедших, уведомления: ответы на мои комментарии,
// комментарии и лайки под моими постами.
export function RecentComments() {
  const tr = useT();
  const { viewer } = useAuth();
  const [tab, setTab] = useState<"all" | "replies">("all");
  const mode = viewer ? tab : "all";
  const viewerId = viewer?.id;
  const [state, setState] = useState<{ key: string; rows: Item[] | null; failed: boolean }>({
    key: "",
    rows: null,
    failed: false,
  });
  const key = `${mode}:${viewerId ?? ""}`;

  useEffect(() => {
    const sb = supabaseBrowser();
    (async () => {
      if (mode === "replies" && viewerId) {
        const t = await noticeTargets(sb, viewerId);
        if (!t) return setState({ key, rows: null, failed: true });
        const filter = commentFilter(t);
        const [comments, likes] = await Promise.all([
          filter
            ? sb.from("comments").select(fields).or(filter).neq("user_id", viewerId).order("created_at", { ascending: false }).limit(40)
            : { data: [], error: null },
          t.posts.length
            ? sb
                .from("post_likes")
                .select("post_id, user_id, created_at, author:profiles(username, avatar_url), post:posts(id, title)")
                .in("post_id", t.posts)
                .neq("user_id", viewerId)
                .order("created_at", { ascending: false })
                .limit(40)
            : { data: [], error: null },
        ]);
        const failed = Boolean(comments.error || likes.error);
        const rows = failed ? null : [...comments.data!, ...likes.data!].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 40);
        setState({ key, rows, failed });
        if (!failed) markRepliesSeen();
        return;
      }
      const { data, error } = await sb.from("comments").select(fields).order("created_at", { ascending: false }).limit(40);
      setState({ key, rows: error ? null : data, failed: Boolean(error) });
    })();
  }, [key, mode, viewerId]);

  const ready = state.key === key;
  return (
    <>
      {viewer && (
        <div role="tablist" aria-label={tr("Какие комментарии показать")} className="mb-4 inline-flex rounded-md border border-border p-0.5">
          {(
            [
              ["all", tr("Все")],
              ["replies", tr("Уведомления")],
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
        <p className="text-fg-muted">{tr("Не удалось загрузить обсуждения.")}</p>
      ) : mode === "replies" && state.rows!.length === 0 ? (
        <p className="text-fg-muted">{tr("Здесь появятся ответы на ваши комментарии, а также комментарии и лайки под вашими постами.")}</p>
      ) : (
        <List rows={state.rows!} />
      )}
    </>
  );
}

function List({ rows }: { rows: Item[] }) {
  const tr = useT();
  if (rows.length === 0)
    return (
      <Card className="flex flex-col items-center gap-3 p-14 text-center">
        <MessagesSquare className="size-6 text-fg-subtle" strokeWidth={1.5} />
        <p className="font-medium">{tr("Пока тихо")}</p>
        <p className="max-w-sm text-fg-muted">
          {tr("Откройте любую задачу в")} <Link href="/problems" className="text-fg underline underline-offset-2">{tr("каталоге")}</Link> {tr("и начните обсуждение — вопрос, идея или подсказка.")}
        </p>
      </Card>
    );

  return (
    <Card className="overflow-hidden">
      <ul className="divide-y divide-border">
        {rows.map((r) => {
          const name = r.author?.username ?? tr("удалённый пользователь");
          if ("post_id" in r && "user_id" in r) return <LikeRow key={`like-${r.post_id}-${r.user_id}`} like={r} name={name} />;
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
                    {r.problem ? tr("в задаче") : tr("в посте")}
                    <span className="text-fg">{r.problem ? pickLang(tr.lang, r.problem.title, r.problem.title_en) : r.post?.title}</span>
                    {r.problem && <span>· {pickLang(tr.lang, r.problem.platform.name, r.problem.platform.name_en)}</span>}
                    <time dateTime={r.created_at} className="ml-auto">
                      {timeAgo(r.created_at, undefined, tr.lang)}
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

function LikeRow({ like, name }: { like: Like; name: string }) {
  const tr = useT();
  return (
    <li>
      <Link href={`/blog/${like.post_id}`} className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-surface-hover">
        <Avatar name={name} url={like.author?.avatar_url ?? null} />
        <p className="min-w-0 flex-1 text-xs text-fg-subtle">
          <span className="font-medium text-fg">{name}</span> <Heart className="mx-0.5 inline size-3 fill-rose-500 text-rose-500" /> {tr("оценил(а) ваш пост")} <span className="text-fg">{like.post?.title}</span>
        </p>
        <time dateTime={like.created_at} className="shrink-0 text-xs text-fg-subtle">
          {timeAgo(like.created_at, undefined, tr.lang)}
        </time>
      </Link>
    </li>
  );
}
