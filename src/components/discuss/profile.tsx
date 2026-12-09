"use client";

import { use, useEffect, useState } from "react";
import { Link, useT } from "@/components/i18n";
import { useRouter } from "@/components/i18n";
import { Loader2, MapPin } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { timeAgo } from "@/lib/data";
import { commentPreview } from "@/lib/comment-format";
import { rankColor } from "@/lib/ranks";
import { useAuth } from "@/components/auth/auth-provider";
import { Card } from "@/components/ui";
import { PostList } from "@/components/blog/post-list";
import { ProfileSolved, type PathLite } from "@/components/progress/profile-solved";
import type { CatalogIndex } from "@/lib/stats";
import { Avatar } from "./avatar";
import { pickLang } from "@/lib/i18n-data";

const select =
  "id, username, avatar_url, created_at, banned_at, github_login, bio, location, cf_handle, atcoder_handle, " +
  "posts!posts_user_id_fkey(id, title, body, created_at, post_likes(count), comments(count)), " +
  "comments(id, body, created_at, problem:problems(id, title, title_en), post:posts(id, title))";

type Data = {
  id: string;
  username: string;
  avatar_url: string | null;
  created_at: string;
  banned_at: string | null;
  github_login: string | null;
  bio: string;
  location: string;
  cf_handle: string;
  atcoder_handle: string;
  posts: { id: number; title: string; body: string; created_at: string; post_likes: { count: number }[]; comments: { count: number }[] }[];
  comments: {
    id: number;
    body: string;
    created_at: string;
    problem: { id: string; title: string; title_en: string } | null;
    post: { id: number; title: string } | null;
  }[];
};

const HANDLE_RE = /^[A-Za-z0-9_.-]{0,24}$/;
const field =
  "w-full rounded-md border border-border bg-bg px-3 py-1.5 text-fg placeholder:text-fg-subtle focus-visible:border-border-strong focus-visible:outline-none";

