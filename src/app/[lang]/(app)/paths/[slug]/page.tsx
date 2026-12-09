import type { Metadata } from "next";
import { alternates } from "@/lib/i18n";
import { Link } from "@/components/i18n";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Lightbulb } from "lucide-react";
import { getPath, getPaths } from "@/lib/db";
import { getLecture } from "@/lib/lectures";
import { Card, DifficultyBadge, ExternalLink, PageHeader } from "@/components/ui";
import { SolvedMark } from "@/components/progress/solved-mark";
import { PathProgress } from "@/components/progress/path-progress";
import { LectureReadMark } from "@/components/progress/lecture-read";
import { DiscussLink } from "@/components/discuss/discuss-link";
import { getHint } from "@/lib/hints";
import { getT, getLang } from "@/lib/i18n-server";

export async function generateMetadata({ params }: PageProps<"/[lang]/paths/[slug]">): Promise<Metadata> {
  const t = await getT();
  const path = await getPath((await params).slug, t.lang);
  if (!path) return {};
  return {
    title: path.title,
    alternates: alternates(await getLang(), `/paths/${path.slug}`),
    description: t("{0} {1} по порядку.", path.description, t.plural(path.problemCount, ["задача", "задачи", "задач"])),
  };
}

export async function generateStaticParams() {
  const paths = await getPaths();
  return paths.map((p) => ({ slug: p.slug }));
}

export default async function PathPage({ params }: PageProps<"/[lang]/paths/[slug]">) {
  const t = await getT();
  const { slug } = await params;
  const [path, lecture, paths] = await Promise.all([getPath(slug, t.lang), getLecture(slug, t.lang), getPaths(t.lang)]);
  if (!path) notFound();
  const index = paths.findIndex((p) => p.slug === slug);
  const next = index >= 0 ? paths[index + 1] : undefined;

  return (
    <>
      <Link href="/paths" className="mb-6 inline-flex items-center gap-1 text-fg-muted hover:text-fg">
        <ArrowLeft className="size-3.5" /> {t("Все темы")}
      </Link>
      <PageHeader title={path.title} description={path.description} />
      {lecture && (
        <Link
          href={`/paths/${slug}/lecture`}
          className="group mb-6 flex items-center gap-3 rounded-lg border border-border p-4 transition-colors hover:border-border-strong hover:bg-surface-hover"
        >
          <BookOpen className="size-5 shrink-0 text-accent" strokeWidth={1.75} />
          <span className="flex-1">
            <span className="flex items-center gap-2 font-medium text-fg">
              {t("Лекция по теме")} <LectureReadMark slug={slug} label />
            </span>
            <span className="text-fg-muted">{t("Идеи, шаблон кода и типичные ошибки,")} {lecture.minutes} {t("мин чтения")}</span>
          </span>
          <span className="text-fg-subtle transition-colors group-hover:text-fg">{t("Читать")}</span>
        </Link>
      )}
      <PathProgress urls={path.items.map((i) => i.url)} />
      <Card className="overflow-hidden">
        <ol className="divide-y divide-border">
          {path.problems.map((p, i) => (
            <li key={p.url} className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-surface-hover">
              <span className="w-5 font-mono text-xs text-fg-subtle">{i + 1}</span>
              <SolvedMark url={p.url} title={p.title} />
              <ExternalLink href={p.url} className="mr-auto min-w-0">
                {p.title}
              </ExternalLink>
              <span className="hidden sm:inline">
                <DifficultyBadge value={p.difficulty} />
              </span>
              <span className="hidden w-20 text-right text-xs text-fg-subtle sm:inline">{p.platform.name}</span>
              {getHint(p.id) ? (
                <Link
                  href={`/problems/${p.id}#hint`}
                  aria-label={t("Подсказка: {0}", p.title)}
                  title={t("Подсказка")}
                  className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-fg-subtle transition-colors hover:bg-surface-hover hover:text-fg"
                >
                  <Lightbulb className="size-3.5" />
                </Link>
              ) : (
                <span className="size-7 shrink-0" aria-hidden />
              )}
              <DiscussLink id={p.id} title={p.title} />
            </li>
          ))}
        </ol>
      </Card>
      {next && (
        <Link
          href={`/paths/${next.slug}`}
          className="group mt-6 flex items-center gap-3 rounded-lg border border-border p-4 transition-colors hover:border-border-strong hover:bg-surface-hover"
        >
          <span className="flex-1">
            <span className="block text-fg-muted">{t("Следующая тема")}</span>
            <span className="font-medium text-fg">{next.title}</span>
          </span>
          <ArrowRight className="size-4 shrink-0 text-fg-subtle transition-colors group-hover:text-fg" />
        </Link>
      )}
    </>
  );
}
