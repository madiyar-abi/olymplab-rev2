import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getDailyProblems, getProblem, getSimilarProblems } from "@/lib/db";
import { difficultyLabel } from "@/lib/data";
import { Card, DifficultyBadge, ExternalLink } from "@/components/ui";
import { DiscussLink } from "@/components/discuss/discuss-link";
import { SolvedMark } from "@/components/progress/solved-mark";
import { Comments } from "@/components/discuss/comments";

export async function generateMetadata({ params }: PageProps<"/problems/[id]">): Promise<Metadata> {
  const p = await getProblem((await params).id);
  if (!p) return {};
  return {
    title: `${p.title} (${p.platform.name})`,
    description: `Задача «${p.title}» на ${p.platform.name}: ${difficultyLabel[p.difficulty].toLowerCase()}${
      p.tags.length ? `, ${p.tags.join(", ")}` : ""
    }. Обсуждение и разборы на olymplab.`,
  };
}

// Остальные страницы задач рендерятся по запросу и кэшируются.
export async function generateStaticParams() {
  return (await getDailyProblems()).map((p) => ({ id: p.id }));
}

export default async function ProblemPage({ params }: PageProps<"/problems/[id]">) {
  const p = await getProblem((await params).id);
  if (!p) notFound();
  const similar = await getSimilarProblems(p);

  return (
    <div className="max-w-3xl">
      <Link href="/problems" className="mb-6 inline-flex items-center gap-1 text-fg-muted hover:text-fg">
        <ArrowLeft className="size-3.5" /> Все задачи
      </Link>

      <div className="flex items-start gap-3">
        <span className="mt-1.5">
          <SolvedMark url={p.url} />
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl font-medium tracking-tight">{p.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-fg-muted">
            <span>{p.platform.name}</span>
            <DifficultyBadge value={p.difficulty} />
            {p.rating != null && <span className="font-mono text-xs">рейтинг {p.rating}</span>}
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
              {t}
            </Link>
          ))}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <a
          href={p.url}
          target="_blank"
          rel="noreferrer"
          className="group inline-flex h-9 items-center gap-1.5 rounded-md bg-accent px-4 font-medium text-accent-fg transition-[opacity,transform] hover:opacity-90 active:scale-95"
        >
          Решать на {p.platform.name}
          <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
        {p.paths.length > 0 && (
          <p className="text-fg-muted">
            {p.paths.length > 1 ? "Входит в темы" : "Входит в тему"}:{" "}
            {p.paths.map((path, i) => (
              <span key={path.slug}>
                {i > 0 && ", "}
                <Link href={`/paths/${path.slug}`} className="text-fg hover:underline">
                  {path.title}
                </Link>
              </span>
            ))}
          </p>
        )}
      </div>

      <Comments problemId={p.id} />

      {similar.length > 0 && (
        <section className="mt-12">
          <h2 className="font-medium">Похожие задачи</h2>
          <p className="mb-3 text-xs text-fg-subtle">Тег «{p.tags[0]}», та же сложность</p>
          <Card className="overflow-hidden">
            <ul className="divide-y divide-border">
              {similar.map((s) => (
                <li key={s.id} className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-surface-hover">
                  <SolvedMark url={s.url} />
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
