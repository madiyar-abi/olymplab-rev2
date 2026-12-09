import { Link } from "@/components/i18n";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { filtersToQuery, type ProblemFilters } from "@/lib/catalog";

const btn = "inline-flex h-8 items-center gap-1 rounded-md border border-border px-3 transition-colors";

export function Pagination({ filters, pages }: { filters: ProblemFilters; pages: number }) {
  if (pages <= 1 && filters.page === 1) return null;
  const prev = filters.page > 1 ? `/problems${filtersToQuery(filters, { page: filters.page - 1 })}` : null;
  const next = filters.page < pages ? `/problems${filtersToQuery(filters, { page: filters.page + 1 })}` : null;

  return (
    <nav className="mt-4 flex items-center justify-between gap-3" aria-label="Страницы">
      {prev ? (
        <Link href={prev} className={`${btn} hover:bg-surface-hover`}>
          <ChevronLeft className="size-3.5" /> Назад
        </Link>
      ) : (
        <span className={`${btn} text-fg-subtle opacity-50`} aria-disabled>
          <ChevronLeft className="size-3.5" /> Назад
        </span>
      )}
      <span className="text-xs text-fg-muted">
        Страница {Math.min(filters.page, pages)} из {pages}
      </span>
      {next ? (
        <Link href={next} className={`${btn} hover:bg-surface-hover`}>
          Дальше <ChevronRight className="size-3.5" />
        </Link>
      ) : (
        <span className={`${btn} text-fg-subtle opacity-50`} aria-disabled>
          Дальше <ChevronRight className="size-3.5" />
        </span>
      )}
    </nav>
  );
}
