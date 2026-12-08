import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getDailyProblems, getPaths, getPlatforms, getRatingHistogram, getUpcomingContests } from "@/lib/db";
import { plural } from "@/lib/data";
import { RatingLadder } from "@/components/rating-ladder";
import { ContinuePath } from "@/components/progress/continue-path";
import { DiscussingNow } from "@/components/discuss/discussing-now";
import { LocalTime } from "@/components/local-time";
import { ExternalLink, ProblemCard } from "@/components/ui";

export default async function OverviewPage() {
  const [featured, contests, paths, platforms, histogram] = await Promise.all([
    getDailyProblems(),
    getUpcomingContests(),
    getPaths(),
    getPlatforms(),
    getRatingHistogram(),
  ]);
  const total = platforms.reduce((n, p) => n + p.problemCount, 0);
  const upcoming = contests.slice(0, 5);

  return (
    <>
      <section className="mb-14 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-end">
        <div>
          <h1 className="max-w-[16ch] text-[34px] font-semibold leading-[1.1] tracking-[-0.035em] sm:text-[44px]">
            Олимпиадное программирование: что решать дальше
          </h1>
          <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-fg-muted">
            {plural(total, ["задача", "задачи", "задач"])} с Codeforces, AtCoder и CSES в одном каталоге,{" "}
            {plural(paths.length, ["тема", "темы", "тем"])} в порядке решения и прогресс по вашим никам. Решаете на
            самих площадках, а здесь выбираете следующую задачу.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/problems"
              className="inline-flex h-9 items-center rounded-md bg-accent px-4 font-medium text-accent-fg transition-[opacity,transform] hover:opacity-90 active:scale-95"
            >
              Открыть каталог
            </Link>
            <Link
              href={`/paths/${paths[0]?.slug ?? ""}`}
              className="inline-flex h-9 items-center rounded-md border border-border px-4 text-fg transition-colors hover:bg-surface-hover"
            >
              Начать с темы «{paths[0]?.title}»
            </Link>
          </div>
        </div>
        <RatingLadder buckets={histogram} />
      </section>
      <ContinuePath paths={paths} />

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-medium">Подборка на сегодня</h2>
            <Link href="/problems" className="inline-flex items-center gap-1 text-fg-muted hover:text-fg">
              Все задачи <ArrowRight className="size-3.5" />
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
            <h2 className="font-medium">Ближайшие раунды</h2>
            <Link href="/olympiads" className="text-fg-muted hover:text-fg">
              Календарь
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="border-y border-border py-3 text-fg-muted">Расписание сейчас недоступно.</p>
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
