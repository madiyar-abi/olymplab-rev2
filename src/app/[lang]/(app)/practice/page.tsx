import { PageHeader } from "@/components/ui";
import { Practice } from "@/components/practice/practice";
import { getCatalogIndex } from "@/lib/db";
import { getT, pageMeta } from "@/lib/i18n-server";

export const generateMetadata = () => pageMeta({ path: "/practice", title: "Тренировка", description: "Мини-контест под ваш уровень: четыре нерешённые задачи и таймер." });

// Темы для выбора: теги, где задач с рейтингом хотя бы 30, кроме сборного «разное».
export default async function PracticePage() {
  const tr = await getT();
  const index = await getCatalogIndex(tr.lang);
  const counts = new Map<number, number>();
  for (const [, , , tags, rating] of index.rows) if (rating !== undefined) for (const t of tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  const tags = [...counts]
    .filter(([t, n]) => n >= 30 && index.tags[t] !== "разное")
    .map(([t]) => index.tags[t])
    .sort((a, b) => a.localeCompare(b, "ru"));
  return (
    <>
      <PageHeader title={tr("Тренировка")} description={tr("Мини-контест под ваш уровень: четыре нерешённые задачи и таймер.")} />
      <Practice tags={tags} />
    </>
  );
}
