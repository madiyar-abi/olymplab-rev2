"use client";

import { useMemo } from "react";
import { heatmapWeeks, localToday, streak, type Days } from "@/lib/activity";
import { useT } from "@/components/i18n";

const level = (n: number) =>
  n === 0 ? "bg-surface-hover" : n === 1 ? "bg-accent/30" : n <= 3 ? "bg-accent/55" : n <= 6 ? "bg-accent/80" : "bg-accent";

const months = ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
const fmt = (iso: string, locale: string) => new Date(iso + "T00:00:00Z").toLocaleDateString(locale, { day: "numeric", month: "long", timeZone: "UTC" });

// Принятые посылки по дням за год и серия дней подряд (по никам из «Моего прогресса»).
export function ActivityHeatmap({ days }: { days: Days }) {
  const t = useT();
  const today = localToday();
  const weeks = useMemo(() => heatmapWeeks(days, today, 52), [days, today]);
  const { current, best } = useMemo(() => streak(days, today), [days, today]);
  const total = weeks.flat().reduce((n, c) => n + c.count, 0);

  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:gap-10">
      <div className="min-w-0 flex-1">
        <div className="mb-1 grid grid-cols-[repeat(52,minmax(0,1fr))] gap-[2px] text-[10px] text-fg-subtle sm:gap-[3px]" aria-hidden>
          {weeks.map((w, i) => {
            const m = Number(w[0].date.slice(5, 7)) - 1;
            const first = i > 0 && Number(weeks[i - 1][0].date.slice(5, 7)) - 1 !== m;
            return (
              <span key={w[0].date} className="overflow-visible whitespace-nowrap">
                {first && i < weeks.length - 2 ? t(months[m]) : ""}
              </span>
            );
          })}
        </div>
        <div
          className="grid grid-flow-col grid-cols-[repeat(52,minmax(0,1fr))] grid-rows-7 gap-[2px] sm:gap-[3px]"
          role="img"
          aria-label={t("Принятых посылок за год: {0}", total)}
        >
          {weeks.flat().map((c) => (
            <span
              key={c.date}
              title={c.future ? undefined : `${fmt(c.date, t.locale)}: ${c.count ? t.plural(c.count, ["посылка", "посылки", "посылок"]) : t("нет посылок")}`}
              className={`aspect-square w-full rounded-[2px] ${c.future ? "opacity-0" : level(c.count)}`}
            />
          ))}
        </div>
      </div>
      <dl className="flex shrink-0 gap-8">
        <div>
          <dt className="text-xs text-fg-subtle">{t("Серия")}</dt>
          <dd className="text-2xl font-medium tracking-tight">{t.plural(current, ["день", "дня", "дней"])}</dd>
        </div>
        <div>
          <dt className="text-xs text-fg-subtle">{t("Лучшая серия")}</dt>
          <dd className="text-2xl font-medium tracking-tight">{t.plural(best, ["день", "дня", "дней"])}</dd>
        </div>
        <div>
          <dt className="text-xs text-fg-subtle">{t("За год")}</dt>
          <dd className="text-2xl font-medium tracking-tight">{total}</dd>
        </div>
      </dl>
    </div>
  );
}
