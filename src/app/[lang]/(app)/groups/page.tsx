import { PageHeader } from "@/components/ui";
import { GroupsList } from "@/components/groups/groups-list";
import { getT, pageMeta } from "@/lib/i18n-server";

export const generateMetadata = () => pageMeta({ path: "/groups", title: "Группы", description: "Режим тренера: группа учеников, задания по темам и задачам и прогресс каждого." });

export default async function GroupsPage() {
  const t = await getT();
  return (
    <div className="max-w-4xl">
      <PageHeader title={t("Группы")} description={t("Тренер задаёт темы и задачи и видит, кто что решил. Ученики вступают по ссылке.")} />
      <GroupsList />
    </div>
  );
}
