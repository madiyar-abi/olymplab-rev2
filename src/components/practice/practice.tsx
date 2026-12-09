"use client";

import { useEffect, useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { parseJson } from "@/lib/local-store";
import { historyStore, sessionStore } from "./history-store";
import {
  formatClock,
  mergeHistory,
  pickPractice,
  practiceTargets,
  PRACTICE_SIZE,
  type HistoryItem,
  type PracticeSession as Session,
} from "@/lib/practice";
import { rankColor } from "@/lib/ranks";
import { Card, ExternalLink } from "@/components/ui";
import { SolvedMark } from "@/components/progress/solved-mark";
import { useProgress } from "@/components/progress/provider";
import { bookmarksStore, parseBookmarks, setBookmarks, useBookmarks } from "@/components/progress/bookmarks";
import { useT } from "@/components/i18n";
import { tagLabel } from "@/lib/i18n-data";

const levels = Array.from({ length: 17 }, (_, i) => 800 + i * 100);
const durations = [60, 90, 120];

// Тренировка: четыре нерешённые задачи вокруг уровня, таймер и итог. Всё хранится в этом браузере.
export function Practice({ tags }: { tags: string[] }) {
  const raw = sessionStore.useValue();
  const history = parseJson<HistoryItem[]>(historyStore.useValue(), []);
  // На сервере (raw === undefined) рисуем настройку: у большинства тренировки нет, а так страница
  // показывает содержимое сразу; идущая тренировка подменит её после загрузки.
  const session = parseJson<Session | null>(raw, null);
  return (
    <div className="flex flex-col gap-8">
      {session ? <Running session={session} /> : <Setup tags={tags} />}
      {history.length > 0 && <History items={history} />}
    </div>
  );
}

function Setup({ tags }: { tags: string[] }) {
  const tr = useT();
  const { handles, isSolved } = useProgress();
  const [level, setLevel] = useState<number | null>(null);
  const [minutes, setMinutes] = useState(120);
  const [tag, setTag] = useState("");

  // Ссылка «тренировка» со статистики: /practice?tag=<тема>. Страница статическая, поэтому читаем адрес в браузере.
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tag");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- однократно из адреса после загрузки
    if (t && tags.includes(t)) setTag(t);
  }, [tags]);
  const [state, setState] = useState<"idle" | "loading" | "empty">("idle");

  // Уровень по умолчанию — рейтинг Codeforces, если ник указан.
  useEffect(() => {
    if (!handles.cf) return;
    let cancelled = false;
    fetch(`/api/cf-rating?handle=${encodeURIComponent(handles.cf)}`)
      .then((r) => r.json())
      .then((r: { rating?: number }) => {
        if (!cancelled && r.rating) setLevel((l) => l ?? Math.min(2400, Math.max(800, Math.floor(r.rating! / 100) * 100)));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [handles.cf]);

  const lvl = level ?? 1200;
  const targets = practiceTargets(lvl);

  async function start() {
    setState("loading");
    let query = supabaseBrowser()
      .from("problems")
      .select("id, title, url, rating, platform:platforms!inner(name)")
      .gte("rating", targets[0] - 200)
      .lte("rating", targets[PRACTICE_SIZE - 1] + 299);
    if (tag) query = query.contains("tags", [tag]);
    const { data } = await query.limit(2000);
    const candidates = (data ?? []).map((p) => ({
      id: p.id,
      title: p.title,
      url: p.url,
      rating: p.rating as number,
      platform: p.platform.name,
    }));
    const problems = pickPractice(candidates, targets, isSolved, Date.now() % 1_000_000);
    if (problems.length === 0) return setState("empty");
    sessionStore.set(JSON.stringify({ level: lvl, tag: tag || undefined, minutes, startedAt: Date.now(), problems } satisfies Session));
  }

  return (
    <Card className="p-5 sm:p-6">
      <h2 className="font-medium">{tr("Новая тренировка")}</h2>
      <p className="mt-1 max-w-prose text-fg-muted">
        {tr("Четыре задачи, которые вы ещё не решали: от")} {targets[0]} {tr("до")} {targets[PRACTICE_SIZE - 1]}{tr(". Решайте на площадке, решения подтягиваются по никам из «Моего прогресса» или отмечаются вручную.")}
      </p>
      <div className="mt-5 flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs text-fg-subtle">{tr("Уровень")}</span>
          <select
            value={lvl}
            onChange={(e) => setLevel(Number(e.target.value))}
            className="h-9 rounded-md border border-border bg-bg px-2 font-mono"
          >
            {levels.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs text-fg-subtle">{tr("Тема")}</span>
          <select value={tag} onChange={(e) => setTag(e.target.value)} className="h-9 rounded-md border border-border bg-bg px-2">
            <option value="">{tr("любая")}</option>
            {tags.map((t) => (
              <option key={t} value={t}>
                {tagLabel(t, tr.lang)}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="flex flex-col gap-1.5">
          <legend className="mb-1.5 text-xs text-fg-subtle">{tr("Время")}</legend>
          <div className="flex rounded-md border border-border p-0.5">
            {durations.map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={minutes === d}
                onClick={() => setMinutes(d)}
                className={`h-8 rounded px-3 transition-colors ${minutes === d ? "bg-surface-hover text-fg" : "text-fg-muted hover:text-fg"}`}
              >
                {d === 60 ? tr("1 час") : d === 90 ? tr("1,5 часа") : tr("2 часа")}
              </button>
            ))}
          </div>
        </fieldset>
        <button
          type="button"
          onClick={start}
          disabled={state === "loading"}
          className="inline-flex h-9 items-center gap-2 rounded-md bg-accent px-4 font-medium text-accent-fg transition-[opacity,transform] hover:opacity-90 active:scale-95 disabled:opacity-60"
        >
          {state === "loading" && <Loader2 className="size-4 animate-spin" />}
          {tr("Начать тренировку")}
        </button>
      </div>
      {state === "empty" && (
        <p className="mt-4 text-fg-muted">{tr("Нерешённых задач с такими уровнем и темой не нашлось. Выберите другие.")}</p>
      )}
    </Card>
  );
}

function Running({ session }: { session: Session }) {
  const tr = useT();
  const { isSolved, refresh, handles } = useProgress();
  const [now, setNow] = useState(() => Date.now());
  const end = session.startedAt + session.minutes * 60_000;
  const finished = session.endedAt !== undefined || now >= end;
  const solved = session.problems.filter((p) => isSolved(p.url)).length;
  const unsolved = session.problems.filter((p) => !isSolved(p.url));
  const bookmarks = useBookmarks();

  useEffect(() => {
    if (finished) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [finished]);

  function finish() {
    const history = parseJson<HistoryItem[]>(historyStore.get(), []);
    const item = { level: session.level, tag: session.tag, title: session.title, startedAt: session.startedAt, solved, total: session.problems.length };
    // Через mergeHistory: если тренировка открыта в двух вкладках, итог не задвоится.
    historyStore.set(JSON.stringify(mergeHistory(history, [item])));
    sessionStore.set(JSON.stringify({ ...session, endedAt: Math.min(Date.now(), end) }));
  }

  // Время вышло — итог записывается сам.
  useEffect(() => {
    if (now >= end && session.endedAt === undefined) finish();
  });

  const elapsed = (session.endedAt ?? Math.min(now, end)) - session.startedAt;

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border p-5 sm:p-6">
        <div>
          <p className="text-xs text-fg-subtle">
            {finished ? (session.title ? tr("Тур завершён") : tr("Тренировка завершена")) : tr("Осталось")},{" "}
            {session.title ?? tr("уровень {0}", session.level)}
            {session.tag && tr(", тема «{0}»", tagLabel(session.tag, tr.lang))}
          </p>
          <p className="font-mono text-3xl font-medium tracking-tight tabular-nums" aria-live="off">
            {finished ? tr("{0} из {1}", solved, session.problems.length) : formatClock(end - now)}
          </p>
          {finished && <p className="text-fg-muted">{tr("длилась")} {formatClock(elapsed)}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          {(handles.cf || handles.at) && (
            <button
              type="button"
              onClick={refresh}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border px-3 text-fg-muted transition-colors hover:border-border-strong hover:text-fg"
            >
              <RefreshCw className="size-3.5" /> {tr("Обновить решения")}
            </button>
          )}
          {finished && unsolved.length > 0 && (
            <button
              type="button"
              disabled={unsolved.every((p) => bookmarks.includes(p.id))}
              onClick={() => setBookmarks([...unsolved.map((p) => p.id), ...parseBookmarks(bookmarksStore.get())])}
              className="inline-flex h-9 items-center rounded-md border border-border px-3 text-fg-muted transition-colors hover:border-border-strong hover:text-fg disabled:opacity-60"
            >
              {unsolved.every((p) => bookmarks.includes(p.id)) ? tr("Нерешённые отложены") : tr("Отложить нерешённые")}
            </button>
          )}
          {finished ? (
            <button
              type="button"
              onClick={() => sessionStore.set(null)}
              className="inline-flex h-9 items-center rounded-md bg-accent px-4 font-medium text-accent-fg transition-[opacity,transform] hover:opacity-90 active:scale-95"
            >
              {tr("Новая тренировка")}
            </button>
          ) : (
            <button
              type="button"
              onClick={finish}
              className="inline-flex h-9 items-center rounded-md border border-border px-3 text-fg-muted transition-colors hover:border-border-strong hover:text-fg"
            >
              {tr("Завершить")}
            </button>
          )}
        </div>
      </div>
      {!finished && (
        <div className="h-0.5 bg-surface-hover">
          <div className="h-full bg-accent transition-[width] duration-1000 ease-linear" style={{ width: `${(elapsed / (end - session.startedAt)) * 100}%` }} />
        </div>
      )}
      <ol className="divide-y divide-border">
        {session.problems.map((p, i) => (
          <li key={p.url} className="flex items-center gap-4 px-5 py-3 sm:px-6">
            <span className="w-4 font-mono text-fg-subtle">{String.fromCharCode(65 + i)}</span>
            <SolvedMark url={p.url} title={p.title} />
            <span className="min-w-0 flex-1">
              <ExternalLink href={p.url} className="min-w-0 font-medium">
                <span className="truncate">{p.title}</span>
              </ExternalLink>
              <span className="block text-xs text-fg-subtle">{p.platform}</span>
            </span>
            {p.rating !== null && (
              <span className="font-mono text-xs" style={{ color: rankColor(p.rating) }}>
                {p.rating}
              </span>
            )}
          </li>
        ))}
      </ol>
    </Card>
  );
}

function History({ items }: { items: HistoryItem[] }) {
  const tr = useT();
  return (
    <section>
      <h2 className="mb-3 font-medium">{tr("Прошлые тренировки")}</h2>
      <ul className="divide-y divide-border border-y border-border">
        {items.map((h) => (
          <li key={h.startedAt} className="flex items-center justify-between gap-3 py-2.5">
            <span className="text-fg-muted">
              {new Date(h.startedAt).toLocaleDateString(tr.locale, { day: "numeric", month: "long" })}, {h.title ?? tr("уровень {0}", h.level)}
              {h.tag && tr(", тема «{0}»", tagLabel(h.tag, tr.lang))}
            </span>
            <span className="font-mono text-xs">
              {h.solved} / {h.total}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-fg-subtle">
        {tr.plural(items.length, ["тренировка", "тренировки", "тренировок"])}{tr(", хранятся в этом браузере.")}
      </p>
    </section>
  );
}
