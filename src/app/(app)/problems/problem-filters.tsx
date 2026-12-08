"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LayoutGrid, List, Search, Shuffle, X } from "lucide-react";
import { difficultyLabel, type Difficulty, type Platform } from "@/lib/data";
import { filtersToQuery, type ProblemFilters as Filters } from "@/lib/catalog";

const control =
  "h-8 rounded-md border border-border bg-transparent px-3 text-fg outline-none transition-colors hover:border-border-strong focus:border-border-strong";

export function ProblemFilters({ filters, platforms }: { filters: Filters; platforms: Platform[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState(filters.q ?? "");
  const [pushedQ, setPushedQ] = useState(filters.q ?? "");
  const [seenQ, setSeenQ] = useState(filters.q ?? "");

  // Адрес поменялся не из поля поиска (сброс фильтров, «назад» в браузере) — подтягиваем текст.
  if ((filters.q ?? "") !== seenQ) {
    setSeenQ(filters.q ?? "");
    if ((filters.q ?? "") !== pushedQ) {
      setPushedQ(filters.q ?? "");
      setQuery(filters.q ?? "");
    }
  }

  function go(overrides: Partial<Filters>) {
    // Любая смена фильтра возвращает на первую страницу.
    startTransition(() => router.replace(pathname + filtersToQuery(filters, { page: 1, ...overrides }), { scroll: false }));
  }

  // Поиск с задержкой, чтобы не дёргать сервер на каждую букву.
  useEffect(() => {
    if (query.trim() === (filters.q ?? "")) return;
    const t = setTimeout(() => {
      setPushedQ(query.trim());
      go({ q: query.trim() || undefined });
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  return (
    <div className={`mb-4 flex flex-wrap items-center gap-2 transition-opacity ${pending ? "opacity-60" : ""}`}>
      <div className="relative w-full sm:w-auto">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-fg-subtle" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Название задачи"
          aria-label="Поиск по названию"
          className={`${control} w-full pl-8 placeholder:text-fg-subtle sm:w-64`}
        />
      </div>
      <select
        value={filters.platform ?? ""}
        onChange={(e) => go({ platform: e.target.value || undefined })}
        aria-label="Платформа"
        className={control}
      >
        <option value="">Все платформы</option>
        {platforms.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
      <select
        value={filters.difficulty ?? ""}
        onChange={(e) => go({ difficulty: (e.target.value || undefined) as Difficulty | undefined })}
        aria-label="Сложность"
        className={control}
      >
        <option value="">Любая сложность</option>
        {(Object.keys(difficultyLabel) as Difficulty[]).map((d) => (
          <option key={d} value={d}>
            {difficultyLabel[d]}
          </option>
        ))}
      </select>
      <select
        value={filters.sort ?? ""}
        onChange={(e) => go({ sort: e.target.value === "hard" ? "hard" : undefined })}
        aria-label="Порядок"
        className={control}
      >
        <option value="">Сначала простые</option>
        <option value="hard">Сначала сложные</option>
      </select>
      {filters.tag && (
        <button
          type="button"
          onClick={() => go({ tag: undefined })}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-accent/40 bg-accent-soft px-2.5 text-fg transition-colors hover:border-accent"
        >
          #{filters.tag}
          <X className="size-3.5" aria-label="Убрать тег" />
        </button>
      )}

      <div className="ml-auto flex items-center gap-2">
        <div className="flex rounded-md border border-border p-0.5">
          {(["grid", "list"] as const).map((v) => {
            const Icon = v === "grid" ? LayoutGrid : List;
            return (
              <button
                key={v}
                type="button"
                onClick={() => go({ view: v, page: filters.page })}
                aria-label={v === "grid" ? "Сеткой" : "Списком"}
                aria-pressed={filters.view === v}
                className={`grid size-7 place-items-center rounded transition-colors ${
                  filters.view === v ? "bg-surface-hover text-fg" : "text-fg-subtle hover:text-fg"
                }`}
              >
                <Icon className="size-3.5" />
              </button>
            );
          })}
        </div>
        <a
          href={`/api/random${filtersToQuery(filters, { page: 1, view: "list" })}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-8 items-center gap-2 rounded-md bg-accent px-3 font-medium text-accent-fg transition-[opacity,transform] hover:opacity-90 active:scale-95"
        >
          <Shuffle className="size-3.5" />
          Случайная
        </a>
      </div>
    </div>
  );
}
