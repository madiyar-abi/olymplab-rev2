"use client";

import { Link, useT } from "@/components/i18n";
import { Heart, MessageSquare } from "lucide-react";
import { postExcerpt } from "@/lib/blog-format";
import type { Post } from "@/lib/blog";
import { Card } from "@/components/ui";
import { Avatar } from "@/components/discuss/avatar";
import { TimeAgo } from "@/components/time-ago";

// Лента постов: заголовок, автор, время, начало текста, лайки и комментарии.
export function PostList({ posts }: { posts: Pick<Post, "id" | "title" | "body" | "created_at" | "author" | "likes" | "comments">[] }) {
  const t = useT();
  return (
    <Card className="overflow-hidden">
      <ul className="divide-y divide-border">
        {posts.map((p) => (
          <li key={p.id} className="px-4 py-4">
            <div className="flex items-center gap-2 text-xs text-fg-subtle">
              <Avatar name={p.author.username} url={p.author.avatar_url} size={20} />
              <Link href={`/u/${encodeURIComponent(p.author.username)}`} className="font-medium text-fg hover:underline">
                {p.author.username}
              </Link>
              <TimeAgo iso={p.created_at} />
            </div>
            <Link href={`/blog/${p.id}`} className="mt-2 block font-medium text-fg hover:underline">
              {p.title}
            </Link>
            <p className="mt-1 line-clamp-2 break-words text-fg-muted">{postExcerpt(p.body)}</p>
            <div className="mt-2 flex items-center gap-4 text-xs text-fg-subtle">
              <span className="inline-flex items-center gap-1" title={t("Лайки")}>
                <Heart className="size-3.5" /> {p.likes}
              </span>
              <Link href={`/blog/${p.id}#discussion`} className="inline-flex items-center gap-1 hover:text-fg" title={t("Комментарии")}>
                <MessageSquare className="size-3.5" /> {p.comments}
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
