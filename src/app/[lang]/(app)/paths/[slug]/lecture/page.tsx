import type { Metadata } from "next";
import { alternates } from "@/lib/i18n";
import { Link } from "@/components/i18n";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";
import { getPath, getPaths } from "@/lib/db";
import { getLecture } from "@/lib/lectures";
import { Markdown, Toc } from "@/components/markdown";
import { MarkLectureRead } from "@/components/progress/lecture-read";
import { getT, getLang } from "@/lib/i18n-server";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/paths/[slug]/lecture">): Promise<Metadata> {
  const t = await getT();
  const path = await getPath((await params).slug, t.lang);
  if (!path) return {};
  return {
    title: t("{0}: лекция", path.title),
    alternates: alternates(await getLang(), `/paths/${path.slug}/lecture`),
    description: t("Конспект темы «{0}»: идеи, шаблоны кода и типичные ошибки.", path.title),
  };
}

export async function generateStaticParams() {
  return (await getPaths()).map((p) => ({ slug: p.slug }));
}

export default async function LecturePage({
  params,
}: PageProps<"/[lang]/paths/[slug]/lecture">) {
  const t = await getT();
  const { slug } = await params;
  const [path, lecture] = await Promise.all([getPath(slug, t.lang), getLecture(slug, t.lang)]);
  if (!path || !lecture) notFound();
  const first = path.problems[0];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: t("{0}: лекция", path.title),
    inLanguage: lecture.lang,
    learningResourceType: "lecture",
    educationalLevel: path.level,
    timeRequired: `PT${lecture.minutes}M`,
    url: `https://www.olymplab.dev/paths/${slug}/lecture`,
  };

  return (
    <div className="xl:grid xl:grid-cols-[minmax(0,68ch)_200px] xl:gap-14">
      <article className="min-w-0">
        <Link
          href={`/paths/${slug}`}
          className="mb-6 inline-flex items-center gap-1 text-fg-muted hover:text-fg"
        >
          <ArrowLeft className="size-3.5" /> {path.title}
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">{path.title}</h1>
        <p className="mb-8 mt-1 text-fg-subtle">
          {t("Лекция,")} {lecture.minutes} {t("мин чтения")}
        </p>
        <details className="group mb-8 rounded-lg border border-border bg-bg-alt xl:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 font-medium [&::-webkit-details-marker]:hidden">
            {t("Содержание")}
            <ChevronDown className="size-4 text-fg-subtle transition-transform group-open:rotate-180" />
          </summary>
          <div className="px-4 pb-4">
            <Toc blocks={lecture.blocks} heading={false} />
          </div>
        </details>
        <Markdown blocks={lecture.blocks} />
        <div className="mt-12">
          <MarkLectureRead slug={slug} />
        </div>
        <div className="mt-4 flex flex-col gap-3 rounded-lg border border-border bg-bg-alt p-4 sm:flex-row sm:items-center">
          <p className="flex-1 text-fg-muted">
            {t("Теперь закрепите на задачах: в теме их")} {path.problemCount}{t(", от простых к сложным.")}
            {first && <> {t("Первая: «{0}».", first.title)}</>}
          </p>
          <Link
            href={`/paths/${slug}`}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md bg-accent px-4 font-medium text-accent-fg transition-[opacity,transform] hover:opacity-90 active:scale-95"
          >
            {t("К задачам")} <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </article>
      <aside className="hidden xl:block">
        <div className="sticky top-8">
          <Toc blocks={lecture.blocks} />
        </div>
      </aside>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
