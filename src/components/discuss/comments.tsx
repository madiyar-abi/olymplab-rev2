"use client";

import { useEffect, useState } from "react";
import { Link, useT } from "@/components/i18n";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { timeAgo } from "@/lib/data";
import { useAuth, type Viewer } from "@/components/auth/auth-provider";
import { SignInButton } from "@/components/auth/user-menu";
import { ReportForm } from "./report-form";
import { Avatar } from "./avatar";
import { CommentBody } from "./comment-body";

const MAX = 2000;
const select = "id, body, created_at, edited_at, user_id, parent_id, author:profiles(username, avatar_url)";

type Comment = {
  id: number;
  body: string;
  created_at: string;
  edited_at: string | null;
  user_id: string;
  parent_id: number | null;
  author: { username: string; avatar_url: string | null } | null;
};

// Под чем комментарий: под задачей или под постом блога.
export type CommentTarget = { problem_id: string } | { post_id: number };

const errorText = (message: string) =>
  message.includes("banned")
    ? "Ваш аккаунт заблокирован модератором."
    : message.includes("rate_limited")
      ? "Слишком часто — подождите несколько минут."
      : "Не удалось отправить. Попробуйте ещё раз.";

function CommentForm({
  viewer,
  target,
  parentId = null,
  disabled,
  onSent,
  onCancel,
}: {
  viewer: Viewer;
  target: CommentTarget;
  parentId?: number | null;
  disabled?: boolean;
  onSent: (c: Comment) => void;
  onCancel?: () => void;
}) {
  const t = useT();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    const body = text.trim();
    if (!body || sending || disabled) return;
    setSending(true);
    setError("");
    const { data, error } = await supabaseBrowser()
      .from("comments")
      .insert({ ...target, body, parent_id: parentId })
      .select(select)
      .single();
    setSending(false);
    if (error) return setError(t(errorText(error.message)));
    onSent(data);
    setText("");
  }

  return (
    <form onSubmit={send} className="flex gap-3">
      <Avatar name={viewer.username} url={viewer.avatarUrl} size={parentId ? 24 : 28} />
      <div className="flex-1">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX))}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") send();
            if (e.key === "Escape" && onCancel) onCancel();
          }}
          rows={parentId ? 2 : 3}
          autoFocus={Boolean(parentId)}
          placeholder={
            parentId ? t("Ответ…") : "problem_id" in target ? t("Идея, вопрос или подсказка (без полного решения)…") : t("Комментарий…")
          }
          aria-label={parentId ? t("Текст ответа") : t("Текст комментария")}
          className="w-full resize-y rounded-md border border-border bg-transparent px-3 py-2 text-fg outline-none transition-colors placeholder:text-fg-subtle hover:border-border-strong focus:border-accent"
        />
        <div className="mt-2 flex flex-wrap items-center gap-3">
          {error ? (
            <span className="text-xs text-rose-500">{error}</span>
          ) : (
            <span className="font-mono text-[11px] text-fg-subtle">{t("```код``` · `код` · ||спойлер||")}</span>
          )}
          <span className="ml-auto font-mono text-[11px] text-fg-subtle">
            {text.length > MAX - 200 && `${text.length}/${MAX}`}
          </span>
          {onCancel && (
            <button type="button" onClick={onCancel} className="h-8 px-2 text-fg-muted hover:text-fg">
              {t("Отмена")}
            </button>
          )}
          <button
            type="submit"
            disabled={!text.trim() || sending || disabled}
            className="h-8 rounded-md bg-accent px-3.5 font-medium text-accent-fg transition-[opacity,transform] hover:opacity-90 active:scale-95 disabled:opacity-50"
          >
            {sending ? t("Отправляем…") : parentId ? t("Ответить") : t("Отправить")}
          </button>
        </div>
      </div>
    </form>
  );
}

