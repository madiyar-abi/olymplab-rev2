"use client";

import { useProgress } from "./provider";
import { useT } from "@/components/i18n";

// «решено N» у прошедшего раунда: по никам и ручным отметкам.
export function ContestSolved({ id }: { id: string }) {
  const t = useT();
  const n = useProgress().solvedInContest(id);
  if (!n) return null;
  return <span className="rounded bg-emerald-500/10 px-1.5 py-px text-xs text-emerald-600 dark:text-emerald-400">{t("решено")} {n}</span>;
}
