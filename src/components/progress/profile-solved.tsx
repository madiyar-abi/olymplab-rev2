"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { problemKey } from "@/lib/solved";
import { computeStats, type CatalogIndex } from "@/lib/stats";
import { daysFromHours, localOffset, type Hours } from "@/lib/activity";
import { Card } from "@/components/ui";
import { ActivityHeatmap } from "./activity-heatmap";
import { Bar, RatingBars } from "./stats-view";
import { useT } from "@/components/i18n";

export type PathLite = { slug: string; title: string; urls: string[] };
type Solved = { for: string; keys: string[]; hours: Hours; errors: { cf?: string; at?: string } };

// Решения в профиле — по никам Codeforces и AtCoder из профиля (ручные отметки остаются личными).
export function ProfileSolved({ cf, at, index, paths }: { cf: string; at: string; index: CatalogIndex; paths: PathLite[] }) {
  const tr = useT();
  const query = new URLSearchParams({ cf, at }).toString();
  const [data, setData] = useState<Solved | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/solved?${query}`)
      .then((r) => r.json())
      .then((d: Omit<Solved, "for">) => !cancelled && setData({ ...d, hours: d.hours ?? {}, for: query }))
      .catch(() => !cancelled && setData({ for: query, keys: [], hours: {}, errors: { cf: cf ? "Нет связи" : undefined, at: at ? "Нет связи" : undefined } }));
    return () => {
      cancelled = true;
    };
  }, [query, cf, at]);

  const ready = data?.for === query ? data : null;
  const view = useMemo(() => {
    if (!ready) return null;
    const keys = new Set(ready.keys);
    const isSolved = (url: string) => keys.has(problemKey(url) ?? url);
    return {
      stats: computeStats(index, isSolved),
      paths: paths.filter((p) => p.urls.length > 0).map((p) => ({ ...p, solved: p.urls.filter(isSolved).length })),
      days: daysFromHours(ready.hours, localOffset()),
    };
  }, [ready, index, paths]);

  // Начатые темы: сначала с большей долей решённого.
  const started = view?.paths.filter((p) => p.solved > 0).sort((a, b) => b.solved / b.urls.length - a.solved / a.urls.length) ?? [];

  return (
    <section className="mb-10" aria-labelledby="solved">
      <h2 id="solved" className="mb-3 font-medium">
        {tr("Решения")}
      </h2>
      {!ready || !view ? (
        <Loader2 className="size-4 animate-spin text-fg-subtle" />
      ) : (
        <div className="flex flex-col gap-4">
          {(ready.errors.cf || ready.errors.at) && (
            <p className="text-fg-muted">
              {ready.errors.cf && `Codeforces: ${tr(ready.errors.cf)}. `}
              {ready.errors.at && `AtCoder: ${tr(ready.errors.at)}.`}
            </p>
          )}
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {[
              { value: ready.keys.length, label: tr("решено на площадках"), hint: [cf && "Codeforces", at && "AtCoder"].filter(Boolean).join(tr(" и ")) },
              { value: view.stats.solved, label: tr("из {0} в каталоге", view.stats.total), hint: tr("задачи olymplab") },
              {
                value: view.paths.filter((p) => p.solved === p.urls.length).length,
                label: tr("из {0} тем пройдено", view.paths.length),
                hint: tr("все задачи темы решены"),
              },
            ].map((t) => (
              <Card key={t.label} className="p-3 sm:p-4">
                <p className="text-2xl font-medium tracking-tight">{t.value}</p>
                <p className="mt-1 text-sm">{t.label}</p>
                <p className="text-xs text-fg-subtle">{t.hint}</p>
              </Card>
            ))}
          </div>
          <Card className="p-5">
            <h3 className="mb-4 font-medium">{tr("Активность")}</h3>
            <ActivityHeatmap days={view.days} />
          </Card>
          {view.stats.solved > 0 && (
            <Card className="p-5">
              <h3 className="mb-4 font-medium">{tr("По рейтингу")}</h3>
              <RatingBars buckets={view.stats.byRating} />
            </Card>
          )}
          {started.length > 0 && (
            <Card className="p-5">
              <h3 className="mb-4 font-medium">
                {tr("Темы olymplab")}
                <span className="ml-2 text-xs font-normal text-fg-subtle">
                  {tr("начато")} {started.length} {tr("из")} {view.paths.length}
                </span>
              </h3>
              <ul className="grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
                {started.map((p) => (
                  <li key={p.slug} className="flex items-center gap-3">
                    <span className="w-36 shrink-0 truncate text-fg-muted" title={p.title}>
                      {p.title}
                    </span>
                    <Bar value={p.solved} max={p.urls.length} />
                    <span className="w-12 shrink-0 text-right font-mono text-xs text-fg-muted">
                      {p.solved}/{p.urls.length}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}
    </section>
  );
}
