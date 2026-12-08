"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { plural, timeAgo } from "@/lib/data";
import { useAuth } from "@/components/auth/auth-provider";
import { SignInButton } from "@/components/auth/user-menu";
import { Avatar } from "./avatar";

const MAX = 2000;
const select = "id, body, created_at, user_id, author:profiles(username, avatar_url)";

type Comment = {
  id: number;
  body: string;
  created_at: string;
  user_id: string;
  author: { username: string; avatar_url: string | null } | null;
};

// Комментарии читаются и пишутся прямо из браузера: права проверяет RLS в базе.
export function Comments({ problemId }: { problemId: string }) {
  const { viewer, ready, canSignIn } = useAuth();
  const [comments, setComments] = useState<Comment[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [confirmId, setConfirmId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    supabaseBrowser()
      .from("comments")
      .select(select)
      .eq("problem_id", problemId)
      .order("created_at")
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) setLoadError(true);
        else setComments(data);
      });
    return () => {
      cancelled = true;
    };
  }, [problemId]);

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    setSendError("");
    const { data, error } = await supabaseBrowser()
      .from("comments")
      .insert({ problem_id: problemId, body })
      .select(select)
      .single();
    setSending(false);
    if (error)
      return setSendError(
        error.message.includes("rate_limited")
          ? "Слишком часто — подождите несколько минут."
          : "Не удалось отправить. Попробуйте ещё раз.",
      );
    setComments((c) => [...(c ?? []), data]);
    setText("");
  }

  async function remove(id: number) {
    const { error } = await supabaseBrowser().from("comments").delete().eq("id", id);
    setConfirmId(null);
    if (!error) setComments((c) => c?.filter((x) => x.id !== id) ?? null);
  }

  return (
    <section className="mt-12" aria-labelledby="discussion">
      <h2 id="discussion" className="mb-4 font-medium">
        Обсуждение
        {comments && comments.length > 0 && (
          <span className="ml-2 text-fg-subtle">
            {plural(comments.length, ["комментарий", "комментария", "комментариев"])}
          </span>
        )}
      </h2>

      {loadError && <p className="text-fg-muted">Не удалось загрузить комментарии.</p>}
      {!comments && !loadError && <Loader2 className="size-4 animate-spin text-fg-subtle" />}
      {comments?.length === 0 && (
        <p className="text-fg-muted">Пока никто не писал. Поделитесь идеей решения или спросите, где застряли.</p>
      )}

      {comments && comments.length > 0 && (
        <ul className="flex flex-col gap-5">
          {comments.map((c) => {
            const name = c.author?.username ?? "удалённый пользователь";
            return (
              <li key={c.id} className="page-enter flex gap-3">
                <Avatar name={name} url={c.author?.avatar_url ?? null} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 text-xs">
                    <span className="font-medium text-fg">{name}</span>
                    <time
                      dateTime={c.created_at}
                      title={new Date(c.created_at).toLocaleString("ru-RU")}
                      className="text-fg-subtle"
                    >
                      {timeAgo(c.created_at)}
                    </time>
                    {viewer?.id === c.user_id &&
                      (confirmId === c.id ? (
                        <span className="ml-auto flex gap-2">
                          <button type="button" onClick={() => remove(c.id)} className="text-rose-500 hover:underline">
                            Удалить
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmId(null)}
                            className="text-fg-subtle hover:text-fg"
                          >
                            Отмена
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmId(c.id)}
                          className="ml-auto text-fg-subtle transition-colors hover:text-fg"
                        >
                          Удалить
                        </button>
                      ))}
                  </div>
                  <p className="mt-1 whitespace-pre-wrap break-words text-fg">{c.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-8">
        {ready && !viewer && (
          <div className="flex flex-col items-start gap-3 rounded-lg border border-border bg-bg-alt p-4 sm:flex-row sm:items-center">
            <p className="flex-1 text-fg-muted">
              {canSignIn
                ? "Войдите через GitHub, чтобы написать комментарий."
                : "Писать комментарии можно будет совсем скоро — подключаем вход через GitHub."}
            </p>
            {canSignIn && <SignInButton />}
          </div>
        )}
        {viewer && (
          <form onSubmit={send} className="flex gap-3">
            <Avatar name={viewer.username} url={viewer.avatarUrl} />
            <div className="flex-1">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value.slice(0, MAX))}
                onKeyDown={(e) => (e.metaKey || e.ctrlKey) && e.key === "Enter" && send()}
                rows={3}
                placeholder="Идея, вопрос или подсказка (без полного решения)…"
                aria-label="Текст комментария"
                className="w-full resize-y rounded-md border border-border bg-transparent px-3 py-2 text-fg outline-none transition-colors placeholder:text-fg-subtle hover:border-border-strong focus:border-accent"
              />
              <div className="mt-2 flex items-center gap-3">
                {sendError && <span className="text-xs text-rose-500">{sendError}</span>}
                <span className="ml-auto font-mono text-[11px] text-fg-subtle">
                  {text.length > MAX - 200 && `${text.length}/${MAX}`}
                </span>
                <button
                  type="submit"
                  disabled={!text.trim() || sending || !comments}
                  className="h-8 rounded-md bg-accent px-3.5 font-medium text-accent-fg transition-[opacity,transform] hover:opacity-90 active:scale-95 disabled:opacity-50"
                >
                  {sending ? "Отправляем…" : "Отправить"}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
