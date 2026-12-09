"use client";

import { Link, useT } from "@/components/i18n";
import { rankColor } from "@/lib/ranks";

const axis = [800, 1200, 1600, 2000, 2400];

type Bar = { lo: number; hi: number; count: number }; // lo, hi — сотни из buckets (700 = «до 800», 2500 = «2500+»)

const range = ({ lo, hi }: Bar) => ({
  rmin: lo === 700 ? 0 : lo,
  rmax: hi === 2500 ? 5000 : hi + 99,
  label: lo === 700 && hi === 700 ? "до 800" : hi === 2500 ? `${lo}+` : `${lo}–${hi + 99}`,
});

// На телефоне 19 столбцов не помещаются по 24px (минимум для касания), там столбцы по 200.
function pairs(buckets: { from: number; count: number }[]): Bar[] {
  const out: Bar[] = [];
  for (const b of buckets) {
    const last = out.at(-1);
    if (last && b.from !== 700 && last.lo !== 700 && last.lo === last.hi && b.from === last.lo + 100) {
      last.hi = b.from;
      last.count += b.count;
    } else out.push({ lo: b.from, hi: b.from, count: b.count });
  }
  return out;
}

// «Лестница рейтинга»: задачи каталога по сотням рейтинга в цветах рангов Codeforces.
// Столбец ведёт в каталог с этим диапазоном. Без JS: подсказка и подсветка на CSS.
export function RatingLadder({
  buckets,
  height = "h-32 sm:h-40",
}: {
  buckets: { from: number; count: number }[];
  height?: string;
}) {
  const t = useT();
  const full = buckets.map((b) => ({ lo: b.from, hi: b.from, count: b.count }));
  return (
    <figure>
      <Bars bars={pairs(buckets)} height={height} className="flex sm:hidden" />
      <Bars bars={full} height={height} className="hidden sm:flex" />
      <figcaption className="mt-3 text-xs text-fg-subtle">
        {t("Задачи каталога по рейтингу Codeforces или оценке AtCoder Problems. Нажмите на столбец, чтобы открыть задачи этого уровня.")}
      </figcaption>
    </figure>
  );
}

function Bars({ bars, height, className }: { bars: Bar[]; height: string; className: string }) {
  const t = useT();
  const max = Math.max(...bars.map((b) => b.count), 1);
  return (
    <div className={`${className} flex-col`}>
      <div className={`group/ladder flex items-end gap-[3px] ${height}`}>
        {bars.map((b, i) => {
          const r = range(b);
          return (
            <Link
              key={b.lo}
              href={`/problems?rmin=${r.rmin}&rmax=${r.rmax}`}
              aria-label={t("Рейтинг {0}: {1}", t(r.label), t.plural(b.count, ["задача", "задачи", "задач"]))}
              className="group/bar relative flex h-full flex-1 items-end transition-opacity duration-150 group-hover/ladder:opacity-40 hover:!opacity-100 focus-visible:!opacity-100"
            >
              <span
                className="ladder-bar block w-full rounded-t-[2px]"
                style={{
                  height: `${Math.max((b.count / max) * 100, b.count ? 2 : 0.5)}%`,
                  backgroundColor: rankColor(b.lo === 700 ? 0 : b.lo),
                  animationDelay: `${i * 22}ms`,
                }}
              />
              <span className={`pointer-events-none absolute bottom-full z-10 mb-2 whitespace-nowrap ${
                  i < 3 ? "left-0" : i > bars.length - 4 ? "right-0" : "left-1/2 -translate-x-1/2"
                } rounded-md border border-border bg-surface px-2 py-1 text-xs text-fg opacity-0 shadow-lg transition-opacity group-hover/bar:opacity-100 group-focus-visible/bar:opacity-100`}>
                {t(r.label)}: {t.plural(b.count, ["задача", "задачи", "задач"])}
              </span>
            </Link>
          );
        })}
      </div>
      <div className="mt-2 flex gap-[3px] font-mono text-[11px] text-fg-subtle" aria-hidden>
        {bars.map((b) => (
          <span key={b.lo} className="flex-1 text-left">
            {axis.includes(b.lo) ? b.lo : ""}
          </span>
        ))}
      </div>
    </div>
  );
}
