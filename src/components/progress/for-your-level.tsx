"use client";

import { useEffect, useMemo, useState } from "react";
import { Link, useT } from "@/components/i18n";
import { ArrowRight } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import type { Problem } from "@/lib/data";
import { levelRange, pickForLevel } from "@/lib/recommend";
import { ProblemCard } from "@/components/ui";
import { useProgress } from "./provider";

type State = { handle: string; rating?: number; error?: string; candidates: Problem[] };

const today = () => Math.floor(Date.now() / 86_400_000);

// Задачи чуть выше текущего рейтинга Codeforces, которые человек ещё не решал.
export function ForYourLevel() {
  const t = useT();
  const { handles, isSolved } = useProgress();
  const handle = handles.cf;
  const [state, setState] = useState<State | null>(null);

  useEffect(() => {
    if (!handle) return;
    let cancelled = false;
    (async () => {
      const r = (await fetch(`/api/cf-rating?handle=${encodeURIComponent(handle)}`).then((x) => x.json())) as {
        rating?: number;
        error?: string;
      };
      if (r.error) return !cancelled && setState({ handle, error: r.error, candidates: [] });
      const [from, to] = levelRange(r.rating);
      const { data } = await supabaseBrowser()
        .from("problems")
        .select("id, title, url, difficulty, tags, rating, platform:platforms!inner(id, name)")
        .gte("rating", from)
        .lt("rating", to)
        .limit(1000);
      if (!cancelled) setState({ handle, rating: r.rating, candidates: (data ?? []) as Problem[] });
    })();
    return () => {
      cancelled = true;
    };
  }, [handle]);

  const ready = state?.handle === handle ? state : null;
  const picks = useMemo(() => (ready ? pickForLevel(ready.candidates, isSolved, today()) : []), [ready, isSolved]);

  if (!handle)
    return (
      <p className="mb-10 text-fg-muted">
        {t("Укажите ник Codeforces в")}{" "}
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("olymplab:open-progress"))}
          className="text-fg underline underline-offset-2"
        >
          {t("«Моём прогрессе»")}
        </button>
        {t(", и здесь появятся задачи под ваш рейтинг.")}
      </p>
    );
  if (!ready || ready.error || picks.length === 0) return null;

  const [from, to] = levelRange(ready.rating);
  return (
    <section className="mb-10">
      <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
        <h2 className="font-medium">
          {t("Под ваш уровень")}
          <span className="block font-normal text-fg-subtle sm:ml-2 sm:inline">
            {ready.rating ? t("рейтинг {0}", ready.rating) : t("без рейтинга")}{t(", задачи")} {from}–{to}
          </span>
        </h2>
        <span className="flex shrink-0 gap-4">
          <Link href="/practice" className="text-fg-muted hover:text-fg">
            {t("Тренировка")}
          </Link>
          <Link
            href={`/problems?rmin=${from}&rmax=${to - 1}`}
            className="inline-flex items-center gap-1 text-fg-muted hover:text-fg"
          >
            {t("Ещё")} <ArrowRight className="size-3.5" />
          </Link>
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {picks.map((p) => (
          <ProblemCard key={p.id} problem={p} />
        ))}
      </div>
    </section>
  );
}
