import type { Metadata } from "next";
import { alternates } from "@/lib/i18n";
import { Link } from "@/components/i18n";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { getDailyProblems, getProblem, getSimilarProblems } from "@/lib/db";
import { difficultyLabel } from "@/lib/data";
import { tourYear } from "@/lib/archive";
import { Card, DifficultyBadge, ExternalLink } from "@/components/ui";
import { DiscussLink } from "@/components/discuss/discuss-link";
import { SolvedMark } from "@/components/progress/solved-mark";
import { BookmarkButton } from "@/components/progress/bookmarks";
import { Comments } from "@/components/discuss/comments";
import { getLectureSlugs, getWalkthroughs } from "@/lib/lectures";
import { getHint } from "@/lib/hints";
import { Hint } from "@/components/problem/hint";
import { getT, getLang } from "@/lib/i18n-server";
import { sourceLabel, tagLabel } from "@/lib/i18n-data";

export async function generateMetadata({ params }: PageProps<"/[lang]/problems/[id]">): Promise<Metadata> {
  const tr = await getT();
  const p = await getProblem((await params).id, tr.lang);
  if (!p) return {};
  return {
    title: `${p.title} (${p.platform.name})`,
    alternates: alternates(await getLang(), `/problems/${p.id}`),
    description: tr("Задача «{0}» на {1}: {2}{3}. Обсуждение и разборы на olymplab.", p.title, p.platform.name, tr(difficultyLabel[p.difficulty]).toLowerCase(), p.tags.length ? `, ${p.tags.map((t) => tagLabel(t, tr.lang)).join(", ")}` : ""),
  };
}

// Остальные страницы задач рендерятся по запросу и кэшируются.
export async function generateStaticParams() {
  return (await getDailyProblems()).map((p) => ({ id: p.id }));
}

export default async function ProblemPage({ params }: PageProps<"/[lang]/problems/[id]">) {
  const tr = await getT();
  const p = await getProblem((await params).id, tr.lang);
  if (!p) notFound();
  const [similar, lectures, walkthroughs] = await Promise.all([getSimilarProblems(p, tr.lang), getLectureSlugs(), getWalkthroughs(tr.lang)]);
  const walkthrough = walkthroughs[p.id];
  const hint = getHint(p.id, tr.lang);

  return (
    <div className="max-w-3xl">
      <Link href="/problems" className="mb-6 inline-flex items-center gap-1 text-fg-muted hover:text-fg">
        <ArrowLeft className="size-3.5" /> {tr("Все задачи")}
      </Link>

      <div className="flex items-start gap-3">
        <span className="mt-1.5">
          <SolvedMark url={p.url} title={p.title} />
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl font-medium tracking-tight">{p.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-fg-muted">
            {p.source ? (
              <Link href={`/olympiads/${p.platform.id}#y${tourYear(p.source)}`} className="hover:text-fg hover:underline">
                {sourceLabel(p.source, tr.lang)}
              </Link>
            ) : (
              <span>{p.platform.name}</span>
            )}
            <DifficultyBadge value={p.difficulty} />
            {p.rating != null && <span className="font-mono text-xs">{tr("рейтинг")} {p.rating}</span>}
          </div>
        </div>
      </div>

      {p.tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {p.tags.map((t) => (
            <Link
              key={t}
              href={`/problems?tag=${encodeURIComponent(t)}`}
              className="rounded border border-border px-1.5 py-px font-mono text-[11px] text-fg-muted transition-colors hover:border-border-strong hover:text-fg"
            >
              {tagLabel(t, tr.lang)}
            </Link>
          ))}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <a
          href={p.url}
          target="_blank"
          rel="noreferrer"
          className="group inline-flex h-9 items-center gap-1.5 rounded-md bg-accent px-4 font-medium text-accent-fg transition-[opacity,transform] hover:opacity-90 active:scale-95"
        >
          {tr("Решать на")} {p.url.startsWith("https://qoj.ac/") ? "QOJ" : p.url.startsWith("https://oj.uz/") ? "oj.uz" : p.platform.name}
          <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </a>
        <BookmarkButton id={p.id} title={p.title} />
      </div>

      {hint && <Hint text={hint} />}

      {p.paths.map((path) => (
        <div
          key={path.slug}
          className="mt-6 flex flex-col gap-2 rounded-lg border border-border bg-bg-alt px-4 py-3 sm:flex-row sm:items-center"
        >
          <p className="flex-1 text-fg-muted">
            {tr("Тема")}{" "}
            <Link href={`/paths/${path.slug}`} className="text-fg hover:underline">
              {path.title}
            </Link>
            <span className="ml-2 whitespace-nowrap font-mono text-xs text-fg-subtle">
              {path.position} / {path.total}
            </span>
            {lectures.includes(path.slug) && (
              <Link
                href={
                  walkthrough?.slug === path.slug
                    ? `/paths/${path.slug}/lecture#${walkthrough.anchor}`
                    : `/paths/${path.slug}/lecture`
                }
                className="block py-1 text-xs text-fg-muted underline-offset-2 hover:text-fg hover:underline sm:ml-3 sm:inline sm:py-0"
              >
                {walkthrough?.slug === path.slug ? tr("Разбор в лекции") : tr("Лекция по теме")}
              </Link>
            )}
          </p>
          {path.next ? (
            <Link
              href={`/problems/${path.next.id}`}
              className="group inline-flex items-center gap-1.5 text-fg-muted hover:text-fg"
            >
              {tr("Следующая:")} <span className="text-fg">{path.next.title}</span>
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          ) : (
            <span className="text-xs text-fg-subtle">{tr("Последняя задача темы")}</span>
          )}
        </div>
      ))}

      <Comments target={{ problem_id: p.id }} />

      {similar.length > 0 && (
        <section className="mt-12">
          <h2 className="font-medium">{tr("Похожие задачи")}</h2>
          <p className="mb-3 text-xs text-fg-subtle">{tr("Тег «{0}», та же сложность", tagLabel(p.tags[0], tr.lang))}</p>
          <Card className="overflow-hidden">
            <ul className="divide-y divide-border">
              {similar.map((s) => (
                <li key={s.id} className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-surface-hover">
                  <SolvedMark url={s.url} title={s.title} />
                  <ExternalLink href={s.url} className="mr-auto min-w-0">
                    {s.title}
                  </ExternalLink>
                  <span className="hidden text-xs text-fg-subtle sm:inline">{s.platform.name}</span>
                  <DiscussLink id={s.id} title={s.title} />
                </li>
              ))}
            </ul>
          </Card>
        </section>
      )}
    </div>
  );
}
