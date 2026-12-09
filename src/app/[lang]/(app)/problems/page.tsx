import { Suspense } from "react";
import { PageHeader } from "@/components/ui";
import { parseFilters } from "@/lib/catalog";
import { getPlatforms, getProblemsPage, PAGE_SIZE } from "@/lib/db";
import { ProblemFilters } from "./problem-filters";
import { ProblemList } from "./problem-list";
import { Pagination } from "./pagination";
import { HideSolvedToggle } from "@/components/progress/hide-solved";
import { getT, pageMeta } from "@/lib/i18n-server";

export const generateMetadata = () => pageMeta({ path: "/problems", title: "Задачи", description: "Каталог задач Codeforces, AtCoder и CSES с фильтрами по сложности, площадке и тегам." });

export default async function ProblemsPage({ searchParams }: PageProps<"/[lang]/problems">) {
  const t = await getT();
  return (
    <>
      <PageHeader title={t("Задачи")} description={t("Решаешь на самой площадке, а здесь ищешь, что решать дальше.")} />
      <Suspense fallback={<ResultsSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Results({ searchParams }: { searchParams: PageProps<"/[lang]/problems">["searchParams"] }) {
  const t = await getT();
  const filters = parseFilters(await searchParams);
  const [{ items, total }, platforms] = await Promise.all([getProblemsPage(filters, t.lang), getPlatforms(t.lang)]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <ProblemFilters filters={filters} platforms={platforms} />
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-fg-subtle" aria-live="polite">
          {total === 0 ? t("Ничего не нашлось") : t("Найдено: {0}", t.plural(total, ["задача", "задачи", "задач"]))}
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
