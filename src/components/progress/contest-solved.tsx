"use client";

import { useProgress } from "./provider";

// «решено N» у прошедшего раунда: по никам и ручным отметкам.
export function ContestSolved({ id }: { id: string }) {
  const n = useProgress().solvedInContest(id);
  if (!n) return null;
  return <span className="rounded bg-emerald-500/10 px-1.5 py-px text-xs text-emerald-600 dark:text-emerald-400">решено {n}</span>;
}
