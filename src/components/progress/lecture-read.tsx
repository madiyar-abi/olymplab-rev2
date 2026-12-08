"use client";

// Прочитанные лекции: список slug тем в localStorage этого браузера.
import { useSyncExternalStore } from "react";
import { Check } from "lucide-react";

const KEY = "olymplab:lectures-read";
const listeners = new Set<() => void>();

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => e.key === KEY && l();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

function parse(raw: string): string[] {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v.filter((s) => typeof s === "string") : [];
  } catch {
    return [];
  }
}

export function useLecturesRead(): string[] {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  return parse(raw);
}

function toggle(slug: string) {
  const list = parse(read());
  const next = list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug];
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}

// Кнопка в конце лекции.
export function MarkLectureRead({ slug }: { slug: string }) {
  const done = useLecturesRead().includes(slug);
  return (
    <button
      type="button"
      onClick={() => toggle(slug)}
      aria-pressed={done}
      className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border px-3 transition-colors ${
        done ? "border-accent/40 bg-accent-soft text-fg" : "border-border text-fg-muted hover:border-border-strong hover:text-fg"
      }`}
    >
      <Check className="size-3.5" />
      {done ? "Прочитано" : "Отметить как прочитанную"}
    </button>
  );
}

// Пометка рядом со ссылкой на лекцию.
export function LectureReadMark({ slug, label = false }: { slug: string; label?: boolean }) {
  const done = useLecturesRead().includes(slug);
  if (!done) return null;
  return label ? (
    <span className="inline-flex items-center gap-1 text-xs text-fg-muted">
      <Check className="size-3 text-accent" /> прочитано
    </span>
  ) : (
    <Check className="size-3 text-accent" aria-label="прочитано" />
  );
}
