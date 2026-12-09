import { PageHeader } from "@/components/ui";
import { getCatalogIndex, getPaths } from "@/lib/db";
import { StatsView } from "@/components/progress/stats-view";
import { getT, pageMeta } from "@/lib/i18n-server";

export const generateMetadata = () => pageMeta({ path: "/stats", title: "Статистика", description: "Сколько задач решено по сложности, площадкам, темам и тегам." });

export default async function StatsPage() {
  const t = await getT();
  const [index, paths] = await Promise.all([getCatalogIndex(t.lang), getPaths(t.lang)]);
  return (
    <>
      <PageHeader title={t("Статистика")} description={t("Считается по никам и ручным отметкам из «Мой прогресс». Видна только вам.")} />
      <StatsView index={index} paths={paths.map((p) => ({ slug: p.slug, title: p.title, urls: p.items.map((i) => i.url) }))} />
    </>
  );
}
