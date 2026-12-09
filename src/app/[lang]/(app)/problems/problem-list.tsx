import { Link } from "@/components/i18n";
import { filtersToQuery, type ProblemFilters } from "@/lib/catalog";
import type { Problem } from "@/lib/data";
import { Card, DifficultyBadge, ExternalLink, ProblemCard } from "@/components/ui";
import { SolvedMark } from "@/components/progress/solved-mark";
import { BookmarkButton } from "@/components/progress/bookmarks";
import { UnlessHidden } from "@/components/progress/hide-solved";
import { DiscussLink } from "@/components/discuss/discuss-link";
import { getT } from "@/lib/i18n-server";
import { sourceLabel, tagLabel } from "@/lib/i18n-data";
import type { Lang } from "@/lib/i18n";

function TagLink({ tag, filters, lang }: { tag: string; filters: ProblemFilters; lang: Lang }) {
  return (
    <Link
      href={`/problems${filtersToQuery(filters, { tag, page: 1 })}`}
      scroll={false}
      className="rounded border border-border px-1.5 py-px font-mono text-[11px] text-fg-muted transition-colors hover:border-border-strong hover:text-fg"
    >
      {tagLabel(tag, lang)}
    </Link>
  );
}

export async function ProblemList({ items, filters, total }: { items: Problem[]; filters: ProblemFilters; total: number }) {
  const tr = await getT();
  if (items.length === 0 && total > 0) {
    return (
      <Card className="p-10 text-center text-fg-muted">
        {tr("Такой страницы нет.")}{" "}
        <Link href={`/problems${filtersToQuery(filters, { page: 1 })}`} className="text-fg underline underline-offset-4">
          {tr("К первой странице")}
        </Link>
      </Card>
    );
  }
  if (items.length === 0) {
    return (
      <Card className="p-10 text-center text-fg-muted">
        {tr("Под эти фильтры задач нет.")}{" "}
        <Link href="/problems" className="text-fg underline underline-offset-4">
          {tr("Сбросить фильтры")}
        </Link>
      </Card>
    );
  }

  if (filters.view === "grid") {
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => (
          <UnlessHidden key={p.id} url={p.url}>
            <ProblemCard problem={p} />
          </UnlessHidden>
        ))}
      </div>
    );
  }

  return (
    <Card className="overflow-x-auto">
      <table className="w-full text-left">
        <thead className="border-b border-border bg-bg-alt text-xs text-fg-muted">
          <tr>
            <th className="px-4 py-2.5 font-normal">{tr("Задача")}</th>
            <th className="hidden px-4 py-2.5 font-normal sm:table-cell">{tr("Платформа")}</th>
            <th className="hidden px-4 py-2.5 font-normal sm:table-cell">{tr("Сложность")}</th>
            <th className="hidden px-4 py-2.5 font-normal sm:table-cell" title={tr("Рейтинг Codeforces или оценка AtCoder Problems")}>
              {tr("Рейтинг")}
            </th>
            <th className="hidden px-4 py-2.5 font-normal md:table-cell">{tr("Теги")}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {items.map((p) => (
            <UnlessHidden key={p.id} url={p.url}>
              <tr className="transition-colors hover:bg-surface-hover">
                <td className="px-4 py-3">
                  <span className="flex items-center gap-3">
                    <SolvedMark url={p.url} title={p.title} />
                    <span className="min-w-0">
                      <ExternalLink href={p.url}>{p.title}</ExternalLink>
                      {p.source && <span className="mt-0.5 block text-xs text-fg-subtle">{sourceLabel(p.source, tr.lang)}</span>}
                      {/* на телефоне колонки площадки и сложности скрыты — показываем их под названием */}
                      <span className="mt-0.5 flex items-center gap-2 text-xs text-fg-subtle sm:hidden">
                        {p.platform.name} <DifficultyBadge value={p.difficulty} />
                      </span>
                    </span>
                    <span className="ml-auto flex">
                      <BookmarkButton id={p.id} title={p.title} compact />
                      <DiscussLink id={p.id} title={p.title} />
                    </span>
                  </span>
                </td>
                <td className="hidden whitespace-nowrap px-4 py-3 text-fg-muted sm:table-cell">{p.platform.name}</td>
                <td className="hidden whitespace-nowrap px-4 py-3 sm:table-cell">
                  <DifficultyBadge value={p.difficulty} />
                </td>
                <td className="hidden px-4 py-3 font-mono text-xs text-fg-muted sm:table-cell">{p.rating ?? "—"}</td>
                <td className="hidden px-4 py-3 md:table-cell">
                  <div className="flex flex-wrap gap-1.5">
                    {p.tags.map((t) => (
                      <TagLink key={t} tag={t} filters={filters} lang={tr.lang} />
                    ))}
                  </div>
                </td>
              </tr>
            </UnlessHidden>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
