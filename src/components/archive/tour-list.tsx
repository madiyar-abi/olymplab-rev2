"use client";

import { useState } from "react";
import { Link, useT } from "@/components/i18n";
import { useRouter } from "@/components/i18n";
import { Timer } from "lucide-react";
import type { ArchiveYear } from "@/lib/archive";
import { isRunning, type PracticeSession } from "@/lib/practice";
import { parseJson } from "@/lib/local-store";
import { formatDuration } from "@/lib/data";
import { sourceLabel } from "@/lib/i18n-data";
import { SolvedMark } from "@/components/progress/solved-mark";
import { useProgress } from "@/components/progress/provider";
import { sessionStore } from "@/components/practice/history-store";

type Problem = { id: string; title: string; url: string; source: string };

// Годы и туры олимпиады: задачи тура, сколько решено и запуск виртуального тура.
export function TourList({ years }: { years: ArchiveYear<Problem>[] }) {
  return (
    <div className="flex flex-col gap-8">
      {years.map((y) => (
        <section key={y.year} id={`y${y.year}`} className="scroll-mt-20">
          <h2 className="mb-3 font-mono text-lg font-medium">{y.year}</h2>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {y.tours.map((t) => (
              <TourRow key={t.source} tour={t} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function TourRow({ tour }: { tour: ArchiveYear<Problem>["tours"][number] }) {
  const tr = useT();
  const { isSolved } = useProgress();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const solved = tour.problems.filter((p) => isSolved(p.url)).length;

  function start() {
    // Не затираем идущую тренировку: сначала её нужно завершить.
    if (isRunning(parseJson<PracticeSession | null>(sessionStore.get(), null), Date.now())) return setBusy(true);
    const session: PracticeSession = {
      level: 0,
      title: sourceLabel(tour.source, tr.lang),
      minutes: tour.minutes,
      startedAt: Date.now(),
      problems: tour.problems.map((p) => ({ id: p.id, title: p.title, url: p.url, rating: null, platform: sourceLabel(p.source, tr.lang) })),
    };
    sessionStore.set(JSON.stringify(session));
    router.push("/practice");
  }

  return (
    <li className="rounded-lg border border-border bg-surface px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-medium">
          {sourceLabel(tour.label, tr.lang)}
          {solved > 0 && (
            <span className="ml-2 rounded bg-emerald-500/10 px-1.5 py-px text-xs font-normal text-emerald-600 dark:text-emerald-400">
              {solved} {tr("из")} {tour.problems.length}
            </span>
          )}
        </h3>
        <button
          type="button"
          onClick={start}
          aria-label={tr("Виртуальный тур, {0}", formatDuration(tour.minutes, tr.lang))}
          title={tr("Виртуальный тур: задачи с таймером на настоящую длительность тура")}
          className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md border border-border px-2 text-xs text-fg-muted transition-colors hover:border-border-strong hover:text-fg"
        >
          <Timer className="size-3.5" /> {formatDuration(tour.minutes, tr.lang)}
        </button>
      </div>
      {busy && (
        <p className="mt-2 text-fg-muted">
          {tr("Сейчас идёт тренировка.")}{" "}
          <Link href="/practice" className="text-fg underline">
            {tr("Завершите её")}
          </Link>
          {tr(", чтобы начать тур.")}
        </p>
      )}
      <ol className="mt-2 flex flex-col gap-1.5">
        {tour.problems.map((p, i) => (
          <li key={p.id} className="flex items-center gap-3">
            <span className="w-3 font-mono text-xs text-fg-subtle">{String.fromCharCode(65 + i)}</span>
            <SolvedMark url={p.url} title={p.title} />
            <Link href={`/problems/${p.id}`} className="min-w-0 truncate hover:underline">
              {p.title}
            </Link>
          </li>
        ))}
      </ol>
    </li>
  );
}
