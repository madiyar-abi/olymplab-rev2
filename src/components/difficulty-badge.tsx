"use client";

import { difficultyLabel, type Difficulty } from "@/lib/data";
import { useT } from "@/components/i18n";

const diffDot: Record<Difficulty, string> = {
  easy: "bg-emerald-500",
  medium: "bg-amber-500",
  hard: "bg-rose-500",
};

export function DifficultyBadge({ value }: { value: Difficulty }) {
  const t = useT();
  return (
    <span className="inline-flex items-center gap-1.5 text-fg-muted">
      <span className={`size-1.5 rounded-full ${diffDot[value]}`} />
      {t(difficultyLabel[value])}
    </span>
  );
}