function EditForm({ c, onSaved, onCancel }: { c: Comment; onSaved: (c: Comment) => void; onCancel: () => void }) {
  const t = useT();
  const [text, setText] = useState(c.body);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save(e?: React.FormEvent) {
    e?.preventDefault();
    const body = text.trim();
    if (!body || saving) return;
    if (body === c.body) return onCancel();
    setSaving(true);
    const { data, error } = await supabaseBrowser().from("comments").update({ body }).eq("id", c.id).select(select).single();
    setSaving(false);
    if (error) return setError(error.message.includes("banned") ? t("Ваш аккаунт заблокирован модератором.") : t("Не удалось сохранить. Попробуйте ещё раз."));
    onSaved(data);
  }

  return (
    <form onSubmit={save} className="mt-1">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value.slice(0, MAX))}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === "Enter") save();
          if (e.key === "Escape") onCancel();
        }}
        rows={3}
        autoFocus
        aria-label={t("Текст комментария")}
        className="w-full resize-y rounded-md border border-border bg-transparent px-3 py-2 text-fg outline-none transition-colors hover:border-border-strong focus:border-accent"
      />
      <div className="mt-2 flex items-center justify-end gap-3">
        {error && <span className="mr-auto text-xs text-rose-500">{error}</span>}
        <button type="button" onClick={onCancel} className="h-8 px-2 text-fg-muted hover:text-fg">
          {t("Отмена")}
        </button>
        <button
          type="submit"
          disabled={!text.trim() || saving}
          className="h-8 rounded-md bg-accent px-3.5 font-medium text-accent-fg transition-[opacity,transform] hover:opacity-90 active:scale-95 disabled:opacity-50"
        >
          {saving ? t("Сохраняем…") : t("Сохранить")}
        </button>
      </div>
    </form>
  );
}

function CommentItem({
  c,
  canDelete,
  canEdit,
  canReport,
  onDelete,
  onEdited,
  onReply,
}: {
  c: Comment;
  canDelete: boolean;
  canEdit: boolean;
  canReport: boolean;
  onDelete: (id: number) => void;
  onEdited: (c: Comment) => void;
  onReply?: () => void;
}) {
  const t = useT();
  const [confirm, setConfirm] = useState(false);
  const [editing, setEditing] = useState(false);
  const [reporting, setReporting] = useState(false);
  const name = c.author?.username ?? t("удалённый пользователь");
  const small = c.parent_id !== null;
  return (
    <div className="page-enter flex gap-3">
      <Avatar name={name} url={c.author?.avatar_url ?? null} size={small ? 24 : 28} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2 text-xs">
          {c.author ? (
            <Link href={`/u/${c.author.username}`} className="font-medium text-fg hover:underline">
              {name}
            </Link>
          ) : (
            <span className="font-medium text-fg">{name}</span>
          )}
          <time dateTime={c.created_at} title={new Date(c.created_at).toLocaleString(t.locale)} className="text-fg-subtle">
            {timeAgo(c.created_at, undefined, t.lang)}
          </time>
          {c.edited_at && (
            <span className="text-fg-subtle" title={new Date(c.edited_at).toLocaleString(t.locale)}>
              {t("изменено")}
            </span>
          )}
          <span className="ml-auto flex gap-3">
            {onReply && !confirm && !editing && (
              <button type="button" onClick={onReply} className="text-fg-subtle transition-colors hover:text-fg">
                {t("Ответить")}
              </button>
            )}
            {canEdit && !confirm && !editing && (
              <button type="button" onClick={() => setEditing(true)} className="text-fg-subtle transition-colors hover:text-fg">
                {t("Изменить")}
              </button>
            )}
            {canReport && !reporting && (
              <button type="button" onClick={() => setReporting(true)} className="text-fg-subtle transition-colors hover:text-fg">
                {t("Пожаловаться")}
              </button>
            )}
            {canDelete &&
              !editing &&
              (confirm ? (
                <>
                  <button type="button" onClick={() => onDelete(c.id)} className="text-rose-500 hover:underline">
                    {small ? t("Удалить") : t("Удалить с ответами")}
                  </button>
                  <button type="button" onClick={() => setConfirm(false)} className="text-fg-subtle hover:text-fg">
                    {t("Отмена")}
                  </button>
                </>
              ) : (
                <button type="button" onClick={() => setConfirm(true)} className="text-fg-subtle transition-colors hover:text-fg">
                  {t("Удалить")}
                </button>
              ))}
          </span>
        </div>
        {editing ? (
          <EditForm
            c={c}
            onSaved={(next) => {
              onEdited(next);
              setEditing(false);
            }}
            onCancel={() => setEditing(false)}
          />
        ) : (
          <CommentBody body={c.body} className="mt-1 text-fg" />
        )}
        {reporting && <ReportForm target={{ comment_id: c.id }} onClose={() => setReporting(false)} />}
      </div>
    </div>
  );
}

