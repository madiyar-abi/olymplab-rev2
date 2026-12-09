import type { Metadata } from "next";
import { PenLine } from "lucide-react";
import { getPosts } from "@/lib/blog";
import { Card } from "@/components/ui";
import { PostList } from "@/components/blog/post-list";
import { WriteButton } from "@/components/blog/write-button";

export const metadata: Metadata = {
  alternates: { canonical: "/blog" },
  title: "Блоги",
  description: "Посты участников olymplab: разборы задач, впечатления от олимпиад и полезные приёмы.",
};

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <div className="max-w-3xl">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Блоги</h1>
          <p className="mt-1 text-fg-muted">Разборы задач, впечатления от олимпиад и полезные приёмы от участников.</p>
        </div>
        <WriteButton />
      </div>
      {posts.length > 0 ? (
        <PostList posts={posts} />
      ) : (
        <Card className="flex flex-col items-center gap-3 p-14 text-center">
          <PenLine className="size-6 text-fg-subtle" strokeWidth={1.5} />
          <p className="font-medium">Постов пока нет</p>
          <p className="max-w-sm text-fg-muted">Напишите первый: разбор любимой задачи или как прошла последняя олимпиада.</p>
        </Card>
      )}
    </div>
  );
}
