import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { PostEditor } from "@/components/blog/post-editor";

export const metadata: Metadata = { title: "Новый пост", robots: { index: false } };

export default function NewPostPage() {
  return (
    <>
      <PageHeader title="Новый пост" />
      <PostEditor />
    </>
  );
}
