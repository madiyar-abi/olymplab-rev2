import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPath, getPaths } from "@/lib/db";
import { Card, ExternalLink, PageHeader } from "@/components/ui";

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
      <Card className="overflow-hidden">
        <ol className="stagger divide-y divide-border">
          {path.problems.map((p, i) => (
            <li key={p.url} className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-surface-hover">
              <span className="w-6 font-mono text-xs text-fg-subtle">{i + 1}</span>
              <ExternalLink href={p.url}>{p.title}</ExternalLink>
              <span className="ml-auto text-xs text-fg-subtle">{p.platform.name}</span>
            </li>
          ))}
        </ol>
      </Card>
    </>
  );
}
