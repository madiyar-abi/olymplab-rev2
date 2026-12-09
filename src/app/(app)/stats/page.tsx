import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { getCatalogIndex, getPaths } from "@/lib/db";
import { StatsView } from "@/components/progress/stats-view";

export const metadata: Metadata = {
  alternates: { canonical: "/stats" },
  title: "Статистика",
  description: "Сколько задач решено по сложности, площадкам, темам и тегам.",
};

export default async function StatsPage() {
  const [index, paths] = await Promise.all([getCatalogIndex(), getPaths()]);
  return (
    <>
      <PageHeader title="Статистика" description="Считается по никам и ручным отметкам из «Мой прогресс». Видна только вам." />
      <StatsView index={index} paths={paths.map((p) => ({ slug: p.slug, title: p.title, urls: p.items.map((i) => i.url) }))} />
    </>
  );
}
