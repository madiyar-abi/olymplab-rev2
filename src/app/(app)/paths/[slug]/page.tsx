import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPath, getPaths } from "@/lib/db";
import { plural } from "@/lib/data";
import { Card, DifficultyBadge, ExternalLink, PageHeader } from "@/components/ui";
import { SolvedMark } from "@/components/progress/solved-mark";
import { PathProgress } from "@/components/progress/path-progress";
import { DiscussLink } from "@/components/discuss/discuss-link";

export async function generateMetadata({ params }: PageProps<"/paths/[slug]">): Promise<Metadata> {
  const path = await getPath((await params).slug);
  if (!path) return {};
  return {
    title: path.title,
    description: `${path.description} ${plural(path.problemCount, ["задача", "задачи", "задач"])} по порядку.`,
  };
}

export async function generateStaticParams() {
  const paths = await getPaths();
  return paths.map((p) => ({ slug: p.slug }));
}

export default async function PathPage({ params }: PageProps<"/paths/[slug]">) {
  const { slug } = await params;
  const path = await getPath(slug);
  if (!path) notFound();

  return (
    <>
      <Link href="/paths" className="mb-6 inline-flex items-center gap-1 text-fg-muted hover:text-fg">
        <ArrowLeft className="size-3.5" /> Все темы
      </Link>
      <PageHeader title={path.title} description={path.description} />
      <PathProgress urls={path.items.map((i) => i.url)} />
      <Card className="overflow-hidden">
        <ol className="stagger divide-y divide-border">
          {path.problems.map((p, i) => (
            <li key={p.url} className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-surface-hover">
              <span className="w-5 font-mono text-xs text-fg-subtle">{i + 1}</span>
              <SolvedMark url={p.url} />
              <ExternalLink href={p.url} className="mr-auto min-w-0">
                {p.title}
              </ExternalLink>
              <span className="hidden sm:inline">
                <DifficultyBadge value={p.difficulty} />
              </span>
              <span className="hidden w-20 text-right text-xs text-fg-subtle sm:inline">{p.platform.name}</span>
              <DiscussLink id={p.id} title={p.title} />
            </li>
          ))}
        </ol>
      </Card>
    </>
  );
}
