import type { Metadata } from "next";
import { Link } from "@/components/i18n";
import { ArrowUpRight } from "lucide-react";
import { getPaths, getPlatforms, getRatingHistogram, getUpcomingContests } from "@/lib/db";
import { plural } from "@/lib/data";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocalTime } from "@/components/local-time";
import { RatingLadder } from "@/components/rating-ladder";
import { ContinueButton } from "@/components/landing/continue-button";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const levels = ["Новичок", "Средний", "Продвинутый"];

const steps = [
  {
    title: "Выберите задачу",
    text: "По теме, площадке, сложности или рейтингу. К каждой теме есть лекция с шаблоном кода и разбором задачи, а к задачам тем — подсказки, если застряли.",
  },
  {
    title: "Решите на площадке",
    text: "Ссылка ведёт прямо на Codeforces, AtCoder или CSES. Не получилось — отложите задачу и вернитесь к ней позже.",
  },
  {
    title: "Отметка появится сама",
    text: "Укажите ники, и решённое подтянется. Видно серию дней, активность за год и темы, которые стоит подтянуть.",
  },
];

export default async function LandingPage() {
  const [platforms, paths, histogram, contests] = await Promise.all([
    getPlatforms(),
    getPaths(),
    getRatingHistogram(),
    getUpcomingContests(),
  ]);
  const total = platforms.reduce((n, p) => n + p.problemCount, 0);
  const upcoming = contests.slice(0, 4);

  return (
    <div className="min-h-full">
      <header className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" aria-label="olymplab" className="group">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-5 text-fg-muted sm:flex">
          <Link href="/problems" className="transition-colors hover:text-fg">
            Задачи
          </Link>
          <Link href="/paths" className="transition-colors hover:text-fg">
            Темы
          </Link>
          <Link href="/olympiads" className="transition-colors hover:text-fg">
            Олимпиады
          </Link>
          <Link href="/discuss" className="transition-colors hover:text-fg">
            Обсуждения
          </Link>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <ContinueButton />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <section className="grid gap-12 pb-20 pt-14 sm:pt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-end">
          <div>
            <h1 className="max-w-[18ch] text-[36px] font-semibold leading-[1.05] tracking-[-0.04em] sm:text-[52px]">
              Олимпиадное программирование: что решать дальше
            </h1>
            <p className="mt-5 max-w-[50ch] text-base leading-relaxed text-fg-muted">
              {plural(total, ["задача", "задачи", "задач"])} с Codeforces, AtCoder и CSES в одном каталоге,{" "}
              {plural(paths.length, ["тема", "темы", "тем"])} в порядке решения и прогресс по вашим никам. Решаете на
              самих площадках, а здесь выбираете следующую задачу.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/problems"
                className="inline-flex h-10 items-center rounded-md bg-accent px-5 font-medium text-accent-fg transition-[opacity,transform] hover:opacity-90 active:scale-95"
              >
                Открыть каталог
              </Link>
              <Link
                href={`/paths/${paths[0]?.slug ?? ""}`}
                className="inline-flex h-10 items-center rounded-md border border-border px-5 text-fg transition-colors hover:bg-surface-hover"
              >
                Начать с темы «{paths[0]?.title}»
              </Link>
            </div>
          </div>
          <RatingLadder buckets={histogram} height="h-40 sm:h-56" />
        </section>

        <section className="border-t border-border py-16" aria-labelledby="how">
          <h2 id="how" className="text-xl font-semibold tracking-tight">
            Как это устроено
          </h2>
          <ol className="mt-8 grid gap-8 sm:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title}>
                <span className="font-mono text-xs text-fg-subtle">{i + 1}</span>
                <h3 className="mt-2 font-medium">{s.title}</h3>
                <p className="mt-1.5 max-w-[36ch] leading-relaxed text-fg-muted">{s.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-10 text-fg-muted">
            Хотите проверить себя на время?{" "}
            <Link href="/practice" className="text-fg underline underline-offset-4 hover:no-underline">
              Тренировка
            </Link>
            : четыре нерешённые задачи под ваш уровень и таймер.
          </p>
        </section>

        <section className="border-t border-border py-16" aria-labelledby="paths">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="paths" className="text-xl font-semibold tracking-tight">
              Темы от основ до структур данных
            </h2>
            <Link href="/paths" className="shrink-0 text-fg-muted hover:text-fg">
              Все темы
            </Link>
          </div>
          <p className="mt-2 max-w-[60ch] text-fg-muted">
            В каждой теме задачи идут от простых к сложным. Начните с уровня, который вам по силам.
          </p>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {levels.map((level) => (
              <div key={level}>
                <h3 className="text-xs text-fg-subtle">{level}</h3>
                <ul className="mt-2 divide-y divide-border border-y border-border">
                  {paths
                    .filter((p) => p.level === level)
                    .map((p) => (
                      <li key={p.slug}>
                        <Link
                          href={`/paths/${p.slug}`}
                          className="flex items-baseline justify-between gap-3 py-2.5 transition-colors hover:text-accent"
                        >
                          <span className="truncate">{p.title}</span>
                          <span className="shrink-0 text-xs text-fg-subtle">
                            {plural(p.problemCount, ["задача", "задачи", "задач"])}
                          </span>
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {upcoming.length > 0 && (
          <section className="border-t border-border py-16" aria-labelledby="rounds">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="rounds" className="text-xl font-semibold tracking-tight">
                Ближайшие раунды
              </h2>
              <Link href="/olympiads" className="shrink-0 text-fg-muted hover:text-fg">
                Календарь
              </Link>
            </div>
            <ul className="mt-6 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
              {upcoming.map((c) => (
                <li key={c.id} className="min-w-0 border-b border-border">
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-baseline justify-between gap-3 py-3"
                  >
                    <span className="flex min-w-0 items-baseline gap-1">
                      <span className="truncate group-hover:underline">{c.name}</span>
                      <ArrowUpRight className="size-3 shrink-0 self-center text-fg-subtle" aria-hidden />
                    </span>
                    <span className="shrink-0 text-xs text-fg-muted">
                      <LocalTime iso={c.start} />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-xs text-fg-subtle sm:flex-row sm:justify-between sm:px-6">
          <p>Задачи и рейтинги: Codeforces API, AtCoder Problems, CSES. olymplab не связан с этими площадками.</p>
          <nav className="flex gap-4">
            <Link href="/overview" className="hover:text-fg">
              Обзор
            </Link>
            <Link href="/stats" className="hover:text-fg">
              Статистика
            </Link>
            <Link href="/privacy" className="hover:text-fg">
              Персональные данные
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
