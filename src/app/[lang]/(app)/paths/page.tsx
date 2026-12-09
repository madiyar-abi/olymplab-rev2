import { Link } from "@/components/i18n";
import { ArrowRight, BookOpen } from "lucide-react";
import { getPaths } from "@/lib/db";
import { getLectureSlugs } from "@/lib/lectures";
import { Card, PageHeader } from "@/components/ui";
import { PathProgress } from "@/components/progress/path-progress";
import { LectureReadMark } from "@/components/progress/lecture-read";
import { getT, pageMeta } from "@/lib/i18n-server";

export const generateMetadata = () => pageMeta({ path: "/paths", title: "Темы", description: "Маршруты по темам олимпиадного программирования: задачи в порядке решения." });

const levels = ["Новичок", "Средний", "Продвинутый"];

export default async function PathsPage() {
  const t = await getT();
  const [paths, lectures] = await Promise.all([getPaths(t.lang), getLectureSlugs()]);
  return (
    <>
      <PageHeader title={t("Темы")} description={t("Маршруты по темам: задачи идут в том порядке, в котором их стоит решать.")} />
      <div className="flex flex-col gap-10">
        {levels.map((level) => {
          const group = paths.filter((p) => p.level === level);
          if (group.length === 0) return null;
          return (
            <section key={level}>
              <h2 className="mb-3 text-sm font-medium text-fg-muted">{t(level)}</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {group.map((p) => (
                  <Link key={p.slug} href={`/paths/${p.slug}`} className="group">
                    <Card className="flex h-full flex-col gap-2 p-5 transition-colors duration-200 group-hover:border-border-strong">
                      <h3 className="font-medium">{p.title}</h3>
                      <p className="text-fg-muted">{p.description}</p>
                      <div className="mt-auto flex items-center justify-between pt-3 text-xs text-fg-subtle">
                        <span className="flex items-center gap-3">
                          {t.plural(p.problemCount, ["задача", "задачи", "задач"])}
                          {lectures.includes(p.slug) && (
                            <span className="inline-flex items-center gap-1">
                              <BookOpen className="size-3" aria-hidden /> {t("лекция")}
                              <LectureReadMark slug={p.slug} />
                            </span>
                          )}
                          <PathProgress urls={p.items.map((i) => i.url)} compact />
                        </span>
                        <ArrowRight className="size-3.5 transition-[color,transform] duration-200 group-hover:translate-x-0.5 group-hover:text-fg" />
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
