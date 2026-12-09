"use client";

import { useEffect, useState } from "react";
import { Link, useT } from "@/components/i18n";
import { useRouter } from "@/components/i18n";
import { Loader2 } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { parseMarkdown } from "@/lib/markdown";
import { BODY_MAX, TITLE_MAX, validatePost } from "@/lib/blog-format";
import { useAuth } from "@/components/auth/auth-provider";
import { SignInButton } from "@/components/auth/user-menu";
import { Markdown } from "@/components/markdown";
import { revalidateBlog } from "./revalidate";

const field =
  "w-full rounded-md border border-border bg-bg px-3 py-2 text-fg placeholder:text-fg-subtle focus-visible:border-border-strong focus-visible:outline-none";

const errorText = (message: string) =>
  message.includes("banned")
    ? "Ваш аккаунт заблокирован модератором."
    : message.includes("rate_limited")
      ? "Не больше 5 постов в сутки — попробуйте завтра."
      : "Не удалось сохранить. Попробуйте ещё раз.";

// Новый пост (без id) или правка своего. Пишется прямо из браузера, права проверяет база.
export function PostEditor({ id }: { id?: number }) {
  const t = useT();
  const { viewer, ready, canSignIn } = useAuth();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [loaded, setLoaded] = useState<"yes" | "missing" | "foreign" | null>(id ? null : "yes");
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id || !viewer) return;
    supabaseBrowser()
      .from("posts")
      .select("title, body, user_id")
      .eq("id", id)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) return setLoaded("missing");
        if (data.user_id !== viewer.id) return setLoaded("foreign");
        setTitle(data.title);
        setBody(data.body);
        setLoaded("yes");
      });
  }, [id, viewer]);

  if (!ready) return <Loader2 className="size-4 animate-spin text-fg-subtle" />;
  if (!viewer)
    return (
      <div className="flex flex-col items-start gap-3 rounded-lg border border-border bg-bg-alt p-4 sm:flex-row sm:items-center">
        <p className="flex-1 text-fg-muted">
          {canSignIn ? t("Войдите, чтобы писать посты.") : t("Вход временно выключен.")}
        </p>
        {canSignIn && <SignInButton />}
      </div>
    );
  if (!loaded) return <Loader2 className="size-4 animate-spin text-fg-subtle" />;
  if (loaded !== "yes")
    return (
      <p className="text-fg-muted">
        {loaded === "missing" ? t("Такого поста нет.") : t("Изменять пост может только автор.")}{" "}
        <Link href="/blog" className="text-fg underline underline-offset-2">
          {t("К блогам")}
        </Link>
      </p>
    );

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const invalid = validatePost(title, body);
    if (invalid) return setError(t(invalid));
    setSaving(true);
    setError("");
    const values = { title: title.trim(), body: body.trim() };
    const sb = supabaseBrowser().from("posts");
    const { data, error } = id
      ? await sb.update(values).eq("id", id).select("id").single()
      : await sb.insert(values).select("id").single();
    if (error) {
      setSaving(false);
      return setError(t(errorText(error.message)));
    }
    await revalidateBlog();
    router.push(`/blog/${data.id}`);
    router.refresh();
  }

  const tabClass = (on: boolean) =>
    `h-7 rounded px-3 text-sm transition-colors ${on ? "bg-surface-hover text-fg" : "text-fg-muted hover:text-fg"}`;

  return (
    <form onSubmit={save} className="flex max-w-3xl flex-col gap-4">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value.slice(0, TITLE_MAX))}
        placeholder={t("Заголовок")}
        aria-label={t("Заголовок поста")}
        className={`${field} text-lg font-medium`}
      />
      <div>
        <div className="mb-2 flex items-center justify-between gap-3">
          <div role="tablist" aria-label={t("Режим редактора")} className="inline-flex rounded-md border border-border p-0.5">
            <button type="button" role="tab" aria-selected={tab === "write"} onClick={() => setTab("write")} className={tabClass(tab === "write")}>
              {t("Текст")}
            </button>
            <button type="button" role="tab" aria-selected={tab === "preview"} onClick={() => setTab("preview")} className={tabClass(tab === "preview")}>
              {t("Предпросмотр")}
            </button>
          </div>
          <span className="font-mono text-xs text-fg-subtle">
            {body.length} / {BODY_MAX}
          </span>
        </div>
        {tab === "write" ? (
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value.slice(0, BODY_MAX))}
            rows={18}
            placeholder={t("Разбор задачи, впечатления от олимпиады, полезные приёмы…")}
            aria-label={t("Текст поста")}
            className={`${field} font-mono text-[13px] leading-relaxed`}
          />
        ) : (
          <div className="min-h-[200px] rounded-md border border-border px-4 py-3">
            {body.trim() ? <Markdown blocks={parseMarkdown(body)} ugc /> : <p className="text-fg-subtle">{t("Пока пусто.")}</p>}
          </div>
        )}
        <p className="mt-2 text-xs text-fg-subtle">
          {t("Разметка:")} <code>{t("# Заголовок")}</code>, <code>{t("**жирный**")}</code>, <code>{t("`код`")}</code>, <code>{t("[ссылка](https://…)")}</code>{t(", списки")}{" "}
          <code>{t("- пункт")}</code>{t(", блок кода — между строками")} <code>```cpp</code> {t("и")} <code>```</code>.
        </p>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-accent px-4 font-medium text-accent-fg transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {saving && <Loader2 className="size-4 animate-spin" />}
          {id ? t("Сохранить") : t("Опубликовать")}
        </button>
        <Link href={id ? `/blog/${id}` : "/blog"} className="text-fg-muted hover:text-fg">
          {t("Отмена")}
        </Link>
        {error && <span className="text-rose-500">{error}</span>}
      </div>
    </form>
  );
}
