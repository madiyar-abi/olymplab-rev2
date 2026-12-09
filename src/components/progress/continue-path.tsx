"use client";

import { Link, useT } from "@/components/i18n";
import { ArrowRight } from "lucide-react";
import type { Path } from "@/lib/data";
import { ExternalLink } from "@/components/ui";
import { PathProgress } from "./path-progress";
import { useProgress } from "./provider";
import { useLecturesRead } from "./lecture-read";

// «Продолжить тему»: начатая, но не законченная тема и следующая нерешённая задача в ней.
// Если тема ещё не начата, а лекцию к ней не читали, сначала предлагаем лекцию.
export function ContinuePath({ paths, lectures }: { paths: Path[]; lectures: string[] }) {
  const t = useT();
  const { isSolved, hasAny } = useProgress();
  const read = useLecturesRead();
  if (!hasAny) return null;

  const started = paths.find((p) => p.items.some((i) => isSolved(i.url)) && p.items.some((i) => !isSolved(i.url)));
  const path = started ?? paths.find((p) => p.items.some((i) => !isSolved(i.url)));
  const next = path?.items.find((i) => !isSolved(i.url));
  if (!path || !next) return null;

  return (
    <div className="page-enter flex flex-col gap-3 rounded-lg border border-accent/30 bg-accent-soft/60 p-4 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <p className="text-xs text-fg-muted">{started ? t("Продолжить тему") : t("Начать тему")}</p>
        <Link href={`/paths/${path.slug}`} className="group inline-flex items-center gap-1 font-medium">
          {path.title}
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
        {!started && lectures.includes(path.slug) && !read.includes(path.slug) ? (
          <p className="mt-1 truncate text-fg-muted">
            {t("Сначала:")}{" "}
            <Link href={`/paths/${path.slug}/lecture`} className="text-fg underline-offset-4 hover:underline">
              {t("лекция по теме")}
            </Link>
            {t(", затем «{0}»", next.title)}
          </p>
        ) : (
          <p className="mt-1 truncate text-fg-muted">
            {t("Следующая:")}{" "}
            <ExternalLink href={next.url} className="text-fg">
              {next.title}
            </ExternalLink>
          </p>
        )}
      </div>
      <div className="sm:w-48">
        <PathProgress urls={path.items.map((i) => i.url)} compact />
      </div>
    </div>
  );
}
