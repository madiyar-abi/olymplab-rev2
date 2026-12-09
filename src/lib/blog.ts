import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import type { Database } from "./database.types";

// Посты публичные: читаем без сессии и кэшируем. После записи браузер зовёт /api/blog/revalidate,
// и кэш с тегом «blog» сбрасывается — новый пост виден сразу.
const supabase = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  { auth: { persistSession: false } },
);

export type PostAuthor = { username: string; avatar_url: string | null };
export type PostSummary = {
  id: number;
  title: string;
  body: string;
  created_at: string;
  author: PostAuthor;
  likes: number;
  comments: number;
};
export type Post = PostSummary & { user_id: string; edited_at: string | null };

const fields =
  "id, title, body, created_at, edited_at, user_id, author:profiles!posts_user_id_fkey!inner(username, avatar_url), post_likes(count), comments(count)";

type Row = Omit<Post, "likes" | "comments"> & { post_likes: { count: number }[]; comments: { count: number }[] };

const toPost = ({ post_likes, comments, ...r }: Row): Post => ({
  ...r,
  likes: post_likes[0]?.count ?? 0,
  comments: comments[0]?.count ?? 0,
});

// Лента: последние посты всех пользователей.
export async function getPosts(limit = 50): Promise<Post[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("blog");
  const { data, error } = await supabase.from("posts").select(fields).order("created_at", { ascending: false }).limit(limit);
  if (error) throw new Error(error.message);
  return (data as unknown as Row[]).map(toPost);
}

export async function getPost(id: number): Promise<Post | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("blog");
  const { data, error } = await supabase.from("posts").select(fields).eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? toPost(data as unknown as Row) : null;
}

// Адрес поста: /blog/<число>; всё остальное — 404.
export const parsePostId = (raw: string) => (/^[1-9]\d{0,17}$/.test(raw) ? Number(raw) : null);
