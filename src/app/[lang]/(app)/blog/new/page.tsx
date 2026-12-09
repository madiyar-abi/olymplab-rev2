import { PageHeader } from "@/components/ui";
import { PostEditor } from "@/components/blog/post-editor";
import { getT, pageMeta } from "@/lib/i18n-server";

export const generateMetadata = () => pageMeta({ title: "Новый пост", noindex: true });

export default async function NewPostPage() {
  const t = await getT();
  return (
    <>
      <PageHeader title={t("Новый пост")} />
      <PostEditor />
    </>
  );
}
