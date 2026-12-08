"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, BarChart3 } from "lucide-react";
import { difficultyLabel, plural } from "@/lib/data";
import { computeStats, type CatalogIndex } from "@/lib/stats";
import { Card } from "@/components/ui";
import { ProgressButton } from "./progress-button";
import { PathProgress } from "./path-progress";
import { useProgress } from "./provider";

type PathLite = { slug: string; title: string; urls: string[] };

function Bar({ value, max, className = "from-[#7c86ff] to-[#c084fc]" }: { value: number; max: number; className?: string }) {
  const pct = max ? Math.max(Math.round((value / max) * 100), value ? 2 : 0) : 0;
  return (
    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-hover">
      <div className={`h-full rounded-full bg-gradient-to-r transition-[width] duration-500 ${className}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

function Row({ label, solved, total }: { label: React.ReactNode; solved: number; total: number }) {
  return (
    <li className="flex items-center gap-3">
      <span className="w-28 shrink-0 truncate text-fg-muted">{label}</span>
      <Bar value={solved} max={total} />
      <span className="w-20 shrink-0 text-right font-mono text-xs text-fg-muted">
        {solved} / {total}
      </span>
    </li>
  );
}

const diffColor = { easy: "from-emerald-500 to-emerald-400", medium: "from-amber-500 to-amber-400", hard: "from-rose-500 to-rose-400" };

export function StatsView({ index, paths }: { index: CatalogIndex; paths: PathLite[] }) {
  const { isSolved, hasAny, syncedCount, manualCount } = useProgress();
  const stats = useMemo(() => computeStats(index, isSolved), [index, isSolved]);

  if (!hasAny) {
    return (
      <Card className="flex flex-col items-center gap-3 p-14 text-center">
        <BarChart3 className="size-6 text-fg-subtle" strokeWidth={1.5} />
        <p className="font-medium">Пока нечего считать</p>
        <p className="max-w-sm text-fg-muted">
          Укажите ники Codeforces и AtCoder — решённые задачи подтянутся сами. Задачи CSES отмечайте кружком.
        </p>
        <ProgressButton />
      </Card>
    );
  }

  const finished = paths.filter((p) => p.urls.length > 0 && p.urls.every(isSolved)).length;
  const maxTag = stats.topTags[0]?.solved ?? 0;

  return (
    <div className="stagger flex flex-col gap-6">
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { value: syncedCount + manualCount, label: "решено всего", hint: "по никам и вручную" },
          { value: stats.solved, label: `из ${stats.total} в каталоге`, hint: `${Math.round((stats.solved / stats.total) * 100)}% каталога olymplab` },
          { value: finished, label: `из ${paths.length} тем пройдено`, hint: "все задачи темы решены" },
        ].map((t) => (
          <Card key={t.label} className="p-5">
            <p className="text-3xl font-medium tracking-tight">{t.value}</p>
            <p className="mt-1">{t.label}</p>
            <p className="text-xs text-fg-subtle">{t.hint}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 font-medium">По сложности</h2>
          <ul className="flex flex-col gap-3">
            {stats.byDifficulty.map((d) => (
              <li key={d.key} className="flex items-center gap-3">
                <span className="w-28 shrink-0 text-fg-muted">{difficultyLabel[d.key]}</span>
                <Bar value={d.solved} max={d.total} className={diffColor[d.key]} />
                <span className="w-20 shrink-0 text-right font-mono text-xs text-fg-muted">
                  {d.solved} / {d.total}
                </span>
              </li>
            ))}
          </ul>
          <h2 className="mb-4 mt-8 font-medium">По площадкам</h2>
          <ul className="flex flex-col gap-3">
            {stats.byPlatform.map((p) => (
              <Row key={p.name} label={p.name} solved={p.solved} total={p.total} />
            ))}
          </ul>
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 font-medium">Темы</h2>
          <ul className="flex flex-col gap-2.5">
            {paths.map((p) => (
              <li key={p.slug} className="flex items-center justify-between gap-3">
                <Link href={`/paths/${p.slug}`} className="min-w-0 truncate text-fg-muted transition-colors hover:text-fg">
                  {p.title}
                </Link>
                <PathProgress urls={p.urls} compact />
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {stats.topTags.length > 0 && (
          <Card className="p-5">
            <h2 className="mb-4 font-medium">Чаще всего решаете</h2>
            <ul className="flex flex-col gap-3">
              {stats.topTags.map((t) => (
                <li key={t.tag} className="flex items-center gap-3">
                  <span className="w-28 shrink-0 truncate text-fg-muted">{t.tag}</span>
                  <Bar value={t.solved} max={maxTag} />
                  <span className="w-20 shrink-0 text-right font-mono text-xs text-fg-muted">{t.solved}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}
        {stats.solved >= 10 && (
          <Card className="p-5">
            <h2 className="font-medium">Что подтянуть</h2>
            <p className="mb-4 text-xs text-fg-subtle">Теги, где решена наименьшая доля задач каталога</p>
            <ul className="flex flex-col divide-y divide-border">
              {stats.weakTags.map((t) => (
                <li key={t.tag}>
                  <Link
                    href={`/problems?tag=${encodeURIComponent(t.tag)}`}
                    className="group flex items-center gap-3 py-2.5 transition-colors"
                  >
                    <span className="flex-1 text-fg">{t.tag}</span>
                    <span className="text-xs text-fg-subtle">
                      {t.solved} из {plural(t.total, ["задачи", "задач", "задач"])}
                    </span>
                    <ArrowRight className="size-3.5 text-fg-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-fg" />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </div>
  );
}
