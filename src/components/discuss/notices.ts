// Уведомления вошедшего: ответы на мои комментарии, комментарии под моими постами и лайки моих постов.
// Свои действия не считаем. Источник — последние 200 моих комментариев верхнего уровня и 200 постов.
import type { supabaseBrowser } from "@/lib/supabase-browser";

type Client = ReturnType<typeof supabaseBrowser>;
type Targets = { comments: number[]; posts: number[] };

export async function noticeTargets(sb: Client, viewerId: string): Promise<Targets | null> {
  const [comments, posts] = await Promise.all([
    sb.from("comments").select("id").eq("user_id", viewerId).is("parent_id", null).order("created_at", { ascending: false }).limit(200),
    sb.from("posts").select("id").eq("user_id", viewerId).order("created_at", { ascending: false }).limit(200),
  ]);
  if (comments.error || posts.error) return null;
  return { comments: comments.data.map((c) => c.id), posts: posts.data.map((p) => p.id) };
}

// Фильтр PostgREST «ответ на мой комментарий или комментарий под моим постом»; null — фильтровать нечего.
export function commentFilter(t: Targets): string | null {
  const parts = [t.comments.length && `parent_id.in.(${t.comments.join(",")})`, t.posts.length && `post_id.in.(${t.posts.join(",")})`];
  return parts.filter(Boolean).join(",") || null;
}

// Сколько уведомлений новее since (ISO).
export async function countNotices(sb: Client, viewerId: string, since: string): Promise<number | null> {
  const t = await noticeTargets(sb, viewerId);
  if (!t) return null;
  const filter = commentFilter(t);
  const [comments, likes] = await Promise.all([
    filter
      ? sb.from("comments").select("id", { count: "exact", head: true }).or(filter).neq("user_id", viewerId).gt("created_at", since)
      : null,
    t.posts.length
      ? sb.from("post_likes").select("post_id", { count: "exact", head: true }).in("post_id", t.posts).neq("user_id", viewerId).gt("created_at", since)
      : null,
  ]);
  return (comments?.count ?? 0) + (likes?.count ?? 0);
}
