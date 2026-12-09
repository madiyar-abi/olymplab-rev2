import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { parsePostId } from "@/lib/blog";
import { PageHeader } from "@/components/ui";
import { PostEditor } from "@/components/blog/post-editor";

export const metadata: Metadata = { title: "Правка поста", robots: { index: false } };
export const instant = false;

export default async function EditPostPage({ params }: PageProps<"/[lang]/blog/[id]/edit">) {
  const id = parsePostId((await params).id);
  if (!id) notFound();
  return (
    <>
      <PageHeader title="Правка поста" />
      <PostEditor id={id} />
    </>
  );
}
