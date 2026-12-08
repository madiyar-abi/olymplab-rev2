import Link from "next/link";
import { plural } from "@/lib/data";
import { rankColor } from "@/lib/ranks";

const axis = [800, 1200, 1600, 2000, 2400];

const range = (from: number) => ({
  rmin: from === 700 ? 0 : from,
  rmax: from === 2500 ? 5000 : from + 99,
  label: from === 700 ? "до 800" : from === 2500 ? "2500+" : `${from}–${from + 99}`,
});

// «Лестница рейтинга»: задачи каталога по сотням рейтинга в цветах рангов Codeforces.
// Столбец ведёт в каталог с этим диапазоном. Без JS: подсказка и подсветка на CSS.
export function RatingLadder({
  buckets,
  height = "h-32 sm:h-40",
}: {
  buckets: { from: number; count: number }[];
  height?: string;
}) {
  const max = Math.max(...buckets.map((b) => b.count), 1);
  return (
    <figure>
      <div className={`group/ladder flex items-end gap-[3px] ${height}`}>
        {buckets.map((b, i) => {
          const r = range(b.from);
          return (
            <Link
              key={b.from}
              href={`/problems?rmin=${r.rmin}&rmax=${r.rmax}`}
              aria-label={`Рейтинг ${r.label}: ${plural(b.count, ["задача", "задачи", "задач"])}`}
              className="group/bar relative flex h-full flex-1 items-end transition-opacity duration-150 group-hover/ladder:opacity-40 hover:!opacity-100 focus-visible:!opacity-100"
            >
              <span
                className="ladder-bar block w-full rounded-t-[2px]"
                style={{
                  height: `${Math.max((b.count / max) * 100, b.count ? 2 : 0.5)}%`,
                  backgroundColor: rankColor(b.from === 700 ? 0 : b.from),
                  animationDelay: `${i * 22}ms`,
                }}
              />
              <span className={`pointer-events-none absolute bottom-full z-10 mb-2 whitespace-nowrap ${
                  i < 3 ? "left-0" : i > buckets.length - 4 ? "right-0" : "left-1/2 -translate-x-1/2"
                } rounded-md border border-border bg-surface px-2 py-1 text-xs text-fg opacity-0 shadow-lg transition-opacity group-hover/bar:opacity-100 group-focus-visible/bar:opacity-100`}>
                {r.label}: {plural(b.count, ["задача", "задачи", "задач"])}
              </span>
            </Link>
          );
        })}
      </div>
      <div className="mt-2 flex gap-[3px] font-mono text-[11px] text-fg-subtle" aria-hidden>
        {buckets.map((b) => (
          <span key={b.from} className="flex-1 text-left">
            {axis.includes(b.from) ? b.from : ""}
          </span>
        ))}
      </div>
      <figcaption className="mt-3 text-xs text-fg-subtle">
        Задачи каталога по рейтингу Codeforces или оценке AtCoder Problems. Нажмите на столбец, чтобы открыть задачи
        этого уровня.
      </figcaption>
    </figure>
  );
}
