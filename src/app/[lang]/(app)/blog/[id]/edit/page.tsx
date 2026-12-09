import { notFound } from "next/navigation";
import { parsePostId } from "@/lib/blog";
import { PageHeader } from "@/components/ui";
import { PostEditor } from "@/components/blog/post-editor";
import { getT, pageMeta } from "@/lib/i18n-server";

export const generateMetadata = () => pageMeta({ title: "Правка поста", noindex: true });
export const instant = false;

export default async function EditPostPage({ params }: PageProps<"/[lang]/blog/[id]/edit">) {
  const t = await getT();
  const id = parsePostId((await params).id);
  if (!id) notFound();
  return (
    <>
      <PageHeader title={t("Правка поста")} />
      <PostEditor id={id} />
    </>
  );
}
