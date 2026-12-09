"use client";

import { useProgress } from "./provider";
import { useT } from "@/components/i18n";

// «5 / 12» и полоска. Пока ничего не отмечено — не показываем, чтобы не пугать нулями.
export function PathProgress({ urls, compact = false }: { urls: string[]; compact?: boolean }) {
  const t = useT();
  const { isSolved, hasAny } = useProgress();
  if (!hasAny) return null;
  const done = urls.filter(isSolved).length;
  const pct = urls.length ? Math.round((done / urls.length) * 100) : 0;

  return (
    <div className={compact ? "flex items-center gap-2" : "mb-6 flex items-center gap-3"}>
      <div
        className={`overflow-hidden rounded-full bg-surface-hover ${compact ? "h-1 w-16" : "h-1.5 flex-1"}`}
        role="progressbar"
        aria-valuenow={done}
        aria-valuemin={0}
        aria-valuemax={urls.length}
        aria-label={t("Прогресс по теме")}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#7c86ff] to-[#c084fc] transition-[width] duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="font-mono text-xs text-fg-muted">
        {done} / {urls.length}
      </span>
    </div>
  );
}
