import { PageHeader } from "@/components/ui";
import { RecentComments } from "@/components/discuss/recent-comments";
import { getT, pageMeta } from "@/lib/i18n-server";

export const generateMetadata = () => pageMeta({ path: "/discuss", title: "Обсуждения", description: "Последние вопросы, идеи и подсказки по задачам Codeforces, AtCoder и CSES." });

export default async function DiscussPage() {
  const t = await getT();
  return (
    <>
      <PageHeader
        title={t("Обсуждения")}
        description={t("Последние комментарии под задачами и постами. Обсуждение каждой задачи — на её странице.")}
      />
      <RecentComments />
    </>
  );
}
