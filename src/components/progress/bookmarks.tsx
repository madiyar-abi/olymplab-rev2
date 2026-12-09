"use client";

// Отложенные задачи (для дорешивания): список id задач в localStorage, после входа — и в аккаунте.
import { Bookmark } from "lucide-react";
import { localStore, parseJson } from "@/lib/local-store";
import { useT } from "@/components/i18n";

export const bookmarksStore = localStore("olymplab:bookmarks");
export const MAX_BOOKMARKS = 500;

export const parseBookmarks = (raw: string | null | undefined) => {
  const v = parseJson<unknown>(raw, []);
  return Array.isArray(v) ? v.filter((s): s is string => typeof s === "string") : [];
};

export function useBookmarks(): string[] {
  return parseBookmarks(bookmarksStore.useValue());
}

export function setBookmarks(ids: string[]) {
  bookmarksStore.set(JSON.stringify([...new Set(ids)].slice(0, MAX_BOOKMARKS)));
}

export function toggleBookmark(id: string) {
  const list = parseBookmarks(bookmarksStore.get());
  setBookmarks(list.includes(id) ? list.filter((x) => x !== id) : [id, ...list]);
}

// compact — иконка в строке каталога; иначе кнопка с подписью.
export function BookmarkButton({ id, title, compact = false }: { id: string; title: string; compact?: boolean }) {
  const t = useT();
  const on = useBookmarks().includes(id);
  if (compact)
    return (
      <button
        type="button"
        onClick={() => toggleBookmark(id)}
        aria-pressed={on}
        aria-label={on ? t("Убрать из отложенных: {0}", title) : t("Отложить: {0}", title)}
        title={on ? t("Убрать из отложенных") : t("Отложить, чтобы дорешать")}
        className={`inline-flex size-7 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-surface-hover hover:text-fg ${
          on ? "text-accent" : "text-fg-subtle"
        }`}
      >
        <Bookmark className={`size-3.5 ${on ? "fill-current" : ""}`} />
      </button>
    );
  return (
    <button
      type="button"
      onClick={() => toggleBookmark(id)}
      aria-pressed={on}
      className={`inline-flex h-9 items-center gap-1.5 rounded-md border px-3 transition-colors ${
        on ? "border-accent/40 bg-accent-soft text-fg" : "border-border text-fg-muted hover:border-border-strong hover:text-fg"
      }`}
    >
      <Bookmark className={`size-3.5 ${on ? "fill-current text-accent" : ""}`} />
      {on ? t("Отложено") : t("Отложить")}
    </button>
  );
}