export function Profile({ params, index, paths }: { params: Promise<{ username: string }>; index: CatalogIndex; paths: PathLite[] }) {
  const t = useT();
  const username = decodeURIComponent(use(params).username);
  const { viewer, refreshViewer } = useAuth();
  const router = useRouter();
  const [state, setState] = useState<{ for: string; data: Data | null; failed: boolean } | null>(null);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    supabaseBrowser()
      .from("profiles")
      .select(select)
      .eq("username", username)
      .order("created_at", { referencedTable: "posts", ascending: false })
      .order("created_at", { referencedTable: "comments", ascending: false })
      .limit(50, { referencedTable: "comments" })
      .maybeSingle()
      .then(({ data, error }) => setState({ for: username, data: data as unknown as Data | null, failed: Boolean(error) }));
  }, [username]);

  if (!state || state.for !== username) return <Loader2 className="size-4 animate-spin text-fg-subtle" />;
  if (state.failed) return <p className="text-fg-muted">{t("Не удалось загрузить профиль.")}</p>;
  if (!state.data)
    return (
      <div className="flex flex-col items-start gap-3">
        <h1 className="text-xl font-semibold tracking-tight">{t("Нет такого пользователя")}</h1>
        <p className="text-fg-muted">{t("Профиль появляется после первого входа на сайт. Если ник сменили, старая ссылка не работает.")}</p>
        <Link href="/discuss" className="text-fg underline underline-offset-2">
          {t("К обсуждениям")}
        </Link>
      </div>
    );

  const p = state.data;
  const mine = viewer?.id === p.id;
  const update = (patch: Partial<Data>) => setState({ ...state, data: { ...p, ...patch } });
  const posts = p.posts.map((x) => ({
    ...x,
    author: { username: p.username, avatar_url: p.avatar_url },
    likes: x.post_likes[0]?.count ?? 0,
    comments: x.comments[0]?.count ?? 0,
  }));

  return (
    <div className="max-w-3xl">
      <div className="mb-8 flex items-start gap-4">
        <Avatar name={p.username} url={p.avatar_url} size={64} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-xl font-semibold tracking-tight">
              {p.username}
              {p.banned_at && <span className="ml-2 align-middle text-xs font-normal text-rose-500">{t("заблокирован модератором")}</span>}
            </h1>
            {mine && !editing && (
              <button type="button" onClick={() => setEditing(true)} className="text-fg-muted hover:text-fg">
                {t("Изменить профиль")}
              </button>
            )}
          </div>
          {editing ? (
            <ProfileForm
              data={p}
              onSaved={(patch) => {
                setEditing(false);
                if (patch.username === p.username) return update(patch);
                // Новый ник — новый адрес профиля; меню тоже показывает ник.
                refreshViewer();
                router.replace(`/u/${encodeURIComponent(patch.username)}`);
              }}
              onCancel={() => setEditing(false)}
            />
          ) : (
            <>
              {p.bio && <p className="mt-1 whitespace-pre-wrap break-words text-fg">{p.bio}</p>}
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-fg-muted">
                {p.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5" /> {p.location}
                  </span>
                )}
                {p.cf_handle && <CodeforcesHandle handle={p.cf_handle} />}
                {p.atcoder_handle && (
                  <a href={`https://atcoder.jp/users/${p.atcoder_handle}`} target="_blank" rel="noreferrer" className="hover:text-fg">
                    AtCoder: <span className="text-fg">{p.atcoder_handle}</span>
                  </a>
                )}
                {p.github_login && (
                  <a href={`https://github.com/${p.github_login}`} target="_blank" rel="noreferrer" className="hover:text-fg">
                    GitHub
                  </a>
                )}
              </div>
              <p className="mt-1 text-xs text-fg-subtle">
                {t("На сайте с")} {new Date(p.created_at).toLocaleDateString(t.locale, { day: "numeric", month: "long", year: "numeric" })}
              </p>
            </>
          )}
        </div>
      </div>

      {p.cf_handle || p.atcoder_handle ? (
        <ProfileSolved cf={p.cf_handle} at={p.atcoder_handle} index={index} paths={paths} />
      ) : (
        mine && (
          <p className="mb-10 text-fg-muted">
            {t("Укажите ники Codeforces или AtCoder в профиле, и здесь появятся решённые задачи, активность и прогресс по темам.")}
          </p>
        )
      )}

      <section className="mb-10" aria-labelledby="posts">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="posts" className="font-medium">
            {t("Посты")}
            {posts.length > 0 && <span className="ml-2 text-fg-subtle">{posts.length}</span>}
          </h2>
          {mine && (
            <Link href="/blog/new" className="text-fg-muted hover:text-fg">
              {t("Написать пост")}
            </Link>
          )}
        </div>
        {posts.length === 0 ? <p className="text-fg-muted">{t("Постов пока нет.")}</p> : <PostList posts={posts} />}
      </section>

      <h2 className="mb-3 font-medium">
        {t("Комментарии")}
        {p.comments.length > 0 && (
          <span className="ml-2 text-fg-subtle">
            {p.comments.length === 50 ? t("последние 50") : t.plural(p.comments.length, ["комментарий", "комментария", "комментариев"])}
          </span>
        )}
      </h2>
      {p.comments.length === 0 ? (
        <p className="text-fg-muted">{t("Пока ничего не писал(а).")}</p>
      ) : (
        <Card className="overflow-hidden">
          <ul className="divide-y divide-border">
            {p.comments.map((c) => (
              <li key={c.id}>
                <Link
                  href={c.problem ? `/problems/${c.problem.id}#discussion` : `/blog/${c.post?.id}#discussion`}
                  className="block px-4 py-3.5 transition-colors hover:bg-surface-hover"
                >
                  <span className="flex items-baseline justify-between gap-3 text-xs">
                    <span className="truncate text-fg">{c.problem ? pickLang(t.lang, c.problem.title, c.problem.title_en) : c.post?.title}</span>
                    <time dateTime={c.created_at} className="shrink-0 text-fg-subtle">
                      {timeAgo(c.created_at, undefined, t.lang)}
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

// Ник Codeforces с текущим рейтингом в цвете ранга.
function CodeforcesHandle({ handle }: { handle: string }) {
  const [rating, setRating] = useState<{ for: string; value: number | null } | null>(null);
  useEffect(() => {
    fetch(`/api/cf-rating?handle=${encodeURIComponent(handle)}`)
      .then((r) => r.json())
      .then((r: { rating?: number }) => setRating({ for: handle, value: r.rating ?? null }))
      .catch(() => setRating({ for: handle, value: null }));
  }, [handle]);
  const value = rating?.for === handle ? rating.value : null;
  return (
    <a href={`https://codeforces.com/profile/${handle}`} target="_blank" rel="noreferrer" className="hover:text-fg">
      Codeforces:{" "}
      <span className="font-medium" style={value ? { color: rankColor(value) } : undefined}>
        {handle}
      </span>
      {value !== null && <span className="ml-1 font-mono text-xs">{value}</span>}
    </a>
  );
}

type Editable = Pick<Data, "username" | "bio" | "location" | "cf_handle" | "atcoder_handle">;
const USERNAME_RE = /^[A-Za-z0-9_-]{3,24}$/;

function ProfileForm({ data, onSaved, onCancel }: { data: Data; onSaved: (patch: Editable) => void; onCancel: () => void }) {
  const t = useT();
  const [v, setV] = useState<Editable>({
    username: data.username,
    bio: data.bio,
    location: data.location,
    cf_handle: data.cf_handle,
    atcoder_handle: data.atcoder_handle,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = (k: keyof Editable, max: number) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setV({ ...v, [k]: e.target.value.slice(0, max) });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const patch = {
      username: v.username.trim(),
      bio: v.bio.trim(),
      location: v.location.trim(),
      cf_handle: v.cf_handle.trim(),
      atcoder_handle: v.atcoder_handle.trim(),
    };
    if (!USERNAME_RE.test(patch.username)) return setError(t("Ник на сайте: от 3 до 24 знаков, латиница, цифры, дефис и подчёркивание."));
    if (!HANDLE_RE.test(patch.cf_handle) || !HANDLE_RE.test(patch.atcoder_handle))
      return setError(t("В нике только латиница, цифры, точка, дефис и подчёркивание."));
    setSaving(true);
    setError("");
    const { error } = await supabaseBrowser().from("profiles").update(patch).eq("id", data.id);
    setSaving(false);
    if (error)
      return setError(
        error.message.includes("banned")
          ? t("Ваш аккаунт заблокирован модератором.")
          : error.code === "23505"
            ? t("Этот ник уже занят.")
            : t("Не удалось сохранить. Попробуйте ещё раз."),
      );
    onSaved(patch);
  }

  return (
    <>
    <form onSubmit={save} className="mt-3 flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-xs text-fg-muted">
        {t("Ник на сайте")}
        <input value={v.username} onChange={set("username", 24)} className={`${field} text-sm`} />
        <span className="text-fg-subtle">{t("После смены старая ссылка на профиль перестанет работать.")}</span>
      </label>
      <label className="flex flex-col gap-1 text-xs text-fg-muted">
        {t("О себе")}
        <textarea value={v.bio} onChange={set("bio", 300)} rows={3} placeholder={t("Класс, любимые темы, к чему готовитесь")} className={`${field} text-sm`} />
      </label>
      <label className="flex flex-col gap-1 text-xs text-fg-muted">
        {t("Город или школа")}
        <input value={v.location} onChange={set("location", 60)} placeholder={t("Актобе, БИЛ")} className={`${field} text-sm`} />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-xs text-fg-muted">
          {t("Ник на Codeforces")}
          <input value={v.cf_handle} onChange={set("cf_handle", 24)} className={`${field} text-sm`} />
        </label>
        <label className="flex flex-col gap-1 text-xs text-fg-muted">
          {t("Ник на AtCoder")}
          <input value={v.atcoder_handle} onChange={set("atcoder_handle", 24)} className={`${field} text-sm`} />
        </label>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-8 items-center gap-1.5 rounded-md bg-accent px-3 font-medium text-accent-fg transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {saving && <Loader2 className="size-3.5 animate-spin" />}
          {t("Сохранить")}
        </button>
        <button type="button" onClick={onCancel} className="text-fg-muted hover:text-fg">
          {t("Отмена")}
        </button>
        {error && <span className="text-rose-500">{error}</span>}
      </div>
    </form>
    <DeleteAccount />
    </>
  );
}

// Удаление аккаунта: профиль, посты, комментарии, лайки и облачный прогресс. Прогресс в этом браузере остаётся.
function DeleteAccount() {
  const t = useT();
  const { signOut } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState<"idle" | "confirm" | "deleting" | "failed">("idle");

  async function remove() {
    setStep("deleting");
    const { error } = await supabaseBrowser().rpc("delete_my_account");
    if (error) return setStep("failed");
    await signOut();
    router.push("/overview");
  }

  if (step === "idle")
    return (
      <div className="mt-6 flex items-center gap-4 text-xs text-fg-subtle">
        <button type="button" onClick={() => setStep("confirm")} className="hover:text-rose-500">
          {t("Удалить аккаунт")}
        </button>
        <Link href="/privacy" className="hover:text-fg">
          {t("Персональные данные")}
        </Link>
      </div>
    );
  return (
    <div className="mt-6 rounded-md border border-rose-500/40 p-3">
      <p className="text-fg">{t("Удалить аккаунт навсегда?")}</p>
      <p className="mt-1 text-fg-muted">
        {t("Исчезнут профиль, посты, комментарии (вместе с ответами на них), лайки и прогресс в аккаунте. Вернуть их будет нельзя. Прогресс в этом браузере останется.")}
      </p>
      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={remove}
          disabled={step === "deleting"}
          className="inline-flex h-8 items-center gap-1.5 rounded-md bg-rose-600 px-3 font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {step === "deleting" && <Loader2 className="size-3.5 animate-spin" />}
          {t("Удалить навсегда")}
        </button>
        <button type="button" onClick={() => setStep("idle")} className="text-fg-muted hover:text-fg">
          {t("Отмена")}
        </button>
        {step === "failed" && <span className="text-rose-500">{t("Не удалось удалить. Попробуйте ещё раз.")}</span>}
      </div>
    </div>
  );
}