// Комментарии читаются и пишутся прямо из браузера: права проверяет RLS в базе.
export function Comments({ target }: { target: CommentTarget }) {
  const t = useT();
  const key = "problem_id" in target ? `p:${target.problem_id}` : `b:${target.post_id}`;
  const { viewer, canSignIn } = useAuth();
  const [comments, setComments] = useState<Comment[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let cancelled = false;
    supabaseBrowser()
      .from("comments")
      .select(select)
      .match(target)
      .order("created_at")
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) setLoadError(true);
        else setComments(data);
      });
    return () => {
      cancelled = true;
    };
    // target — новый объект на каждый рендер; меняется только вместе с key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // Админ видит «Удалить» у всех комментариев; право всё равно проверяет база.
  useEffect(() => {
    if (!viewer) return;
    supabaseBrowser()
      .rpc("is_admin")
      .then(({ data }) => setIsAdmin(Boolean(data)));
  }, [viewer]);

  async function remove(id: number) {
    const { error } = await supabaseBrowser().from("comments").delete().eq("id", id);
    if (!error) setComments((cs) => cs?.filter((x) => x.id !== id && x.parent_id !== id) ?? null);
  }

  const add = (c: Comment) => setComments((cs) => [...(cs ?? []), c]);
  const replace = (c: Comment) => setComments((cs) => cs?.map((x) => (x.id === c.id ? c : x)) ?? null);
  const top = comments?.filter((c) => c.parent_id === null) ?? [];
  const canDelete = (c: Comment) => Boolean(viewer && (viewer.id === c.user_id || isAdmin));

  return (
    <section className="mt-12" aria-labelledby="discussion">
      <h2 id="discussion" className="mb-4 font-medium">
        {t("Обсуждение")}
        {comments && comments.length > 0 && (
          <span className="ml-2 text-fg-subtle">
            {t.plural(comments.length, ["комментарий", "комментария", "комментариев"])}
          </span>
        )}
      </h2>

      {loadError && <p className="text-fg-muted">{t("Не удалось загрузить комментарии.")}</p>}
      {/* Короткие фразы: появляются после загрузки и не должны становиться самым большим элементом (LCP). */}
      {!loadError && (!comments || comments.length === 0) && (
        <p className={comments ? "text-fg-muted" : "text-fg-subtle"}>
          {comments ? t("Пока никто не писал.") : t("Загружаем обсуждение…")}
        </p>
      )}

      {top.length > 0 && (
        <ul className="flex flex-col gap-6">
          {top.map((c) => {
            const replies = comments!.filter((r) => r.parent_id === c.id);
            return (
              <li key={c.id}>
                <CommentItem
                  c={c}
                  canDelete={canDelete(c)}
                  canEdit={viewer?.id === c.user_id}
                  canReport={Boolean(viewer && viewer.id !== c.user_id)}
                  onDelete={remove}
                  onEdited={replace}
                  onReply={viewer ? () => setReplyTo(replyTo === c.id ? null : c.id) : undefined}
                />
                {(replies.length > 0 || replyTo === c.id) && (
                  <div className="ml-[13px] mt-3 flex flex-col gap-4 border-l border-border pl-5">
                    {replies.map((r) => (
                      <CommentItem
                        key={r.id}
                        c={r}
                        canDelete={canDelete(r)}
                        canEdit={viewer?.id === r.user_id}
                        canReport={Boolean(viewer && viewer.id !== r.user_id)}
                        onDelete={remove}
                        onEdited={replace}
                      />
                    ))}
                    {viewer && replyTo === c.id && (
                      <CommentForm
                        viewer={viewer}
                        target={target}
                        parentId={c.id}
                        onSent={(r) => {
                          add(r);
                          setReplyTo(null);
                        }}
                        onCancel={() => setReplyTo(null)}
                      />
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-8">
        {/* Плашку входа рисуем сразу (и на сервере): иначе её поздняя отрисовка становится LCP.
            Вошедшим её прячет CSS по html[data-auth], пока читается сессия. */}
        {!viewer && (
          <div className="signin-prompt flex flex-col items-start gap-3 rounded-lg border border-border bg-bg-alt p-4 sm:flex-row sm:items-center">
            <p className="flex-1 text-fg-muted">
              {canSignIn
                ? t("Войдите, чтобы написать комментарий.")
                : t("Вход временно выключен, комментарии пока только для чтения.")}
            </p>
            {canSignIn && <SignInButton />}
          </div>
        )}
        {viewer && <CommentForm viewer={viewer} target={target} disabled={!comments} onSent={add} />}
      </div>
    </section>
  );
}
