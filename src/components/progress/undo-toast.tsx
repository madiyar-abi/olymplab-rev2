"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useProgress } from "./provider";
import { useT } from "@/components/i18n";

// Плашка «Отмечено решённой … Отменить» после ручной отметки: клик срабатывает сразу,
// а случайный легко заметить и откатить. Одна плашка на всё приложение, новая заменяет старую.
type Toast = { id: number; url: string; title: string; solved: boolean };

let current: Toast | null = null;
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

// solved — состояние после клика.
export function showUndo(url: string, title: string, solved: boolean) {
  current = { id: nextId++, url, title, solved };
  emit();
}

function hide(id: number) {
  if (current?.id !== id) return;
  current = null;
  emit();
}

const HIDE_MS = 5000;

export function UndoToast() {
  const tr = useT();
  const toast = useSyncExternalStore(subscribe, () => current, () => null);
  const { isManual, toggleManual } = useProgress();

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => hide(toast.id), HIDE_MS);
    return () => clearTimeout(t);
  }, [toast]);

  function undo() {
    if (!toast) return;
    // Возвращаем состояние до клика, если его не поменяли ещё раз.
    if (isManual(toast.url) === toast.solved) toggleManual(toast.url);
    hide(toast.id);
  }

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 flex justify-center px-4 md:bottom-6">
      {toast && (
        <div
          key={toast.id}
          className="pointer-events-auto flex max-w-md animate-[enter_150ms_ease-out] items-center gap-4 rounded-lg border border-border bg-surface px-4 py-2.5 shadow-xl motion-reduce:animate-none"
        >
          <p className="min-w-0 truncate">
            {toast.solved ? tr("Отмечено решённой") : tr("Отметка снята")}
            {toast.title && <span className="text-fg-muted">: {toast.title}</span>}
          </p>
          <button type="button" onClick={undo} className="shrink-0 font-medium text-accent hover:underline">
            {tr("Отменить")}
          </button>
        </div>
      )}
    </div>
  );
}
