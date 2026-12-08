"use client";

import { useState } from "react";
import { LayoutGrid, List, Search, Shuffle } from "lucide-react";
import { difficultyLabel, type Difficulty, type Platform, type Problem } from "@/lib/data";
import { Card, DifficultyBadge, ExternalLink, ProblemCard, Tag } from "@/components/ui";

const control =
  "h-8 rounded-md border border-border bg-transparent px-3 text-fg outline-none transition-colors hover:border-border-strong focus:border-border-strong";

export function ProblemBrowser({ problems, platforms }: { problems: Problem[]; platforms: Platform[] }) {
  const [query, setQuery] = useState("");
  const [platform, setPlatform] = useState("all");
  const [difficulty, setDifficulty] = useState<"all" | Difficulty>("all");
  const [view, setView] = useState<"grid" | "list">("list");

  const q = query.trim().toLowerCase();
  const filtered = problems.filter(
    (p) =>
      (platform === "all" || p.platform.id === platform) &&
      (difficulty === "all" || p.difficulty === difficulty) &&
      (!q || p.title.toLowerCase().includes(q) || p.tags.some((t) => t.includes(q))),
  );

  function openRandom() {
    if (filtered.length === 0) return;
    const p = filtered[Math.floor(Math.random() * filtered.length)];
    window.open(p.url, "_blank", "noreferrer");
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-auto">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-fg-subtle" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Название или тег"
            className={`${control} w-full pl-8 placeholder:text-fg-subtle sm:w-64`}
          />
        </div>
        <select value={platform} onChange={(e) => setPlatform(e.target.value)} className={control}>
          <option value="all">Все платформы</option>
          {platforms.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value as "all" | Difficulty)}
          className={control}
        >
          <option value="all">Любая сложность</option>
          {(Object.keys(difficultyLabel) as Difficulty[]).map((d) => (
            <option key={d} value={d}>
              {difficultyLabel[d]}
            </option>
          ))}
        </select>

        <div className="ml-auto flex items-center gap-2">
          <div className="flex rounded-md border border-border p-0.5">
            {(["grid", "list"] as const).map((v) => {
              const Icon = v === "grid" ? LayoutGrid : List;
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => setView(v)}
                  aria-label={v === "grid" ? "Сеткой" : "Списком"}
                  className={`grid size-7 place-items-center rounded ${
                    view === v ? "bg-surface-hover text-fg" : "text-fg-subtle hover:text-fg"
                  }`}
                >
                  <Icon className="size-3.5" />
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={openRandom}
            className="inline-flex h-8 items-center gap-2 rounded-md bg-accent px-3 font-medium text-accent-fg transition-[opacity,transform] hover:opacity-90 active:scale-95"
          >
            <Shuffle className="size-3.5" />
            Случайная
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="p-10 text-center text-fg-muted">Ничего не нашлось</Card>
      ) : view === "list" ? (
        <Card className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-border bg-bg-alt text-xs text-fg-muted">
              <tr>
                <th className="px-4 py-2.5 font-normal">Задача</th>
                <th className="px-4 py-2.5 font-normal">Платформа</th>
                <th className="px-4 py-2.5 font-normal">Сложность</th>
                <th className="hidden px-4 py-2.5 font-normal md:table-cell">Теги</th>
              </tr>
            </thead>
            <tbody className="stagger divide-y divide-border">
              {filtered.map((p) => (
                <tr key={p.id} className="transition-colors hover:bg-surface-hover">
                  <td className="px-4 py-3">
                    <ExternalLink href={p.url}>{p.title}</ExternalLink>
                  </td>
                  <td className="px-4 py-3 text-fg-muted">{p.platform.name}</td>
                  <td className="px-4 py-3">
                    <DifficultyBadge value={p.difficulty} />
                  </td>
                  <td className="hidden px-4 py-3 md:table-cell">
                    <div className="flex flex-wrap gap-1.5">
                      {p.tags.map((t) => (
                        <Tag key={t}>{t}</Tag>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : (
        <div className="stagger grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <ProblemCard key={p.id} problem={p} />
          ))}
        </div>
      )}
    </div>
  );
}
