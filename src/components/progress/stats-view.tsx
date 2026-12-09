"use client";

import { useMemo } from "react";
import { Link, useT } from "@/components/i18n";
import { ArrowRight, BarChart3 } from "lucide-react";
import { difficultyLabel } from "@/lib/data";
import { computeStats, type CatalogIndex } from "@/lib/stats";
import { rankColor } from "@/lib/ranks";
import { Card } from "@/components/ui";
import { ProgressButton } from "./progress-button";
import { PathProgress } from "./path-progress";
import { ActivityHeatmap } from "./activity-heatmap";
import { useProgress } from "./provider";
import { tagLabel } from "@/lib/i18n-data";

type PathLite = { slug: string; title: string; urls: string[] };

export function Bar({ value, max, className = "from-[#7c86ff] to-[#c084fc]" }: { value: number; max: number; className?: string }) {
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
  const tr = useT();
  const { isSolved, hasAny, syncedCount, manualCount, handles, days } = useProgress();
  const stats = useMemo(() => computeStats(index, isSolved), [index, isSolved]);

  if (!hasAny) {
    return (
      <Card className="flex flex-col items-center gap-3 p-14 text-center">
        <BarChart3 className="size-6 text-fg-subtle" strokeWidth={1.5} />
        <p className="font-medium">{tr("Пока нечего считать")}</p>
        <p className="max-w-sm text-fg-muted">
          {tr("Укажите ники Codeforces и AtCoder — решённые задачи подтянутся сами. Задачи CSES отмечайте кружком.")}
        </p>
        <ProgressButton />
      </Card>
    );
  }

  const finished = paths.filter((p) => p.urls.length > 0 && p.urls.every(isSolved)).length;
  const maxTag = stats.topTags[0]?.solved ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {[
          { value: syncedCount + manualCount, label: tr("решено всего"), hint: tr("по никам и вручную") },
          { value: stats.solved, label: tr("из {0} в каталоге", stats.total), hint: tr("{0}% каталога olymplab", Math.round((stats.solved / stats.total) * 100)) },
          { value: finished, label: tr("из {0} тем пройдено", paths.length), hint: tr("все задачи темы решены") },
        ].map((t) => (
          <Card key={t.label} className="p-3 sm:p-5">
            <p className="text-2xl font-medium tracking-tight sm:text-3xl">{t.value}</p>
            <p className="mt-1 text-sm sm:text-base">{t.label}</p>
            <p className="text-xs text-fg-subtle">{t.hint}</p>
          </Card>
        ))}
      </div>

      {(handles.cf || handles.at) && (
        <Card className="p-5">
          <h2 className="mb-4 font-medium">{tr("Активность")}</h2>
          <ActivityHeatmap days={days} />
        </Card>
      )}

      <Card className="p-5">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-medium">{tr("По рейтингу")}</h2>
          <span className="text-xs text-fg-subtle">{tr("Цветом — решённые, бледным — все задачи каталога в этой сотне")}</span>
        </div>
        <RatingBars buckets={stats.byRating} />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 font-medium">{tr("По сложности")}</h2>
          <ul className="flex flex-col gap-3">
            {stats.byDifficulty.map((d) => (
              <li key={d.key} className="flex items-center gap-3">
                <span className="w-28 shrink-0 text-fg-muted">{tr(difficultyLabel[d.key])}</span>
                <Bar value={d.solved} max={d.total} className={diffColor[d.key]} />
                <span className="w-20 shrink-0 text-right font-mono text-xs text-fg-muted">
                  {d.solved} / {d.total}
                </span>
              </li>
            ))}
          </ul>
          <h2 className="mb-4 mt-8 font-medium">{tr("По площадкам")}</h2>
          <ul className="flex flex-col gap-3">
            {stats.byPlatform.map((p) => (
              <Row key={p.name} label={p.name} solved={p.solved} total={p.total} />
            ))}
          </ul>
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 font-medium">{tr("Темы")}</h2>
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
            <h2 className="mb-4 font-medium">{tr("Чаще всего решаете")}</h2>
            <ul className="flex flex-col gap-3">
              {stats.topTags.map((t) => (
                <li key={t.tag} className="flex items-center gap-3">
                  <span className="w-28 shrink-0 truncate text-fg-muted">{tagLabel(t.tag, tr.lang)}</span>
                  <Bar value={t.solved} max={maxTag} />
                  <span className="w-20 shrink-0 text-right font-mono text-xs text-fg-muted">{t.solved}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}
        {stats.solved >= 10 && (
          <Card className="p-5">
            <h2 className="font-medium">{tr("Что подтянуть")}</h2>
            <p className="mb-4 text-xs text-fg-subtle">{tr("Теги, где решена наименьшая доля задач каталога")}</p>
            <ul className="flex flex-col divide-y divide-border">
              {stats.weakTags.map((t) => (
                <li key={t.tag} className="flex items-center gap-3">
                  <Link
                    href={`/problems?tag=${encodeURIComponent(t.tag)}`}
                    className="group flex flex-1 items-center gap-3 py-2.5 transition-colors"
                  >
                    <span className="flex-1 text-fg">{tagLabel(t.tag, tr.lang)}</span>
                    <span className="text-xs text-fg-subtle">
                      {t.solved} {tr("из")} {tr.plural(t.total, ["задачи", "задач", "задач"])}
                    </span>
                    <ArrowRight className="size-3.5 text-fg-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-fg" />
                  </Link>
                  <Link
                    href={`/practice?tag=${encodeURIComponent(t.tag)}`}
                    aria-label={tr("Тренировка по теме «{0}»", tagLabel(t.tag, tr.lang))}
                    title={tr("Тренировка по этой теме")}
                    className="rounded-md px-2 py-1 text-xs text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg"
                  >
                    {tr("тренировка")}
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

const ratingLabel = (from: number) => (from === 700 ? "до 800" : from === 2500 ? "2500+" : `${from}–${from + 99}`);

// Решённые задачи по сотням рейтинга в цветах рангов Codeforces.
export function RatingBars({ buckets }: { buckets: { from: number; solved: number; total: number }[] }) {
  const tr = useT();
  const max = Math.max(...buckets.map((b) => b.total), 1);
  return (
    <figure>
      <div className="flex h-36 items-end gap-[3px]">
        {buckets.map((b) => {
          const color = rankColor(b.from === 700 ? 0 : b.from);
          return (
            <Link
              key={b.from}
              href={`/problems?rmin=${b.from === 700 ? 0 : b.from}&rmax=${b.from === 2500 ? 5000 : b.from + 99}`}
              title={tr("{0}: решено {1} из {2}", tr(ratingLabel(b.from)), b.solved, b.total)}
              aria-label={tr("Рейтинг {0}: решено {1} из {2}", tr(ratingLabel(b.from)), b.solved, b.total)}
              className="relative flex h-full flex-1 items-end"
            >
              <span className="absolute inset-x-0 bottom-0 rounded-t-[2px] opacity-20" style={{ height: `${(b.total / max) * 100}%`, backgroundColor: color }} />
              <span className="relative block w-full rounded-t-[2px]" style={{ height: `${(b.solved / max) * 100}%`, backgroundColor: color }} />
            </Link>
          );
        })}
      </div>
      <div className="mt-2 flex gap-[3px] font-mono text-[11px] text-fg-subtle" aria-hidden>
        {buckets.map((b) => (
          <span key={b.from} className="flex-1">
            {[800, 1200, 1600, 2000, 2400].includes(b.from) ? b.from : ""}
          </span>
        ))}
      </div>
    </figure>
  );
}
