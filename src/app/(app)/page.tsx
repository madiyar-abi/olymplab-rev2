import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatDate } from "@/lib/data";
import { getOlympiads, getProblems } from "@/lib/db";
import { ExternalLink, PageHeader, ProblemCard } from "@/components/ui";

export default async function OverviewPage() {
  const [problems, olympiads] = await Promise.all([getProblems(), getOlympiads()]);
  const featured = problems.slice(0, 6);
  const upcoming = olympiads.slice(0, 5);

  return (
    <>
      <PageHeader title="Обзор" description="Задачи и олимпиады со всех площадок в одном месте." />

      <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-medium">Подборка на сегодня</h2>
            <Link href="/problems" className="inline-flex items-center gap-1 text-fg-muted hover:text-fg">
              Все задачи <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="stagger grid gap-3 sm:grid-cols-2">
            {featured.map((p) => (
              <ProblemCard key={p.id} problem={p} />
            ))}
          </div>
        </section>

        <aside>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-medium">Ближайшие события</h2>
            <Link href="/olympiads" className="text-fg-muted hover:text-fg">
              Календарь
            </Link>
          </div>
          <ul className="stagger divide-y divide-border border-y border-border">
            {upcoming.map((o) => (
              <li key={o.id} className="flex items-center justify-between gap-3 py-3">
                <ExternalLink href={o.url}>{o.name}</ExternalLink>
                <span className="shrink-0 font-mono text-xs text-fg-muted">{formatDate(o.start)}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </>
  );
}
