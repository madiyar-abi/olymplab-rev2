import { PageHeader } from "@/components/ui";
import { Moderation } from "@/components/admin/moderation";
import { getT, pageMeta } from "@/lib/i18n-server";

export const generateMetadata = () => pageMeta({ title: "Модерация", noindex: true });

export default async function AdminPage() {
  const t = await getT();
  return (
    <div className="max-w-3xl">
      <PageHeader
        title={t("Модерация")}
        description={t("Жалобы на комментарии и посты. Заблокированный не может писать, править, лайкать и жаловаться.")}
      />
      <Moderation />
    </div>
  );
}
