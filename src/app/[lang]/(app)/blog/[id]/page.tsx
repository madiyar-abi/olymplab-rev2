import type { Metadata } from "next";
import { alternates } from "@/lib/i18n";
import { Link } from "@/components/i18n";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPost, parsePostId } from "@/lib/blog";
import { postExcerpt } from "@/lib/blog-format";
import { parseMarkdown } from "@/lib/markdown";
import { Markdown } from "@/components/markdown";
import { Avatar } from "@/components/discuss/avatar";
import { Comments } from "@/components/discuss/comments";
import { LikeButton } from "@/components/blog/like-button";
import { PostActions } from "@/components/blog/post-actions";
import { TimeAgo } from "@/components/time-ago";
import { getT, getLang } from "@/lib/i18n-server";

// Постов заранее не знаем — страница рендерится по запросу (данные кэшируются в getPost).
export const instant = false;

async function load(params: PageProps<"/[lang]/blog/[id]">["params"]) {
  const id = parsePostId((await params).id);
  return id ? getPost(id) : null;
}

export async function generateMetadata({ params }: PageProps<"/[lang]/blog/[id]">): Promise<Metadata> {
  const p = await load(params);
  if (!p) return {};
  return {
    title: p.title,
    alternates: alternates(await getLang(), `/blog/${p.id}`),
    description: postExcerpt(p.body, 160),
    authors: [{ name: p.author.username }],
  };
}

export default async function PostPage({ params }: PageProps<"/[lang]/blog/[id]">) {
  const t = await getT();
  const p = await load(params);
  if (!p) notFound();
  return (
    <article className="max-w-3xl">
      <Link href="/blog" className="mb-6 inline-flex items-center gap-1 text-fg-muted hover:text-fg">
        <ArrowLeft className="size-3.5" /> {t("Блоги")}
      </Link>
      <h1 className="break-words text-2xl font-semibold tracking-tight">{p.title}</h1>
      <div className="mb-8 mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-fg-muted">
        <Avatar name={p.author.username} url={p.author.avatar_url} size={24} />
        <Link href={`/u/${encodeURIComponent(p.author.username)}`} className="font-medium text-fg hover:underline">
          {p.author.username}
        </Link>
        <TimeAgo iso={p.created_at} className="text-fg-subtle" />
        {p.edited_at && <span className="text-fg-subtle">{t("изменён")}</span>}
      </div>
      <div className="break-words">
        <Markdown blocks={parseMarkdown(p.body)} ugc />
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <LikeButton postId={p.id} initial={p.likes} />
        <PostActions postId={p.id} authorId={p.user_id} />
      </div>
      <Comments target={{ post_id: p.id }} />
    </article>
  );
}
