import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { GroupsList } from "@/components/groups/groups-list";

export const metadata: Metadata = {
  alternates: { canonical: "/groups" },
  title: "Группы",
  description: "Режим тренера: группа учеников, задания по темам и задачам и прогресс каждого.",
};

export default function GroupsPage() {
  return (
    <div className="max-w-4xl">
      <PageHeader title="Группы" description="Тренер задаёт темы и задачи и видит, кто что решил. Ученики вступают по ссылке." />
      <GroupsList />
    </div>
  );
}
