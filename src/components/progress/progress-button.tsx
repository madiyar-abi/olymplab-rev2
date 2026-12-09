"use client";

import { useEffect, useRef, useState } from "react";
import { Link, useT } from "@/components/i18n";
import { CircleCheckBig, Loader2, RefreshCw, X } from "lucide-react";
import { useProgress } from "./provider";
import { ProgressFile } from "./progress-file";

const input =
  "h-9 w-full rounded-md border border-border bg-transparent px-3 text-fg outline-none transition-colors placeholder:text-fg-subtle hover:border-border-strong focus:border-accent";

export function ProgressButton() {
  const t = useT();
  const { handles, saveHandles, syncedCount, manualCount, loading, errors, refresh } = useProgress();
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(handles);
  const total = syncedCount + manualCount;

  function open() {
    setDraft(handles);
    dialog.current?.showModal();
  }

  // Открыть окно можно и из других мест страницы (например, из подсказки в обзоре).
  useEffect(() => {
    const onOpen = () => {
      setDraft(handles);
      dialog.current?.showModal();
    };
    window.addEventListener("olymplab:open-progress", onOpen);
    return () => window.removeEventListener("olymplab:open-progress", onOpen);
  }, [handles]);

  function save(e: React.FormEvent) {
    e.preventDefault();
    saveHandles({ cf: draft.cf.trim(), at: draft.at.trim() });
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="inline-flex h-8 items-center gap-2 rounded-md border border-border px-2.5 text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg"
      >
        {loading ? <Loader2 className="size-4 animate-spin" /> : <CircleCheckBig className="size-4" />}
        <span className="sr-only sm:not-sr-only">{t("Мой прогресс")}</span>
        {total > 0 && <span className="font-mono text-xs text-fg">{total}</span>}
      </button>

      <dialog
        ref={dialog}
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        className="m-auto w-[min(420px,calc(100vw-2rem))] rounded-xl border border-border bg-surface p-0 text-fg shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm open:animate-[enter_0.2s_ease-out] motion-reduce:open:animate-none"
      >
        <form onSubmit={save} className="flex flex-col gap-4 p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-medium">{t("Мой прогресс")}</h2>
              <p className="mt-1 text-fg-muted">
                {t("Укажите ники — решённые задачи отметятся в каталоге и темах. Ники хранятся в этом браузере, а после входа и в аккаунте.")}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label={t("Закрыть")}
              className="grid size-7 shrink-0 place-items-center rounded-md text-fg-subtle hover:bg-surface-hover hover:text-fg"
            >
              <X className="size-4" />
            </button>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs text-fg-muted">Codeforces</span>
            <input
              className={input}
              value={draft.cf}
              onChange={(e) => setDraft({ ...draft, cf: e.target.value })}
              placeholder={t("ник на codeforces.com")}
              autoComplete="off"
              spellCheck={false}
            />
            {errors.cf && <span className="text-xs text-rose-500">{t(errors.cf)}</span>}
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs text-fg-muted">AtCoder</span>
            <input
              className={input}
              value={draft.at}
              onChange={(e) => setDraft({ ...draft, at: e.target.value })}
              placeholder={t("ник на atcoder.jp")}
              autoComplete="off"
              spellCheck={false}
            />
            {errors.at && <span className="text-xs text-rose-500">{t(errors.at)}</span>}
          </label>

          <div className="rounded-md bg-bg-alt px-3 py-2.5 text-xs text-fg-muted">
            {loading
              ? t("Загружаем решённые задачи…")
              : t("По никам: {0}. Вручную: {1}. CSES и другие площадки отмечайте кружком у задачи.", t.plural(syncedCount, ["задача", "задачи", "задач"]), manualCount)}
          </div>

          {total > 0 && (
            <Link
              href="/stats"
              onClick={() => dialog.current?.close()}
              className="-mt-1 text-xs text-fg-muted underline-offset-2 hover:text-fg hover:underline"
            >
              {t("Подробная статистика →")}
            </Link>
          )}

          <ProgressFile />

          <div className="flex items-center justify-end gap-2">
            {(handles.cf || handles.at) && (
              <button
                type="button"
                onClick={refresh}
                disabled={loading}
                className="mr-auto inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg disabled:opacity-50"
              >
                <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} /> {t("Обновить")}
              </button>
            )}
            <button
              type="submit"
              disabled={loading}
              className="h-9 rounded-md bg-accent px-4 font-medium text-accent-fg transition-[opacity,transform] hover:opacity-90 active:scale-95 disabled:opacity-50"
            >
              {t("Сохранить")}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
