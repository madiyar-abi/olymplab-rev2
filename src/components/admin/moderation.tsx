"use client";

import { useCallback, useEffect, useState } from "react";
import { Link, useT } from "@/components/i18n";
import { Loader2 } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { timeAgo } from "@/lib/data";
import { commentPreview } from "@/lib/comment-format";
import { useAuth } from "@/components/auth/auth-provider";
import { Card } from "@/components/ui";

type Author = { username: string } | null;
type Report = {
  id: number;
  reason: string;
  note: string;
  created_at: string;
  reporter: Author;
  comment: { id: number; body: string; user_id: string; problem_id: string | null; post_id: number | null; author: Author } | null;
  post: { id: number; title: string; body: string; user_id: string; author: Author } | null;
};
type Banned = { id: string; username: string; banned_at: string };
// Жалобы на один комментарий или пост — одной карточкой.
type Case = { key: string; reports: Report[]; kind: "comment" | "post"; id: number; userId: string; author: string; text: string; href: string };

const reasonLabel: Record<string, string> = { spam: "спам", abuse: "оскорбления", offtopic: "не по теме", other: "другое" };

const select =
  "id, reason, note, created_at, reporter:profiles(username), " +
  "comment:comments(id, body, user_id, problem_id, post_id, author:profiles(username)), " +
  "post:posts(id, title, body, user_id, author:profiles!posts_user_id_fkey(username))";

function toCases(reports: Report[]): Case[] {
  const cases = new Map<string, Case>();
  for (const r of reports) {
    const c = r.comment;
    const p = r.post;
    if (!c && !p) continue;
    const key = c ? `c${c.id}` : `p${p!.id}`;
    const existing = cases.get(key);
    if (existing) {
      existing.reports.push(r);
      continue;
    }
    cases.set(
      key,
      c
        ? {
            key,
            reports: [r],
            kind: "comment",
            id: c.id,
            userId: c.user_id,
            author: c.author?.username ?? "?",
            text: commentPreview(c.body),
            href: c.problem_id ? `/problems/${c.problem_id}#discussion` : `/blog/${c.post_id}#discussion`,
          }
        : { key, reports: [r], kind: "post", id: p!.id, userId: p!.user_id, author: p!.author?.username ?? "?", text: `${p!.title}. ${commentPreview(p!.body)}`, href: `/blog/${p!.id}` },
    );
  }
  return [...cases.values()];
}

// Модерация для админов: жалобы и заблокированные. Права проверяет база (RLS и set_ban).
export function Moderation() {
  const t = useT();
  const { viewer, ready } = useAuth();
  const [admin, setAdmin] = useState<boolean | null>(null);
  const [cases, setCases] = useState<Case[] | null>(null);
  const [banned, setBanned] = useState<Banned[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const sb = supabaseBrowser();
    const [reports, bans] = await Promise.all([
      sb.from("reports").select(select).order("created_at", { ascending: false }).limit(200),
      sb.from("profiles").select("id, username, banned_at").not("banned_at", "is", null).order("banned_at", { ascending: false }),
    ]);
    if (reports.error || bans.error) return setError(t("Не удалось загрузить жалобы."));
    setCases(toCases(reports.data as unknown as Report[]));
    setBanned(bans.data as Banned[]);
  }, [t]);

  useEffect(() => {
    if (!viewer) return;
    supabaseBrowser()
      .rpc("is_admin")
      .then(({ data }) => {
        setAdmin(Boolean(data));
        if (data) void load();
      });
  }, [viewer, load]);

  async function act(run: () => PromiseLike<{ error: unknown }>) {
    setError("");
    const { error } = await run();
    if (error) return setError(t("Не получилось. Попробуйте ещё раз."));
    await load();
  }

  if (!ready || (viewer && admin === null)) return <Loader2 className="size-4 animate-spin text-fg-subtle" />;
  if (!viewer || !admin) return <p className="text-fg-muted">{t("Эта страница только для модераторов.")}</p>;

  const sb = supabaseBrowser();
  const button = "rounded-md border border-border px-2.5 py-1 text-xs text-fg-muted transition-colors hover:border-border-strong hover:text-fg";

  return (
    <div className="flex flex-col gap-10">
      {error && <p className="text-rose-500">{error}</p>}
      <section>
        <h2 className="mb-3 font-medium">
          {t("Жалобы")} {cases && cases.length > 0 && <span className="text-fg-subtle">{cases.length}</span>}
        </h2>
        {!cases ? (
          <Loader2 className="size-4 animate-spin text-fg-subtle" />
        ) : cases.length === 0 ? (
          <p className="text-fg-muted">{t("Жалоб нет.")}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {cases.map((c) => (
              <li key={c.key}>
                <Card className="p-4">
                  <p className="text-xs text-fg-subtle">
                    {c.kind === "comment" ? t("Комментарий") : t("Пост")}{" "}
                    <Link href={`/u/${encodeURIComponent(c.author)}`} className="text-fg hover:underline">
                      {c.author}
                    </Link>{" "}
                    <Link href={c.href} className="hover:text-fg hover:underline">
                      {t("открыть")}
                    </Link>
                  </p>
                  <p className="mt-1 line-clamp-3 break-words">{c.text}</p>
                  <ul className="mt-2 flex flex-col gap-0.5 text-xs text-fg-muted">
                    {c.reports.map((r) => (
                      <li key={r.id}>
                        {t(reasonLabel[r.reason] ?? r.reason)}
                        {r.note && `: ${r.note}`} <span className="text-fg-subtle">({r.reporter?.username ?? "?"}, {timeAgo(r.created_at, undefined, t.lang)})</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" className={button} onClick={() => act(() => sb.from(c.kind === "comment" ? "comments" : "posts").delete().eq("id", c.id))}>
                      {t("Удалить")} {c.kind === "comment" ? t("комментарий") : t("пост")}
                    </button>
                    {c.userId !== viewer.id && (
                      <button type="button" className={button} onClick={() => act(() => sb.rpc("set_ban", { target: c.userId, banned: true }))}>
                        {t("Заблокировать автора")}
                      </button>
                    )}
                    <button
                      type="button"
                      className={button}
                      onClick={() => act(() => sb.from("reports").delete().in("id", c.reports.map((r) => r.id)))}
                    >
                      {t("Отклонить жалобы")}
                    </button>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2 className="mb-3 font-medium">{t("Заблокированные")}</h2>
        {banned.length === 0 ? (
          <p className="text-fg-muted">{t("Никого.")}</p>
        ) : (
          <ul className="divide-y divide-border border-y border-border">
            {banned.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 py-2.5">
                <span>
                  <Link href={`/u/${encodeURIComponent(b.username)}`} className="hover:underline">
                    {b.username}
                  </Link>{" "}
                  <span className="text-xs text-fg-subtle">{timeAgo(b.banned_at, undefined, t.lang)}</span>
                </span>
                <button type="button" className={button} onClick={() => act(() => sb.rpc("set_ban", { target: b.id, banned: false }))}>
                  {t("Разблокировать")}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
