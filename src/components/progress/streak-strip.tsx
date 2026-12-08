"use client";

import { Flame } from "lucide-react";
import { streak } from "@/lib/activity";
import { plural } from "@/lib/data";
import { useProgress } from "./provider";

const shift = (iso: string, n: number) => new Date(Date.parse(iso + "T00:00:00Z") + n * 86_400_000).toISOString().slice(0, 10);

// Серия дней с принятыми посылками и последние две недели. Дни считаются по UTC, как на /stats.
export function StreakStrip() {
  const { handles, days } = useProgress();
  if (!handles.cf && !handles.at) return null;
  const today = new Date().toISOString().slice(0, 10);
  const last = Array.from({ length: 14 }, (_, i) => shift(today, i - 13));
  const { current } = streak(days, today);
  if (current === 0 && !Object.keys(days).some((d) => d > shift(today, -365))) return null;
  const solvedToday = days[today] ?? 0;

  return (
    <div className="page-enter flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:gap-6">
      <div className="flex items-center gap-3">
        <Flame className={`size-5 ${current ? "text-orange-500" : "text-fg-subtle"}`} strokeWidth={1.75} />
        <div>
          <p className="font-medium">{current ? `Серия: ${plural(current, ["день", "дня", "дней"])}` : "Серии пока нет"}</p>
          <p className="text-xs text-fg-muted">
            {solvedToday
              ? `Сегодня принято: ${solvedToday}`
              : current
                ? "Решите задачу сегодня, чтобы не прервать серию"
                : "Решите задачу сегодня и начните новую"}
          </p>
        </div>
      </div>
      <ol className="flex gap-1 pl-8 sm:ml-auto sm:pl-0" aria-label="Последние 14 дней">
        {last.map((d) => (
          <li
            key={d}
            title={`${new Date(d + "T00:00:00Z").toLocaleDateString("ru-RU", { day: "numeric", month: "long", timeZone: "UTC" })}: ${days[d] ? plural(days[d], ["посылка", "посылки", "посылок"]) : "нет посылок"}`}
            className={`h-6 w-3 rounded-sm sm:w-4 ${days[d] ? "bg-accent" : "bg-surface-hover"} ${d === today ? "ring-1 ring-fg-subtle ring-offset-1 ring-offset-bg" : ""}`}
          >
            <span className="sr-only">
              {d}: {days[d] ? "были посылки" : "нет посылок"}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
