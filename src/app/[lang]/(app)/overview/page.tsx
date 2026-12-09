import { Link } from "@/components/i18n";
import { ArrowRight } from "lucide-react";
import { getDailyProblems, getPaths, getUpcomingContests } from "@/lib/db";
import { getLectureSlugs } from "@/lib/lectures";
import { ContinuePath } from "@/components/progress/continue-path";
import { ForYourLevel } from "@/components/progress/for-your-level";
import { StreakStrip } from "@/components/progress/streak-strip";
import { Bookmarked } from "@/components/progress/bookmarked";
import { DiscussingNow } from "@/components/discuss/discussing-now";
import { LocalTime } from "@/components/local-time";
import { ExternalLink, PageHeader, ProblemCard } from "@/components/ui";
import { getT, pageMeta } from "@/lib/i18n-server";

export const generateMetadata = () => pageMeta({ path: "/overview", title: "Обзор" });

export default async function OverviewPage() {
  const t = await getT();
  const [featured, contests, paths, lectures] = await Promise.all([
    getDailyProblems(t.lang),
    getUpcomingContests(),
    getPaths(t.lang),
    getLectureSlugs(),
  ]);
  const upcoming = contests.slice(0, 5);

  return (
    <>
      <PageHeader title={t("Обзор")} description={t("Подборка на сегодня, ближайшие раунды и свежие обсуждения.")} />
      <div className="mb-10 flex flex-col gap-3 empty:hidden">
        <StreakStrip />
        <ContinuePath paths={paths} lectures={lectures} />
      </div>
      <ForYourLevel />
      <Bookmarked />

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-medium">{t("Подборка на сегодня")}</h2>
            <Link href="/problems" className="inline-flex items-center gap-1 text-fg-muted hover:text-fg">
              {t("Все задачи")} <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {featured.map((p) => (
              <ProblemCard key={p.id} problem={p} />
            ))}
          </div>
        </section>

        <aside className="min-w-0">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-medium">{t("Ближайшие раунды")}</h2>
            <Link href="/olympiads" className="text-fg-muted hover:text-fg">
              {t("Календарь")}
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="border-y border-border py-3 text-fg-muted">{t("Расписание сейчас недоступно.")}</p>
          ) : (
            <ul className="divide-y divide-border border-y border-border">
              {upcoming.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 py-3">
                  <ExternalLink href={c.url} className="min-w-0">
                    <span className="min-w-0 truncate">{c.name}</span>
                  </ExternalLink>
                  <span className="shrink-0 font-mono text-xs text-fg-muted">
                    <LocalTime iso={c.start} />
                  </span>
                </li>
              ))}
            </ul>
          )}
          <DiscussingNow />
        </aside>
      </div>
    </>
  );
}
