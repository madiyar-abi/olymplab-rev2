import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/ui";
import { parseFilters } from "@/lib/catalog";
import { getPlatforms, getProblemsPage, PAGE_SIZE } from "@/lib/db";
import { plural } from "@/lib/data";
import { ProblemFilters } from "./problem-filters";
import { ProblemList } from "./problem-list";
import { Pagination } from "./pagination";
import { HideSolvedToggle } from "@/components/progress/hide-solved";

export const metadata: Metadata = { alternates: { canonical: "/problems" }, title: "Задачи", description: "Каталог задач Codeforces, AtCoder и CSES с фильтрами по сложности, площадке и тегам." };

export default function ProblemsPage({ searchParams }: PageProps<"/[lang]/problems">) {
  return (
    <>
      <PageHeader title="Задачи" description="Решаешь на самой площадке, а здесь ищешь, что решать дальше." />
      <Suspense fallback={<ResultsSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Results({ searchParams }: { searchParams: PageProps<"/[lang]/problems">["searchParams"] }) {
  const filters = parseFilters(await searchParams);
  const [{ items, total }, platforms] = await Promise.all([getProblemsPage(filters), getPlatforms()]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <ProblemFilters filters={filters} platforms={platforms} />
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-fg-subtle" aria-live="polite">
          {total === 0 ? "Ничего не нашлось" : `Найдено: ${plural(total, ["задача", "задачи", "задач"])}`}
        </p>
        <HideSolvedToggle urls={items.map((p) => p.url)} />
      </div>
      <ProblemList items={items} filters={filters} total={total} />
      <Pagination filters={filters} pages={pages} />
    </>
  );
}

function ResultsSkeleton() {
  return (
    <div className="animate-pulse" aria-busy="true">
      <div className="mb-4 h-8 w-full max-w-xl rounded-md bg-surface-hover" />
      <div className="h-96 rounded-lg border border-border bg-surface" />
    </div>
  );
}
