"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import type { Problem } from "@/lib/data";
import { pickLang } from "@/lib/i18n-data";
import { ProblemCard } from "@/components/ui";
import { setBookmarks, useBookmarks } from "./bookmarks";
import { useProgress } from "./provider";
import { useT } from "@/components/i18n";

const SHOWN = 6;

// «Отложенные» на «Обзоре»: сначала нерешённые, в порядке добавления.
export function Bookmarked() {
  const t = useT();
  const ids = useBookmarks();
  const { isSolved } = useProgress();
  const key = ids.join(",");
  const [loaded, setLoaded] = useState<{ key: string; rows: Problem[] } | null>(null);
  const [all, setAll] = useState(false);

  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    supabaseBrowser()
      .from("problems")
      .select("id, title, title_en, url, difficulty, tags, rating, platform:platforms!inner(id, name, name_en)")
      .in("id", key.split(","))
      .then(({ data }) => {
        if (!cancelled && data)
          setLoaded({
            key,
            rows: data.map(({ title_en, platform: { name, name_en, ...pl }, ...p }) => ({
              ...p,
              title: pickLang(t.lang, p.title, title_en),
              platform: { ...pl, name: pickLang(t.lang, name, name_en) },
            })) as Problem[],
          });
      });
    return () => {
      cancelled = true;
    };
  }, [key, t.lang]);

  if (!key || !loaded) return null;
  // Пока список догружается после добавления новой задачи, показываем то, что уже есть.
  const byId = new Map(loaded.rows.map((p) => [p.id, p]));
  const rows = ids.flatMap((id) => byId.get(id) ?? []);
  const open = rows.filter((p) => !isSolved(p.url));
  const done = rows.filter((p) => isSolved(p.url));
  if (rows.length === 0) return null;
  const list = all ? [...open, ...done] : open.slice(0, SHOWN);

  return (
    <section className="mb-10">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-medium">
          {t("Отложенные")}
          <span className="ml-2 font-normal text-fg-subtle">
            {open.length ? t("дорешать: {0}", open.length) : t("всё решено")}
          </span>
        </h2>
        <span className="flex gap-4">
          {done.length > 0 && (
            <button
              type="button"
              onClick={() => setBookmarks(ids.filter((id) => !done.some((p) => p.id === id)))}
              className="text-fg-muted hover:text-fg"
            >
              {t("Убрать решённые (")}{done.length})
            </button>
          )}
          {(open.length > SHOWN || done.length > 0) && (
            <button type="button" onClick={() => setAll((v) => !v)} className="text-fg-muted hover:text-fg">
              {all ? t("Свернуть") : t("Показать все")}
            </button>
          )}
        </span>
      </div>
      {list.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <ProblemCard key={p.id} problem={p} />
          ))}
        </div>
      )}
    </section>
  );
}
