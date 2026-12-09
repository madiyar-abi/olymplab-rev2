import { Link } from "@/components/i18n";
import { getPlatforms } from "@/lib/db";
import { Card, ExternalLink, PageHeader } from "@/components/ui";
import { getT, pageMeta } from "@/lib/i18n-server";

export const generateMetadata = () => pageMeta({ path: "/platforms", title: "Платформы", description: "Где решать задачи: архивы, раунды и онлайн-судьи." });

// Как решённые задачи попадают в прогресс.
const sync: Record<string, string> = {
  cf: "Решённые подтягиваются по нику из «Моего прогресса».",
  atcoder: "Решённые подтягиваются по нику из «Моего прогресса».",
  cses: "Решённые отмечайте вручную кружком у задачи.",
};
// Олимпиады с QOJ и oj.uz: прогресс там закрыт входом, отмечаем вручную.
for (const id of ["usaco", "joi", "poi", "noi", "roi", "izho"]) sync[id] = sync.cses;

// Площадки, где в каталоге меньше 30 задач, без счётчика: по ним каталог не собран.
export default async function PlatformsPage() {
  const t = await getT();
  const platforms = await getPlatforms(t.lang);
  return (
    <>
      <PageHeader title={t("Платформы")} description={t("Где решать: архивы, раунды и онлайн-судьи.")} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {platforms.map((p) => {
          const count = p.problemCount;
          return (
            <Card key={p.id} className="flex flex-col gap-2 p-5 transition-colors duration-200 hover:border-border-strong">
              <ExternalLink href={p.url} className="font-medium">
                {p.name}
              </ExternalLink>
              <p className="text-fg-muted">{p.description}</p>
              {sync[p.id] && <p className="text-xs text-fg-subtle">{t(sync[p.id])}</p>}
              <div className="mt-auto flex items-center justify-between pt-3 text-xs text-fg-subtle">
                <span className="font-mono">{p.lang}</span>
                {count >= 30 && (
                  <Link href={`/problems?platform=${p.id}`} className="underline-offset-2 hover:text-fg hover:underline">
                    {t.plural(count, ["задача", "задачи", "задач"])} {t("в каталоге")}
                  </Link>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
