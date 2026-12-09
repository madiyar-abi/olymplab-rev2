"use client";

// Прочитанные лекции: список slug тем в localStorage этого браузера.
import { Check } from "lucide-react";
import { localStore, parseJson } from "@/lib/local-store";
import { useT } from "@/components/i18n";

export const lecturesStore = localStore("olymplab:lectures-read");
const store = lecturesStore;
export const parseLectures = (raw: string | null | undefined) => {
  const v = parseJson<unknown>(raw, []);
  return Array.isArray(v) ? v.filter((s): s is string => typeof s === "string") : [];
};

export function useLecturesRead(): string[] {
  return parseLectures(store.useValue());
}

function toggle(slug: string) {
  const list = parseLectures(store.get());
  store.set(JSON.stringify(list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug]));
}

// Кнопка в конце лекции.
export function MarkLectureRead({ slug }: { slug: string }) {
  const t = useT();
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
      {done ? t("Прочитано") : t("Отметить как прочитанную")}
    </button>
  );
}

// Пометка рядом со ссылкой на лекцию.
export function LectureReadMark({ slug, label = false }: { slug: string; label?: boolean }) {
  const t = useT();
  const done = useLecturesRead().includes(slug);
  if (!done) return null;
  return label ? (
    <span className="inline-flex items-center gap-1 text-xs text-fg-muted">
      <Check className="size-3 text-accent" /> {t("прочитано")}
    </span>
  ) : (
    <Check className="size-3 text-accent" aria-label={t("прочитано")} />
  );
}
