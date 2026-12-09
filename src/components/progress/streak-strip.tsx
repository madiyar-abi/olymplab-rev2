"use client";

import { Flame } from "lucide-react";
import { localToday, streak } from "@/lib/activity";
import { useProgress } from "./provider";
import { useT } from "@/components/i18n";

const shift = (iso: string, n: number) => new Date(Date.parse(iso + "T00:00:00Z") + n * 86_400_000).toISOString().slice(0, 10);

// Серия дней с принятыми посылками и последние две недели, по местному времени.
export function StreakStrip() {
  const t = useT();
  const { handles, days } = useProgress();
  if (!handles.cf && !handles.at) return null;
  const today = localToday();
  const last = Array.from({ length: 14 }, (_, i) => shift(today, i - 13));
  const { current } = streak(days, today);
  if (current === 0 && !Object.keys(days).some((d) => d > shift(today, -365))) return null;
  const solvedToday = days[today] ?? 0;

  return (
    <div className="page-enter flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:gap-6">
      <div className="flex items-center gap-3">
        <Flame className={`size-5 ${current ? "text-orange-500" : "text-fg-subtle"}`} strokeWidth={1.75} />
        <div>
          <p className="font-medium">{current ? t("Серия: {0}", t.plural(current, ["день", "дня", "дней"])) : t("Серии пока нет")}</p>
          <p className="text-xs text-fg-muted">
            {solvedToday
              ? t("Сегодня принято: {0}", solvedToday)
              : current
                ? t("Решите задачу сегодня, чтобы не прервать серию")
                : t("Решите задачу сегодня и начните новую")}
          </p>
        </div>
      </div>
      <ol className="flex gap-1 pl-8 sm:ml-auto sm:pl-0" aria-label={t("Последние 14 дней")}>
        {last.map((d) => (
          <li
            key={d}
            title={`${new Date(d + "T00:00:00Z").toLocaleDateString(t.locale, { day: "numeric", month: "long", timeZone: "UTC" })}: ${days[d] ? t.plural(days[d], ["посылка", "посылки", "посылок"]) : t("нет посылок")}`}
            className={`h-6 w-3 rounded-sm sm:w-4 ${days[d] ? "bg-accent" : "bg-surface-hover"} ${d === today ? "ring-1 ring-fg-subtle ring-offset-1 ring-offset-bg" : ""}`}
          >
            <span className="sr-only">
              {d}: {days[d] ? t("были посылки") : t("нет посылок")}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
